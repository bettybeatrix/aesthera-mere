import "server-only";

import { createClient } from "@supabase/supabase-js";
import { io } from "next/cache";
import type { TestimonialRecord } from "@/types/testimonial";

export const testimonialColumns = "id,quote,name,detail,rating,status,is_featured,sort_order";

export type TestimonialRow = {
  id: string;
  quote: string;
  name: string;
  detail: string;
  rating: number | null;
  status: TestimonialRecord["status"];
  is_featured: boolean;
  sort_order: number;
};

export function asTestimonial(row: TestimonialRow): TestimonialRecord {
  return {
    id: row.id,
    quote: row.quote,
    name: row.name,
    detail: row.detail,
    ...(row.rating === null ? {} : { rating: row.rating }),
    status: row.status,
    isFeatured: row.is_featured,
  };
}

export async function getTestimonials(): Promise<TestimonialRecord[]> {
  await io();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase testimonial configuration is missing.");
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await db.from("testimonials").select(testimonialColumns)
    .eq("is_published", true).order("sort_order").order("id");
  if (error) throw new Error(`Unable to load testimonials: ${error.code || error.message}`);
  return (data as TestimonialRow[]).map(asTestimonial);
}
