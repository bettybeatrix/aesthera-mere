import "server-only";

import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import type { MenuCategory } from "@/app/promos/holidayMenu";

export async function getPromotionPackages(): Promise<MenuCategory[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("promotions");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase promotions configuration is missing.");
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await db.from("promotion_packages").select("menu").eq("id", "main").single();
  if (error || !data) throw new Error(`Unable to load promotion packages: ${error?.code || error?.message || "missing row"}`);
  return data.menu as MenuCategory[];
}
