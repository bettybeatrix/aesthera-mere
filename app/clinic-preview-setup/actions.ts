"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { canManageClinicPolicies } from "@/lib/clinic-superadmin";

export async function setPreviewPassword(_message: string, form: FormData) {
  if (process.env.VERCEL_ENV !== "preview" || process.env.AESTHERA_ISOLATED_PREVIEW !== "true") {
    return "Test account setup is unavailable here.";
  }

  const password = form.get("password");
  if (typeof password !== "string" || password.length < 12 || new TextEncoder().encode(password).length > 72) {
    return "Use a password with at least 12 characters and at most 72 bytes.";
  }

  if (!await canManageClinicPolicies()) {
    return "This account is not authorized to manage the clinic preview.";
  }

  const client = await createClient();
  const { error } = await client.auth.updateUser({ password });
  if (error) return "Unable to set the password. Try a different password.";

  redirect("/superadmin/content");
}
