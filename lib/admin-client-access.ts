"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export async function adminRequestHeaders(): Promise<Record<string, string> | null> {
  const supabase = createSupabaseBrowserClient();
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error || !session?.access_token) return null;
  return { Authorization: `Bearer ${session.access_token}` };
}
