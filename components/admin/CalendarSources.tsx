"use client";

import { useState } from "react";
import CalendarWorkspace from "@/components/admin/CalendarWorkspace";
import WebsiteRequestsCalendar from "@/components/admin/WebsiteRequestsCalendar";

export default function CalendarSources() {
  const [source, setSource] = useState<"sample" | "website">("sample");

  return (
    <>
      <div className="px-5 pt-6 sm:px-8 lg:px-10">
        <div className="flex w-fit gap-1 rounded-full bg-[#e9ede5] p-1" role="group" aria-label="Calendar sources">
          <button type="button" aria-pressed={source === "sample"} onClick={() => setSource("sample")} className={`rounded-full px-5 py-2.5 font-montserrat text-[10px] font-semibold transition-colors ${source === "sample" ? "bg-white text-[#304534] shadow-sm" : "text-[#647366] hover:text-[#304534]"}`}>
            Sample schedule
          </button>
          <button type="button" aria-pressed={source === "website"} onClick={() => setSource("website")} className={`rounded-full px-5 py-2.5 font-montserrat text-[10px] font-semibold transition-colors ${source === "website" ? "bg-white text-[#304534] shadow-sm" : "text-[#647366] hover:text-[#304534]"}`}>
            Website requests
          </button>
        </div>
      </div>
      {source === "sample" ? <CalendarWorkspace /> : <WebsiteRequestsCalendar />}
    </>
  );
}
