"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRightIcon } from "@/components/Icons";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode, type SVGProps } from "react";
import AppointmentEditor from "@/components/admin/AppointmentEditor";
import { clinicWorkspaceHref } from "@/lib/admin-role-access";
import { adminRequestHeaders } from "@/lib/admin-client-access";
import { recordAdminAuditEntries, type NewAdminAuditEntry } from "@/lib/admin-audit";
import type { AppointmentCore } from "@/types/clinic";

type Status = "Pending" | "Confirmed" | "Completed";
type Appointment = Omit<AppointmentCore, "status"> & { status: Status; updatedAt?: string; [key: string]: unknown };
type PromoSummary = { id: string; title: string; badge: string };
type Props = { treatmentCount: number; categoryCount: number; resultCount: number; promos: PromoSummary[]; promoCount: number; databaseData: import("@/lib/admin-overview-data").OverviewDatabaseData };
type IconProps = SVGProps<SVGSVGElement>;

const chartDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Icon({ children, ...props }: IconProps) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...props}>{children}</svg>;
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "AP";
}

function displayTime(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return { time: `${hours % 12 || 12}:${String(minutes).padStart(2, "0")}`, period: hours >= 12 ? "PM" : "AM" };
}

function manilaDateKey(date: Date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(date);
}

function auditFailure(events: NewAdminAuditEntry[]) {
  try { recordAdminAuditEntries(events); return ""; }
  catch (error) { return ` Audit history could not be updated: ${error instanceof Error ? error.message : "unknown storage error"}`; }
}

export default function OverviewWorkspace({ treatmentCount, categoryCount, resultCount, promos, promoCount, databaseData }: Props) {
  const pathname = usePathname();
  const workspaceHref = (href: string) => clinicWorkspaceHref(href, pathname);
  const [appointments, setAppointments] = useState<Appointment[]>(databaseData.appointments.map((item) => ({ id: item.id, date: item.date, time: item.time, client: item.client, treatment: item.treatment, doctor: item.doctor, status: item.status, patientId: item.patientId, updatedAt: item.updatedAt })));
  const [formOpen, setFormOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!formOpen && !selectedId) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") { setFormOpen(false); setSelectedId(null); } };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [formOpen, selectedId]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const selected = appointments.find((item) => item.id === selectedId) ?? null;
  const currentAppointments = useMemo(() => appointments.filter((item) => !item.date || item.date === manilaDateKey()), [appointments]);
  const pendingCount = databaseData.pendingToday;
  const confirmedCount = currentAppointments.filter((item) => item.status === "Confirmed").length;
  const sortedAppointments = useMemo(() => [...currentAppointments].sort((a, b) => a.time.localeCompare(b.time)), [currentAppointments]);
  const monthlyPatients = databaseData.bookedPatientsThisMonth;
  const manilaToday = new Date(`${manilaDateKey()}T12:00:00+08:00`);
  const weekday = (manilaToday.getUTCDay() + 6) % 7;
  const weekStart = new Date(manilaToday.getTime() - weekday * 86400000);
  const weekDates = chartDays.map((_, index) => new Date(weekStart.getTime() + index * 86400000).toLocaleDateString("en-CA", { timeZone: "Asia/Manila" }));
  const weeklyCounts = weekDates.map((date) => databaseData.weeklyCounts.find((item) => item.date === date)?.count ?? 0);
  const weeklyTotal = weeklyCounts.reduce((sum, count) => sum + count, 0);
  const treatmentAvailability = databaseData.treatments.total > 0 ? databaseData.treatments.available / databaseData.treatments.total * 100 : 0;
  const chartValues = weeklyCounts.map((count) => count ? Math.max(12, count / Math.max(...weeklyCounts, 1) * 100) : 2);
  const today = new Intl.DateTimeFormat("en-PH", { timeZone: "Asia/Manila", weekday: "long", month: "long", day: "numeric" }).format(new Date());

  async function saveAppointment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      client: String(data.get("client") ?? "").trim(),
      treatment: String(data.get("treatment") ?? "").trim(),
      date: String(data.get("date") ?? manilaDateKey()),
      time: String(data.get("time") ?? "09:00"),
      doctor: String(data.get("doctor") ?? "Dr. Raine"),
      type: String(data.get("type") ?? "Treatment"),
      consultationType: String(data.get("consultationType") ?? ""),
      source: String(data.get("source") ?? "Walk-in"),
      phone: String(data.get("phone") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      note: String(data.get("note") ?? "").trim(),
    };
    try {
      const authHeaders = await adminRequestHeaders();
      if (!authHeaders) { setNotice("Sign in with an authorized admin account to save appointments."); return; }
      const response = await fetch("/api/admin/overview-appointments", {
        method: "POST",
        headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => null) as { appointment?: any; error?: string } | null;
      if (!response.ok || !result?.appointment) throw new Error(result?.error || "Unable to save appointment.");
      const row = result.appointment;
      const booking = row.booking_requests;
      const next: Appointment = {
        id: row.id,
        date: manilaDateKey(new Date(row.starts_at)),
        time: new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(row.starts_at)),
        client: [booking?.first_name, booking?.last_name].filter(Boolean).join(" ") || payload.client,
        treatment: booking?.treatment || payload.treatment,
        doctor: row.doctor_profiles?.name || payload.doctor,
        type: payload.type,
        source: payload.source,
        phone: payload.phone,
        email: payload.email,
        note: payload.note,
        status: "Confirmed",
        patientId: row.booking_request_id,
        updatedAt: row.updated_at,
      };
      auditFailure([{ action: "Created booking", category: "Appointments", recordId: row.id, summary: `Created a scheduled appointment for ${next.client}.` }]);
      setAppointments((current) => [...current, next]);
      setFormOpen(false);
      setSelectedId(next.id);
      setNotice(`${next.client} was saved to the database and scheduled.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to save appointment.");
    }
  }

  async function updateStatus(status: Status) {
    if (!selected || selected.status === status) return;
    if (status === "Pending") { setNotice("Scheduled appointments cannot be moved back to pending here."); return; }
    if (!selected.updatedAt) { setNotice("Appointment version is missing. Refresh the dashboard and try again."); return; }
    try {
      const authHeaders = await adminRequestHeaders();
      if (!authHeaders) { setNotice("Sign in with an authorized admin account to update appointments."); return; }
      const response = await fetch("/api/admin/appointments", {
        method: "PATCH",
        headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ id: selected.id, expectedStatus: "confirmed", expectedUpdatedAt: selected.updatedAt, status: status.toLowerCase() }),
      });
      const result = await response.json().catch(() => null) as { appointment?: any; error?: string } | null;
      if (!response.ok || !result?.appointment) throw new Error(result?.error || "Unable to update appointment.");
      const saved = result.appointment;
      setAppointments((current) => current.map((item) => item.id === selected.id ? { ...item, status: status === "Completed" ? "Completed" : "Confirmed", updatedAt: saved.updated_at } : item));
      auditFailure([{ action: "Changed appointment status", category: "Appointments", recordId: selected.id, summary: `Changed appointment status to ${status.toLowerCase()}.` }]);
      setNotice(`${selected.client} is now ${status.toLowerCase()}.`);
      setSelectedId(null);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to update appointment.");
    }
  }

  async function removeSelected() {
    if (!selected) return;
    if (!selected.updatedAt) { setNotice("Appointment version is missing. Refresh the dashboard and try again."); return; }
    try {
      const authHeaders = await adminRequestHeaders();
      if (!authHeaders) { setNotice("Sign in with an authorized admin account to cancel appointments."); return; }
      const response = await fetch("/api/admin/appointments", {
        method: "PATCH",
        headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ id: selected.id, expectedStatus: "confirmed", expectedUpdatedAt: selected.updatedAt, status: "cancelled" }),
      });
      const result = await response.json().catch(() => null) as { appointment?: any; error?: string } | null;
      if (!response.ok || !result?.appointment) throw new Error(result?.error || "Unable to cancel appointment.");
      setAppointments((current) => current.filter((item) => item.id !== selected.id));
      auditFailure([{ action: "Cancelled appointment", category: "Appointments", recordId: selected.id, summary: `Cancelled the appointment for ${selected.client}.` }]);
      setSelectedId(null);
      setNotice(`${selected.client}'s appointment was cancelled.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to cancel appointment.");
    }
  }

  function viewAppointment(id: string) {
    const appointment = appointments.find((item) => item.id === id);
    if (!appointment) return;
    const auditWarning = auditFailure([{
      action: "Viewed booking",
      category: "Appointments",
      recordId: appointment.id,
      summary: `Opened appointment details for ${appointment.client}.`,
    }]);
    if (auditWarning) setNotice(auditWarning.trim());
    setSelectedId(id);
  }

  const metrics = [
    { label: "Today’s appointments", value: currentAppointments.length, trend: "Today", href: "#appointments", icon: <Icon><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></Icon> },
    { label: "Booked patients this month", value: monthlyPatients, trend: "Local schedule", href: workspaceHref("/admin/patients"), icon: <Icon><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /></Icon> },
    { label: "Treatment catalog", value: treatmentCount, trend: `${categoryCount} categories`, href: "#catalog", icon: <Icon><path d="M12 3v18M3 12h18" /><circle cx="12" cy="12" r="9" /></Icon> },
    { label: "Active promotions", value: promoCount, trend: "Live", href: workspaceHref("/admin/promotions"), icon: <Icon><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7M2 7h20v5H2zM12 7v14" /></Icon> },
  ];

  return (
    <main className="px-5 pb-16 pt-7 sm:px-8 lg:px-10 lg:pt-10">
      <div className="mx-auto max-w-[1460px]">
        <section className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div><p className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7a8079]">{today}</p><h1 className="font-seasons mt-2 text-[clamp(2.25rem,4vw,3.5rem)] leading-none tracking-[-0.025em] text-[#2e4433]">Good morning, Aesthera.</h1></div>
          <button type="button" onClick={() => setFormOpen(true)} className="inline-flex w-fit items-center gap-2 rounded-full bg-[#344c38] px-5 py-3 font-montserrat text-[10px] font-semibold uppercase tracking-[0.12em] text-white shadow-[0_10px_30px_-14px_rgba(42,66,47,0.75)] transition-transform hover:-translate-y-0.5"><Icon className="h-4 w-4"><path d="M12 5v14M5 12h14" /></Icon>New appointment</button>
        </section>

        <section aria-label="Clinic overview" className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => <Link key={metric.label} href={metric.href} className="group rounded-[22px] border border-[#334b39]/10 bg-white/75 p-5 shadow-[0_12px_35px_-28px_rgba(35,54,40,0.45)] backdrop-blur transition-transform hover:-translate-y-1 sm:p-6"><div className="flex items-start justify-between gap-4"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e5ebe2] text-[#4c6751] [&>svg]:h-[18px] [&>svg]:w-[18px]">{metric.icon}</span><span className="rounded-full bg-[#edf2ea] px-2.5 py-1 font-montserrat text-[9px] font-bold uppercase tracking-[0.08em] text-[#56715b]">{metric.trend}</span></div><p className="font-seasons mt-5 text-[38px] leading-none text-[#2e4433]">{metric.value}</p><p className="mt-2 font-montserrat text-[11px] font-semibold text-[#3f4c42]">{metric.label}</p></Link>)}
        </section>

        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.85fr)]">
          <section id="appointments" className="overflow-hidden rounded-[24px] border border-[#334b39]/10 bg-white/80 shadow-[0_12px_35px_-28px_rgba(35,54,40,0.45)]">
            <div className="flex items-center justify-between border-b border-[#334b39]/8 px-5 py-5 sm:px-6"><div><h2 className="font-seasons text-[25px] leading-none text-[#2e4433]">Today’s appointments</h2><p className="mt-2 font-montserrat text-[9px] uppercase tracking-[0.13em] text-[#8a9089]">{currentAppointments.length} bookings · {pendingCount} need attention</p></div><Link href={workspaceHref("/admin/appointments")} className="hidden items-center gap-2 font-montserrat text-[9px] font-bold uppercase tracking-[0.12em] text-[#526b56] sm:inline-flex">Manage schedule <ChevronRightIcon className="h-3.5 w-3.5" /></Link></div>
            <div className="divide-y divide-[#334b39]/7">
              {sortedAppointments.map((appointment) => { const formatted = displayTime(appointment.time); return <button key={appointment.id} type="button" onClick={() => viewAppointment(appointment.id)} className="grid w-full grid-cols-[50px_1fr_auto] items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-[#f8f7f2] focus-visible:bg-[#eef2eb] sm:grid-cols-[62px_1.1fr_1.4fr_0.7fr_auto] sm:gap-4 sm:px-6"><div><p className="font-montserrat text-[11px] font-bold text-[#344b38]">{formatted.time}</p><p className="mt-0.5 font-montserrat text-[8px] font-semibold uppercase tracking-[0.12em] text-[#92978f]">{formatted.period}</p></div><div className="flex min-w-0 items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#dde8dc] font-montserrat text-[9px] font-bold text-[#426047]">{initials(appointment.client)}</span><div className="min-w-0"><p className="truncate font-montserrat text-[11px] font-semibold text-[#39473d]">{appointment.client}</p><p className="mt-1 truncate font-montserrat text-[9px] text-[#92978f] sm:hidden">{appointment.treatment}</p></div></div><p className="hidden truncate font-montserrat text-[10px] font-medium text-[#59625b] sm:block">{appointment.treatment}</p><p className="hidden font-montserrat text-[9px] text-[#838982] sm:block">{appointment.doctor}</p><StatusBadge status={appointment.status} /></button>; })}
            </div>
            <Link href={workspaceHref("/admin/appointments")} className="flex min-h-12 items-center justify-center border-t border-[#334b39]/8 font-montserrat text-[9px] font-bold uppercase tracking-[0.12em] text-[#526b56] hover:bg-[#f7f6f1]">Manage all appointments</Link>
          </section>

          <section className="rounded-[24px] border border-[#334b39]/10 bg-[#344b38] p-6 text-white shadow-[0_18px_45px_-28px_rgba(30,55,35,0.75)]"><div className="flex items-start justify-between"><div><p className="font-montserrat text-[9px] font-semibold uppercase tracking-[0.16em] text-white/45">Weekly activity</p><p className="font-seasons mt-3 text-[38px] leading-none">{weeklyTotal}</p><p className="mt-2 font-montserrat text-[10px] text-white/55">appointments this week</p></div><span className="rounded-full bg-white/10 px-2.5 py-1 font-montserrat text-[9px] font-semibold text-[#d8c7a7]">Local schedule</span></div><div className="mt-8 flex h-40 items-end justify-between gap-2 border-b border-white/10 pb-3">{chartValues.map((value, index) => <div key={chartDays[index]} className="flex h-full flex-1 flex-col justify-end gap-2"><div className="group relative flex h-full items-end justify-center"><span className="absolute hidden rounded bg-white px-1.5 py-1 font-montserrat text-[8px] font-bold text-[#344b38] group-hover:block" style={{ bottom: `calc(${value}% + 8px)` }}>{weeklyCounts[index]}</span><div className={`w-full max-w-7 rounded-t-md ${index === 5 ? "bg-[#d7c19c]" : "bg-white/20"}`} style={{ height: `${value}%` }} /></div><span className="text-center font-montserrat text-[8px] text-white/45">{chartDays[index]}</span></div>)}</div><div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-xl bg-white/[0.06] p-3"><p className="font-montserrat text-[8px] uppercase tracking-[0.12em] text-white/40">Confirmed</p><p className="font-seasons mt-1.5 text-xl">{confirmedCount}</p></div><div className="rounded-xl bg-white/[0.06] p-3"><p className="font-montserrat text-[8px] uppercase tracking-[0.12em] text-white/40">Pending</p><p className="font-seasons mt-1.5 text-xl">{pendingCount}</p></div></div></section>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-3">
          <section id="catalog" className="rounded-[24px] border border-[#334b39]/10 bg-white/80 p-6"><div className="flex items-center justify-between"><h2 className="font-seasons text-[24px] text-[#2e4433]">Catalog health</h2><span className="h-2 w-2 rounded-full bg-[#6c8a70]" /></div><div className="mt-4 space-y-4"><div className="flex items-center justify-between font-montserrat text-[10px]"><span className="text-[#6f786f]">Treatments</span><span className="font-bold text-[#3d5141]">{treatmentCount}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-[#e8e9e3]"><div className="h-full rounded-full bg-[#607963]" style={{ width: `${treatmentAvailability}%` }} /></div><div className="flex items-center justify-between font-montserrat text-[10px]"><span className="text-[#6f786f]">Before & after sets</span><span className="font-bold text-[#3d5141]">{resultCount}</span></div></div></section>
          <section className="rounded-[24px] border border-[#334b39]/10 bg-white/80 p-6"><div className="flex items-center justify-between"><h2 className="font-seasons text-[24px] text-[#2e4433]">Promotions</h2><Link href={workspaceHref("/admin/promotions")} className="font-montserrat text-[9px] font-bold uppercase tracking-[0.1em] text-[#58705b]">View live</Link></div><p className="mt-2 font-montserrat text-[10px] leading-5 text-[#858c85]">{promoCount} active offers are currently visible on the website.</p><div className="mt-5 space-y-3">{promos.map((promo) => <Link href={`${workspaceHref("/admin/promotions")}#${promo.id}`} key={promo.id} className="flex items-center gap-3 rounded-xl bg-[#f5f3ed] p-3 hover:bg-[#eeece5]"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e5ebe2] text-[#58705b]"><Icon className="h-4 w-4"><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7M2 7h20v5H2zM12 7v14" /></Icon></span><div className="min-w-0"><p className="truncate font-montserrat text-[10px] font-semibold text-[#435046]">{promo.title}</p><p className="mt-1 font-montserrat text-[8px] uppercase tracking-[0.1em] text-[#92978f]">{promo.badge}</p></div></Link>)}</div></section>
          <section className="rounded-[24px] border border-[#334b39]/10 bg-[#e8e1d4] p-6"><p className="font-montserrat text-[9px] font-semibold uppercase tracking-[0.16em] text-[#82735f]">Quick access</p><h2 className="font-seasons mt-3 text-[27px] leading-[1.08] text-[#3f4f42]">Continue clinic operations.</h2><div className="mt-5 grid grid-cols-2 gap-2">{[["Appointments", workspaceHref("/admin/appointments")], ["Promotions", workspaceHref("/admin/promotions")], ["Doctors", "/doctors"], ["Website", "/"]].map(([label, href]) => <Link key={label} href={href} className="rounded-xl bg-white/45 px-3 py-3 font-montserrat text-[8px] font-bold uppercase tracking-[0.08em] text-[#526557] hover:bg-white/70"><span className="flex items-center justify-between gap-1">{label}<ChevronRightIcon className="h-3 w-3 shrink-0" /></span></Link>)}</div></section>
        </div>
      </div>

      {formOpen && <AppointmentEditor defaultDate={manilaDateKey()} onClose={() => setFormOpen(false)} onSubmit={saveAppointment} />}
      {selected && <Modal title="Appointment details" onClose={() => setSelectedId(null)}><div className="mt-5 rounded-2xl bg-[#f5f3ed] p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-seasons text-2xl text-[#334b38]">{selected.client}</p><p className="mt-1 font-montserrat text-[9px] text-[#8a9089]">{selected.id}</p></div><StatusBadge status={selected.status} /></div><dl className="mt-5 grid gap-3">{[["Time", `${displayTime(selected.time).time} ${displayTime(selected.time).period}`], ["Treatment", selected.treatment], ["Doctor", selected.doctor]].map(([label, value]) => <div key={label} className="flex justify-between gap-4 border-t border-[#334b39]/8 pt-3"><dt className="font-montserrat text-[8px] uppercase tracking-[0.1em] text-[#92978f]">{label}</dt><dd className="text-right font-montserrat text-[9px] font-semibold text-[#4e5a51]">{value}</dd></div>)}</dl></div><div className="mt-4 grid grid-cols-2 gap-2"><button type="button" onClick={() => updateStatus("Confirmed")} className="min-h-10 rounded-full bg-[#3c5841] px-3 font-montserrat text-[8px] font-bold uppercase tracking-[0.08em] text-white">Confirm</button><button type="button" onClick={() => updateStatus("Completed")} className="min-h-10 rounded-full border border-[#3c5841]/20 px-3 font-montserrat text-[8px] font-bold uppercase tracking-[0.08em] text-[#3f5844]">Complete</button><button type="button" onClick={removeSelected} className="col-span-2 min-h-10 rounded-full border border-[#8b665d]/20 px-3 font-montserrat text-[8px] font-bold uppercase tracking-[0.08em] text-[#86645c]">Remove appointment</button></div></Modal>}
      {notice && <div role="status" className="fixed bottom-5 right-5 z-[70] max-w-sm rounded-2xl bg-[#29382b] px-5 py-4 font-montserrat text-[10px] text-white shadow-2xl">{notice}</div>}
    </main>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const styles = status === "Confirmed" ? "bg-[#e8efe6] text-[#507057]" : status === "Completed" ? "bg-[#e3e9ed] text-[#4d6471]" : "bg-[#f2eadc] text-[#8a6c3f]";
  return <span className={`shrink-0 rounded-full px-2.5 py-1.5 font-montserrat text-[8px] font-bold uppercase tracking-[0.08em] ${styles}`}>{status}</span>;
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return <div className="fixed inset-0 z-[60] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label={title}><button type="button" className="absolute inset-0 bg-[#172119]/55 backdrop-blur-sm" aria-label={`Close ${title}`} onClick={onClose} /><section className="relative w-full max-w-md rounded-[26px] bg-[#fbfaf6] p-6 shadow-2xl"><div className="flex items-center justify-between gap-4"><h2 className="font-seasons text-2xl text-[#334b38]">{title}</h2><button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full bg-[#edf0e9] text-[#536057]" aria-label={`Close ${title}`}><Icon className="h-4 w-4"><path d="M6 6l12 12M18 6 6 18" /></Icon></button></div>{children}</section></div>;
}
