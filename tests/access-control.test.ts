import * as assert from 'node:assert/strict';
import { test } from 'node:test';
import { EmployeesController } from '../src/employees/employees.controller';
import { LeaveRecordsController } from '../src/leaves/leave-records.module';

const member = { user: { companyId: 'company-1', role: 'member', employeeId: 'emp-1' } };
const admin = { user: { companyId: 'company-1', role: 'admin', employeeId: 'emp-admin' } };

const employees = [
    { id: 'emp-1', name: 'Me', salary: 1000, dob: '1990-01-01', gender: 'Female', userId: 'u1', personalDetails: { phone: '1' }, statusHistory: [] },
    { id: 'emp-2', name: 'Other', salary: 2000, dob: '1991-02-02', gender: 'Male', userId: 'u2', personalDetails: { phone: '2' }, statusHistory: [] },
];

function employeesController(extra: Record<string, unknown> = {}) {
    return new EmployeesController({
        findAll: async () => employees,
        findOne: async (id: string) => employees.find((e) => e.id === id) ?? null,
        update: async (id: string, data: unknown) => ({ id, ...(data as object) }),
        ...extra,
    } as any);
}

test('members see full detail for themselves and a limited entry for other employees', async () => {
    const [mine, other] = (await employeesController().findAll(member)) as any[];

    assert.equal(mine.salary, 1000);
    assert.equal(other.name, 'Other');
    for (const field of ['salary', 'gender', 'personalDetails', 'statusHistory', 'userId']) {
        assert.equal(field in other, false, `${field} must be hidden`);
    }
    // Birthday month/day stay visible for the birthdays widget; the birth year is hidden.
    assert.equal(other.dob, '2000-02-02');
    assert.equal(mine.dob, '1990-01-01');
    const one = (await employeesController().findOne('emp-2', member)) as any;
    assert.equal('salary' in one, false);
});

test('admins see complete employee records', async () => {
    const [, other] = (await employeesController().findAll(admin)) as any[];
    assert.equal(other.salary, 2000);
});

test('members cannot create or delete employees', async () => {
    const controller = employeesController();
    await assert.rejects(() => controller.create({} as any, member), /Only admins/);
    await assert.rejects(() => controller.remove('emp-2', member), /Only admins/);
});

test('members can update only their own profile photo', async () => {
    const controller = employeesController();

    const ok = (await controller.update('emp-1', { photoUrl: 'https://x.test/p.png', companyId: 'company-1' } as any, member)) as any;
    assert.equal(ok.photoUrl, 'https://x.test/p.png');
    assert.equal('companyId' in ok, false);

    await assert.rejects(() => controller.update('emp-2', { photoUrl: 'https://x.test/p.png' } as any, member), /your own profile/);
    await assert.rejects(() => controller.update('emp-1', { salary: 999999 } as any, member), /profile photo/);
    await assert.doesNotReject(() => controller.update('emp-2', { salary: 5 } as any, admin));
});

const leaves = [
    { id: 'l1', employeeId: 'emp-1', note: 'my reason', documents: { files: ['a'] }, leaveTypeName: 'Annual' },
    { id: 'l2', employeeId: 'emp-2', note: 'private reason', documents: { files: ['b'] }, leaveTypeName: 'Sick' },
];

function leavesController(extra: Record<string, unknown> = {}) {
    const calls: string[] = [];
    const service = {
        findAll: async () => leaves,
        findOne: async (id: string) => leaves.find((l) => l.id === id) ?? null,
        getQuotaSummary: async () => ({ ok: true }),
        create: async (data: unknown) => data,
        update: async (id: string, data: unknown) => { calls.push(`update:${id}`); return { id, ...(data as object) }; },
        delete: async (id: string) => { calls.push(`delete:${id}`); },
        ...extra,
    };
    return { controller: new LeaveRecordsController(service as any, {} as any, {} as any, {} as any), calls };
}

test('members see company leave dates but not other employees\' reason or documents', async () => {
    const { controller } = leavesController();
    const result = (await controller.findAll(member)) as any;
    const [mine, other] = result.records;

    assert.equal(mine.note, 'my reason');
    assert.equal(other.leaveTypeName, 'Sick');
    assert.equal('note' in other, false);
    assert.equal('documents' in other, false);
});

test('leave quota summary is only returned for the caller\'s own employee unless admin', async () => {
    const { controller } = leavesController();

    assert.equal(((await controller.findAll(member, undefined, 'emp-2')) as any).summary, null);
    assert.deepEqual(((await controller.findAll(member, undefined, 'emp-1')) as any).summary, { ok: true });
    assert.deepEqual(((await controller.findAll(admin, undefined, 'emp-2')) as any).summary, { ok: true });
});

test('members cannot apply for, edit or delete another employee\'s leave', async () => {
    const { controller, calls } = leavesController();

    await assert.rejects(() => controller.create({ employeeId: 'emp-2' } as any, member), /your own leave/);
    await assert.rejects(() => controller.update('l2', { note: 'x' }, member), /your own leave/);
    await assert.rejects(() => controller.remove('l2', member), /your own leave/);
    assert.deepEqual(calls, []);

    await controller.remove('l1', member);
    await controller.update('l2', { note: 'x' }, admin);
    assert.deepEqual(calls, ['delete:l1', 'update:l2']);
});

test('members cannot reassign their own leave to another employee', async () => {
    let received: any;
    const { controller } = leavesController({ update: async (_id: string, data: unknown) => { received = data; return data; } });

    await controller.update('l1', { employeeId: 'emp-2', note: 'x' }, member);

    assert.equal('employeeId' in received, false);
});
