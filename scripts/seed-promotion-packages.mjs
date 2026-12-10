import { createClient } from "@supabase/supabase-js";
import { holidayMenu } from "../app/promos/holidayMenu.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("Supabase configuration is missing.");
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const { data, error } = await db.from("promotion_packages").select("id").eq("id", "main").maybeSingle();
if (error) throw error;
if (data) {
  console.log("Promotion packages already seeded; existing edits preserved.");
} else {
  const menu = holidayMenu.map((category) => ({
    ...category,
    collections: category.collections.map((collection) => ({
      ...collection,
      rows: collection.rows.filter((row) => row.offerPrice !== undefined && row.includedSessions !== undefined),
    })).filter((collection) => collection.rows.length > 0),
  })).filter((category) => category.collections.length > 0);
  const { error: insertError } = await db.from("promotion_packages").insert({ id: "main", menu });
  if (insertError) throw insertError;
  console.log(`Promotion packages seeded: ${menu.length} public categories.`);
}
