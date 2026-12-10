import { createClient } from "@supabase/supabase-js";
import { treatmentCategories } from "../data/treatments.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("Supabase environment variables are missing.");

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const rows = treatmentCategories.flatMap((category, categoryIndex) => category.groups.flatMap((group, groupIndex) =>
  group.treatments.map((treatment, treatmentIndex) => ({
    id: `${category.slug}-${group.slug}-${treatment.slug}`,
    content: { ...treatment, categorySlug: category.slug, categoryName: category.name, groupSlug: group.slug, groupName: group.title },
    is_available: true,
    sort_order: categoryIndex * 1000 + groupIndex * 100 + treatmentIndex,
  }))));

const { data: existing, error: readError } = await db.from("treatments").select("id");
if (readError) throw readError;
const ids = new Set(existing.map((row) => row.id));
const missing = rows.filter((row) => !ids.has(row.id));
for (let offset = 0; offset < missing.length; offset += 25) {
  const { error } = await db.from("treatments").insert(missing.slice(offset, offset + 25));
  if (error) throw error;
}
console.log(`Treatment records: ${rows.length}; inserted: ${missing.length}; unchanged: ${rows.length - missing.length}`);
