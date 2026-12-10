import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("Supabase environment variables are missing.");
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const bucket = "treatment-images";
const { data, error } = await db.storage.getBucket(bucket);
if (error && !/not found/i.test(error.message)) throw error;
if (!data) {
  const result = await db.storage.createBucket(bucket, {
    public: true,
    fileSizeLimit: 5 * 1024 * 1024,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
  });
  if (result.error) throw result.error;
}
console.log(`Storage bucket ready: ${bucket}`);
