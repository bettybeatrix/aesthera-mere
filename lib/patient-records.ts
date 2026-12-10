export const PATIENT_STATUSES = ["Active", "New", "Inactive"] as const;
export type PatientStatus = (typeof PATIENT_STATUSES)[number];

export type PatientRecord = {
  id: string;
  name: string;
  phone: string;
  email: string;
  birthday: string | null;
  status: PatientStatus;
  source: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type PatientAppointmentLink = {
  appointmentId: string;
  patientId: string;
};

export type PatientInput = {
  name: string;
  phone: string;
  email: string;
  birthday: string | null;
  status: PatientStatus;
  source: string;
  notes: string;
  appointmentIds: string[];
};

export const PATIENT_COLUMNS = "id,name,phone,email,birthday,status,source,notes,created_at,updated_at";
export const PATIENT_ID_PATTERN = /^PAT-[A-Z0-9]{4,6}$/;
export const APPOINTMENT_ID_PATTERN = /^APT-[A-Z0-9-]{3,40}$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export function isPatientStatus(value: unknown): value is PatientStatus {
  return typeof value === "string" && PATIENT_STATUSES.some((status) => status === value);
}

export function parsePatientInput(value: unknown): PatientInput | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  if (
    typeof input.name !== "string" || !input.name.trim() || input.name.length > 160 ||
    typeof input.phone !== "string" || input.phone.length > 32 ||
    typeof input.email !== "string" || input.email.length > 254 ||
    (input.email !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) ||
    !(input.birthday === null || typeof input.birthday === "string" && datePattern.test(input.birthday)) ||
    !isPatientStatus(input.status) ||
    typeof input.source !== "string" || input.source.length > 80 ||
    typeof input.notes !== "string" || input.notes.length > 2000 ||
    !Array.isArray(input.appointmentIds) || input.appointmentIds.length > 100 ||
    !input.appointmentIds.every((id) => typeof id === "string" && APPOINTMENT_ID_PATTERN.test(id))
  ) return null;

  return {
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim().toLowerCase(),
    birthday: input.birthday,
    status: input.status,
    source: input.source.trim(),
    notes: input.notes.trim(),
    appointmentIds: [...new Set(input.appointmentIds)],
  };
}

export function asPatientRecord(row: {
  id: string;
  name: string;
  phone: string;
  email: string;
  birthday: string | null;
  status: PatientStatus;
  source: string;
  notes: string;
  created_at: string;
  updated_at: string;
}): PatientRecord {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    birthday: row.birthday,
    status: row.status,
    source: row.source,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
