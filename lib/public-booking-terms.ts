import "server-only";

import { createHash } from "node:crypto";
import { applicableDeposit, type BookingTerms } from "@/lib/clinic-booking-rules";
import { clinicManagementDatabase, readClinicBookingRules } from "@/lib/clinic-management-db";
import type { BookingRequest } from "@/lib/booking-request";

export async function getBookingTerms(
  db: ReturnType<typeof clinicManagementDatabase>,
  appointmentType: BookingRequest["appointmentType"],
  treatment: string | null,
): Promise<BookingTerms> {
  const { settings } = await readClinicBookingRules(db);
  let treatmentId: string | undefined;
  if (appointmentType === "treatment" && treatment && settings.deposits.some((rule) => rule.scope === "specific")) {
    const { data, error } = await db.from("treatments").select("id")
      .eq("is_deleted", false).eq("is_available", true).eq("content->>name", treatment);
    if (error) throw error;
    if (data.length !== 1) throw new Error("The selected treatment could not be verified.");
    treatmentId = data[0].id;
  }

  const rule = applicableDeposit(settings, appointmentType, treatmentId);
  const terms = {
    cancellationPolicy: settings.cancellationPolicy,
    minimumNoticeHours: settings.minimumNoticeHours,
    deposit: rule ? { kind: rule.kind, amount: rule.amount, refundable: rule.refundable, instructions: rule.instructions } : null,
  };
  const version = terms.cancellationPolicy || terms.deposit || terms.minimumNoticeHours
    ? createHash("sha256").update(JSON.stringify(terms)).digest("hex")
    : null;
  return { ...terms, version };
}
