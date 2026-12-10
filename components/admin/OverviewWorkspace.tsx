"use client";

import Link from "next/link";
import { ChevronRightIcon } from "@/components/Icons";
import type { OverviewReportData } from "@/lib/overview-reports";

type PromoSummary = { id: string; title: string; badge: string };
type Props = {
  resultCount: number;
  promos: PromoSummary[];
  promoCount: number;
  reportData: OverviewReportData;
};

const chartDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function dateKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(date);
}

function formatTime(value: string) {
  if (!value || !/^\d{2}:\d{2}$/.test(value)) return "Time not set";
  const [hours, minutes] = value.split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Confirmed: "bg-[#e8efe6] text-[#507057]",
    Completed: "bg-[#e3e9ed] text-[#4d6471]",
    Cancelled: "bg-[#f4e1df] text-[#8b4e49]",
    Pending: "bg-[#f2eadc] text-[#8a6c3f]",
    Other: "bg-[#ecece8] text-[#646b64]",
  };
  return <span className={`shrink-0 rounded-full px-2.5 py-1.5 font-montserrat text-[8px] font-bold uppercase tracking-[0.08em] ${styles[status] ?? styles.Other}`}>{status}</span>;
}

function Icon({ children }: { children: React.ReactNode }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">{children}</svg>;
}

export default function OverviewWorkspace({ resultCount, promos, promoCount, reportData }: Props) {
  const today = new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila", weekday: "long", month: "long", day: "numeric",
  }).format(new Date());
  const todayKey = dateKey(new Date());
  const manilaToday = new Date(`${todayKey}T12:00:00+08:00`);
  const weekday = (manilaToday.getUTCDay() + 6) % 7;
  const weekStart = new Date(manilaToday.getTime() - weekday * 86400000);
  const weekDates = chartDays.map((_, index) => dateKey(new Date(weekStart.getTime() + index * 86400000)));
  const weeklyCounts = weekDates.map((date) => reportData.bookingRequests.weekly.find((item) => item.label === date)?.count ?? 0);
  const weeklyTotal = weeklyCounts.reduce((sum, count) => sum + count, 0);
  const chartValues = weeklyCounts.map((count) => count ? Math.max(12, count / Math.max(...weeklyCounts, 1) * 100) : 2);

  const metrics = [
    { label: "Today’s booking requests", value: reportData.bookingRequests.today, trend: "Database", href: "/admin/reports", icon: <Icon><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></Icon> },
    { label: "Total booking requests", value: reportData.bookingRequests.total, trend: "All time", href: "/admin/reports", icon: <Icon><path d="M4 5h16M4 12h16M4 19h16" /></Icon> },
    { label: "Available treatments", value: reportData.treatments.available, trend: `${reportData.treatments.total} total records`, href: "/admin/treatments", icon: <Icon><path d="M12 3v18M3 12h18" /><circle cx="12" cy="12" r="9" /></Icon> },
    { label: "Active promotions", value: promoCount, trend: "Published and active", href: "/promos", icon: <Icon><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7M2 7h20v5H2zM12 7v14" /></Icon> },
  ];

  return (
    <main className="px-5 pb-16 pt-7 sm:px-8 lg:px-10 lg:pt-10">
      <div className="mx-auto max-w-[1460px]">
        <section className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7a8079]">{today}</p>
            <h1 className="font-seasons mt-2 text-[clamp(2.25rem,4vw,3.5rem)] leading-none tracking-[-0.025em] text-[#2e4433]">Good morning, Aesthera.</h1>
          </div>
          <Link href="/admin/reports" className="inline-flex w-fit items-center gap-2 rounded-full bg-[#344c38] px-5 py-3 font-montserrat text-[10px] font-semibold uppercase tracking-[0.12em] text-white shadow-[0_10px_30px_-14px_rgba(42,66,47,0.75)] transition-transform hover:-translate-y-0.5">
            View reports <ChevronRightIcon className="h-4 w-4" />
          </Link>
        </section>

        {!reportData.sourceAvailable && <p role="alert" className="mt-5 rounded-2xl border border-[#a76858]/20 bg-[#f4e8e3] px-4 py-3 font-montserrat text-[10px] leading-5 text-[#805247]">Database reporting is unavailable. Metrics are not being replaced with sample values.</p>}

        <section aria-label="Clinic overview" className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => <Link key={metric.label} href={metric.href} className="group rounded-[22px] border border-[#334b39]/10 bg-white/75 p-5 shadow-[0_12px_35px_-28px_rgba(35,54,40,0.45)] backdrop-blur transition-transform hover:-translate-y-1 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e5ebe2] text-[#4c6751] [&>svg]:h-[18px] [&>svg]:w-[18px]">{metric.icon}</span>
              <span className="rounded-full bg-[#edf2ea] px-2.5 py-1 font-montserrat text-[9px] font-bold uppercase tracking-[0.08em] text-[#56715b]">{metric.trend}</span>
            </div>
            <p className="font-seasons mt-5 text-[38px] leading-none text-[#2e4433]">{reportData.sourceAvailable ? metric.value : "—"}</p>
            <p className="mt-2 font-montserrat text-[11px] font-semibold text-[#3f4c42]">{metric.label}</p>
          </Link>)}
        </section>

        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.85fr)]">
          <section id="appointments" className="overflow-hidden rounded-[24px] border border-[#334b39]/10 bg-white/80 shadow-[0_12px_35px_-28px_rgba(35,54,40,0.45)]">
            <div className="flex items-center justify-between border-b border-[#334b39]/8 px-5 py-5 sm:px-6">
              <div><h2 className="font-seasons text-[25px] leading-none text-[#2e4433]">Today’s booking requests</h2><p className="mt-2 font-montserrat text-[9px] uppercase tracking-[0.13em] text-[#8a9089]">{reportData.bookingRequests.today} requests · {reportData.bookingRequests.pending} pending</p></div>
              <Link href="/admin/reports" className="hidden items-center gap-2 font-montserrat text-[9px] font-bold uppercase tracking-[0.12em] text-[#526b56] sm:inline-flex">View reports <ChevronRightIcon className="h-3.5 w-3.5" /></Link>
            </div>
            <div className="divide-y divide-[#334b39]/7">
              {reportData.todayRequests.map((request) => <div key={request.id} className="grid grid-cols-[62px_1fr_auto] items-center gap-3 px-5 py-4 sm:grid-cols-[75px_1fr_1fr_auto] sm:gap-4 sm:px-6">
                <div><p className="font-montserrat text-[11px] font-bold text-[#344b38]">{formatTime(request.time)}</p><p className="mt-0.5 font-montserrat text-[8px] text-[#92978f]">{request.id.slice(0, 8)}</p></div>
                <div className="min-w-0"><p className="truncate font-montserrat text-[11px] font-semibold text-[#39473d]">{request.treatment}</p><p className="mt-1 truncate font-montserrat text-[9px] text-[#92978f]">{request.appointmentType}</p></div>
                <p className="hidden truncate font-montserrat text-[10px] text-[#59625b] sm:block">{request.doctor}</p>
                <StatusBadge status={request.status} />
              </div>)}
              {reportData.sourceAvailable && reportData.todayRequests.length === 0 && <p className="px-6 py-10 text-center font-montserrat text-[10px] text-[#92978f]">No booking requests recorded for today.</p>}
              {!reportData.sourceAvailable && <p className="px-6 py-10 text-center font-montserrat text-[10px] text-[#92978f]">Database records are currently unavailable.</p>}
            </div>
            <Link href="/admin/reports" className="flex min-h-12 items-center justify-center border-t border-[#334b39]/8 font-montserrat text-[9px] font-bold uppercase tracking-[0.12em] text-[#526b56] hover:bg-[#f7f6f1]">View all reports</Link>
          </section>

          <section className="rounded-[24px] border border-[#334b39]/10 bg-[#344b38] p-6 text-white shadow-[0_18px_45px_-28px_rgba(30,55,35,0.75)]">
            <div className="flex items-start justify-between"><div><p className="font-montserrat text-[9px] font-semibold uppercase tracking-[0.16em] text-white/45">Weekly activity</p><p className="font-seasons mt-3 text-[38px] leading-none">{reportData.sourceAvailable ? weeklyTotal : "—"}</p><p className="mt-2 font-montserrat text-[10px] text-white/55">booking requests this week</p></div><span className="rounded-full bg-white/10 px-2.5 py-1 font-montserrat text-[9px] font-semibold text-[#d8c7a7]">Database</span></div>
            <div className="mt-8 flex h-40 items-end justify-between gap-2 border-b border-white/10 pb-3">
              {chartValues.map((value, index) => <div key={weekDates[index]} className="flex h-full flex-1 flex-col justify-end gap-2"><div className="group relative flex h-full items-end justify-center"><span className="absolute hidden rounded bg-white px-1.5 py-1 font-montserrat text-[8px] font-bold text-[#344b38] group-hover:block" style={{ bottom: `calc(${value}% + 8px)` }}>{weeklyCounts[index]}</span><div className="w-full max-w-7 rounded-t-md bg-white/20" style={{ height: `${value}%` }} /></div><span className="text-center font-montserrat text-[8px] text-white/45">{chartDays[index]}</span></div>)}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/[0.06] p-3"><p className="font-montserrat text-[8px] uppercase tracking-[0.12em] text-white/40">Confirmed requests</p><p className="font-seasons mt-1.5 text-xl">{reportData.sourceAvailable ? reportData.bookingRequests.confirmed : "—"}</p></div>
              <div className="rounded-xl bg-white/[0.06] p-3"><p className="font-montserrat text-[8px] uppercase tracking-[0.12em] text-white/40">Pending requests</p><p className="font-seasons mt-1.5 text-xl">{reportData.sourceAvailable ? reportData.bookingRequests.pending : "—"}</p></div>
            </div>
          </section>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <section id="catalog" className="rounded-[24px] border border-[#334b39]/10 bg-white/80 p-6">
            <div className="flex items-center justify-between"><h2 className="font-seasons text-[24px] text-[#2e4433]">Catalog health</h2><span className="h-2 w-2 rounded-full bg-[#6c8a70]" /></div>
            <p className="mt-2 font-montserrat text-[10px] leading-5 text-[#858c85]">Current database records for treatments and published results.</p>
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between font-montserrat text-[10px]"><span className="text-[#6f786f]">Available treatments</span><span className="font-bold text-[#3d5141]">{reportData.sourceAvailable ? reportData.treatments.available : "—"}</span></div>
              <div className="flex items-center justify-between font-montserrat text-[10px]"><span className="text-[#6f786f]">Unavailable treatments</span><span className="font-bold text-[#3d5141]">{reportData.sourceAvailable ? reportData.treatments.unavailable : "—"}</span></div>
              <div className="flex items-center justify-between font-montserrat text-[10px]"><span className="text-[#6f786f]">Published before & after sets</span><span className="font-bold text-[#3d5141]">{resultCount}</span></div>
            </div>
          </section>
          <section className="rounded-[24px] border border-[#334b39]/10 bg-white/80 p-6">
            <div className="flex items-center justify-between"><h2 className="font-seasons text-[24px] text-[#2e4433]">Promotions</h2><Link href="/promos" className="font-montserrat text-[9px] font-bold uppercase tracking-[0.1em] text-[#58705b]">View live</Link></div>
            <p className="mt-2 font-montserrat text-[10px] leading-5 text-[#858c85]">{promoCount} active offers are currently visible on the website.</p>
            <div className="mt-5 space-y-3">{promos.map((promo) => <Link href={`/promos#${promo.id}`} key={promo.id} className="flex items-center gap-3 rounded-xl bg-[#f5f3ed] p-3 hover:bg-[#eeece5]"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e5ebe2] text-[#58705b]"><Icon><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7M2 7h20v5H2zM12 7v14" /></Icon></span><div className="min-w-0"><p className="truncate font-montserrat text-[10px] font-semibold text-[#435046]">{promo.title}</p><p className="mt-1 font-montserrat text-[8px] uppercase tracking-[0.1em] text-[#92978f]">{promo.badge}</p></div></Link>)}
              {promos.length === 0 && <p className="py-5 text-center font-montserrat text-[10px] text-[#92978f]">No active promotions.</p>}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
