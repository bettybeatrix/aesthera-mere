/** Current prototype records. These contracts do not imply a database connection. */
export type AppointmentStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";
export type ReportAppointmentStatus = AppointmentStatus | "No-show" | "Other";
export type AppointmentType = "Consultation" | "Treatment";

export type AppointmentCore = {
  id: string;
  patientId?: string;
  date?: string;
  time: string;
  client: string;
  treatment: string;
  doctor: string;
  status: AppointmentStatus;
};

export type AppointmentRecord = AppointmentCore & {
  date: string;
  type: AppointmentType;
  source: string;
  phone: string;
  email: string;
  note: string;
  consultationType?: "in-clinic" | "online";
  endTime?: string;
};

export type PatientStatus = "Active" | "New" | "Inactive";
export type PatientRecord = {
  id: string;
  name: string;
  initials: string;
  phone: string;
  email: string;
  birthday: string;
  firstVisit: string;
  lastVisit: string;
  visits: number;
  status: PatientStatus;
  source: string;
  treatment: string;
  doctor: string;
  notes: string;
};

export type VisitRecord = {
  date: string;
  treatment: string;
  doctor: string;
  bookingId?: string;
};

export const APPOINTMENT_STATUSES: readonly AppointmentStatus[] = [
  "Pending", "Confirmed", "Completed", "Cancelled",
];

