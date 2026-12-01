"use client";

import { useMemo, useState } from "react";

type AuditCategory = "Appointments" | "Patient records" | "Website content" | "Account access";
type AuditEntry = {
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  category: AuditCategory;
  result: string;
};

const sampleEntries: AuditEntry[] = [
  {
    timestamp: "Dec 1, 2026 · 9:42 AM",
    actor: "Dr. Raine",
    role: "Doctor",
    action: "Updated appointment status",
    target: "APT-2026-048 · Sofia Reyes",
    category: "Appointments",
    result: "Completed",
  },
  {
    timestamp: "Nov 30, 2026 · 4:18 PM",
    actor: "Clinic administrator",
    role: "Administrator",
    action: "Updated treatment details",
    target: "Oxy Radiance Facial",
    category: "Website content",
    result: "Successful",
  },
  {
    timestamp: "Nov 30, 2026 · 3:02 PM",
    actor: "Dr. Dan",
    role: "Doctor",
    action: "Viewed patient record",
    target: "PAT-1003 · Mika Santos",
    category: "Patient records",
    result: "Viewed",
  },
  {
    timestamp: "Nov 30, 2026 · 11:24 AM",
    actor: "Clinic administrator",
    role: "Administrator",
    action: "Published promotion",
    target: "Holiday Glow Package",
    category: "Website content",
    result: "Successful",
  },
  {
    timestamp: "Nov 29, 2026 · 5:47 PM",
    actor: "Clinic administrator",
    role: "Administrator",
    action: "Signed in",
    target: "Admin Studio",
    category: "Account access",
    result: "Successful",
  },
  {
    timestamp: "Nov 29, 2026 · 10:16 AM",
    actor: "Clinic administrator",
    role: "Administrator",
    action: "Updated appointment status",
    target: "APT-2026-044 · Bianca Lim",
    category: "Appointments",
    result: "Confirmed",
  },
];

const categories: Array<"All activity" | AuditCategory> = [
  "All activity",
  "Appointments",
  "Patient records",
  "Website content",
  "Account access",
];

export default function AuditLogsWorkspace() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("All activity");

  const visibleEntries = useMemo(() => {
    const search = query.trim().toLowerCase();
    return sampleEntries.filter((entry) => {
      const matchesCategory = category === "All activity" || entry.category === category;
      const matchesSearch = !search || [
        entry.timestamp,
        entry.actor,
        entry.role,
        entry.action,
        entry.target,
        entry.category,
        entry.result,
      ].some((value) => value.toLowerCase().includes(search));
      return matchesCategory && matchesSearch;
    });
  }, [category, query]);

  const staffCount = new Set(sampleEntries.map((entry) => entry.actor)).size;

  return (
    <main className="px-5 pb-16 pt-7 sm:px-8 lg:px-10 lg:pt-10">
      <div className="mx-auto max-w-[1460px]">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7a8079]">Administration</p>
            <h1 className="font-seasons mt-3 text-[clamp(2.4rem,4vw,3.7rem)] leading-none text-[#2e4433]">Audit logs</h1>
          </div>
        </header>

        <p className="mt-6 rounded-2xl border border-[#b89a6d]/20 bg-[#eee4d3] px-5 py-4 font-montserrat text-[10px] leading-5 text-[#67583f]">
          Sample activity for preview only. Audit logging is not connected to live admin actions.
        </p>

        <section aria-label="Audit log summary" className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            [sampleEntries.length, "Sample events"],
            [staffCount, "Staff represented"],
            [new Set(sampleEntries.map((entry) => entry.category)).size, "Activity categories"],
          ].map(([value, label]) => (
            <article key={label} className="rounded-2xl border border-[#334b39]/10 bg-white/70 p-4 sm:p-5">
              <p className="font-seasons text-2xl text-[#334b38] sm:text-3xl">{value}</p>
              <p className="mt-2 font-montserrat text-[9px] font-semibold text-[#59625b] sm:text-[10px]">{label}</p>
            </article>
          ))}
        </section>

        <section aria-label="Audit activity" className="mt-5 overflow-hidden rounded-[24px] border border-[#334b39]/10 bg-white/75">
          <div className="grid gap-3 border-b border-[#334b39]/10 p-4 sm:grid-cols-[minmax(220px,1fr)_220px] sm:p-5">
            <label className="flex min-h-11 items-center gap-2 rounded-xl border border-[#334b39]/10 bg-[#f7f6f1] px-3">
              <span className="sr-only">Search audit activity</span>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4 text-[#778078]">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search users, actions, or records…"
                className="w-full bg-transparent font-montserrat text-[10px] outline-none"
              />
            </label>
            <label className="sr-only" htmlFor="audit-category">Filter by category</label>
            <select
              id="audit-category"
              value={category}
              onChange={(event) => setCategory(event.target.value as (typeof categories)[number])}
              className="min-h-11 rounded-xl border border-[#334b39]/10 bg-[#f7f6f1] px-3 font-montserrat text-[10px] text-[#354239] outline-none focus:border-[#344b38]/35 focus:ring-3 focus:ring-[#344b38]/8"
            >
              {categories.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead className="bg-[#faf9f5] font-montserrat text-[8px] font-bold uppercase tracking-[0.1em] text-[#8c918c]">
                <tr>
                  <th scope="col" className="px-5 py-3">Date &amp; time</th>
                  <th scope="col" className="px-5 py-3">User</th>
                  <th scope="col" className="px-5 py-3">Action</th>
                  <th scope="col" className="px-5 py-3">Affected record</th>
                  <th scope="col" className="px-5 py-3">Category</th>
                  <th scope="col" className="px-5 py-3">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#334b39]/7">
                {visibleEntries.map((entry) => (
                  <tr key={`${entry.timestamp}-${entry.action}-${entry.target}`} className="font-montserrat text-[9px] text-[#59625b]">
                    <td className="whitespace-nowrap px-5 py-4 text-[#7a8079]">{entry.timestamp}</td>
                    <td className="px-5 py-4">
                      <span className="block font-semibold text-[#39473d]">{entry.actor}</span>
                      <span className="mt-1 block text-[8px] text-[#92978f]">{entry.role}</span>
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#39473d]">{entry.action}</td>
                    <td className="px-5 py-4">{entry.target}</td>
                    <td className="px-5 py-4">{entry.category}</td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-[#e7efe5] px-2.5 py-1.5 text-[8px] font-bold text-[#4d6e54]">{entry.result}</span>
                    </td>
                  </tr>
                ))}
                {!visibleEntries.length && (
                  <tr>
                    <td colSpan={6} className="px-5 py-16 text-center font-montserrat text-[10px] text-[#8a9089]">
                      No activity matches your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
