import "server-only";

import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import type { PromoCampaignSettings } from "@/types/promo";

export const INITIAL_PROMO_CAMPAIGN: PromoCampaignSettings = {
  eyebrow: "The Holiday Treat",
  headlineLine1: "Celebrate the season",
  headlineLine2: "with a little glow.",
  description: "Indulge in the beauty of the season with exclusive offers on our signature aesthetic and wellness treatments.",
  heroImage: "/images/promotions/beready-holiday-deals.jpg",
  heroImageAlt: "Aesthera Mère holiday deals",
};

export async function getPromoCampaign(): Promise<PromoCampaignSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("promotions");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase promotions configuration is missing.");
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await db.from("promotion_campaign").select("settings").eq("id", "main").single();
  if (error || !data) throw new Error(`Unable to load promotion campaign: ${error?.code || error?.message || "missing row"}`);
  return data.settings as PromoCampaignSettings;
}
