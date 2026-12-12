import { createClient } from "@supabase/supabase-js";
import { isSameClinicOrigin } from "@/lib/clinic-request-origin";
import { isClinicPolicyEmail } from "@/lib/clinic-superadmin";

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const reply = (message: string, status: number) => Response.json({ message }, { status, headers });
const sent = "If this email has Super Admin access, a reset link will arrive in its inbox.";
const unavailable = "The reset email could not be sent. Try again in a moment.";

export async function POST(request: Request) {
  if (process.env.VERCEL_ENV !== "preview" || process.env.AESTHERA_ISOLATED_PREVIEW !== "true") {
    return reply("Test-account password recovery is available on Betty Preview.", 404);
  }
  if (!isSameClinicOrigin(request)) return reply("Open the editor in Betty Preview and try again.", 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return reply("Enter your Super Admin email.", 415);
  }

  let email: string;
  try {
    const body = await request.text();
    if (body.length > 1024) return reply("The reset request is too large.", 413);
    const value: { email?: unknown } | null = JSON.parse(body);
    email = typeof value?.email === "string" ? value.email.trim().toLowerCase() : "";
  } catch {
    return reply("Enter your Super Admin email.", 400);
  }

  if (!email || email.length > 254) return reply("Enter your Super Admin email.", 400);
  if (!isClinicPolicyEmail(email)) return reply(sent, 200);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return reply(unavailable, 503);

  try {
    // Supabase uses the isolated project's Site URL, which points to the stable preview setup page.
    const client = createClient(url, key, { auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false } });
    const { error } = await client.auth.resetPasswordForEmail(email);
    if (error?.status === 429) return reply("Wait a few minutes before requesting another reset link.", 429);
    if (error) return reply(unavailable, 503);
    return reply(sent, 200);
  } catch {
    return reply(unavailable, 503);
  }
}
