import "server-only";

import { createClient } from "@supabase/supabase-js";
import { authorizeBookingAdmin } from "@/lib/admin-booking-auth";
import { APPOINTMENT_COLUMNS } from "@/lib/admin-scheduling";

const headers = { "Cache-Control": "no-store, private", "X-Content-Type-Options": "nosniff" };
const fail = (message: string, status: number) => Response.json({ error: message }, { status, headers });
const allowedSources = new Set(["Walk-in", "Phone", "Facebook", "Instagram", "Website"]);

function validText(value: unknown, max: number, required = false): value is string {
  return typeof value === "string" && value.trim().length <= max && (!required || value.trim().length > 0);
}
function manilaDateTime(date: string, time: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const value = new Date(date + "T" + time + ":00+08:00");
  if (!Number.isFinite(value.getTime()) || value.toISOString().slice(0, 10) !== new Date(date + "T00:00:00+08:00").toISOString().slice(0, 10)) return null;
  return value;
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return fail("Request not allowed.", 403);
  try {
    const db = await authorizeBookingAdmin(request);
    if (!db) return fail("Unauthorized. Sign in with an authorized admin account.", 401);
    if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return fail("Expected JSON.", 415);
    if (Number(request.headers.get("content-length") || 0) > 5000) return fail("Request is too large.", 413);
    const body = await request.json() as Record<string, unknown>;
    const { client, treatment, date, time, doctor, type, consultationType, source, phone, email, note } = body ?? {};
    if (!validText(client, 160, true) || !validText(treatment, 160, true) ||
      !validText(date, 10, true) || !validText(time, 5, true) || !validText(doctor, 100, true) ||
      (type !== "Treatment" && type !== "Consultation") ||
      (type === "Consultation" && consultationType !== "in-clinic" && consultationType !== "online") ||
      (type === "Treatment" && consultationType !== undefined && consultationType !== "") ||
      !validText(source, 40, true) || !allowedSources.has(source) ||
      !validText(phone ?? "", 32) || !validText(email ?? "", 254) || !validText(note ?? "", 2000)) {
      return fail("Invalid appointment details.", 400);
    }
    const starts = manilaDateTime(date, time);
    if (!starts) return fail("Invalid appointment date or time.", 400);
    const ends = new Date(starts.getTime() + 60 * 60 * 1000);
    if (starts.getTime() <= Date.now()) return fail("Choose a future appointment time.", 400);

    const { data: doctors, error: doctorError } = await db.from("doctor_profiles")
      .select("id,name").eq("is_published", true);
    if (doctorError) return fail("Unable to validate the selected doctor.", 503);
    const selectedDoctor = (doctors ?? []).find((item) => item.name === doctor);
    if (!selectedDoctor && doctor !== "Non-doctor") return fail("The selected doctor is not available.", 400);

    const normalizedEmail = typeof email === "string" ? email.trim() : "";
    const normalizedPhone = typeof phone === "string" ? phone.trim() : "";
    const { data: requestRow, error: insertError } = await db.from("booking_requests").insert({
      first_name: client.trim(),
      last_name: "",
      phone: normalizedPhone,
      email: normalizedEmail,
      preferred_date: date,
      preferred_time: time,
      appointment_type: type === "Consultation" ? "consultation" : "treatment",
      consultation_type: type === "Consultation" ? consultationType : null,
      treatment: treatment.trim(),
      preferred_doctor: doctor,
      notes: typeof note === "string" ? note.trim() : "",
      privacy_accepted_at: new Date().toISOString(),
      status: "pending",
    }).select("id,status,updated_at").single();
    if (insertError || !requestRow) return fail("Unable to save the booking request.", 503);

    const { data: saved, error: scheduleError } = await db.rpc("admin_schedule_appointment", {
      p_request_id: requestRow.id,
      p_doctor_id: selectedDoctor?.id ?? null,
      p_starts_at: starts.toISOString(),
      p_ends_at: ends.toISOString(),
      p_expected_request_status: "pending",
      p_expected_updated_at: requestRow.updated_at ?? null,
    });
    if (scheduleError) {
      // Keep the valid request pending so the clinic can reschedule it from Appointments.
      const message = scheduleError.code === "23P01" ? "That doctor already has an appointment at this time."
        : scheduleError.message === "Doctor is on recorded leave" || scheduleError.message === "Doctor is not scheduled that day" ||
          scheduleError.message === "Outside verified doctor hours" ? scheduleError.message
        : "The booking request was saved, but the appointment could not be scheduled. Review it in Appointments.";
      return fail(message, 409);
    }
    const appointmentRow = Array.isArray(saved) ? saved[0] : saved;
    if (!appointmentRow?.id) return fail("The booking request was saved, but the scheduled appointment could not be retrieved.", 503);
    const { data: appointment, error: readError } = await db.from("appointments")
      .select(APPOINTMENT_COLUMNS).eq("id", appointmentRow.id).single();
    if (readError || !appointment) return fail("The appointment was saved. Refresh the dashboard to view it.", 503);
    return Response.json({ appointment }, { status: 201, headers });
  } catch {
    return fail("Unable to process the appointment. Check the submitted details and try again.", 400);
  }
}
