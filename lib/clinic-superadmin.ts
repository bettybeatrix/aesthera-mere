import "server-only";

import { createClient } from "@/utils/supabase/server";

export async function canManageClinicPolicies() {
  const emails = new Set((process.env.SUPERADMIN_EMAILS ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean));
  if (!emails.size || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return false;
  const client = await createClient();
  const { data: { user }, error } = await client.auth.getUser();
  return !error && Boolean(user?.email_confirmed_at && user.email && emails.has(user.email.toLowerCase()));
}
