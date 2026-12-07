import type { TreatmentResult } from "@/data/results";

/** Internal references are sent only to the local admin editor. */
export type AdminTreatmentResult = TreatmentResult & {
  permissionReferences: string[];
};
