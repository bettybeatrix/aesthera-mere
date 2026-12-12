import type { BookingRequest } from "./booking-request";

export type DepositRule = {
  scope: "consultation" | "treatment" | "specific";
  treatmentId: string | null;
  kind: "fixed" | "percentage";
  amount: number;
  refundable: boolean;
  instructions: string;
};

export type ClinicBookingRules = {
  cancellationPolicy: string;
  minimumNoticeHours: number;
  deposits: DepositRule[];
};

export const emptyBookingRules: ClinicBookingRules = {
  cancellationPolicy: "",
  minimumNoticeHours: 0,
  deposits: [],
};

export type BookingTerms = {
  cancellationPolicy: string;
  minimumNoticeHours: number;
  deposit: Pick<DepositRule, "kind" | "amount" | "refundable" | "instructions"> | null;
  version: string | null;
};

export function parseClinicBookingRules(input: unknown): ClinicBookingRules | null {
  if (!input || typeof input !== "object") return null;
  const { cancellationPolicy, minimumNoticeHours, deposits } = input as ClinicBookingRules;
  if (typeof cancellationPolicy !== "string" || cancellationPolicy.length > 3000
    || !Number.isSafeInteger(minimumNoticeHours) || minimumNoticeHours < 0
    || !Array.isArray(deposits) || deposits.length > 150) return null;

  const seen = new Set<string>();
  const validated: DepositRule[] = [];
  for (const rule of deposits) {
    if (!rule || !["consultation", "treatment", "specific"].includes(rule.scope)
      || (rule.scope === "specific" ? typeof rule.treatmentId !== "string" || !rule.treatmentId.trim() || rule.treatmentId.length > 240 : rule.treatmentId !== null)
      || (rule.kind !== "fixed" && rule.kind !== "percentage")
      || !Number.isFinite(rule.amount) || rule.amount <= 0 || rule.amount > (rule.kind === "percentage" ? 100 : 999999.99)
      || Number(rule.amount.toFixed(2)) !== rule.amount || typeof rule.refundable !== "boolean"
      || typeof rule.instructions !== "string" || !rule.instructions.trim() || rule.instructions.length > 1500) return null;
    const key = rule.treatmentId ? `specific:${rule.treatmentId}` : rule.scope;
    if (seen.has(key)) return null;
    seen.add(key);
    validated.push({ scope: rule.scope, treatmentId: rule.treatmentId, kind: rule.kind, amount: rule.amount, refundable: rule.refundable, instructions: rule.instructions.trim() });
  }
  return { cancellationPolicy: cancellationPolicy.trim(), minimumNoticeHours, deposits: validated };
}

export function applicableDeposit(rules: ClinicBookingRules, type: BookingRequest["appointmentType"], treatmentId?: string) {
  return (type === "treatment" && treatmentId
    ? rules.deposits.find((rule) => rule.scope === "specific" && rule.treatmentId === treatmentId)
    : undefined) ?? rules.deposits.find((rule) => rule.scope === type) ?? null;
}

export function minimumNoticeError(date: string, time: string, hours: number, now = Date.now()) {
  if (!hours) return null;
  const match = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(time);
  if (!match) return "Please choose a valid appointment time.";
  const hour = (Number(match[1]) % 12) + (match[3] === "PM" ? 12 : 0);
  const startsAt = Date.parse(`${date}T${String(hour).padStart(2, "0")}:${match[2]}:00+08:00`);
  if (!Number.isFinite(startsAt)) return "Please choose a valid appointment date.";
  return startsAt - now >= hours * 3600000 ? null
    : `Please choose an appointment at least ${hours} hour${hours === 1 ? "" : "s"} from now (Manila time).`;
}
