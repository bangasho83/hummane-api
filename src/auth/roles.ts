import { ForbiddenException } from '@nestjs/common';

type RequestUser = { role?: string; employeeId?: string };

export function isAdminUser(user: RequestUser): boolean {
    return user.role === 'admin' || user.role === 'owner';
}

export function requireAdminUser(user: RequestUser, message = 'Only admins can perform this action'): void {
    if (!isAdminUser(user)) {
        throw new ForbiddenException(message);
    }
}

/** Fields members must not see on other employees. */
const PRIVATE_EMPLOYEE_FIELDS = ['salary', 'gender', 'personalDetails', 'statusHistory', 'userId'] as const;

/**
 * Birthdays are shown to everyone, but the birth year (age) is private.
 * The year is replaced with 2000, a leap year, so 29 Feb birthdays stay valid.
 */
function maskBirthYear(dob: unknown): unknown {
    return typeof dob === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dob) ? `2000${dob.slice(4, 10)}` : dob;
}

export function toEmployeeDirectoryEntry<T extends object>(employee: T): Omit<T, (typeof PRIVATE_EMPLOYEE_FIELDS)[number]> {
    const entry = { ...employee } as Record<string, unknown>;
    for (const field of PRIVATE_EMPLOYEE_FIELDS) delete entry[field];
    if ('dob' in entry) entry.dob = maskBirthYear(entry.dob);
    return entry as Omit<T, (typeof PRIVATE_EMPLOYEE_FIELDS)[number]>;
}

/** Members see full details for themselves and a limited directory entry for everyone else. */
export function scopeEmployeeForUser<T extends { id?: string }>(employee: T, user: RequestUser) {
    if (isAdminUser(user) || (user.employeeId && employee.id === user.employeeId)) return employee;
    return toEmployeeDirectoryEntry(employee);
}

/** Members see another employee's leave dates and type, but not the reason or attached documents. */
export function scopeLeaveForUser<T extends { employeeId?: string }>(leave: T, user: RequestUser): T {
    if (isAdminUser(user) || (user.employeeId && leave.employeeId === user.employeeId)) return leave;
    const entry = { ...leave } as Record<string, unknown>;
    delete entry.note;
    delete entry.documents;
    return entry as T;
}
