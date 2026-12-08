import { BadRequestException, Controller, ForbiddenException, Get, Post, Body, Param, Put, Delete, UseGuards, Req, Query } from '@nestjs/common';
import { EmployeesService } from './employees.service';
import { AuthGuard } from '../auth/auth.guard';
import { CompanyGuard } from '../auth/company.guard';
import { Employee, EmployeeSchema } from '../schemas/hr.schema';
import { parseLimit } from '../utils/pagination';
import { isAdminUser, requireAdminUser, scopeEmployeeForUser } from '../auth/roles';

// Members may only change these fields on their own employee record.
const MEMBER_EDITABLE_FIELDS = new Set(['photoUrl', 'companyId']);

@Controller('employees')
@UseGuards(AuthGuard, CompanyGuard)
export class EmployeesController {
    constructor(private readonly employeesService: EmployeesService) { }

    @Post()
    async create(@Body() data: Employee, @Req() req) {
        const user = req.user;
        requireAdminUser(user, 'Only admins can create employees');
        // 1. Force companyId from token
        data.companyId = user.companyId;

        // 2. Validate and retrieve clean data
        const result = EmployeeSchema.safeParse(data);
        if (!result.success) {
            throw new BadRequestException(result.error.issues);
        }

        // 3. Persist validated data
        return this.employeesService.create(result.data as Employee);
    }

    @Get()
    async findAll(@Req() req, @Query('limit') limit?: string) {
        const user = req.user;
        const employees = await this.employeesService.findAll(user.companyId, parseLimit(limit));
        return employees.map((employee) => scopeEmployeeForUser(employee, user));
    }

    @Get(':id')
    async findOne(@Param('id') id: string, @Req() req) {
        const user = req.user;
        const employee = await this.employeesService.findOne(id, user.companyId);
        return employee ? scopeEmployeeForUser(employee, user) : employee;
    }

    @Put(':id')
    async update(@Param('id') id: string, @Body() data: Partial<Employee>, @Req() req) {
        const user = req.user;
        if (!isAdminUser(user)) {
            if (!user.employeeId || id !== user.employeeId) {
                throw new ForbiddenException('You can only update your own profile');
            }
            if (Object.keys(data).some((field) => !MEMBER_EDITABLE_FIELDS.has(field))) {
                throw new ForbiddenException('Members can only update their profile photo');
            }
        }
        const updateData = { ...data };
        delete (updateData as Partial<Employee>).companyId;
        return this.employeesService.update(id, updateData, user.companyId);
    }

    @Delete(':id')
    async remove(@Param('id') id: string, @Req() req) {
        const user = req.user;
        requireAdminUser(user, 'Only admins can delete employees');
        return this.employeesService.delete(id, user.companyId);
    }
}
