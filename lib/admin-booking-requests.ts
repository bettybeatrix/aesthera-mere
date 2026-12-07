export const BOOKING_STATUSES = ["pending", "confirmed", "completed", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export type WebsiteBookingRequest = {
  id: string;
  created_at: string;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  preferred_date: string;
  preferred_time: string;
  appointment_type: "consultation" | "treatment";
  consultation_type: "in-clinic" | "online" | null;
  treatment: string | null;
  preferred_doctor: string | null;
  notes: string;
  status: BookingStatus;
};

export const BOOKING_REQUEST_COLUMNS = "id,created_at,first_name,last_name,phone,email,preferred_date,preferred_time,appointment_type,consultation_type,treatment,preferred_doctor,notes,status";

export function isBookingStatus(value: unknown): value is BookingStatus {
  return typeof value === "string" && BOOKING_STATUSES.some((status) => status === value);
}

export function parseStatusChange(value: unknown): BookingStatus | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const keys = Object.keys(value);
  if (keys.length !== 1 || keys[0] !== "status") return null;
  return isBookingStatus((value as { status?: unknown }).status) ? (value as { status: BookingStatus }).status : null;
}
