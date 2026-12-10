import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("Supabase URL and secret key are required.");

const archivedIds = new Set(["ultraformer-mpt", "glass-skin-juvetox", "thera-luhilo-snow", "lemon-bottle-slimming", "botox-theratox"]);
const promos = JSON.parse(await readFile(new URL("../data/promotions-seed.json", import.meta.url), "utf8"))
  .filter((promo) => !archivedIds.has(promo.id));
if (!Array.isArray(promos) || promos.some((promo) => !promo.id || !promo.image)) {
  throw new Error("Promotion seed data is invalid.");
}

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const { data: existing, error: readError } = await db.from("promotions").select("id");
if (readError) throw new Error(`Unable to read promotions: ${readError.code || readError.message}`);
const existingIds = new Set(existing.map((row) => row.id));
const rows = promos.filter((promo) => !existingIds.has(promo.id)).map((promo) => ({
  id: promo.id,
  content: promo,
  sort_order: promos.findIndex((item) => item.id === promo.id) + 1,
  is_published: true,
}));
if (rows.length) {
  const { error: insertError } = await db.from("promotions").insert(rows);
  if (insertError) throw new Error(`Unable to seed promotions: ${insertError.code || insertError.message}`);
}
const { data: verified, error: verifyError } = await db.from("promotions").select("id").in("id", promos.map((promo) => promo.id));
if (verifyError || verified.length !== promos.length) throw new Error("Promotion seed verification failed.");
process.stdout.write(`Promotions verified: ${verified.length}; newly inserted: ${rows.length}.\n`);
