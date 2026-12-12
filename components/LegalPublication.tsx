import type { ReactNode } from "react";
import { readPublicPublications } from "@/lib/clinic-management-db";
import original from "@/data/legal-section-copy.json";

type LegalId = keyof typeof original;

export default async function LegalPublication({ id, children }: {
  id: LegalId;
  children: (override: (section: string, existing: ReactNode) => ReactNode) => ReactNode;
}) {
  const current = (await readPublicPublications([id])).get(id);
  if (current?.visibility === "unpublished") {
    return <p role="status" className="border-t border-[#4C5534]/20 pt-10 font-montserrat text-sm text-[#696D5C]">
      This document is currently unavailable. Please contact the clinic for a copy.
    </p>;
  }

  return children((section, existing) => {
    const updated = current?.published?.[section];
    const baseline = (original[id] as Record<string, string>)[section];
    if (current?.visibility !== "published" || !updated || updated === baseline) return existing;
    const paragraphClass = "mt-4 whitespace-pre-line break-words font-montserrat text-[14px] leading-[1.9] text-[#696D5C] md:text-[15px]";
    return updated.split(/\n\s*\n/).map((paragraph, index) =>
      <p key={index} className={paragraphClass}>{paragraph}</p>);
  });
}
