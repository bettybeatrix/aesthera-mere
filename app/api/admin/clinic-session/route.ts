import { isSameClinicOrigin } from "@/lib/clinic-request-origin";
import { isClinicPolicySuperadmin } from "@/lib/clinic-superadmin";
import { createClient } from "@/utils/supabase/server";

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const reply = (body: object, status: number) => Response.json(body, { status, headers });

export async function POST(request: Request) {
  if (!isSameClinicOrigin(request)) return reply({ error: "Open this page on Betty Preview and try signing in again." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return reply({ error: "Expected a sign-in form." }, 415);
  }
  if (!process.env.SUPERADMIN_EMAILS?.trim() || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return reply({ error: "Super Admin sign-in is unavailable in this environment." }, 503);
  }

  let credentials: { email?: unknown; password?: unknown } | null;
  try {
    const body = await request.text();
    if (body.length > 4096) return reply({ error: "The sign-in form is too large." }, 413);
    credentials = JSON.parse(body);
  } catch {
    return reply({ error: "The sign-in form could not be read." }, 400);
  }
  const email = typeof credentials?.email === "string" ? credentials.email.trim().toLowerCase() : "";
  const password = credentials?.password;
  if (!email || email.length > 254 || typeof password !== "string" || !password || password.length > 1024) {
    return reply({ error: "Enter your email and test-account password." }, 400);
  }

  try {
    const client = await createClient();
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error?.status === 429) return reply({ error: "Too many sign-in attempts. Wait a few minutes and try again." }, 429);
    if (error?.code === "email_not_confirmed") return reply({ error: "Accept the Betty Preview invitation first." }, 401);
    if (error?.code === "invalid_credentials") return reply({ error: "That email and test-account password did not match." }, 401);
    if (error || !data.session) return reply({ error: "Sign-in is temporarily unavailable. Try again in a moment." }, 503);
    if (!isClinicPolicySuperadmin(data.user)) {
      await client.auth.signOut({ scope: "local" });
      return reply({ error: "This account has no Super Admin editing access on this preview." }, 403);
    }

    return reply({ signedIn: true }, 200);
  } catch {
    return reply({ error: "Sign-in is temporarily unavailable. Try again in a moment." }, 503);
  }
}
