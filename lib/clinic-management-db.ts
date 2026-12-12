import "server-only";

import { createClient } from "@supabase/supabase-js";
import { io } from "next/cache";
import { emptyBookingRules, parseClinicBookingRules } from "@/lib/clinic-booking-rules";
import { emptyPublication, type Publication, type PublicationCopy, type PublicationId } from "@/lib/site-publications";

export function clinicManagementDatabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase is not configured.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function missingTable(error: { code: string }) {
  return error.code === "42P01" || error.code === "PGRST205";
}

export async function readClinicBookingRules(db = clinicManagementDatabase(), allowMissing = true) {
  const { data, error } = await db.from("clinic_booking_rules").select("settings,revision").eq("id", "booking").maybeSingle();
  if (error && (!allowMissing || !missingTable(error))) throw error;
  if (!data) return { settings: emptyBookingRules, revision: 0 };
  const settings = parseClinicBookingRules(data.settings);
  if (!settings) throw new Error("Invalid active booking settings.");
  return { settings, revision: data.revision as number };
}

export async function readPublication(db: ReturnType<typeof clinicManagementDatabase>, id: PublicationId) {
  const { data, error } = await db.from("site_publications").select("draft,published,visibility,revision").eq("id", id).maybeSingle();
  if (error) throw error;
  return (data as Publication | null) ?? emptyPublication;
}

export async function readPublicPublications(ids: PublicationId[]) {
  await io();
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) return new Map<PublicationId, { visibility: Publication["visibility"]; published: PublicationCopy | null }>();
  const { data, error } = await clinicManagementDatabase().from("site_publications")
    .select("id,published,visibility").in("id", ids);
  if (error && !missingTable(error)) throw error;
  return new Map((data ?? []).map((row) => [row.id as PublicationId, {
    visibility: row.visibility as Publication["visibility"],
    published: row.published as PublicationCopy | null,
  }]));
}
