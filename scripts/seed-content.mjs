import { createClient } from "@supabase/supabase-js";
import seed from "../data/content-seed.json" with { type: "json" };

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("Supabase configuration is missing.");
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const { data: existing, error: readError } = await db.from("site_content").select("id");
if (readError) throw new Error(`Unable to inspect website content: ${readError.message}`);
const ids = new Set(existing.map((row) => row.id));
const missing = seed.flatMap((item, index) => ids.has(item.id) ? [] : [{
  id: item.id, category: item.category, title: item.title, body: item.body,
  status: item.status, faq_category: item.faqCategory ?? null, sort_order: index,
}]);
if (missing.length) {
  const { error } = await db.from("site_content").insert(missing);
  if (error) throw new Error(`Unable to seed website content: ${error.message}`);
}
console.log(`Website content ready: ${existing.length + missing.length} entries, ${missing.length} inserted.`);
