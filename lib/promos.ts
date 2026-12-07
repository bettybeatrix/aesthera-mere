import "server-only";

import { createClient } from "@supabase/supabase-js";
import { io } from "next/cache";
import type { PromoCard, PricingTable } from "@/types/promo";
import { isPublicPromoOnDate } from "@/lib/promo-visibility";

const MOCK_PRICING_TABLES: PricingTable[] = [
  {
    id: "premium-facials",
    title: "Aesthera Premium Facials (5 + 1 Package)",
    subtitle: "Every package includes 6 total sessions (Buy 5, Get 1 FREE)",
    packageType: "5+1",
    rows: [
      { name: "Aqua Reset Facial", regular: 1980, promo: 1280, package: 6400, effective: 1066 },
      { name: "Oxy Radiance Facial", regular: 2280, promo: 1580, package: 7900, effective: 1316 },
      { name: "Carbon Laser Facial", regular: 2480, promo: 1580, package: 7900, effective: 1316 },
      { name: "Korean Skin Reset Facial", regular: 2480, promo: 1680, package: 8400, effective: 1400 },
      { name: "Korean Acne Clarity Facial", regular: 2980, promo: 1880, package: 9400, effective: 1566 },
    ],
  },
  {
    id: "elite-facials",
    title: "Aesthera Elite Facials (5 + 1 Package)",
    subtitle: "Elevated multi-technology fusion and Korean specialized care",
    packageType: "5+1",
    rows: [
      { name: "Korean Whitening Facial", regular: 3880, promo: 2880, package: 14400, effective: 2400 },
      { name: "Korean Age Defy Facial", regular: 3880, promo: 2880, package: 14400, effective: 2400 },
      { name: "Aqua Reset Fusion", regular: 3980, promo: 2580, package: 12900, effective: 2150 },
      { name: "Oxy Radiance Fusion", regular: 3980, promo: 2780, package: 13900, effective: 2316 },
    ],
  },
  {
    id: "hero-drips",
    title: "Aesthera Hero Drips (10 + 2 Package Pass)",
    subtitle: "Buy 10 infusions, get 2 FREE (12 total infusions)",
    packageType: "10+2",
    rows: [
      { name: "Harmonia's Push (Balance & Vitality)", regular: 1990, promo: 1190, package: 11900, effective: 991 },
      { name: "Helen's Drip (Trio Radiance)", regular: 2990, promo: 1890, package: 18900, effective: 1575 },
      { name: "Achilles' Drip (Myers Cocktail & Energy)", regular: 3480, promo: 1990, package: 19900, effective: 1658 },
    ],
  },
  {
    id: "divine-drips",
    title: "Aesthera Divine Drips (5 + 1 Package Pass)",
    subtitle: "Premium formulations for immunity, slimming, whitening, and performance",
    packageType: "5+1",
    rows: [
      { name: "Aphrodite Drip (Whitening + Anti-Aging)", regular: 3990, promo: 2990, package: 14950, effective: 2491 },
      { name: "Poseidon Drip (Immunity Booster + Anti-Aging)", regular: 3490, promo: 2990, package: 14950, effective: 2491 },
      { name: "Artemis Drip (Slimming + Metabolism)", regular: 4490, promo: 3290, package: 16450, effective: 2741 },
      { name: "Apollo Drip (Repair + Cellular Glow)", regular: 3490, promo: 2290, package: 11450, effective: 1908 },
      { name: "Zeus (Energy + Peak Performance)", regular: 5990, promo: 3990, package: 19950, effective: 3325 },
    ],
  },
];

export async function getPromos(): Promise<PromoCard[]> {
  const promos = await getAllPromos();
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

export async function getPricingTables(): Promise<PricingTable[]> {
  return MOCK_PRICING_TABLES;
}


/** Return every promotion for Admin management, including inactive offers. */
export async function getAllPromos(): Promise<PromoCard[]> {
  await io();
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
