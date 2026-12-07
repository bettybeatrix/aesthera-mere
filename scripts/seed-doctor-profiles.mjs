import { createClient } from "@supabase/supabase-js";
import { doctorPageSeeds, homeDoctorSeeds } from "../data/doctor-page.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("Supabase URL and secret key are required.");

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const slugs = {
  "dr-dan": "dr-john-daniel-co",
  "dr-raine": "dr-raine",
  "dr-ian": "dr-ian",
};

const { data: existing, error: readError } = await db.from("doctor_profiles").select("id");
if (readError) throw new Error(`Unable to read doctor_profiles: ${readError.code || readError.message}`);
const existingIds = new Set(existing.map((item) => item.id));
const homeById = new Map(homeDoctorSeeds.map((doctor) => [doctor.id, doctor]));
const rows = doctorPageSeeds.filter((doctor) => !existingIds.has(doctor.id)).map((doctor, index) => ({
  home_summary: homeById.get(doctor.id)?.credentials ?? "",
  home_image: homeById.get(doctor.id)?.image === doctor.image ? "" : homeById.get(doctor.id)?.image ?? "",
  id: doctor.id,
  slug: slugs[doctor.id],
  name: doctor.name.trim(),
  short_name: doctor.shortName,
  title: doctor.title,
  tagline: doctor.tagline,
  image: doctor.image,
  biography: doctor.bio,
  expertise: doctor.expertise,
  credentials: doctor.credentials,
  affiliations: doctor.affiliations,
  weekly_schedule: [],
  schedule_verified: false,
  sort_order: index + 1,
  is_published: true,
}));

if (rows.length) {
  const { error: insertError } = await db.from("doctor_profiles").insert(rows);
  if (insertError) throw new Error(`Unable to seed doctor_profiles: ${insertError.code || insertError.message}`);
}
const { data: verified, error: verifyError } = await db.from("doctor_profiles").select("id").in("id", doctorPageSeeds.map((doctor) => doctor.id));
if (verifyError || verified.length !== doctorPageSeeds.length) throw new Error("Doctor profile seed verification failed.");
process.stdout.write(`Doctor profiles verified: ${verified.length}; newly inserted: ${rows.length}.\n`);
