import {
    BadRequestException,
    Body,
    ConflictException,
    Controller,
    Delete,
    ForbiddenException,
    Get,
    Injectable,
    Module,
    NotFoundException,
    Param,
    Post,
    Put,
    Query,
    Req,
    UseGuards,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { AuthGuard } from '../auth/auth.guard';
import { CompanyGuard } from '../auth/company.guard';
import { PostgresService } from '../postgres/postgres.service';
import {
    Attendance,
    AttendanceActionSchema,
    AttendanceBaseSchema,
    AttendanceSchema,
} from '../schemas/hr.schema';
import { parseLimit } from '../utils/pagination';

export type AttendanceFilters = {
    employeeId?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
};

@Injectable()
export class AttendanceService {
    constructor(private postgres: PostgresService) { }

    private selectFields = [
        'id',
        'company_id AS "companyId"',
        'employee_id AS "employeeId"',
        `to_char(date, 'YYYY-MM-DD') AS date`,
        'check_in_at AS "checkInAt"',
        'check_out_at AS "checkOutAt"',
        'source',
        'note',
        'created_at AS "createdAt"',
        'updated_at AS "updatedAt"',
    ].join(', ');

    private todayUtc() {
        return new Date().toISOString().slice(0, 10);
    }

    async checkIn(
        companyId: string,
        employeeId: string,
        options: { date?: string; source?: string; note?: string } = {},
    ): Promise<Attendance> {
        const date = options.date || this.todayUtc();
        const inserted = await this.postgres.query<Attendance>(
            `INSERT INTO attendance_records (id, company_id, employee_id, date, check_in_at, source, note)
             SELECT $1, e.company_id, e.id, $4, now(), $5, $6
             FROM employees e
             WHERE e.id = $2 AND e.company_id = $3
             ON CONFLICT (employee_id, date) DO NOTHING
             RETURNING ${this.selectFields}`,
            [uuidv4(), employeeId, companyId, date, options.source || 'web', options.note || null],
        );
        if (inserted.rows[0]) return inserted.rows[0];

        const existing = await this.postgres.query(
            `SELECT 1 FROM attendance_records WHERE employee_id = $1 AND company_id = $2 AND date = $3`,
            [employeeId, companyId, date],
        );
        if (existing.rowCount) {
            throw new ConflictException('Already checked in for this date');
        }
        throw new BadRequestException('Employee not found');
    }

    async checkOut(
        companyId: string,
        employeeId: string,
        options: { note?: string } = {},
    ): Promise<Attendance> {
        const result = await this.postgres.query<Attendance>(
            `UPDATE attendance_records
             SET check_out_at = now(),
                 note = COALESCE($3, note),
                 updated_at = now()
             WHERE id = (
                 SELECT id FROM attendance_records
                 WHERE employee_id = $1 AND company_id = $2 AND check_out_at IS NULL
                 ORDER BY check_in_at DESC
                 LIMIT 1
             )
             RETURNING ${this.selectFields}`,
            [employeeId, companyId, options.note || null],
        );
        if (!result.rows[0]) {
            throw new BadRequestException('No open check-in found');
        }
        return result.rows[0];
    }

    async create(data: Attendance): Promise<Attendance> {
        try {
            const result = await this.postgres.query<Attendance>(
                `INSERT INTO attendance_records
                    (id, company_id, employee_id, date, check_in_at, check_out_at, source, note)
                 SELECT $1, e.company_id, e.id, $4, $5, $6, $7, $8
                 FROM employees e
                 WHERE e.id = $2 AND e.company_id = $3
                 RETURNING ${this.selectFields}`,
                [
                    data.id || uuidv4(),
                    data.employeeId,
                    data.companyId,
                    data.date,
                    data.checkInAt,
                    data.checkOutAt ?? null,
                    data.source || 'manual',
                    data.note ?? null,
                ],
            );
            if (!result.rows[0]) throw new BadRequestException('Employee not found');
            return result.rows[0];
        } catch (error) {
            if ((error as { code?: string }).code === '23505') {
                throw new ConflictException('Attendance already exists for this employee and date');
            }
            throw error;
        }
    }

    async findAll(companyId: string, filters: AttendanceFilters = {}): Promise<Attendance[]> {
        const clauses = ['company_id = $1'];
        const values: unknown[] = [companyId];
        if (filters.employeeId) {
            values.push(filters.employeeId);
            clauses.push(`employee_id = $${values.length}`);
        }
        if (filters.startDate) {
            values.push(filters.startDate);
            clauses.push(`date >= $${values.length}`);
        }
        if (filters.endDate) {
            values.push(filters.endDate);
            clauses.push(`date <= $${values.length}`);
        }
        values.push(filters.limit ?? 100);
        const result = await this.postgres.query<Attendance>(
            `SELECT ${this.selectFields}
             FROM attendance_records
             WHERE ${clauses.join(' AND ')}
             ORDER BY date DESC, check_in_at DESC
             LIMIT $${values.length}`,
            values,
        );
        return result.rows;
    }

    async findOne(id: string, companyId: string): Promise<Attendance | null> {
        const result = await this.postgres.query<Attendance>(
            `SELECT ${this.selectFields}
             FROM attendance_records
             WHERE id = $1 AND company_id = $2
             LIMIT 1`,
            [id, companyId],
        );
        return result.rows[0] ?? null;
    }

    async update(id: string, data: Partial<Attendance>, companyId: string): Promise<Attendance | null> {
        const existing = await this.findOne(id, companyId);
        if (!existing) return null;

        const checkInAt = data.checkInAt ?? new Date(existing.checkInAt as unknown as string).toISOString();
        const checkOutAt = Object.prototype.hasOwnProperty.call(data, 'checkOutAt')
            ? data.checkOutAt
            : existing.checkOutAt
                ? new Date(existing.checkOutAt as unknown as string).toISOString()
                : null;
        if (checkOutAt && new Date(checkOutAt) < new Date(checkInAt)) {
            throw new BadRequestException('checkOutAt must not be before checkInAt');
        }

        const updates: string[] = [];
        const values: unknown[] = [];
        const set = (column: string, value: unknown) => {
            values.push(value);
            updates.push(`${column} = $${values.length}`);
        };
        if (data.date !== undefined) set('date', data.date);
        if (data.checkInAt !== undefined) set('check_in_at', data.checkInAt);
        if (Object.prototype.hasOwnProperty.call(data, 'checkOutAt')) set('check_out_at', data.checkOutAt ?? null);
        if (data.source !== undefined) set('source', data.source);
        if (Object.prototype.hasOwnProperty.call(data, 'note')) set('note', data.note ?? null);
        updates.push('updated_at = now()');

        values.push(id, companyId);
        try {
            const result = await this.postgres.query<Attendance>(
                `UPDATE attendance_records
                 SET ${updates.join(', ')}
                 WHERE id = $${values.length - 1} AND company_id = $${values.length}
                 RETURNING ${this.selectFields}`,
                values,
            );
            return result.rows[0] ?? null;
        } catch (error) {
            if ((error as { code?: string }).code === '23505') {
                throw new ConflictException('Attendance already exists for this employee and date');
            }
            throw error;
        }
    }

    async delete(id: string, companyId: string): Promise<void> {
        await this.postgres.query(
            `DELETE FROM attendance_records WHERE id = $1 AND company_id = $2`,
            [id, companyId],
        );
    }
}

function isAdmin(user: { role?: string }) {
    return user.role === 'admin' || user.role === 'owner';
}

function requireAdmin(user: { role?: string }) {
    if (!isAdmin(user)) {
        throw new ForbiddenException('Only admins can manage attendance records');
    }
}

function requireEmployee(user: { employeeId?: string }): string {
    if (!user.employeeId) {
        throw new BadRequestException('Your account is not linked to an employee profile');
    }
    return user.employeeId;
}

@Controller('attendance')
@UseGuards(AuthGuard, CompanyGuard)
export class AttendanceController {
    constructor(private service: AttendanceService) { }

    @Post('check-in')
    checkIn(@Body() body: unknown, @Req() req) {
        const employeeId = requireEmployee(req.user);
        const parsed = AttendanceActionSchema.safeParse(body ?? {});
        if (!parsed.success) throw new BadRequestException(parsed.error.issues);
        return this.service.checkIn(req.user.companyId, employeeId, parsed.data);
    }

    @Post('check-out')
    checkOut(@Body() body: unknown, @Req() req) {
        const employeeId = requireEmployee(req.user);
        const parsed = AttendanceActionSchema.safeParse(body ?? {});
        if (!parsed.success) throw new BadRequestException(parsed.error.issues);
        return this.service.checkOut(req.user.companyId, employeeId, parsed.data);
    }

    @Post()
    create(@Body() data: Attendance, @Req() req) {
        requireAdmin(req.user);
        const v = AttendanceSchema.safeParse({ ...data, companyId: req.user.companyId });
        if (!v.success) throw new BadRequestException(v.error.issues);
        return this.service.create(v.data);
    }

    @Get()
    findAll(
        @Req() req,
        @Query('limit') limit?: string,
        @Query('employeeId') employeeId?: string,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        // Members can only list their own attendance.
        const scopedEmployeeId = isAdmin(req.user) ? employeeId : requireEmployee(req.user);
        return this.service.findAll(req.user.companyId, {
            employeeId: scopedEmployeeId,
            startDate,
            endDate,
            limit: parseLimit(limit, 100, 500),
        });
    }

    @Get(':id')
    async findOne(@Param('id') id: string, @Req() req) {
        const record = await this.service.findOne(id, req.user.companyId);
        if (!record) throw new NotFoundException('Attendance record not found');
        if (!isAdmin(req.user) && record.employeeId !== req.user.employeeId) {
            throw new ForbiddenException('Access denied');
        }
        return record;
    }

    @Put(':id')
    async update(@Param('id') id: string, @Body() data: Partial<Attendance>, @Req() req) {
        requireAdmin(req.user);
        const v = AttendanceBaseSchema.partial().safeParse(data);
        if (!v.success) throw new BadRequestException(v.error.issues);
        const updateData = { ...v.data };
        delete (updateData as Partial<Attendance>).companyId;
        delete (updateData as Partial<Attendance>).employeeId;
        const record = await this.service.update(id, updateData, req.user.companyId);
        if (!record) throw new NotFoundException('Attendance record not found');
        return record;
    }

    @Delete(':id')
    async remove(@Param('id') id: string, @Req() req) {
        requireAdmin(req.user);
        await this.service.delete(id, req.user.companyId);
        return { success: true };
    }
}

@Module({
    controllers: [AttendanceController],
    providers: [AttendanceService],
    exports: [AttendanceService],
})
export class AttendanceModule { }
