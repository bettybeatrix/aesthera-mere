"use client";

import { ChevronRightIcon } from "@/components/Icons";
import { useTreatmentsMenu } from "@/components/TreatmentsMenuProvider";

export default function OpenTreatmentsMenuButton() {
  const { treatmentsOpen, setTreatmentsOpen } = useTreatmentsMenu();

  return (
    <button
      type="button"
      onClick={() => setTreatmentsOpen(true)}
      aria-expanded={treatmentsOpen}
      aria-haspopup="dialog"
      aria-controls="treatments-mega-menu"
      className="group inline-flex w-fit items-center gap-2 border-b border-[#4C5534] pb-1 font-montserrat text-xs font-semibold text-[#4C5534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C5534]"
    >
      View All Treatments
      <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
        <ChevronRightIcon className="h-4 w-4" />
      </span>
    </button>
  );
}
