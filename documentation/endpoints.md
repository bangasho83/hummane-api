# Hummane API cURL Examples

## Setup
export BASE_URL="http://localhost:3000"
export TOKEN="YOUR_JWT"
export COMPANY_ID="YOUR_COMPANY_ID"

Most endpoints require a JWT:
-H "Authorization: Bearer $TOKEN"

All tenant-scoped payloads include companyId (the API also enforces it from the JWT).
List endpoints accept `?limit=` (default 50, max 100).

## Auth
### POST /auth/login
curl -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"firebaseToken":"YOUR_FIREBASE_ID_TOKEN"}'

## Users
### POST /users
curl -X POST "$BASE_URL/users" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Alex Doe","email":"alex@example.com","companyId":"YOUR_COMPANY_ID"}'

### GET /users
curl -X GET "$BASE_URL/users" \
  -H "Authorization: Bearer $TOKEN"

### GET /users/me
curl -X GET "$BASE_URL/users/me" \
  -H "Authorization: Bearer $TOKEN"

### GET /users/:id
curl -X GET "$BASE_URL/users/YOUR_USER_ID" \
  -H "Authorization: Bearer $TOKEN"

### PUT /users/:id
curl -X PUT "$BASE_URL/users/YOUR_USER_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Alex Updated","companyId":"YOUR_COMPANY_ID"}'

### DELETE /users/:id
curl -X DELETE "$BASE_URL/users/YOUR_USER_ID" \
  -H "Authorization: Bearer $TOKEN"

Invite flow (single-company users):
1) Create an employee record with the user's email.
2) Create an invite via `POST /invitations` (stores the invite + sends invite link).
3) When the user accepts and logs in, link `employees.userId` and let them complete their profile.

## Invitations
### POST /invitations
curl -X POST "$BASE_URL/invitations" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","employeeId":"YOUR_EMPLOYEE_ID","expiresAt":"2024-12-31T23:59:59Z","companyId":"YOUR_COMPANY_ID"}'

Response includes `inviteToken` for your email flow.

### GET /invitations
curl -X GET "$BASE_URL/invitations" \
  -H "Authorization: Bearer $TOKEN"

### GET /invitations/:id
curl -X GET "$BASE_URL/invitations/YOUR_INVITATION_ID" \
  -H "Authorization: Bearer $TOKEN"

### PUT /invitations/:id
curl -X PUT "$BASE_URL/invitations/YOUR_INVITATION_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"revoked","companyId":"YOUR_COMPANY_ID"}'

### DELETE /invitations/:id
curl -X DELETE "$BASE_URL/invitations/YOUR_INVITATION_ID" \
  -H "Authorization: Bearer $TOKEN"

## Companies
### POST /companies
curl -X POST "$BASE_URL/companies" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Acme Inc","industry":"Software","size":"11-50","currency":"USD","timezone":"America/New_York","about":"Acme Inc is a software company based in NYC.","workingHours":{"monday":{"open":true,"start":"09:00 AM","end":"05:00 PM"},"tuesday":{"open":true,"start":"09:00 AM","end":"05:00 PM"},"wednesday":{"open":true,"start":"09:00 AM","end":"05:00 PM"},"thursday":{"open":true,"start":"09:00 AM","end":"05:00 PM"},"friday":{"open":true,"start":"09:00 AM","end":"05:00 PM"},"saturday":{"open":false,"start":"09:00 AM","end":"05:00 PM"},"sunday":{"open":false,"start":"09:00 AM","end":"05:00 PM"}}}'

### GET /companies
curl -X GET "$BASE_URL/companies" \
  -H "Authorization: Bearer $TOKEN"

### GET /companies/:id
curl -X GET "$BASE_URL/companies/YOUR_COMPANY_ID" \
  -H "Authorization: Bearer $TOKEN"

### PUT /companies/:id
curl -X PUT "$BASE_URL/companies/YOUR_COMPANY_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"industry":"Fintech","currency":"USD","timezone":"America/Los_Angeles","about":"Acme Inc is a leading fintech provider helping millions manage their finances.","workingHours":{"monday":{"open":true,"start":"09:00 AM","end":"05:00 PM"},"tuesday":{"open":true,"start":"09:00 AM","end":"05:00 PM"},"wednesday":{"open":true,"start":"09:00 AM","end":"05:00 PM"},"thursday":{"open":true,"start":"09:00 AM","end":"05:00 PM"},"friday":{"open":true,"start":"09:00 AM","end":"05:00 PM"},"saturday":{"open":false,"start":"09:00 AM","end":"05:00 PM"},"sunday":{"open":false,"start":"09:00 AM","end":"05:00 PM"}}}'

### DELETE /companies/:id
curl -X DELETE "$BASE_URL/companies/YOUR_COMPANY_ID" \
  -H "Authorization: Bearer $TOKEN"

### POST /companies/api-key
Generate or rotate a secure API key for the company.
curl -X POST "$BASE_URL/companies/api-key" \
  -H "Authorization: Bearer $TOKEN"

### GET /companies/api-key
Retrieve the current API key for the company.
curl -X GET "$BASE_URL/companies/api-key" \
  -H "Authorization: Bearer $TOKEN"

## Employees
Access rules: any signed-in user can list and read employees. Members see full details for their own record and a limited entry for everyone else (`salary`, `gender`, `personalDetails`, `statusHistory` and `userId` are hidden, and the year of `dob` is replaced with `2000` so birthdays can be shown without revealing age). `POST` and `DELETE` are admin/owner only. A member can `PUT` only their own record and only `photoUrl`; admins can update any field.

### POST /employees
curl -X POST "$BASE_URL/employees" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"employeeId":"EMP-001","companyId":"YOUR_COMPANY_ID","userId":"YOUR_USER_ID","departmentId":"YOUR_DEPARTMENT_ID","reportingManagerId":"YOUR_MANAGER_EMPLOYEE_ID","name":"Jane Doe","email":"jane@example.com","startDate":"2024-01-01","employmentType":"Full-time","employmentMode":"Onsite","gender":"Female","photoUrl":"https://example.com/jane-doe.jpg","dob":"1990-01-01","personalDetails":{"personalInfo":{"email":"jane.personal@example.com","number":"+1234567890"},"nationalId":"NIC-12345","address":{"permanentAddress":"123 Main St, City","temporaryAddress":"456 Temp St, City"},"emergencyContact":{"relation":"Spouse","name":"John Doe","number":"+0987654321"},"bloodGroup":"O+","bankAccount":{"title":"Jane Doe","bankName":"Global Bank","accountNumber":"GB123456789"}}}'

### GET /employees
curl -X GET "$BASE_URL/employees" \
  -H "Authorization: Bearer $TOKEN"

### GET /employees/:id
curl -X GET "$BASE_URL/employees/YOUR_EMPLOYEE_ID" \
  -H "Authorization: Bearer $TOKEN"

### PUT /employees/:id
curl -X PUT "$BASE_URL/employees/YOUR_EMPLOYEE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"companyId":"YOUR_COMPANY_ID","userId":"YOUR_USER_ID","departmentId":"YOUR_DEPARTMENT_ID","employmentType":"Full-time","employmentMode":"Hybrid","photoUrl":"https://example.com/jane-updated.jpg","dob":"1990-01-01"}'

### DELETE /employees/:id
curl -X DELETE "$BASE_URL/employees/YOUR_EMPLOYEE_ID" \
  -H "Authorization: Bearer $TOKEN"

Employee responses include `departmentName` and `roleName` when those IDs are set.

## Departments
### POST /departments
curl -X POST "$BASE_URL/departments" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Engineering","description":"Core product team","companyId":"YOUR_COMPANY_ID"}'

### GET /departments
curl -X GET "$BASE_URL/departments" \
  -H "Authorization: Bearer $TOKEN"

### GET /departments/:id
curl -X GET "$BASE_URL/departments/YOUR_DEPARTMENT_ID" \
  -H "Authorization: Bearer $TOKEN"

### PUT /departments/:id
curl -X PUT "$BASE_URL/departments/YOUR_DEPARTMENT_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"description":"Platform and infrastructure","companyId":"YOUR_COMPANY_ID"}'

### DELETE /departments/:id
curl -X DELETE "$BASE_URL/departments/YOUR_DEPARTMENT_ID" \
  -H "Authorization: Bearer $TOKEN"

## Roles
### POST /roles
curl -X POST "$BASE_URL/roles" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Engineering Manager","description":"Leads a team","companyId":"YOUR_COMPANY_ID"}'

### GET /roles
curl -X GET "$BASE_URL/roles" \
  -H "Authorization: Bearer $TOKEN"

### GET /roles/:id
curl -X GET "$BASE_URL/roles/YOUR_ROLE_ID" \
  -H "Authorization: Bearer $TOKEN"

### PUT /roles/:id
curl -X PUT "$BASE_URL/roles/YOUR_ROLE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"description":"Leads multiple teams","companyId":"YOUR_COMPANY_ID"}'

### DELETE /roles/:id
curl -X DELETE "$BASE_URL/roles/YOUR_ROLE_ID" \
  -H "Authorization: Bearer $TOKEN"

## Jobs
### POST /jobs
curl -X POST "$BASE_URL/jobs" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Backend Engineer","departmentId":"YOUR_DEPARTMENT_ID","status":"open","employmentType":"Full-time","employmentMode":"Remote","city":"London","country":"United Kingdom","salaryFrom":60000,"salaryTo":85000,"requirement":"Must have 5+ years of Node.js experience and knowledge of NestJS.","companyId":"YOUR_COMPANY_ID"}'


### GET /jobs
curl -X GET "$BASE_URL/jobs" \
  -H "Authorization: Bearer $TOKEN"

Example response:
```json
[
  {
    "id": "...",
    "title": "Backend Engineer",
    "roleName": "Software Engineer",
    "departmentName": "Engineering",
    "applicantCount": 5,
    ...
  }
]
```

### GET /jobs/:id
curl -X GET "$BASE_URL/jobs/YOUR_JOB_ID" \
  -H "Authorization: Bearer $TOKEN"

### PUT /jobs/:id
curl -X PUT "$BASE_URL/jobs/YOUR_JOB_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"closed","departmentId":"YOUR_DEPARTMENT_ID","employmentMode":"Hybrid","city":"Manchester","salaryTo":90000,"companyId":"YOUR_COMPANY_ID"}'

### DELETE /jobs/:id
curl -X DELETE "$BASE_URL/jobs/YOUR_JOB_ID" \
  -H "Authorization: Bearer $TOKEN"

## Applicants
### POST /applicants
curl -X POST "$BASE_URL/applicants" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Sam Applicant","email":"sam@example.com","status":"new","appliedDate":"2024-01-02","jobId":"YOUR_JOB_ID","yearsOfExperience":4.5,"currentSalary":65000,"expectedSalary":72000,"companyId":"YOUR_COMPANY_ID","documents":{"files":["https://example.com/sam-resume.pdf","https://example.com/sam-cover-letter.docx"]}}'

### GET /applicants
curl -X GET "$BASE_URL/applicants" \
  -H "Authorization: Bearer $TOKEN"

### GET /applicants (Filtered by Job)
curl -X GET "$BASE_URL/applicants?jobId=YOUR_JOB_ID" \
  -H "Authorization: Bearer $TOKEN"

### GET /applicants/:id
curl -X GET "$BASE_URL/applicants/YOUR_APPLICANT_ID" \
  -H "Authorization: Bearer $TOKEN"

### PUT /applicants/:id
curl -X PUT "$BASE_URL/applicants/YOUR_APPLICANT_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"interview","yearsOfExperience":5.0,"expectedSalary":75000,"companyId":"YOUR_COMPANY_ID","documents":{"files":["https://example.com/sam-resume.pdf"]}}'

### DELETE /applicants/:id
curl -X DELETE "$BASE_URL/applicants/YOUR_APPLICANT_ID" \
  -H "Authorization: Bearer $TOKEN"

## Leave Types
### POST /leave-types
curl -X POST "$BASE_URL/leave-types" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Annual Leave","unit":"Day","quota":15,"color":"#e51451","companyId":"YOUR_COMPANY_ID"}'

### GET /leave-types
curl -X GET "$BASE_URL/leave-types" \
  -H "Authorization: Bearer $TOKEN"

### GET /leave-types/:id
curl -X GET "$BASE_URL/leave-types/YOUR_LEAVE_TYPE_ID" \
  -H "Authorization: Bearer $TOKEN"

### PUT /leave-types/:id
curl -X PUT "$BASE_URL/leave-types/YOUR_LEAVE_TYPE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"quota":20,"color":"#e51451","companyId":"YOUR_COMPANY_ID"}'

### DELETE /leave-types/:id
curl -X DELETE "$BASE_URL/leave-types/YOUR_LEAVE_TYPE_ID" \
  -H "Authorization: Bearer $TOKEN"

## Leave Records
Access rules: members can apply for, edit and delete only their own leave. `GET /leaves` returns company-wide leave dates and types so availability can be shown, but other employees' `note` and `documents` are hidden from members, and `summary` (quota) is returned only for your own `employeeId` unless you are an admin/owner.

### POST /leaves
curl -X POST "$BASE_URL/leaves" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"employeeId":"EMP-001","leaveTypeId":"YOUR_LEAVE_TYPE_ID","startDate":"2024-01-16","endDate":"2024-01-18","unit":"Day","amount":1,"note":"Family event","documents":{"files":["https://example.com/leave-approval.docx"]},"companyId":"YOUR_COMPANY_ID"}'

### GET /leaves
Retrieve leave records for the authenticated user's company (default limit is 500, max limit is 2000).
curl -X GET "$BASE_URL/leaves" \
  -H "Authorization: Bearer $TOKEN"

#### Response Structure (item)
```json
{
  "id": "...",
  "leaveTypeName": "Annual Leave",
  "leaveTypeColor": "#e51451",
  "employeeName": "Jane Doe",
  "startDate": "2024-01-16",
  "endDate": "2024-01-18",
  "amount": 3,
  "leaveDays": [
    {
      "date": "2024-01-16",
      "leaveTypeColor": "#e51451",
      "isWorkingDay": true
    }
  ]
}
```

Leave days are expanded per calendar date; non-working days/holidays are flagged and do not count toward quota.
Hourly leave must use the same start/end date and `amount` is hours.
If `employeeId`, `companyId`, or `leaveTypeId` does not exist, the API returns 400 with a descriptive message.
Responses include `leaveDays` for each leave record (explicit per-date entries).
`leaveDays` only contains per-date fields (no duplicate company/employee/leaveType data).
`leaveDays` excludes `amount` to avoid confusion; use the parent record for totals.
For `Day` unit, the API computes `amount` as the total number of working days in the range.

### GET /leaves/:id
curl -X GET "$BASE_URL/leaves/YOUR_LEAVE_ID" \
  -H "Authorization: Bearer $TOKEN"

### PUT /leaves/:id
curl -X PUT "$BASE_URL/leaves/YOUR_LEAVE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"note":"Updated note","documents":{"files":["https://example.com/updated-approval.docx"]},"companyId":"YOUR_COMPANY_ID"}'

### DELETE /leaves/:id
curl -X DELETE "$BASE_URL/leaves/YOUR_LEAVE_ID" \
  -H "Authorization: Bearer $TOKEN"

## Attendance
Members can only read their own records. Create, update and delete are admin/owner only.

### POST /attendance/check-in
Checks in the authenticated employee. `date` (YYYY-MM-DD), `source` (`web` | `mobile`) and `note` are optional. Returns 409 if the employee already checked in for that date.
curl -X POST "$BASE_URL/attendance/check-in" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"source":"mobile"}'

### POST /attendance/check-out
Closes the authenticated employee's latest open check-in. Returns 400 if none is open.
curl -X POST "$BASE_URL/attendance/check-out" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"note":"Done for the day"}'

### POST /attendance
Admin/owner only. Manually creates a record.
curl -X POST "$BASE_URL/attendance" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"employeeId":"YOUR_EMPLOYEE_ID","date":"2026-12-08","checkInAt":"2026-12-08T09:00:00Z","checkOutAt":"2026-12-08T17:00:00Z"}'

### GET /attendance
Query: `employeeId` (admin/owner only; members are always scoped to themselves), `startDate`, `endDate`, `limit`.
curl -X GET "$BASE_URL/attendance?startDate=2026-12-01&endDate=2026-12-31" \
  -H "Authorization: Bearer $TOKEN"

### GET /attendance/:id
curl -X GET "$BASE_URL/attendance/YOUR_ATTENDANCE_ID" \
  -H "Authorization: Bearer $TOKEN"

### PUT /attendance/:id
Admin/owner only.
curl -X PUT "$BASE_URL/attendance/YOUR_ATTENDANCE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"checkOutAt":"2026-12-08T17:30:00Z","note":"Corrected"}'

### DELETE /attendance/:id
Admin/owner only.
curl -X DELETE "$BASE_URL/attendance/YOUR_ATTENDANCE_ID" \
  -H "Authorization: Bearer $TOKEN"

## Holidays
### POST /holidays
curl -X POST "$BASE_URL/holidays" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"date":"2024-12-25","name":"Christmas Day","companyId":"YOUR_COMPANY_ID"}'

### GET /holidays
curl -X GET "$BASE_URL/holidays" \
  -H "Authorization: Bearer $TOKEN"

### GET /holidays/:id
curl -X GET "$BASE_URL/holidays/YOUR_HOLIDAY_ID" \
  -H "Authorization: Bearer $TOKEN"

### PUT /holidays/:id
curl -X PUT "$BASE_URL/holidays/YOUR_HOLIDAY_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Holiday","companyId":"YOUR_COMPANY_ID"}'

### DELETE /holidays/:id
curl -X DELETE "$BASE_URL/holidays/YOUR_HOLIDAY_ID" \
  -H "Authorization: Bearer $TOKEN"

## Feedback Cards
### POST /feedback-cards
curl -X POST "$BASE_URL/feedback-cards" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Quarterly Review","subject":"Team Member","questions":[{"prompt":"How did it go?","type":"text"}],"companyId":"YOUR_COMPANY_ID"}'

### GET /feedback-cards
curl -X GET "$BASE_URL/feedback-cards" \
  -H "Authorization: Bearer $TOKEN"

### GET /feedback-cards/:id
curl -X GET "$BASE_URL/feedback-cards/YOUR_CARD_ID" \
  -H "Authorization: Bearer $TOKEN"

### PUT /feedback-cards/:id
curl -X PUT "$BASE_URL/feedback-cards/YOUR_CARD_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated Review Title","companyId":"YOUR_COMPANY_ID"}'

### DELETE /feedback-cards/:id
curl -X DELETE "$BASE_URL/feedback-cards/YOUR_CARD_ID" \
  -H "Authorization: Bearer $TOKEN"

## Feedback Entries
### POST /feedback-entries
curl -X POST "$BASE_URL/feedback-entries" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "cardId":"YOUR_CARD_ID",
    "type":"performance",
    "subjectType":"Employee",
    "subjectId":"YOUR_EMPLOYEE_ID",
    "subjectName":"Jane Doe",
    "authorId":"YOUR_AUTHOR_EMPLOYEE_UUID",
    "answers":[{"questionId":"q1","answer":"Great"}]
  }'

> [!NOTE]
> `authorId` is optional in the request. If omitted, the API will automatically populate it with the Employee record UUID of the authenticated user. redundant fields like `authorName` and `authorEmployeeId` are no longer stored but are returned in GET responses for convenience.

### GET /feedback-entries
curl -X GET "$BASE_URL/feedback-entries" \
  -H "Authorization: Bearer $TOKEN"

#### Response Structure
```json
{
  "id": "...",
  "cardId": "...",
  "answers": [
    {
      "questionId": "q1",
      "answer": "Consistently delivers...",
      "question": {
        "id": "q1",
        "questionId": "q1",
        "prompt": "How is their technical performance?",
        "kind": "text",
        "weight": 1.0
      }
    }
  ],
  "card": {
    "id": "...",
    "title": "Quarterly Review",
    "questions": [...] 
  }
}
```

### GET /feedback-entries/:id
curl -X GET "$BASE_URL/feedback-entries/YOUR_ENTRY_ID" \
  -H "Authorization: Bearer $TOKEN"

### PUT /feedback-entries/:id
curl -X PUT "$BASE_URL/feedback-entries/YOUR_ENTRY_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"answers":[{"questionId":"q1","answer":"Updated answer"}],"companyId":"YOUR_COMPANY_ID"}'

### DELETE /feedback-entries/:id
curl -X DELETE "$BASE_URL/feedback-entries/YOUR_ENTRY_ID" \
  -H "Authorization: Bearer $TOKEN"

## Documents
### POST /documents
curl -X POST "$BASE_URL/documents" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"employeeId":"EMP-001","name":"Passport","type":"Government ID","dataUrl":"https://example.com/passport.pdf","companyId":"YOUR_COMPANY_ID"}'

### GET /documents
curl -X GET "$BASE_URL/documents" \
  -H "Authorization: Bearer $TOKEN"

### GET /documents?employeeId=EMP-001
curl -X GET "$BASE_URL/documents?employeeId=EMP-001" \
  -H "Authorization: Bearer $TOKEN"

### GET /documents/:id
curl -X GET "$BASE_URL/documents/YOUR_DOCUMENT_ID" \
  -H "Authorization: Bearer $TOKEN"

### DELETE /documents/:id
curl -X DELETE "$BASE_URL/documents/YOUR_DOCUMENT_ID" \
  -H "Authorization: Bearer $TOKEN"

## Resource Categories
### GET /resource-categories
curl -X GET "$BASE_URL/resource-categories"

## Resource Requests
### POST /resource-requests
curl -X POST "$BASE_URL/resource-requests" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"MacBook Pro 16","category":"Hardware","description":"Need M3 Max for local ML training","goalAlignment":"Faster model iterations","priority":"high","estimatedCost":3500,"productUrl":"https://apple.com"}'

### GET /resource-requests
curl -X GET "$BASE_URL/resource-requests" \
  -H "Authorization: Bearer $TOKEN"

### GET /resource-requests/:id
curl -X GET "$BASE_URL/resource-requests/YOUR_REQUEST_ID" \
  -H "Authorization: Bearer $TOKEN"

### PUT /resource-requests/:id
curl -X PUT "$BASE_URL/resource-requests/YOUR_REQUEST_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"description":"Actually need M3 Pro instead of Max","estimatedCost":2500}'

### PATCH /resource-requests/:id/status
curl -X PATCH "$BASE_URL/resource-requests/YOUR_REQUEST_ID/status" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"approved","reviewerNote":"Approved, budget allocated for Q3."}'

### DELETE /resource-requests/:id
curl -X DELETE "$BASE_URL/resource-requests/YOUR_REQUEST_ID" \
  -H "Authorization: Bearer $TOKEN"

## Vendors
Lightweight supplier/merchant directory, scoped to the company. `companyId` is
enforced from the JWT. Deactivate vendors with `isActive:false` instead of
deleting them to preserve links from historical resources.

### POST /vendors
curl -X POST "$BASE_URL/vendors" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Apple Authorized Reseller","contactName":"Sales Desk","email":"accounts@example.com","phone":"+123456789"}'

### GET /vendors
curl -X GET "$BASE_URL/vendors" \
  -H "Authorization: Bearer $TOKEN"

### GET /vendors/:id
curl -X GET "$BASE_URL/vendors/YOUR_VENDOR_ID" \
  -H "Authorization: Bearer $TOKEN"

### PUT /vendors/:id
curl -X PUT "$BASE_URL/vendors/YOUR_VENDOR_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"phone":"+199999999","isActive":false}'

### DELETE /vendors/:id
curl -X DELETE "$BASE_URL/vendors/YOUR_VENDOR_ID" \
  -H "Authorization: Bearer $TOKEN"

## Resources
A single shared register for physical assets, subscriptions, services,
expenses, events, and reimbursements. `companyId` and `createdBy` are taken
from the JWT. `category` must be one of `GET /resource-categories`.

Field reference:
- `resourceType`: `physical_asset` | `subscription` | `service` | `expense` | `event` | `reimbursement`
- `status`: `active` | `inactive` | `maintenance` | `lost` | `retired`
- `assignmentType`: `person` | `shared` | `company` | `unassigned` | `not_applicable`
- `costType`: `one_time` | `recurring`
- `isSettled`: `false` for an employee-paid expense awaiting reimbursement
- `attachments`: `{ "files": ["<url>", ...] }` for receipts/invoices/photos
- `details`: free-form JSON (brand, model, warranty, invoice number, seats, notes)
- `resourceTemplateId`: optional reusable subscription/resource template reference. Template defaults are copied into the resource at creation time.

### POST /resources (asset assigned to an employee)
curl -X POST "$BASE_URL/resources" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"resourceType":"physical_asset","name":"MacBook Pro 14","category":"Hardware","identifier":"HUM-MBP-00124","vendorId":"YOUR_VENDOR_ID","assignmentType":"person","assignedToEmployeeId":"YOUR_EMPLOYEE_ID","costAmount":250000,"costType":"one_time","details":{"brand":"Apple","model":"M4","warrantyExpiresOn":"2027-01-14"}}'

### POST /resources (recurring subscription)
curl -X POST "$BASE_URL/resources" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"resourceType":"subscription","name":"ChatGPT","category":"Software & Subscriptions","vendorId":"YOUR_VENDOR_ID","assignmentType":"shared","costAmount":150,"costType":"recurring"}'

### POST /resources (from a template)
The template supplies name, category, vendor, price, cost type, and default details. Any explicitly provided resource fields override those defaults.
```bash
curl -X POST "$BASE_URL/resources" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"resourceTemplateId":"YOUR_TEMPLATE_ID","assignmentType":"person","assignedToEmployeeId":"YOUR_EMPLOYEE_ID","costAmount":25,"details":{"accountEmail":"employee@example.com"}}'
```

### POST /resources (fuel reimbursement paid by an employee)
curl -X POST "$BASE_URL/resources" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"resourceType":"reimbursement","name":"Fuel reimbursement","category":"Travel","assignmentType":"not_applicable","costAmount":8000,"costType":"one_time","expenseDate":"2026-07-10","paidByEmployeeId":"YOUR_EMPLOYEE_ID","isSettled":false,"attachments":{"files":["https://example.com/fuel-receipt.jpg"]}}'

### POST /resources (monthly utility / vendor bill)
curl -X POST "$BASE_URL/resources" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"resourceType":"expense","name":"Office electricity - July","category":"Utilities","vendorId":"YOUR_VENDOR_ID","assignmentType":"company","costAmount":45000,"costType":"one_time","expenseDate":"2026-07-01","attachments":{"files":["https://example.com/electricity-bill.pdf"]}}'

### GET /resources
Supports filters: `resourceType`, `status`, `assignedToEmployeeId`, `vendorId`, `limit`.
curl -X GET "$BASE_URL/resources?resourceType=physical_asset&status=active" \
  -H "Authorization: Bearer $TOKEN"

### GET /resources (all assets held by an employee)
curl -X GET "$BASE_URL/resources?assignedToEmployeeId=YOUR_EMPLOYEE_ID" \
  -H "Authorization: Bearer $TOKEN"

### GET /resources/reports/costs
Owner-only subscription cost report. Supports `resourceType`, `status`, `employeeId`, and `resourceTemplateId` filters, and returns company totals grouped by template and employee.
```bash
curl -X GET "$BASE_URL/resources/reports/costs?resourceType=subscription&status=active" \
  -H "Authorization: Bearer $TOKEN"
```

### GET /resources/:id
curl -X GET "$BASE_URL/resources/YOUR_RESOURCE_ID" \
  -H "Authorization: Bearer $TOKEN"

### PUT /resources/:id
Update fields such as status, cost, vendor, details, attachments, or settlement.
Does not change assignment (use the assignment endpoint for that).
curl -X PUT "$BASE_URL/resources/YOUR_RESOURCE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"maintenance","isSettled":true}'

### PATCH /resources/:id/assignment
Reassign or return a resource. The current assignment (if any) is appended to
`assignmentHistory` before the new one is applied. Use `assignmentType`
`unassigned` to return an item to inventory.
curl -X PATCH "$BASE_URL/resources/YOUR_RESOURCE_ID/assignment" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"assignmentType":"person","assignedToEmployeeId":"YOUR_EMPLOYEE_ID","note":"Handed over after onboarding"}'

### DELETE /resources/:id
curl -X DELETE "$BASE_URL/resources/YOUR_RESOURCE_ID" \
  -H "Authorization: Bearer $TOKEN"

## Resource Templates
Templates are company-scoped reusable defaults. Archived templates remain linked to existing resources but cannot be used for new resources.

### POST /resource-templates
```bash
curl -X POST "$BASE_URL/resource-templates" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Claude.ai","resourceType":"subscription","category":"Software & Subscriptions","defaultCostAmount":25,"defaultCostType":"recurring"}'
```

### GET /resource-templates?activeOnly=true
Returns reusable templates for the current company.

```bash
curl -X GET "$BASE_URL/resource-templates?activeOnly=true" \
  -H "Authorization: Bearer $TOKEN"
```

### GET /resource-templates/:id
Returns one template for the current company.

```bash
curl -X GET "$BASE_URL/resource-templates/YOUR_TEMPLATE_ID" \
  -H "Authorization: Bearer $TOKEN"
```

### PUT /resource-templates/:id
Updates template defaults. Existing resources retain their copied values.

```bash
curl -X PUT "$BASE_URL/resource-templates/YOUR_TEMPLATE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"defaultCostAmount":30}'
```

### DELETE /resource-templates/:id
Archives the template; it is not physically deleted.

```bash
curl -X DELETE "$BASE_URL/resource-templates/YOUR_TEMPLATE_ID" \
  -H "Authorization: Bearer $TOKEN"
```

## Public API
Public endpoints for use on external company portals. Authentication is handled via the `x-api-key` header.

### GET /public/jobs
Fetch all open jobs for a company.

```bash
curl -X GET "$BASE_URL/public/jobs" \
  -H "x-api-key: YOUR_API_KEY"
```

### GET /public/jobs?jobId=...
Fetch a specific job by its ID.

```bash
curl -X GET "$BASE_URL/public/jobs?jobId=YOUR_JOB_ID" \
  -H "x-api-key: YOUR_API_KEY"
```

### GET /public/jobs (With Filters)
Filter jobs by city, country, employment mode, type, or department.

```bash
curl -X GET "$BASE_URL/public/jobs?city=London&employmentMode=Remote&employmentType=Full-time" \
  -H "x-api-key: YOUR_API_KEY"
```

### POST /public/applicants
Submit a new application for a specific job.

```bash
curl -X POST "$BASE_URL/public/applicants" \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "jobId": "...",
    "fullName": "Jane Doe",
    "email": "jane@example.com",
    "phone": "+123456789",
    "appliedDate": "2024-01-20",
    "status": "new"
  }'
```

## OKRs
All OKR endpoints require `Authorization: Bearer <token>` and are scoped to the authenticated user's company. A cycle is a time-boxed company goal (`status`: `draft` | `active` | `archived`). Objectives belong to a cycle and are either `team` (department) or `individual` (employee); `status` is `upcoming` | `in_progress` | `completed`.

### GET /okrs/active
Returns the active cycle for the company.

```bash
curl -X GET "$BASE_URL/okrs/active" \
  -H "Authorization: Bearer $TOKEN"
```

### GET /okrs/active/board
Returns the active cycle with department team objectives, their individual objectives and rolled-up progress. Returns `null` if there is no active cycle.

```bash
curl -X GET "$BASE_URL/okrs/active/board" \
  -H "Authorization: Bearer $TOKEN"
```

### GET /okrs/cycles/:id/board
Same board for a specific cycle.

```bash
curl -X GET "$BASE_URL/okrs/cycles/YOUR_CYCLE_ID/board" \
  -H "Authorization: Bearer $TOKEN"
```

### POST /okrs/cycles
```bash
curl -X POST "$BASE_URL/okrs/cycles" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"headline":"Grow revenue 30%","description":"FY27 company goal","targetValue":30,"unit":"%","targetDate":"2027-12-31","status":"active"}'
```

### PUT /okrs/cycles/:id
Updates a cycle. Body takes the same fields as `POST /okrs/cycles`.

```bash
curl -X PUT "$BASE_URL/okrs/cycles/YOUR_CYCLE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"archived"}'
```

### POST /okrs/objectives
Fields: `cycleId`, `level` (`team` | `individual`), `parentObjectiveId`, `departmentId`, `employeeId`, `headline`, `description`, `currentValue`, `targetValue`, `unit`, `dueDate`, `status`, `keyResults[]` (`id`, `title`, `description`, `unit`, `startValue`, `currentValue`, `targetValue`, `dueDate`, `status`), `note`.

```bash
curl -X POST "$BASE_URL/okrs/objectives" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"cycleId":"YOUR_CYCLE_ID","level":"individual","parentObjectiveId":"TEAM_OBJECTIVE_ID","employeeId":"YOUR_EMPLOYEE_ID","headline":"Ship onboarding flow","targetValue":100,"unit":"%","dueDate":"2027-06-30","keyResults":[{"title":"Launch beta","startValue":0,"targetValue":100,"dueDate":"2027-03-31"}]}'
```

### PUT /okrs/objectives/:id
Updates an objective and its key results. Body takes the same fields as `POST /okrs/objectives`.

```bash
curl -X PUT "$BASE_URL/okrs/objectives/YOUR_OBJECTIVE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"currentValue":40,"status":"in_progress"}'
```

### DELETE /okrs/objectives/:id
```bash
curl -X DELETE "$BASE_URL/okrs/objectives/YOUR_OBJECTIVE_ID" \
  -H "Authorization: Bearer $TOKEN"
```

## Tasks API
All task endpoints require `Authorization: Bearer <token>` and are scoped to the authenticated user's company. Task `status` is `todo` | `in_progress` | `blocked` | `done`; `priority` is `low` | `normal` | `high` | `urgent`.

### GET /task-projects
List projects for the company, including `parentProjectId` for nested projects.

```bash
curl -X GET "$BASE_URL/task-projects" \
  -H "Authorization: Bearer $TOKEN"
```

### POST /task-projects
Create a project.

```bash
curl -X POST "$BASE_URL/task-projects" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Website refresh","description":"Q4 redesign","color":"#2563eb","parentProjectId":null}'
```

### GET /task-projects/:id
Fetch one project. The caller must be a member of the project.

```bash
curl -X GET "$BASE_URL/task-projects/YOUR_PROJECT_ID" \
  -H "Authorization: Bearer $TOKEN"
```

### PATCH /task-projects/:id
Update a project. Body accepts any of `name`, `description`, `color`, `parentProjectId`.

```bash
curl -X PATCH "$BASE_URL/task-projects/YOUR_PROJECT_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Website refresh v2"}'
```

### DELETE /task-projects/:id
Archives the project; it is not physically deleted.

```bash
curl -X DELETE "$BASE_URL/task-projects/YOUR_PROJECT_ID" \
  -H "Authorization: Bearer $TOKEN"
```

### GET /task-projects/:id/members
List the employees who are members of a project.

```bash
curl -X GET "$BASE_URL/task-projects/YOUR_PROJECT_ID/members" \
  -H "Authorization: Bearer $TOKEN"
```

### POST /task-projects/:id/members/:employeeId
Add an employee to a project.

```bash
curl -X POST "$BASE_URL/task-projects/YOUR_PROJECT_ID/members/YOUR_EMPLOYEE_ID" \
  -H "Authorization: Bearer $TOKEN"
```

### DELETE /task-projects/:id/members/:employeeId
Remove an employee from a project.

```bash
curl -X DELETE "$BASE_URL/task-projects/YOUR_PROJECT_ID/members/YOUR_EMPLOYEE_ID" \
  -H "Authorization: Bearer $TOKEN"
```

### GET /tasks?scope=my|all&projectId=...&status=...&search=...
List tasks. The response includes nested subtask summaries and JSONB comments.

```bash
curl -X GET "$BASE_URL/tasks?scope=my&status=todo" \
  -H "Authorization: Bearer $TOKEN"
```

### POST /tasks
Create a task or subtask. For a subtask, include `parentTaskId`.

```bash
curl -X POST "$BASE_URL/tasks" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"projectId":"PROJECT_UUID","parentTaskId":null,"title":"Review homepage copy","description":"Read the draft and leave useful context.","priority":"high","dueDate":"2026-10-02","labels":["Content"]}'
```

### GET /tasks/:id
Fetch one task with its subtask summaries and comments.

```bash
curl -X GET "$BASE_URL/tasks/YOUR_TASK_ID" \
  -H "Authorization: Bearer $TOKEN"
```

### PATCH /tasks/:id
Update status, priority, title, description, assignee, due date, labels, or parent task.

```bash
curl -X PATCH "$BASE_URL/tasks/YOUR_TASK_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"in_progress","assigneeId":"YOUR_EMPLOYEE_ID"}'
```

### POST /tasks/:id/comments
Add a comment to a task.

```bash
curl -X POST "$BASE_URL/tasks/YOUR_TASK_ID/comments" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"body":"Useful context"}'
```
