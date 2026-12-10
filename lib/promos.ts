import "server-only";

import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag, io } from "next/cache";
import type { PromoCard } from "@/types/promo";
import { isPublicPromoOnDate } from "@/lib/promo-visibility";

export async function getPromos(): Promise<PromoCard[]> {
  const promos = await getAllPromos();
  await io();
  // The Philippines uses UTC+08:00 year-round. Build the local calendar
  // date directly to avoid relying on Intl locale formatting during prerender.
  const manilaNow = new Date(Date.now() + 8 * 60 * 60 * 1000);
  const todayInManila = manilaNow.toISOString().slice(0, 10);

  return promos
    .filter((promo) => isPublicPromoOnDate(promo, todayInManila))
    .sort(
      (a, b) =>
        new Date(b.publishedAt ?? 0).getTime() -
        new Date(a.publishedAt ?? 0).getTime()
    );
}

/** Return every promotion for Admin management, including inactive offers. */
export async function getAllPromos(): Promise<PromoCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("promotions");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase promotions configuration is missing.");

  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await db.from("promotions")
    .select("id,content")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });
  if (error) throw new Error(`Unable to load promotions: ${error.code || error.message}`);
  return data.map((row) => ({ ...(row.content as PromoCard), id: row.id }));
}
