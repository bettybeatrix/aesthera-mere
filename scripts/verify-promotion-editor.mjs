import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

const origin = process.env.LOCAL_SITE_ORIGIN ?? "http://localhost:3000";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("Supabase configuration is missing.");

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const seed = JSON.parse(await readFile(new URL("../data/promotions-seed.json", import.meta.url), "utf8"));
const photo = await readFile(new URL("../public/images/promotions/wellness-shot-holiday.jpg", import.meta.url));
const id = `promo-local-verification-${Date.now()}`;
const base = { ...seed[0], id, title: "Local verification offer", publishedAt: "2099-01-01T00:00:00.000Z", isActive: false };
let uploadedPath;

async function save(promo) {
  const response = await fetch(`${origin}/api/admin/promotions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify({ promo }),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(`Local editor returned ${response.status}: ${body.error}`);
  return body.promo;
}

try {
  const created = await save({ ...base, image: `data:image/jpeg;base64,${photo.toString("base64")}` });
  if (!created.image.startsWith(`${url.replace(/\/$/, "")}/storage/v1/object/public/promotion-images/`)) {
    throw new Error("Image was not uploaded to the promotion bucket.");
  }
  uploadedPath = decodeURIComponent(new URL(created.image).pathname.split("/promotion-images/")[1]);

  const imageResponse = await fetch(created.image);
  if (!imageResponse.ok || imageResponse.headers.get("content-type")?.split(";")[0] !== "image/jpeg") {
    throw new Error(`Uploaded image is not publicly readable (${imageResponse.status}).`);
  }

  const edited = await save({ ...created, subtitle: "Database edit verified" });
  const { data: row, error } = await db.from("promotions").select("content").eq("id", id).single();
  if (error || row?.content?.subtitle !== edited.subtitle || row.content.image !== created.image) {
    throw new Error(`Edited card did not persist in Supabase: ${error?.message ?? "content mismatch"}`);
  }

  const adminResponse = await fetch(`${origin}/admin/promotions`);
  if (!adminResponse.ok || !(await adminResponse.text()).includes("Local verification offer")) {
    throw new Error("Admin page did not render the saved promotion.");
  }
  console.log("Verified local create, edit, image upload, public image read, and admin rendering.");
} finally {
  const { error: rowError } = await db.from("promotions").delete().eq("id", id);
  if (rowError) throw new Error(`Unable to remove verification row: ${rowError.message}`);
  if (uploadedPath) {
    const { error: imageError } = await db.storage.from("promotion-images").remove([uploadedPath]);
    if (imageError) throw new Error(`Unable to remove verification image: ${imageError.message}`);
  }
  console.log("Verification data removed.");
}
