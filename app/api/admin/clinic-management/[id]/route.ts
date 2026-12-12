import { isSameClinicOrigin } from "@/lib/clinic-request-origin";
import { canManageClinicPolicies } from "@/lib/clinic-superadmin";
import { clinicManagementDatabase, readClinicBookingRules, readPublication } from "@/lib/clinic-management-db";
import { parseClinicBookingRules } from "@/lib/clinic-booking-rules";
import { isPublicationId, type PublicationCopy, type PublicationId } from "@/lib/site-publications";
import legalCopy from "@/data/legal-section-copy.json";
import { getManagedTreatments } from "@/lib/treatments";

type Context = { params: Promise<{ id: string }> };

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers });
const unavailable = () => reply({ error: "Clinic management storage is unavailable. Check the environment and migration." }, 503);

function expectedSections(id: PublicationId) {
  return id === "privacy-policy" || id === "terms" ? Object.keys(legalCopy[id]) : ["body"];
}

function parseCopy(id: PublicationId, input: unknown): PublicationCopy | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const entries = input as Record<string, unknown>;
  const sections = expectedSections(id);
  if (Object.keys(entries).length !== sections.length) return null;
  const copy: PublicationCopy = {};
  for (const key of sections) {
    const value = entries[key];
    if (typeof value !== "string" || !value.trim() || value.length > 10000) return null;
    copy[key] = value.trim();
  }
  return copy;
}

export async function GET(_request: Request, context: Context) {
  try {
    if (!await canManageClinicPolicies()) return reply({ error: "A verified Super Admin session is required." }, 403);
    const { id } = await context.params;
    const db = clinicManagementDatabase();
    if (id === "booking") {
      const [rules, treatments] = await Promise.all([readClinicBookingRules(db, false), getManagedTreatments()]);
      return reply({ ...rules, treatments: treatments.map(({ id: treatmentId, name }) => ({ id: treatmentId, name })) });
    }
    if (!isPublicationId(id)) return reply({ error: "Unknown content." }, 404);
    return reply(await readPublication(db, id));
  } catch {
    return unavailable();
  }
}

export async function PUT(request: Request, context: Context) {
  if (!isSameClinicOrigin(request)) return reply({ error: "Request origin is invalid." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return reply({ error: "Expected JSON." }, 415);
  try {
    if (!await canManageClinicPolicies()) return reply({ error: "A verified Super Admin session is required." }, 403);
    const body = await request.text();
    if (body.length > 210000) return reply({ error: "Content is too large." }, 413);
    let input;
    try { input = JSON.parse(body); } catch { return reply({ error: "Invalid JSON." }, 400); }
    if (!input || !Number.isInteger(input.revision) || input.revision < 0 || input.revision >= 2147483647) {
      return reply({ error: "Invalid revision." }, 400);
    }
    const { id } = await context.params;
    const db = clinicManagementDatabase();
    let table: "site_publications" | "clinic_booking_rules";
    let values: Record<string, unknown>;
    if (id === "booking") {
      const settings = parseClinicBookingRules(input.settings);
      if (!settings) return reply({ error: "Check the notice and deposit settings. Every enabled deposit needs a valid amount and instructions, and each scope may only appear once." }, 400);
      const ids = settings.deposits.flatMap((rule) => rule.treatmentId ? [rule.treatmentId] : []);
      if (ids.length) {
        const { data, error } = await db.from("treatments").select("id").in("id", ids).eq("is_deleted", false);
        if (error) return unavailable();
        if (data.length !== ids.length) return reply({ error: "A selected treatment no longer exists." }, 400);
      }
      table = "clinic_booking_rules";
      values = { settings };
    } else if (isPublicationId(id)) {
      table = "site_publications";
      const current = await readPublication(db, id);
      if (current.revision !== input.revision) return reply({ error: "Someone updated this content. Reload before saving." }, 409);
      if (input.action === "unpublish") {
        values = { draft: current.draft ?? current.published, published: null, visibility: "unpublished" };
      } else {
        if (input.action !== "draft" && input.action !== "publish") return reply({ error: "Invalid publishing action." }, 400);
        const copy = parseCopy(id, input.copy);
        if (!copy) return reply({ error: "Enter valid content for all sections." }, 400);
        values = input.action === "publish"
          ? { draft: null, published: copy, visibility: "published" }
          : { draft: copy, published: current.published, visibility: current.visibility };
      }
    } else {
      return reply({ error: "Unknown setting." }, 404);
    }

    const entry = { ...values, revision: input.revision + 1, updated_at: new Date().toISOString() };
    const fields = table === "site_publications" ? "draft,published,visibility,revision" : "settings,revision";
    const query = input.revision === 0
      ? db.from(table).insert({ id, ...entry })
      : db.from(table).update(entry).eq("id", id).eq("revision", input.revision);
    const { data, error } = await query.select(fields).maybeSingle();
    if (error?.code === "23505" || (!error && !data)) return reply({ error: "Someone updated these settings. Reload before saving." }, 409);
    if (error) return unavailable();
    return reply(data);
  } catch {
    return unavailable();
  }
}
