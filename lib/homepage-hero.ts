import "server-only";

import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { isHomepageHeroSettings } from "@/data/homepage-hero";
import type { HomepageHeroSettings } from "@/types/homepage-hero";

export async function getHomepageHero(): Promise<HomepageHeroSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("homepage-hero");

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase homepage hero configuration is missing.");

  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await db.from("homepage_hero").select("settings").eq("id", "main").single();
  if (error || !data || !isHomepageHeroSettings(data.settings)) {
    throw new Error(`Unable to load homepage hero: ${error?.code || error?.message || "invalid settings"}`);
  }
  return data.settings;
}
