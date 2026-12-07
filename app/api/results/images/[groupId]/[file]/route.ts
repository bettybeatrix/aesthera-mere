import { createClient } from "@supabase/supabase-js";

type Params = { params: Promise<{ groupId: string; file: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { groupId, file } = await params;
  if (!/^[a-z0-9][a-z0-9-]{1,99}$/.test(groupId) || !/^[a-zA-Z0-9-]+\.(?:jpg|png|webp)$/.test(file)) {
    return new Response(null, { status: 404 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return new Response(null, { status: 503 });

  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: row, error } = await db.from("treatment_results")
    .select("photos").eq("id", groupId).eq("is_published", true).maybeSingle();
  if (error) return new Response(null, { status: 503 });
  const imagePath = `/api/results/images/${groupId}/${file}`;
  if (!Array.isArray(row?.photos) || !row.photos.some((photo: Record<string, unknown>) =>
    photo.before === imagePath || photo.after === imagePath)) {
    return new Response(null, { status: 404 });
  }

  const { data: image, error: imageError } = await db.storage.from("result-images").download(`${groupId}/${file}`);
  if (imageError || !image) return new Response(null, { status: 404 });
  const extension = file.slice(file.lastIndexOf(".") + 1);
  const type = extension === "jpg" ? "image/jpeg" : extension === "png" ? "image/png" : "image/webp";
  return new Response(image.stream(), {
    headers: {
      "Content-Type": type,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
