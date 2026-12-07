import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

const origin = process.env.LOCAL_SITE_ORIGIN ?? "http://localhost:3000";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("Supabase configuration is missing.");

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const groupId = "ultraformer-01";
const photoIndex = 1;
const { data: original, error: readError } = await db.from("treatment_results")
  .select("title,photos,source_pages,label_evidence")
  .eq("id", groupId).single();
if (readError || !original) throw new Error(`Unable to load verification result: ${readError?.message}`);
const image = await readFile(new URL("../public/images/results/photos/ultraformer-01-before.webp", import.meta.url));
let uploadedPath;

try {
  const response = await fetch(`${origin}/api/admin/results`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify({
      groupId,
      photoIndex,
      entry: {
        title: original.title,
        view: original.photos[photoIndex].view,
        before: `data:image/webp;base64,${image.toString("base64")}`,
        after: original.photos[photoIndex].after,
      },
    }),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(`Local editor returned ${response.status}: ${body.error}`);
  const saved = body.result;
  if (saved.photos.length !== original.photos.length || saved.photos[0].before !== original.photos[0].before ||
      saved.sourcePages.join() !== original.source_pages.join() || saved.labelEvidence !== original.label_evidence) {
    throw new Error("Editing one comparison changed another comparison.");
  }
  const imagePath = saved.photos[photoIndex].before;
  if (!imagePath.startsWith(`/api/results/images/${groupId}/`)) throw new Error("Photo was not stored behind the checked image route.");
  uploadedPath = imagePath.replace("/api/results/images/", "");

  const [photoResponse, optimizedResponse, forbiddenResponse, publicResponse, adminResponse] = await Promise.all([
    fetch(`${origin}${imagePath}`),
    fetch(`${origin}/_next/image?url=${encodeURIComponent(imagePath)}&w=640&q=90`),
    fetch(`${origin}/api/results/images/${groupId}/unreferenced.webp`),
    fetch(`${origin}/results`),
    fetch(`${origin}/admin/results`),
  ]);
  if (!photoResponse.ok || photoResponse.headers.get("content-type") !== "image/webp") {
    throw new Error(`Published photo delivery failed: ${photoResponse.status}`);
  }
  if (!optimizedResponse.ok || !optimizedResponse.headers.get("content-type")?.startsWith("image/")) {
    throw new Error(`Results gallery image optimization failed: ${optimizedResponse.status}`);
  }
  if (forbiddenResponse.status !== 404) throw new Error("An unreferenced private photo was served.");
  if (!publicResponse.ok || !(await publicResponse.text()).includes(imagePath)) {
    throw new Error("Public Results gallery did not render the saved photo.");
  }
  if (!adminResponse.ok || !(await adminResponse.text()).includes("ultraformer-01")) {
    throw new Error("Admin Results page did not render the result.");
  }
  console.log("Verified local photo save, grouped result preservation, checked image delivery, and public/admin rendering.");
} finally {
  const { error: restoreError } = await db.from("treatment_results").update(original).eq("id", groupId);
  if (restoreError) throw new Error(`Unable to restore verification result: ${restoreError.message}`);
  if (uploadedPath) {
    const { error: removeError } = await db.storage.from("result-images").remove([uploadedPath]);
    if (removeError) throw new Error(`Unable to remove verification image: ${removeError.message}`);
  }
  console.log("Verification data restored and image removed.");
}

const { data: stacked, error: stackedError } = await db.from("treatment_results")
  .select("title,photos").eq("id", "botox-forehead").single();
if (stackedError || !stacked) throw new Error(`Unable to check stacked result: ${stackedError?.message}`);
const stackedResponse = await fetch(`${origin}/api/admin/results`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Origin: origin },
  body: JSON.stringify({
    groupId: "botox-forehead",
    photoIndex: 0,
    entry: { title: stacked.title, view: stacked.photos[0].view,
      before: stacked.photos[0].before, after: stacked.photos[0].after },
  }),
});
const stackedBody = await stackedResponse.json();
if (!stackedResponse.ok || stackedBody.result?.photos?.[0]?.layout !== "stacked") {
  throw new Error("Editing a stacked result did not preserve its display layout.");
}
console.log("Verified existing stacked comparison layout is preserved.");
