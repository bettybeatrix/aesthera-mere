import "server-only";

import type { User } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";

export function isClinicPolicyEmail(email: string) {
  const emails = new Set((process.env.SUPERADMIN_EMAILS ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean));
  return emails.has(email.toLowerCase());
}

export function isClinicPolicySuperadmin(user: User | null) {
  return Boolean(user?.email_confirmed_at && user.email && isClinicPolicyEmail(user.email));
}

export async function canManageClinicPolicies() {
  if (!process.env.SUPERADMIN_EMAILS?.trim() || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return false;
  const client = await createClient();
  const { data: { user }, error } = await client.auth.getUser();
  return !error && isClinicPolicySuperadmin(user);
}
