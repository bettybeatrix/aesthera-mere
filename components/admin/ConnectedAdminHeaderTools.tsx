"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { WebsiteBookingRequest } from "@/lib/admin-booking-requests";
import { adminRequestHeaders } from "@/lib/admin-client-access";

export default function ConnectedAdminHeaderTools({ appointmentsHref }: { appointmentsHref: string }) {
  const pathname = usePathname();
  const [requests, setRequests] = useState<WebsiteBookingRequest[]>([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [available, setAvailable] = useState(false);

  const load = useCallback(async () => {
    try {
      const headers = await adminRequestHeaders();
      if (!headers) throw new Error("Admin session required");
      const requestResponse = await fetch("/api/admin/booking-requests", { headers, cache: "no-store" });
      if (!requestResponse.ok) throw new Error("Unable to load bookings");
      const requestData = await requestResponse.json() as { requests?: WebsiteBookingRequest[] };
      if (!Array.isArray(requestData.requests)) throw new Error("Invalid booking data");
      setRequests(requestData.requests);
      setAvailable(true);
    } catch {
      setRequests([]);
      setAvailable(false);
    }
  }, []);

  useEffect(() => { queueMicrotask(() => { void load(); }); }, [load, pathname]);
  useEffect(() => {
    if (!notificationsOpen) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setNotificationsOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [notificationsOpen]);

  const pending = useMemo(() => requests.filter((request) => request.status === "pending"), [requests]);
  return <div className="flex items-center gap-2 sm:gap-3">
    <button type="button" onClick={() => { setNotificationsOpen((open) => !open); void load(); }} aria-label={`Pending booking requests: ${pending.length}`} aria-expanded={notificationsOpen} className="relative grid h-10 w-10 place-items-center rounded-full border border-[#2f4434]/10 bg-white/75 text-[#45584a]"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-[18px] w-[18px]"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" /></svg>{pending.length > 0 && <span className="absolute right-1 top-1 rounded-full bg-[#a47a55] px-1 font-montserrat text-[8px] text-white">{pending.length > 9 ? "9+" : pending.length}</span>}</button>
    {notificationsOpen && <div className="absolute right-5 top-[calc(100%+8px)] z-50 w-[min(90vw,340px)] rounded-2xl border border-[#334b39]/10 bg-[#fbfaf6] p-5 shadow-xl sm:right-8"><div className="flex items-center justify-between"><h2 className="font-seasons text-xl">Pending requests</h2><button type="button" onClick={() => setNotificationsOpen(false)} aria-label="Close notifications" className="font-montserrat text-xs">✕</button></div>{available ? <><p className="mt-2 font-montserrat text-xs">{pending.length} awaiting review</p><div className="scrollbar-hidden mt-3 max-h-72 space-y-2 overflow-y-auto">{pending.slice(0, 8).map((request) => <p key={request.id} className="rounded-xl bg-[#f5f5ef] p-3 font-montserrat text-[10px]">{request.first_name} {request.last_name}<span className="mt-1 block text-[#667068]">Requested {request.preferred_date}</span></p>)}</div><Link href={appointmentsHref} onClick={() => setNotificationsOpen(false)} className="mt-4 block font-montserrat text-[10px] font-semibold underline">Review appointments</Link></> : <p className="mt-3 font-montserrat text-xs">Bookings are not connected in this preview.</p>}</div>}
  </div>;
}
