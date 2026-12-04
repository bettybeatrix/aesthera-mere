export const STAFF_ROLES = ["Super Admin", "Admin", "Marketing"] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];

// Account provisioning belongs to the authenticated Super Admin when backend auth is added.
export const STAFF_ACCOUNT_CREATOR: StaffRole = "Super Admin";
export const STAFF_SELF_SIGNUP_ENABLED = false;

export const ROLE_DETAILS: Record<StaffRole, string> = {
  "Super Admin": "All access, including clinic operations, website content, reports, staff, and settings.",
  Admin: "Appointments, calendar, patients, and daily clinic coordination.",
  Marketing: "Promotions, treatments, results, testimonials, and website content.",
};

export function normalizeStaffRole(value: unknown): StaffRole | null {
  if (value === "Owner or admin") return "Super Admin";
  if (value === "Front desk") return "Admin";
  return STAFF_ROLES.find((role) => role === value) ?? null;
}
