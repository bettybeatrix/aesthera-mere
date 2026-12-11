import "server-only";
import { createClient } from "@supabase/supabase-js";

export type OverviewAppointment = { id: string; date: string; time: string; client: string; treatment: string; doctor: string; status: "Confirmed" | "Completed"; patientId: string; updatedAt: string };
export type OverviewDatabaseData = { appointments: OverviewAppointment[]; pendingToday: number; bookedPatientsThisMonth: number; weeklyCounts: Array<{ date: string; count: number }>; treatments: { total: number; available: number; categories: number }; patients: { registered: number }; promotions: { active: number }; results: { published: number } };

function emptyData(): OverviewDatabaseData { return { appointments: [], pendingToday: 0, bookedPatientsThisMonth: 0, weeklyCounts: [], treatments: { total: 0, available: 0, categories: 0 }, patients: { registered: 0 }, promotions: { active: 0 }, results: { published: 0 } }; }
function manilaDateKey(date: Date) { return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit" }).format(date); }
function manilaBounds(day: string) { const start = new Date(day + "T00:00:00+08:00"); return { start: start.toISOString(), end: new Date(start.getTime() + 86400000).toISOString() }; }
function manilaTime(value: string) { return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(value)); }

export async function getOverviewDatabaseData(): Promise<OverviewDatabaseData> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) throw new Error("Overview database configuration is missing.");
  const db = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
  const today = manilaDateKey(new Date());
  const { start: todayStart, end: tomorrowStart } = manilaBounds(today);
  const monthStart = new Date(today.slice(0, 7) + "-01T00:00:00+08:00").toISOString();
  const noon = new Date(today + "T12:00:00+08:00");
  const mondayOffset = (noon.getUTCDay() + 6) % 7;
  const monday = new Date(noon.getTime() - mondayOffset * 86400000);
  const weekDates = Array.from({ length: 7 }, (_, index) => manilaDateKey(new Date(monday.getTime() + index * 86400000)));
  const weekStart = manilaBounds(weekDates[0]).start;
  const [todayResult, pendingResult, monthResult, monthLinksResult, weekResult, treatmentTotal, availableTreatments, treatmentRows, patientTotal, promotionTotal, resultTotal] = await Promise.all([
    db.from("appointments").select("id,booking_request_id,starts_at,status,updated_at,booking_requests(first_name,last_name,treatment),doctor_profiles(name)").gte("starts_at", todayStart).lt("starts_at", tomorrowStart).in("status", ["confirmed", "completed"]).order("starts_at", { ascending: true }).limit(1000),
    db.from("booking_requests").select("id", { count: "exact", head: true }).eq("preferred_date", today).eq("status", "pending"),
    db.from("appointments").select("id").gte("starts_at", monthStart).lt("starts_at", tomorrowStart).in("status", ["confirmed", "completed"]).limit(10000),
    db.from("patient_appointment_links").select("appointment_id,patient_id").limit(10000),
    db.from("appointments").select("starts_at").gte("starts_at", weekStart).lt("starts_at", tomorrowStart).in("status", ["confirmed", "completed"]).limit(10000),
    db.from("treatments").select("id", { count: "exact", head: true }).eq("is_deleted", false),
    db.from("treatments").select("id", { count: "exact", head: true }).eq("is_deleted", false).eq("is_available", true),
    db.from("treatments").select("content").eq("is_deleted", false),
    db.from("patients").select("id", { count: "exact", head: true }),
    db.from("promotions").select("id", { count: "exact", head: true }).eq("is_published", true),
    db.from("treatment_results").select("id", { count: "exact", head: true }).eq("is_published", true),
  ]);
  const queryResults = [todayResult, pendingResult, monthResult, monthLinksResult, weekResult, treatmentTotal, availableTreatments, treatmentRows, patientTotal, promotionTotal, resultTotal];
  const failedQuery = queryResults.find((result) => result.error);
  if (failedQuery?.error) throw new Error(`Overview database query failed: ${failedQuery.error.code || "unknown database error"}`);
  const appointments = (todayResult.data ?? []).map((row: any) => ({
    id: row.id, date: manilaDateKey(new Date(row.starts_at)), time: manilaTime(row.starts_at),
    client: [row.booking_requests?.first_name, row.booking_requests?.last_name].filter(Boolean).join(" ") || "Patient not linked",
    treatment: row.booking_requests?.treatment || "Not specified", doctor: row.doctor_profiles?.name || "Not assigned",
    status: row.status === "completed" ? "Completed" as const : "Confirmed" as const, patientId: row.booking_request_id, updatedAt: row.updated_at,
  }));
  const weekly = new Map(weekDates.map((date) => [date, 0]));
  for (const row of weekResult.data ?? []) { const date = manilaDateKey(new Date(row.starts_at)); weekly.set(date, (weekly.get(date) ?? 0) + 1); }
  const monthAppointmentIds = new Set((monthResult.data ?? []).map((row) => row.id));
  const bookedPatientIds = new Set((monthLinksResult.data ?? [])
    .filter((link) => monthAppointmentIds.has(link.appointment_id))
    .map((link) => link.patient_id));
  const categories = new Set((treatmentRows.data ?? []).map((row: any) => row.content?.categorySlug).filter((value: unknown): value is string => typeof value === "string" && value.length > 0));
  return {
    appointments,
    pendingToday: pendingResult.count ?? 0,
    bookedPatientsThisMonth: bookedPatientIds.size,
    weeklyCounts: weekDates.map((date) => ({ date, count: weekly.get(date) ?? 0 })),
    treatments: { total: treatmentTotal.count ?? 0, available: availableTreatments.count ?? 0, categories: categories.size },
    patients: { registered: patientTotal.count ?? 0 },
    promotions: { active: promotionTotal.count ?? 0 },
    results: { published: resultTotal.count ?? 0 },
  };
}