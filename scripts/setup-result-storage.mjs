import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("Supabase configuration is missing.");

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const bucket = "result-images";
const { data: buckets, error: listError } = await db.storage.listBuckets();
if (listError) throw new Error(`Unable to inspect storage buckets: ${listError.message}`);

if (!buckets.some((item) => item.id === bucket)) {
  const { error } = await db.storage.createBucket(bucket, {
    public: false,
    fileSizeLimit: 5 * 1024 * 1024,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
  });
  if (error) throw new Error(`Unable to create result image bucket: ${error.message}`);
}

const { data: verified, error: verifyError } = await db.storage.getBucket(bucket);
if (verifyError || !verified) throw new Error(`Unable to verify result image bucket: ${verifyError?.message ?? "not found"}`);
if (verified.public) throw new Error("Result image bucket must be private.");
console.log(`Result image bucket verified: ${verified.id}; public: ${verified.public}.`);
