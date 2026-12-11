import "server-only";

import { createClient } from "@supabase/supabase-js";

export type ReportBreakdownItem = { label: string; count: number };
export type ReportBooking = {
  id: string;
  date: string;
  time: string;
  appointmentType: string;
  treatment: string;
  doctor: string;
  status: "Pending" | "Confirmed" | "Completed" | "Cancelled" | "Other";
};

export type OverviewReportData = {
  sourceAvailable: boolean;
  todayRequests: ReportBooking[];
  todayAppointments: Array<ReportBooking & { client: string }>;
  bookingRequests: {
    total: number; pending: number; confirmed: number; completed: number; cancelled: number; today: number;
    weekly: ReportBreakdownItem[]; weeklyAppointments: ReportBreakdownItem[]; byTreatment: ReportBreakdownItem[]; byDoctor: ReportBreakdownItem[]; byType: ReportBreakdownItem[];
  };
  treatments: { total: number; available: number; unavailable: number };
  doctors: { total: number; published: number };
  treatmentResults: { total: number; published: number };
  patients: { total: number; source: "patients" };
  appointments: { total: number; today: number; confirmed: number; completed: number; cancelled: number; source: "appointments" };
};

function database() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function dateKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(date);
}
function daysAgo(days: number, today: string) {
  const [year, month, day] = today.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day - days)).toISOString().slice(0, 10);
}
function manilaDayBounds(day: string) {
  const start = new Date(`${day}T00:00:00+08:00`);
  const end = new Date(start.getTime() + 86400000);
  return { start: start.toISOString(), end: end.toISOString() };
}
function statusLabel(value: string): ReportBooking["status"] {
  const normalized = value.trim().toLowerCase();
  if (normalized === "pending") return "Pending";
  if (normalized === "confirmed") return "Confirmed";
  if (normalized === "completed") return "Completed";
  if (normalized === "cancelled" || normalized === "canceled") return "Cancelled";
  return "Other";
}
function breakdown(values: string[]): ReportBreakdownItem[] {
  const counts = new Map<string, number>();
  for (const value of values) {
    const label = value.trim() || "Not specified";
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts.entries()].map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}
export function emptyOverviewReportData(): OverviewReportData {
  return {
    sourceAvailable: false,
    todayRequests: [],
    todayAppointments: [],
    bookingRequests: { total: 0, pending: 0, confirmed: 0, completed: 0, cancelled: 0, today: 0, weekly: [], weeklyAppointments: [], byTreatment: [], byDoctor: [], byType: [] },
    treatments: { total: 0, available: 0, unavailable: 0 },
    doctors: { total: 0, published: 0 },
    treatmentResults: { total: 0, published: 0 },
    patients: { total: 0, source: "patients" },
    appointments: { total: 0, today: 0, confirmed: 0, completed: 0, cancelled: 0, source: "appointments" },
  };
}

function mapAppointment(row: any): ReportBooking & { client: string } {
  const booking = row.booking_requests;
  const doctor = row.doctor_profiles;
  return {
    id: row.id,
    date: dateKey(new Date(row.starts_at)),
    time: new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).format(new Date(row.starts_at)),
    appointmentType: booking?.appointment_type ?? "Not specified",
    treatment: booking?.treatment ?? "Not specified",
    doctor: doctor?.name ?? "Not assigned",
    status: statusLabel(row.status),
    client: [booking?.first_name, booking?.last_name].filter(Boolean).join(" ") || "Patient not linked",
  };
}

/** Server-only, read-only reporting queries. Appointment and patient figures use their own tables. */
export async function getOverviewReportData(): Promise<OverviewReportData> {
  const db = database();
  if (!db) return emptyOverviewReportData();
  const today = dateKey(new Date());
  const weekStart = daysAgo(6, today);
  const { start: todayStart, end: tomorrowStart } = manilaDayBounds(today);

  const [
    bookingTotal, pending, confirmedRequests, completedRequests, cancelledRequests, todayRequestCount, todayRows, weekResult,
    treatmentTotal, availableTreatments, unavailableTreatments, doctorTotal, publishedDoctors,
    patientTotal, appointmentTotal, todayAppointmentRows, confirmedAppointments, completedAppointments, cancelledAppointments, appointmentWeekRows, resultTotal, publishedResults,
  ] = await Promise.all([
    db.from("booking_requests").select("id", { count: "exact", head: true }),
    db.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    db.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "confirmed"),
    db.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "completed"),
    db.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "cancelled"),
    db.from("booking_requests").select("id", { count: "exact", head: true }).eq("preferred_date", today),
    db.from("booking_requests").select("id,preferred_date,preferred_time,appointment_type,treatment,preferred_doctor,status")
      .eq("preferred_date", today).order("preferred_time", { ascending: true }).limit(100),
    db.from("booking_requests").select("preferred_date,treatment,preferred_doctor,appointment_type")
      .gte("preferred_date", weekStart).lte("preferred_date", today).limit(5000),
    db.from("treatments").select("id", { count: "exact", head: true }).eq("is_deleted", false),
    db.from("treatments").select("id", { count: "exact", head: true }).eq("is_deleted", false).eq("is_available", true),
    db.from("treatments").select("id", { count: "exact", head: true }).eq("is_deleted", false).eq("is_available", false),
    db.from("doctor_profiles").select("id", { count: "exact", head: true }),
    db.from("doctor_profiles").select("id", { count: "exact", head: true }).eq("is_published", true),
    db.from("patients").select("id", { count: "exact", head: true }),
    db.from("appointments").select("id", { count: "exact", head: true }),
    db.from("appointments").select("id,starts_at,status,booking_requests!appointments_booking_request_id_fkey(first_name,last_name,appointment_type,treatment),doctor_profiles!appointments_doctor_id_fkey(name)")
      .gte("starts_at", todayStart).lt("starts_at", tomorrowStart).order("starts_at", { ascending: true }).limit(100),
    db.from("appointments").select("id", { count: "exact", head: true }).eq("status", "confirmed"),
    db.from("appointments").select("id", { count: "exact", head: true }).eq("status", "completed"),
    db.from("appointments").select("id", { count: "exact", head: true }).eq("status", "cancelled"),
    db.from("appointments").select("starts_at,booking_requests!appointments_booking_request_id_fkey(appointment_type,treatment),doctor_profiles!appointments_doctor_id_fkey(name)")
      .gte("starts_at", new Date(`${weekStart}T00:00:00+08:00`).toISOString())
      .lt("starts_at", tomorrowStart).eq("status", "confirmed").limit(5000),
    db.from("treatment_results").select("id", { count: "exact", head: true }),
    db.from("treatment_results").select("id", { count: "exact", head: true }).eq("is_published", true),
  ]);

  const failed = [bookingTotal, pending, confirmedRequests, completedRequests, cancelledRequests, todayRequestCount, todayRows, weekResult,
    treatmentTotal, availableTreatments, unavailableTreatments, doctorTotal, publishedDoctors, patientTotal, appointmentTotal,
    todayAppointmentRows, confirmedAppointments, completedAppointments, cancelledAppointments, appointmentWeekRows, resultTotal, publishedResults].find((result) => result.error);
  if (failed?.error) throw new Error("Unable to load Overview reporting data.");

  const requestRows = weekResult.data ?? [];
  const weekly = new Map<string, number>();
  for (let offset = 6; offset >= 0; offset -= 1) weekly.set(daysAgo(offset, today), 0);
  for (const row of requestRows) weekly.set(row.preferred_date, (weekly.get(row.preferred_date) ?? 0) + 1);
  const appointmentWeekly = new Map<string, number>();
  for (let offset = 6; offset >= 0; offset -= 1) appointmentWeekly.set(daysAgo(offset, today), 0);
  for (const row of appointmentWeekRows.data ?? []) {
    const day = dateKey(new Date(row.starts_at));
    appointmentWeekly.set(day, (appointmentWeekly.get(day) ?? 0) + 1);
  }

  return {
    sourceAvailable: true,
    todayRequests: (todayRows.data ?? []).map((row) => ({
      id: row.id, date: row.preferred_date, time: row.preferred_time, appointmentType: row.appointment_type,
      treatment: row.treatment ?? "Not specified", doctor: row.preferred_doctor ?? "Not specified",
      status: statusLabel(row.status),
    })),
    todayAppointments: (todayAppointmentRows.data ?? []).map(mapAppointment),
    bookingRequests: {
      total: bookingTotal.count ?? 0, pending: pending.count ?? 0, confirmed: confirmedRequests.count ?? 0,
      completed: completedRequests.count ?? 0, cancelled: cancelledRequests.count ?? 0, today: todayRequestCount.count ?? 0,
      weekly: [...weekly.entries()].map(([label, count]) => ({ label, count })),
      weeklyAppointments: [...appointmentWeekly.entries()].map(([label, count]) => ({ label, count })),
      byTreatment: breakdown(requestRows.map((row) => row.treatment ?? "")),
      byDoctor: breakdown(requestRows.map((row) => row.preferred_doctor ?? "")),
      byType: breakdown(requestRows.map((row) => row.appointment_type ?? "")),
    },
    treatments: { total: treatmentTotal.count ?? 0, available: availableTreatments.count ?? 0, unavailable: unavailableTreatments.count ?? 0 },
    doctors: { total: doctorTotal.count ?? 0, published: publishedDoctors.count ?? 0 },
    treatmentResults: { total: resultTotal.count ?? 0, published: publishedResults.count ?? 0 },
    patients: { total: patientTotal.count ?? 0, source: "patients" },
    appointments: {
      total: appointmentTotal.count ?? 0,
      today: (todayAppointmentRows.data ?? []).length,
      confirmed: confirmedAppointments.count ?? 0,
      completed: completedAppointments.count ?? 0,
      cancelled: cancelledAppointments.count ?? 0,
      source: "appointments",
    },
  };
}

/** Date-filtered report records are actual appointments joined to their booking and doctor records. */
export async function getReportBookings(): Promise<{ sourceAvailable: boolean; bookings: ReportBooking[] }> {
  const db = database();
  if (!db) return { sourceAvailable: false, bookings: [] };
  const pageSize = 1000;
  const bookings: ReportBooking[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await db.from("appointments")
      .select("id,starts_at,status,booking_requests!appointments_booking_request_id_fkey(appointment_type,treatment),doctor_profiles!appointments_doctor_id_fkey(name)")
      .order("starts_at", { ascending: false })
      .range(from, from + pageSize - 1);
    if (error) throw new Error("Unable to load appointment report data.");
    const rows = data ?? [];
    bookings.push(...rows.map((row) => {
      const mapped = mapAppointment(row);
      return {
        id: mapped.id,
        date: mapped.date,
        time: mapped.time,
        appointmentType: mapped.appointmentType,
        treatment: mapped.treatment,
        doctor: mapped.doctor,
        status: mapped.status,
      };
    }));
    if (rows.length < pageSize) break;
  }
  return { sourceAvailable: true, bookings };
}
