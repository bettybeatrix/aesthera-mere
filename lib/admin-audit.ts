export const ADMIN_AUDIT_STORAGE_KEY = "aesthera-admin-audit-log-v1";
export const ADMIN_AUDIT_CHANGE_EVENT = "aesthera-admin-audit-change";

export type AuditCategory = "Appointments" | "Patient records" | "Messages";
export type AdminAuditEntry = {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  category: AuditCategory;
  recordId: string;
  summary: string;
};
export type NewAdminAuditEntry = Omit<AdminAuditEntry, "id" | "timestamp" | "actor">;

function isAuditCategory(value: unknown): value is AuditCategory {
  return value === "Appointments" || value === "Patient records" || value === "Messages";
}

function isAdminAuditEntry(value: unknown): value is AdminAuditEntry {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const entry = value as Record<string, unknown>;
  return typeof entry.id === "string" &&
    typeof entry.timestamp === "string" &&
    typeof entry.actor === "string" &&
    typeof entry.action === "string" &&
    isAuditCategory(entry.category) &&
    typeof entry.recordId === "string" &&
    typeof entry.summary === "string";
}

export function readAdminAuditEntries(): AdminAuditEntry[] {
  if (typeof window === "undefined") throw new Error("Audit logs are only available in a browser.");
  const raw = window.localStorage.getItem(ADMIN_AUDIT_STORAGE_KEY);
  if (!raw) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Saved audit logs are unreadable. No new audit event was recorded.");
  }
  if (!Array.isArray(parsed) || !parsed.every(isAdminAuditEntry)) {
    throw new Error("Saved audit logs have an unexpected format. No new audit event was recorded.");
  }
  return parsed;
}

export function recordAdminAuditEntries(events: NewAdminAuditEntry[]): AdminAuditEntry[] {
  if (!events.length) return [];
  const entries = events.map((event) => {
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    return {
      ...event,
      id,
      timestamp: new Date().toISOString(),
      actor: "Clinic administrator (local demo)",
    };
  });
  const saved = [...readAdminAuditEntries(), ...entries].slice(-500);
  window.localStorage.setItem(ADMIN_AUDIT_STORAGE_KEY, JSON.stringify(saved));
  window.dispatchEvent(new Event(ADMIN_AUDIT_CHANGE_EVENT));
  return entries;
}
