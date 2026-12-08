-- Hummane attendance (check-in / check-out)
-- Run in Supabase SQL Editor. Safe to re-run (idempotent).

CREATE TABLE IF NOT EXISTS attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  date date NOT NULL,
  check_in_at timestamptz NOT NULL,
  check_out_at timestamptz,
  source text NOT NULL DEFAULT 'web',
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT attendance_records_employee_date_key UNIQUE (employee_id, date),
  CONSTRAINT attendance_records_check_out_after_in CHECK (check_out_at IS NULL OR check_out_at >= check_in_at)
);

CREATE INDEX IF NOT EXISTS idx_attendance_records_company_date
  ON attendance_records (company_id, date DESC);
