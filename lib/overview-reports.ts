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
    weekly: ReportBreakdownItem[]; byTreatment: ReportBreakdownItem[]; byDoctor: ReportBreakdownItem[]; byType: ReportBreakdownItem[];
  };
  treatments: { total: number; available: number; unavailable: number };
  doctors: { total: number; published: number };
  patients: { total: null; source: "pending-patient-module" };
  appointments: { total: null; source: "pending-appointments-module" };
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
    bookingRequests: { total: 0, pending: 0, confirmed: 0, completed: 0, cancelled: 0, today: 0, weekly: [], byTreatment: [], byDoctor: [], byType: [] },
    treatments: { total: 0, available: 0, unavailable: 0 },
    doctors: { total: 0, published: 0 },
    patients: { total: null, source: "pending-patient-module" },
    appointments: { total: null, source: "pending-appointments-module" },
  };
}

/** Read-only, server-only aggregate queries. No patient names or contact details are selected. */
export async function getOverviewReportData(): Promise<OverviewReportData> {
  const db = database();
  if (!db) return emptyOverviewReportData();
  const today = dateKey(new Date());
  const weekStart = daysAgo(6, today);
  const [bookingTotal, pending, confirmed, completed, cancelled, todayCount, todayRows, todayAppointmentRows, weekResult,
    treatmentTotal, availableTreatments, unavailableTreatments, doctorTotal, publishedDoctors] = await Promise.all([
    db.from("booking_requests").select("id", { count: "exact", head: true }),
    db.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    db.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "confirmed"),
    db.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "completed"),
    db.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "cancelled"),
    db.from("booking_requests").select("id", { count: "exact", head: true }).eq("preferred_date", today),
    db.from("booking_requests").select("id,preferred_date,preferred_time,appointment_type,treatment,preferred_doctor,status")
      .eq("preferred_date", today).order("preferred_time", { ascending: true }).limit(100),
    db.from("booking_requests").select("id,first_name,last_name,preferred_date,preferred_time,appointment_type,treatment,preferred_doctor,status")
      .eq("preferred_date", today).eq("status", "confirmed").order("preferred_time", { ascending: true }).limit(100),
    db.from("booking_requests").select("preferred_date,treatment,preferred_doctor,appointment_type")
      .gte("preferred_date", weekStart).lte("preferred_date", today).limit(5000),
    db.from("treatments").select("id", { count: "exact", head: true }).eq("is_deleted", false),
    db.from("treatments").select("id", { count: "exact", head: true }).eq("is_deleted", false).eq("is_available", true),
    db.from("treatments").select("id", { count: "exact", head: true }).eq("is_deleted", false).eq("is_available", false),
    db.from("doctor_profiles").select("id", { count: "exact", head: true }),
    db.from("doctor_profiles").select("id", { count: "exact", head: true }).eq("is_published", true),
  ]);
  const failed = [bookingTotal, pending, confirmed, completed, cancelled, todayCount, todayRows, todayAppointmentRows, weekResult,
    treatmentTotal, availableTreatments, unavailableTreatments, doctorTotal, publishedDoctors].find((result) => result.error);
  if (failed?.error) throw new Error("Unable to load Overview reporting data.");

  const rows = weekResult.data ?? [];
  const weekly = new Map<string, number>();
  for (let offset = 6; offset >= 0; offset -= 1) weekly.set(daysAgo(offset, today), 0);
  for (const row of rows) weekly.set(row.preferred_date, (weekly.get(row.preferred_date) ?? 0) + 1);

  return {
    sourceAvailable: true,
    todayAppointments: (todayAppointmentRows.data ?? []).map((row) => ({
      id: row.id, date: row.preferred_date, time: row.preferred_time, appointmentType: row.appointment_type,
      treatment: row.treatment ?? "Not specified", doctor: row.preferred_doctor ?? "Not specified",
      status: statusLabel(row.status), client: [row.first_name, row.last_name].filter(Boolean).join(" "),
    })),
    todayRequests: (todayRows.data ?? []).map((row) => ({
      id: row.id, date: row.preferred_date, time: row.preferred_time, appointmentType: row.appointment_type,
      treatment: row.treatment ?? "Not specified", doctor: row.preferred_doctor ?? "Not specified",
      status: statusLabel(row.status),
    })),
    bookingRequests: {
      total: bookingTotal.count ?? 0, pending: pending.count ?? 0, confirmed: confirmed.count ?? 0,
      completed: completed.count ?? 0, cancelled: cancelled.count ?? 0, today: todayCount.count ?? 0,
      weekly: [...weekly.entries()].map(([label, count]) => ({ label, count })),
      byTreatment: breakdown(rows.map((row) => row.treatment ?? "")),
      byDoctor: breakdown(rows.map((row) => row.preferred_doctor ?? "")),
      byType: breakdown(rows.map((row) => row.appointment_type ?? "")),
    },
    treatments: { total: treatmentTotal.count ?? 0, available: availableTreatments.count ?? 0, unavailable: unavailableTreatments.count ?? 0 },
    doctors: { total: doctorTotal.count ?? 0, published: publishedDoctors.count ?? 0 },
    patients: { total: null, source: "pending-patient-module" },
    appointments: { total: null, source: "pending-appointments-module" },
  };
}

/** Privacy-minimized records for client-side date filters and exports. */
export async function getReportBookings(): Promise<{ sourceAvailable: boolean; bookings: ReportBooking[] }> {
  const db = database();
  if (!db) return { sourceAvailable: false, bookings: [] };
  const pageSize = 1000;
  const bookings: ReportBooking[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await db.from("booking_requests")
      .select("id,preferred_date,preferred_time,appointment_type,treatment,preferred_doctor,status")
      .order("preferred_date", { ascending: false }).order("preferred_time", { ascending: false })
      .range(from, from + pageSize - 1);
    if (error) throw new Error("Unable to load report booking data.");
    const rows = data ?? [];
    bookings.push(...rows.map((row) => ({
      id: row.id, date: row.preferred_date, time: row.preferred_time, appointmentType: row.appointment_type,
      treatment: row.treatment ?? "Not specified", doctor: row.preferred_doctor ?? "Not specified",
      status: statusLabel(row.status),
    })));
    if (rows.length < pageSize) break;
  }
  return { sourceAvailable: true, bookings };
}
