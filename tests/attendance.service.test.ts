import * as assert from 'node:assert/strict';
import { test } from 'node:test';
import { AttendanceController, AttendanceService } from '../src/attendance/attendance.module';
import { AttendanceSchema } from '../src/schemas/hr.schema';

const record = {
    id: 'att-1',
    companyId: 'company-1',
    employeeId: 'employee-1',
    date: '2026-12-08',
    checkInAt: new Date('2026-12-08T09:00:00Z'),
    checkOutAt: null,
    source: 'mobile',
    note: null,
};

function serviceWith(handler: (sql: string, params: unknown[]) => { rowCount?: number; rows: any[] }) {
    const calls: { sql: string; params: unknown[] }[] = [];
    const pg = {
        query: async (sql: string, params: unknown[]) => {
            calls.push({ sql, params });
            const result = handler(sql, params);
            return { rowCount: result.rows.length, ...result };
        },
    };
    return { service: new AttendanceService(pg as any), calls };
}

test('check-in inserts a company-scoped record for the employee', async () => {
    const { service, calls } = serviceWith(() => ({ rows: [record] }));

    const result = await service.checkIn('company-1', 'employee-1', { date: '2026-12-08', source: 'mobile' });

    assert.equal(result.employeeId, 'employee-1');
    assert.match(calls[0].sql, /INSERT INTO attendance_records/);
    assert.match(calls[0].sql, /ON CONFLICT \(employee_id, date\) DO NOTHING/);
    assert.deepEqual(calls[0].params.slice(1, 5), ['employee-1', 'company-1', '2026-12-08', 'mobile']);
});

test('check-in twice for the same date is a conflict', async () => {
    const { service } = serviceWith((sql) => (sql.startsWith('SELECT 1') ? { rows: [{ '?column?': 1 }] } : { rows: [] }));

    await assert.rejects(() => service.checkIn('company-1', 'employee-1'), /Already checked in/);
});

test('check-in for an unknown employee is rejected', async () => {
    const { service } = serviceWith(() => ({ rows: [] }));

    await assert.rejects(() => service.checkIn('company-1', 'missing'), /Employee not found/);
});

test('check-out closes the latest open record and fails when none is open', async () => {
    const closed = serviceWith(() => ({ rows: [{ ...record, checkOutAt: new Date('2026-12-08T17:00:00Z') }] }));
    const result = await closed.service.checkOut('company-1', 'employee-1');
    assert.ok(result.checkOutAt);
    assert.match(closed.calls[0].sql, /check_out_at IS NULL/);

    const none = serviceWith(() => ({ rows: [] }));
    await assert.rejects(() => none.service.checkOut('company-1', 'employee-1'), /No open check-in/);
});

test('update rejects a check-out earlier than the existing check-in', async () => {
    const { service } = serviceWith(() => ({ rows: [record] }));

    await assert.rejects(
        () => service.update('att-1', { checkOutAt: '2026-12-08T08:00:00Z' }, 'company-1'),
        /checkOutAt must not be before checkInAt/,
    );
});

test('members only list their own attendance; admins can filter any employee', async () => {
    const filters: any[] = [];
    const controller = new AttendanceController({ findAll: async (_c: string, f: any) => { filters.push(f); return []; } } as any);

    await controller.findAll({ user: { companyId: 'company-1', role: 'member', employeeId: 'employee-1' } }, undefined, 'employee-2');
    await controller.findAll({ user: { companyId: 'company-1', role: 'admin', employeeId: 'admin-1' } }, undefined, 'employee-2');

    assert.equal(filters[0].employeeId, 'employee-1');
    assert.equal(filters[1].employeeId, 'employee-2');
});

test('members cannot read another employee record or manage records', async () => {
    const controller = new AttendanceController({
        findOne: async () => record,
        delete: async () => undefined,
    } as any);
    const member = { user: { companyId: 'company-1', role: 'member', employeeId: 'employee-2' } };

    await assert.rejects(() => controller.findOne('att-1', member), /Access denied/);
    await assert.rejects(() => controller.remove('att-1', member), /Only admins/);
    assert.throws(() => controller.create({} as any, member), /Only admins/);
});

test('check-in and check-out require a linked employee profile', () => {
    const controller = new AttendanceController({} as any);
    const unlinked = { user: { companyId: 'company-1', role: 'member' } };

    assert.throws(() => controller.checkIn({}, unlinked), /not linked to an employee/);
    assert.throws(() => controller.checkOut({}, unlinked), /not linked to an employee/);
});

test('schema rejects check-out before check-in', () => {
    const parsed = AttendanceSchema.safeParse({
        companyId: 'company-1',
        employeeId: 'employee-1',
        date: '2026-12-08',
        checkInAt: '2026-12-08T09:00:00Z',
        checkOutAt: '2026-12-08T08:00:00Z',
    });
    assert.equal(parsed.success, false);
});
