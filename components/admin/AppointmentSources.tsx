"use client";

import { useEffect, useState } from "react";
import AppointmentsWorkspace from "@/components/admin/AppointmentsWorkspace";
import WebsiteBookingRequestsWorkspace from "@/components/admin/WebsiteBookingRequestsWorkspace";

export default function AppointmentSources() {
  const [source, setSource] = useState<"schedule" | "requests">("schedule");

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("source") === "requests") {
      queueMicrotask(() => setSource("requests"));
    }
  }, []);

  return (
    <>
      <div className="px-5 pt-6 sm:px-8 lg:px-10">
        <div className="flex w-fit gap-1 rounded-full bg-[#e9ede5] p-1" role="group" aria-label="Appointment sources">
          <button type="button" aria-pressed={source === "schedule"} onClick={() => setSource("schedule")} className={`rounded-full px-5 py-2.5 font-montserrat text-[10px] font-semibold transition-colors ${source === "schedule" ? "bg-white text-[#304534] shadow-sm" : "text-[#647366] hover:text-[#304534]"}`}>
            Sample schedule
          </button>
          <button type="button" aria-pressed={source === "requests"} onClick={() => setSource("requests")} className={`rounded-full px-5 py-2.5 font-montserrat text-[10px] font-semibold transition-colors ${source === "requests" ? "bg-white text-[#304534] shadow-sm" : "text-[#647366] hover:text-[#304534]"}`}>
            Website requests
          </button>
        </div>
      </div>
      {source === "schedule" ? <AppointmentsWorkspace /> : <WebsiteBookingRequestsWorkspace />}
    </>
  );
}
