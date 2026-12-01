"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ADMIN_AUDIT_CHANGE_EVENT,
  type AdminAuditEntry,
  type AuditCategory,
  readAdminAuditEntries,
} from "@/lib/admin-audit";

type AuditFilter = "All activity" | AuditCategory;

const sampleEntries: AdminAuditEntry[] = [
  { id: "sample-1", timestamp: "2026-12-01T01:42:00.000Z", actor: "Clinic administrator (sample)", action: "Viewed booking", category: "Appointments", recordId: "APT-1024", summary: "Opened Sofia Reyes’s appointment details." },
  { id: "sample-2", timestamp: "2026-12-01T01:38:00.000Z", actor: "Clinic administrator (sample)", action: "Changed booking status", category: "Appointments", recordId: "APT-1026", summary: "Changed status from Pending to Confirmed." },
  { id: "sample-3", timestamp: "2026-11-30T08:02:00.000Z", actor: "Clinic administrator (sample)", action: "Viewed patient record", category: "Patient records", recordId: "PAT-1003", summary: "Opened Mika Santos’s patient record." },
  { id: "sample-4", timestamp: "2026-11-30T07:50:00.000Z", actor: "Clinic administrator (sample)", action: "Changed patient data", category: "Patient records", recordId: "PAT-1002", summary: "Updated contact details while editing a booking." },
  { id: "sample-5", timestamp: "2026-11-29T09:47:00.000Z", actor: "Clinic administrator (sample)", action: "Viewed booking", category: "Appointments", recordId: "APT-1025", summary: "Opened Bianca Lim’s appointment details." },
  { id: "sample-6", timestamp: "2026-11-29T05:30:00.000Z", actor: "Clinic administrator (sample)", action: "Opened email composer", category: "Messages", recordId: "PAT-1003", summary: "Prepared a manual email; delivery was not confirmed." },
];

const filters: AuditFilter[] = ["All activity", "Appointments", "Patient records", "Messages"];

function formatTimestamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid timestamp";
  return date.toLocaleString("en-PH", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function errorText(error: unknown) {
  return error instanceof Error ? error.message : "The audit log could not be read.";
}

export default function AuditLogsWorkspace() {
  const [entries, setEntries] = useState<AdminAuditEntry[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<AuditFilter>("All activity");
  const [storageError, setStorageError] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    function refresh() {
      try {
        setEntries(readAdminAuditEntries());
        setStorageError("");
      } catch (error) {
        setEntries([]);
        setStorageError(errorText(error));
      } finally {
        setLoaded(true);
      }
    }

    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener(ADMIN_AUDIT_CHANGE_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(ADMIN_AUDIT_CHANGE_EVENT, refresh);
    };
  }, []);

  const usingSamples = loaded && entries.length === 0 && !storageError;
  const allEntries = usingSamples ? sampleEntries : entries;
  const visibleEntries = useMemo(() => {
    const search = query.trim().toLowerCase();
    return allEntries.filter((entry) => {
      const matchesFilter = filter === "All activity" || entry.category === filter;
      const matchesSearch = !search || [
        entry.timestamp,
        entry.actor,
        entry.action,
        entry.category,
        entry.recordId,
        entry.summary,
      ].some((value) => value.toLowerCase().includes(search));
      return matchesFilter && matchesSearch;
    });
  }, [allEntries, filter, query]);

  const viewCount = allEntries.filter((entry) => entry.action.toLowerCase().startsWith("viewed")).length;
  const changedCount = allEntries.filter((entry) => entry.action.toLowerCase().includes("changed") || entry.action.toLowerCase().includes("updated") || entry.action.toLowerCase().includes("created") || entry.action.toLowerCase().includes("deleted")).length;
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
          {usingSamples
            ? "Sample activity shows how booking and patient views or changes are recorded. Live events are saved only in this browser."
            : "Browser-local demo audit history. Events use a generic administrator identity because staff sign-in is not authenticated."}
        </p>
        {storageError && <p role="alert" className="mt-3 rounded-xl border border-[#9a4d42]/20 bg-[#f7e9e5] px-4 py-3 font-montserrat text-[10px] text-[#8d4a40]">{storageError}</p>}

        <section aria-label="Audit log summary" className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            [allEntries.length, usingSamples ? "Sample events" : "Recorded events"],
            [viewCount, "Views recorded"],
            [changedCount, "Changes recorded"],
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
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search users, actions, or records…" className="w-full bg-transparent font-montserrat text-[10px] outline-none" />
            </label>
            <label className="sr-only" htmlFor="audit-category">Filter by category</label>
            <select id="audit-category" value={filter} onChange={(event) => setFilter(event.target.value as AuditFilter)} className="min-h-11 rounded-xl border border-[#334b39]/10 bg-[#f7f6f1] px-3 font-montserrat text-[10px] text-[#354239] outline-none">
              {filters.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead className="bg-[#faf9f5] font-montserrat text-[8px] font-bold uppercase tracking-[0.1em] text-[#8c918c]">
                <tr>
                  <th scope="col" className="px-5 py-3">Date &amp; time</th>
                  <th scope="col" className="px-5 py-3">User</th>
                  <th scope="col" className="px-5 py-3">Activity</th>
                  <th scope="col" className="px-5 py-3">Record</th>
                  <th scope="col" className="px-5 py-3">Details</th>
                  <th scope="col" className="px-5 py-3">Category</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#334b39]/7">
                {visibleEntries.map((entry) => (
                  <tr key={entry.id} className="font-montserrat text-[9px] text-[#59625b]">
                    <td className="whitespace-nowrap px-5 py-4 text-[#7a8079]">{formatTimestamp(entry.timestamp)}</td>
                    <td className="px-5 py-4 font-semibold text-[#39473d]">{entry.actor}</td>
                    <td className="px-5 py-4 font-semibold text-[#39473d]">{entry.action}</td>
                    <td className="px-5 py-4">{entry.recordId}</td>
                    <td className="max-w-[360px] px-5 py-4">{entry.summary}</td>
                    <td className="px-5 py-4">{entry.category}</td>
                  </tr>
                ))}
                {!visibleEntries.length && (
                  <tr>
                    <td colSpan={6} className="px-5 py-16 text-center font-montserrat text-[10px] text-[#8a9089]">
                      {loaded ? "No activity matches your search." : "Loading audit activity…"}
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
