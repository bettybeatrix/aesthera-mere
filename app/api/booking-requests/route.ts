import { isSameClinicOrigin } from "@/lib/clinic-request-origin";
import { clinicManagementDatabase, readPublicPublications } from "@/lib/clinic-management-db";
import { minimumNoticeError } from "@/lib/clinic-booking-rules";
import { getBookingTerms } from "@/lib/public-booking-terms";
import { parseBookingRequest } from "@/lib/booking-request";

const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
const error = (message: string, status: number) => Response.json({ error: message }, { status, headers });

const unavailable = "Booking is temporarily unavailable. Please contact the clinic directly.";

async function privacyUnavailable() {
  return (await readPublicPublications(["privacy-policy"])).get("privacy-policy")?.visibility === "unpublished";
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const type = params.get("type");
  const treatment = params.get("treatment")?.trim().replace(/ +/g, " ") || null;
  if ((type !== "consultation" && type !== "treatment") || (type === "treatment" && (!treatment || treatment.length > 160))) {
    return error("Please select an appointment type and treatment.", 400);
  }
  try {
    const db = clinicManagementDatabase();
    const [terms, noPrivacyPolicy] = await Promise.all([getBookingTerms(db, type, treatment), privacyUnavailable()]);
    if (noPrivacyPolicy) return error(unavailable, 503);
    return Response.json({ terms }, { headers });
  } catch {
    return error(unavailable, 503);
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if ((origin && !isSameClinicOrigin(request)) || request.headers.get("sec-fetch-site") === "cross-site") {
    return error("Request not allowed.", 403);
  }
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return error("Expected JSON.", 415);
  if (Number(request.headers.get("content-length") || 0) > 5000) return error("Request is too large.", 413);
  let raw: string;
  try { raw = await request.text(); } catch { return error("Unable to read request.", 400); }
  if (raw.length > 5000) return error("Request is too large.", 413);
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return error("Invalid JSON.", 400); }
  const booking = parseBookingRequest(body);
  if (!booking) return error("Please check your booking details and try again.", 400);

  try {
    const supabase = clinicManagementDatabase();
    const [terms, noPrivacyPolicy] = await Promise.all([
      getBookingTerms(supabase, booking.appointmentType, booking.treatment),
      privacyUnavailable(),
    ]);
    if (noPrivacyPolicy) return error(unavailable, 503);
    const noticeError = minimumNoticeError(booking.date, booking.time, terms.minimumNoticeHours);
    if (noticeError) return error(noticeError, 422);
    const acceptedVersion = (body as { termsVersion?: unknown }).termsVersion;
    if (terms.version && acceptedVersion !== terms.version) {
      return Response.json({ error: "Please review the current clinic booking terms before sending your request.", terms }, { status: 409, headers });
    }
    const { data, error: insertError } = await supabase.from("booking_requests").insert({
      first_name: booking.firstName, last_name: booking.lastName,
      phone: booking.phone, email: booking.email, preferred_date: booking.date,
      preferred_time: booking.time, appointment_type: booking.appointmentType,
      consultation_type: booking.consultationType, treatment: booking.treatment,
      preferred_doctor: booking.doctor, notes: booking.notes,
      privacy_accepted_at: new Date().toISOString(),
      ...(terms.version ? { booking_terms: terms } : {}),
    }).select("id").single();
    if (insertError || !data) return error("We could not save your request. Please try again or contact the clinic.", 503);
    return Response.json({ id: data.id }, { status: 201, headers });
  } catch {
    return error("We could not save your request. Please try again or contact the clinic.", 503);
  }
}
