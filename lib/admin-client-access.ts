"use client";

import { createClient } from "@supabase/supabase-js";

export async function adminRequestHeaders(): Promise<Record<string, string> | null> {
  if (process.env.NODE_ENV === "development" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")) {
    const response = await fetch("/api/admin/dev-session", { cache: "no-store" });
    if (response.ok && (await response.json() as { authenticated?: boolean }).authenticated) return {};
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const { data: { session } } = await createClient(url, key).auth.getSession();
  return session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : null;
}
