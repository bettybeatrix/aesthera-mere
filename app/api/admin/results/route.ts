import { createClient } from "@supabase/supabase-js";
import type { AdminTreatmentResult } from "@/types/admin-result";
import type { ResultPhoto } from "@/data/results";

const bucket = "result-images";
const headers = { "Cache-Control": "no-store, private", "X-Content-Type-Options": "nosniff" };
const fail = (message: string, status: number) => Response.json({ error: message }, { status, headers });

function isLocalEditorRequest(request: Request) {
  if (process.env.NODE_ENV !== "development") return false;
  const url = new URL(request.url);
  return (url.hostname === "localhost" || url.hostname === "127.0.0.1") &&
    request.headers.get("origin") === url.origin;
}

function database() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

type ResultEntry = {
  title: string;
  view: string;
  before: string;
  after: string;
  sourcePages: number[];
  labelEvidence: string;
  layout: "side-by-side" | "stacked";
  permissionReference: string;
};

function validEntry(value: unknown): value is ResultEntry {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return typeof item.title === "string" && item.title.trim().length > 0 && item.title.length <= 180 &&
    typeof item.view === "string" && item.view.trim().length > 0 && item.view.length <= 120 &&
    typeof item.before === "string" && item.before.length > 0 &&
    typeof item.after === "string" && item.after.length > 0 &&
    Array.isArray(item.sourcePages) && item.sourcePages.length <= 100 &&
    item.sourcePages.every((page) => Number.isInteger(page) && page > 0) &&
    typeof item.labelEvidence === "string" && item.labelEvidence.length <= 2000 &&
    (item.layout === "side-by-side" || item.layout === "stacked") &&
    typeof item.permissionReference === "string" && item.permissionReference.length <= 500;
}

function decodeImage(dataUrl: string) {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) return null;
  const bytes = Buffer.from(match[2], "base64");
  if (!bytes.length || bytes.length > 5 * 1024 * 1024) return null;
  const mime = match[1];
  const valid = mime === "image/png" ? bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")) :
    mime === "image/jpeg" ? bytes.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex")) :
    bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
  return valid ? { bytes, mime, extension: mime === "image/jpeg" ? "jpg" : mime === "image/png" ? "png" : "webp" } : null;
}

function asAdminResult(row: Record<string, unknown>): AdminTreatmentResult {
  return {
    id: row.id as string,
    title: row.title as string,
    photos: row.photos as ResultPhoto[],
    sourcePages: row.source_pages as number[],
    labelEvidence: row.label_evidence as string,
    permissionReferences: row.permission_references as string[],
  };
}

export async function POST(request: Request) {
  if (!isLocalEditorRequest(request)) return fail("Live result editing is available only on the local development site until admin access is added.", 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return fail("Expected JSON.", 415);
  if (Number(request.headers.get("content-length") || 0) > 15 * 1024 * 1024) return fail("Result is too large.", 413);
  const db = database();
  if (!db) return fail("Supabase is not configured.", 503);
  const client = db;
  const uploaded: string[] = [];
  try {
    const body = await request.text();
    if (body.length > 15 * 1024 * 1024) return fail("Result is too large.", 413);
    const { groupId, photoIndex, entry }: { groupId?: unknown; photoIndex?: unknown; entry: unknown } = JSON.parse(body);
    if (!validEntry(entry)) return fail("Invalid result details.", 400);
    const editing = groupId !== undefined;
    if (editing && (typeof groupId !== "string" || !/^[a-z0-9][a-z0-9-]{1,99}$/.test(groupId) || !Number.isInteger(photoIndex) || (photoIndex as number) < 0)) {
      return fail("Invalid result selection.", 400);
    }
    const id = editing ? groupId as string : `admin-${crypto.randomUUID()}`;
    let previous: Record<string, unknown> | null = null;
    if (editing) {
      const { data, error } = await db.from("treatment_results")
        .select("id,title,photos,source_pages,label_evidence,permission_references")
        .eq("id", id).eq("is_published", true).maybeSingle();
      if (error) return fail("Unable to load the result.", 503);
      if (!data || !Array.isArray(data.photos) || (photoIndex as number) >= data.photos.length) return fail("Result no longer exists.", 404);
      previous = data;
    }

    const hasNewPhoto = entry.before.startsWith("data:") || entry.after.startsWith("data:");
    if ((!editing || hasNewPhoto) && !entry.permissionReference.trim()) {
      return fail("Add the patient photo permission reference before saving photos.", 400);
    }

    const imageBase = "/api/results/images/";
    async function photoUrl(value: string, side: "before" | "after") {
      if (!value.startsWith("data:")) {
        if (value.startsWith("/images/results/photos/") || value.startsWith(imageBase)) return value;
        throw new Error("Invalid result image path.");
      }
      const image = decodeImage(value);
      if (!image) throw new Error("Choose a JPG, PNG, or WebP image under 5 MB.");
      const path = `${id}/${crypto.randomUUID()}-${side}.${image.extension}`;
      const { error } = await client.storage.from(bucket).upload(path, image.bytes, { contentType: image.mime, upsert: false });
      if (error) throw new Error("Unable to upload the result image.");
      uploaded.push(path);
      return `${imageBase}${path}`;
    }

    const photo: ResultPhoto = {
      before: await photoUrl(entry.before, "before"),
      after: await photoUrl(entry.after, "after"),
      view: entry.view.trim(),
      ...(entry.layout === "stacked" ? { layout: "stacked" as const } : {}),
    };
    const photos = editing ? [...(previous?.photos as ResultPhoto[])] : [];
    const previousReferences = Array.isArray(previous?.permission_references)
      ? previous.permission_references as unknown[] : [];
    const references = editing
      ? photos.map((_, index) => typeof previousReferences[index] === "string" ? previousReferences[index] as string : "")
      : [];
    if (editing) {
      photos[photoIndex as number] = photo;
      references[photoIndex as number] = entry.permissionReference.trim();
    } else {
      photos.push(photo);
      references.push(entry.permissionReference.trim());
    }
    const values = {
      title: entry.title.trim(),
      photos,
      source_pages: entry.sourcePages,
      label_evidence: entry.labelEvidence.trim(),
      permission_references: references,
      updated_at: new Date().toISOString(),
    };
    let saved: Record<string, unknown> | null = null;
    if (editing) {
      const { data, error } = await db.from("treatment_results").update(values)
        .eq("id", id).eq("is_published", true)
        .select("id,title,photos,source_pages,label_evidence,permission_references").single();
      if (error) throw new Error("Unable to save the result.");
      saved = data;
    } else {
      const { data: last, error: orderError } = await db.from("treatment_results")
        .select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
      if (orderError) throw new Error("Unable to save the result.");
      const { data, error } = await db.from("treatment_results")
        .insert({ id, ...values, sort_order: (last?.sort_order ?? 0) + 1 })
        .select("id,title,photos,source_pages,label_evidence,permission_references").single();
      if (error) throw new Error("Unable to save the result.");
      saved = data;
    }
    return Response.json({ result: asAdminResult(saved as Record<string, unknown>) }, { headers });
  } catch (error) {
    if (uploaded.length) await db.storage.from(bucket).remove(uploaded);
    return fail(error instanceof Error ? error.message : "Unable to save the result.", 503);
  }
}

export async function DELETE(request: Request) {
  if (!isLocalEditorRequest(request)) return fail("Live result editing is available only on the local development site until admin access is added.", 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return fail("Expected JSON.", 415);
  const db = database();
  if (!db) return fail("Supabase is not configured.", 503);
  try {
    const { groupId, photoIndex }: { groupId: unknown; photoIndex: unknown } = await request.json();
    if (typeof groupId !== "string" || !/^[a-z0-9][a-z0-9-]{1,99}$/.test(groupId) || !Number.isInteger(photoIndex) || (photoIndex as number) < 0) {
      return fail("Invalid result selection.", 400);
    }
    const { data: row, error: readError } = await db.from("treatment_results")
      .select("id,title,photos,source_pages,label_evidence,permission_references")
      .eq("id", groupId).eq("is_published", true).maybeSingle();
    if (readError) return fail("Unable to load the result.", 503);
    if (!row || !Array.isArray(row.photos) || (photoIndex as number) >= row.photos.length) return fail("Result no longer exists.", 404);
    const photos = [...row.photos];
    const references = Array.isArray(row.permission_references) ? [...row.permission_references] : [];
    photos.splice(photoIndex as number, 1);
    references.splice(photoIndex as number, 1);
    if (!photos.length) {
      const { error } = await db.from("treatment_results").update({ is_published: false, updated_at: new Date().toISOString() }).eq("id", groupId);
      if (error) return fail("Unable to remove the result.", 503);
      return Response.json({ result: null, removedGroupId: groupId }, { headers });
    }
    const { data, error } = await db.from("treatment_results")
      .update({ photos, permission_references: references, updated_at: new Date().toISOString() })
      .eq("id", groupId)
      .select("id,title,photos,source_pages,label_evidence,permission_references").single();
    if (error) return fail("Unable to remove the comparison.", 503);
    return Response.json({ result: asAdminResult(data as Record<string, unknown>), removedGroupId: groupId }, { headers });
  } catch {
    return fail("Unable to remove the result.", 503);
  }
}
