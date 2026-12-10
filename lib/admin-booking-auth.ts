import "server-only";

import { createClient } from "@supabase/supabase-js";
import { validDevelopmentSession } from "@/lib/admin-dev-access";

/** This gate remains in place until the postponed admin authentication work. */
export async function authorizeBookingAdmin(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (validDevelopmentSession(request) && url && secretKey) {
    return createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  const token = request.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9._~-]+)$/)?.[1];
  if (!token) return null;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const allowedEmails = new Set((process.env.ADMIN_EMAILS ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean));
  if (!url || !publishableKey || !secretKey || !allowedEmails.size) return null;

  const authClient = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: { user }, error } = await authClient.auth.getUser(token);
  if (error || !user?.email || !user.email_confirmed_at || !allowedEmails.has(user.email.toLowerCase())) return null;
  return createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
}
