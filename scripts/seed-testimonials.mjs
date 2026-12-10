import { createClient } from "@supabase/supabase-js";
import seed from "../data/testimonials-seed.json" with { type: "json" };

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("Supabase configuration is missing.");
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const { data: existing, error: readError } = await db.from("testimonials").select("id");
if (readError) throw new Error(`Unable to inspect testimonials: ${readError.message}`);
const ids = new Set(existing.map((row) => row.id));
const missing = seed.flatMap((item, index) => ids.has(item.id) ? [] : [{
  id: item.id, quote: item.quote, name: item.name, detail: item.detail,
  rating: item.rating ?? null, status: item.status, is_featured: item.isFeatured,
  sort_order: index,
}]);
if (missing.length) {
  const { error } = await db.from("testimonials").insert(missing);
  if (error) throw new Error(`Unable to seed testimonials: ${error.message}`);
}
console.log(`Testimonials ready: ${existing.length + missing.length} records, ${missing.length} inserted.`);
