"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { APPOINTMENTS_CHANGE_EVENT, listAppointmentRecords } from "@/lib/appointment-data";

type AppointmentRecord = {
  id: string;
  patientId?: string;
  client: string;
  treatment?: string;
  doctor?: string;
  date?: string;
  time?: string;
  status?: string;
  phone?: string;
  email?: string;
};

type PatientRecord = {
  id: string;
  name: string;
  phone: string;
  email: string;
};

function isAppointmentRecord(value: unknown): value is AppointmentRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  const optionalStringFields = ["patientId", "treatment", "doctor", "date", "time", "status", "phone", "email"];
  return typeof record.id === "string" &&
    typeof record.client === "string" &&
    optionalStringFields.every((field) => record[field] === undefined || typeof record[field] === "string");
}

async function readAppointments() {
  const parsed = await listAppointmentRecords();
  if (!parsed) return [];
  const records = parsed.filter(isAppointmentRecord);
  if (records.length !== parsed.length) throw new Error("Some saved appointments could not be searched.");
  return records;
}

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>;
}

function BellIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" /></svg>;
}

function CloseIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M6 6l12 12M18 6 6 18" /></svg>;
}

function formatAppointmentDate(date?: string, time?: string) {
  if (!date) return time || "Date not set";
  const formattedDate = /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Date(`${date}T12:00:00+08:00`).toLocaleDateString("en-PH", { month: "short", day: "numeric" })
    : date;
  return time ? `${formattedDate} · ${time}` : formattedDate;
}

function SearchResults({
  appointments,
  patients,
  error,
  onSelect,
}: {
  appointments: AppointmentRecord[];
  patients: PatientRecord[];
  error: string;
  onSelect: () => void;
}) {
  if (error) return <p role="alert" className="px-4 py-3 font-montserrat text-[10px] text-[#8d4a40]">{error}</p>;
  if (!appointments.length && !patients.length) return <p className="px-4 py-3 font-montserrat text-[10px] text-[#7a8079]">No matching appointments or patients.</p>;

  return (
    <div className="scrollbar-hidden max-h-[min(60vh,420px)] overflow-y-auto p-2">
      {patients.length > 0 && (
        <section>
          <p className="px-3 py-2 font-montserrat text-[8px] font-bold uppercase tracking-[0.14em] text-[#92978f]">Patients</p>
          {patients.map((patient) => (
            <Link
              key={patient.id}
              href={`/admin/patients#${encodeURIComponent(patient.id)}`}
              onClick={onSelect}
              className="block rounded-xl px-3 py-2.5 hover:bg-[#f1f2ec] focus-visible:bg-[#f1f2ec] focus-visible:outline-none"
            >
              <span className="block truncate font-montserrat text-[10px] font-semibold text-[#354239]">{patient.name}</span>
              <span className="mt-1 block truncate font-montserrat text-[9px] text-[#858c85]">{patient.id} · {patient.phone || patient.email || "Patient record"}</span>
            </Link>
          ))}
        </section>
      )}
      {appointments.length > 0 && (
        <section className={patients.length ? "mt-2 border-t border-[#334b39]/8 pt-1" : ""}>
          <p className="px-3 py-2 font-montserrat text-[8px] font-bold uppercase tracking-[0.14em] text-[#92978f]">Appointments</p>
          {appointments.map((appointment) => (
            <Link
              key={appointment.id}
              href={`/admin/appointments#${encodeURIComponent(appointment.id)}`}
              onClick={onSelect}
              className="block rounded-xl px-3 py-2.5 hover:bg-[#f1f2ec] focus-visible:bg-[#f1f2ec] focus-visible:outline-none"
            >
              <span className="flex items-center justify-between gap-3">
                <span className="truncate font-montserrat text-[10px] font-semibold text-[#354239]">{appointment.client}</span>
                <span className="shrink-0 font-montserrat text-[8px] font-semibold text-[#718071]">{appointment.status || "Pending"}</span>
              </span>
              <span className="mt-1 block truncate font-montserrat text-[9px] text-[#858c85]">{appointment.id} · {appointment.treatment || "Appointment"} · {formatAppointmentDate(appointment.date, appointment.time)}</span>
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}

export default function AdminHeaderTools({ showSearch = true, appointmentsHref = "/admin/appointments" }: { showSearch?: boolean; appointmentsHref?: string }) {
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [storageError, setStorageError] = useState("");
  const [query, setQuery] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  useEffect(() => {
    function refreshAppointments() { void (async () => {
      try {
        setAppointments(await readAppointments());
        setStorageError("");
      } catch (error) {
        setAppointments([]);
        setStorageError(error instanceof Error ? error.message : "Saved appointments could not be read.");
      }
    })(); }

    refreshAppointments();
    window.addEventListener("storage", refreshAppointments);
    window.addEventListener(APPOINTMENTS_CHANGE_EVENT, refreshAppointments);
    return () => {
      window.removeEventListener("storage", refreshAppointments);
      window.removeEventListener(APPOINTMENTS_CHANGE_EVENT, refreshAppointments);
    };
  }, []);

  useEffect(() => {
    if (!notificationsOpen && !mobileSearchOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNotificationsOpen(false);
        setMobileSearchOpen(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [notificationsOpen, mobileSearchOpen]);

  const term = query.trim().toLowerCase();
  const { matchingAppointments, matchingPatients } = useMemo(() => {
    if (term.length < 2) return { matchingAppointments: [], matchingPatients: [] };

    const appointmentMatches = appointments.filter((appointment) =>
      [
        appointment.id,
        appointment.client,
        appointment.treatment,
        appointment.doctor,
        appointment.date,
        appointment.time,
        appointment.status,
        appointment.phone,
        appointment.email,
      ].some((value) => value?.toLowerCase().includes(term)),
    ).slice(0, 5);

    const patientMap = new Map<string, PatientRecord>();
    for (const appointment of appointments) {
      const id = appointment.patientId || `PAT-${appointment.id.replace(/^APT-/, "")}`;
      if (!patientMap.has(id)) {
        patientMap.set(id, {
          id,
          name: appointment.client,
          phone: appointment.phone || "",
          email: appointment.email || "",
        });
      }
    }
    const patientMatches = [...patientMap.values()].filter((patient) =>
      [patient.id, patient.name, patient.phone, patient.email].some((value) => value.toLowerCase().includes(term)),
    ).slice(0, 5);

    return { matchingAppointments: appointmentMatches, matchingPatients: patientMatches };
  }, [appointments, term]);

  const pendingAppointments = useMemo(() =>
    appointments
      .filter((appointment) => appointment.status?.toLowerCase() === "pending")
      .sort((a, b) => `${a.date ?? ""} ${a.time ?? ""}`.localeCompare(`${b.date ?? ""} ${b.time ?? ""}`)),
  [appointments]);

  function closeSearch() {
    setMobileSearchOpen(false);
    setQuery("");
  }

  function searchPanel(mobile = false) {
    return (
      <>
        <div className="flex min-h-10 items-center gap-3 rounded-full border border-[#2f4434]/10 bg-white/70 px-4 text-[#6f786f]">
          <SearchIcon />
          <label className="sr-only" htmlFor={mobile ? "admin-mobile-search" : "admin-search"}>Search appointments and patients</label>
          <input
            id={mobile ? "admin-mobile-search" : "admin-search"}
            type="search"
            autoFocus={mobile}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search patients and appointments…"
            className="w-full bg-transparent font-montserrat text-[11px] text-[#28332b] outline-none placeholder:text-[#8c918b]"
          />
          {mobile && <button type="button" onClick={closeSearch} aria-label="Close search" className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-[#edf0e9]"><CloseIcon /></button>}
        </div>
        {term.length >= 2 && (
          <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-[#334b39]/10 bg-[#fbfaf6] shadow-xl">
            <SearchResults
              appointments={matchingAppointments}
              patients={matchingPatients}
              error={storageError}
              onSelect={closeSearch}
            />
          </div>
        )}
        {term.length > 0 && term.length < 2 && (
          <p className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 rounded-2xl border border-[#334b39]/10 bg-[#fbfaf6] px-4 py-3 font-montserrat text-[9px] text-[#7a8079] shadow-xl">Type at least 2 characters to search.</p>
        )}
      </>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
      {showSearch && <div className="relative hidden w-full max-w-[360px] md:block">
        {searchPanel()}
      </div>}
      {showSearch && <button
        type="button"
        onClick={() => setMobileSearchOpen(true)}
        aria-label="Search appointments and patients"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#2f4434]/10 bg-white/75 text-[#45584a] md:hidden"
      >
        <SearchIcon />
      </button>}
      {showSearch && mobileSearchOpen && (
        <div className="fixed inset-0 z-[60] bg-[#172119]/45 p-4 pt-20 md:hidden" role="dialog" aria-modal="true" aria-label="Search appointments and patients">
          <button type="button" onClick={closeSearch} aria-label="Close search" className="absolute inset-0 z-0" />
          <div className="relative z-10">{searchPanel(true)}</div>
        </div>
      )}

      <div className="relative">
        <button
          type="button"
          onClick={() => setNotificationsOpen((open) => !open)}
          aria-expanded={notificationsOpen}
          aria-controls="admin-notifications"
          aria-label={`Notifications: ${pendingAppointments.length} pending appointment${pendingAppointments.length === 1 ? "" : "s"}`}
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#2f4434]/10 bg-white/75 text-[#45584a] transition-colors hover:bg-white"
        >
          <BellIcon />
          {pendingAppointments.length > 0 && <span className="absolute right-1.5 top-1.5 min-w-4 rounded-full bg-[#a47a55] px-1 text-center font-montserrat text-[8px] font-bold leading-4 text-white">{pendingAppointments.length > 9 ? "9+" : pendingAppointments.length}</span>}
        </button>
        {notificationsOpen && (
          <>
            <button type="button" onClick={() => setNotificationsOpen(false)} aria-label="Close notifications" className="fixed inset-0 z-40 cursor-default" />
            <section id="admin-notifications" aria-label="Pending appointment notifications" className="absolute right-0 top-[calc(100%+10px)] z-50 w-[min(90vw,360px)] overflow-hidden rounded-[20px] border border-[#334b39]/10 bg-[#fbfaf6] shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#334b39]/8 px-4 py-4">
                <div>
                  <h2 className="font-seasons text-xl text-[#334b38]">Notifications</h2>
                  <p className="mt-1 font-montserrat text-[8px] uppercase tracking-[0.1em] text-[#8a9089]">{pendingAppointments.length} pending appointments</p>
                </div>
                <button type="button" onClick={() => setNotificationsOpen(false)} aria-label="Close notifications" className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#edf0e9]"><CloseIcon /></button>
              </div>
              {storageError ? (
                <p role="alert" className="px-4 py-5 font-montserrat text-[10px] text-[#8d4a40]">{storageError}</p>
              ) : pendingAppointments.length ? (
                <ul className="scrollbar-hidden max-h-[min(60vh,420px)] divide-y divide-[#334b39]/8 overflow-y-auto">
                  {pendingAppointments.slice(0, 8).map((appointment) => (
                    <li key={appointment.id}>
                      <Link href={`${appointmentsHref}#${encodeURIComponent(appointment.id)}`} onClick={() => setNotificationsOpen(false)} className="block px-4 py-3 hover:bg-[#f1f2ec]">
                        <span className="block truncate font-montserrat text-[10px] font-semibold text-[#354239]">{appointment.client}</span>
                        <span className="mt-1 block truncate font-montserrat text-[9px] text-[#858c85]">{appointment.treatment || "Appointment"} · {formatAppointmentDate(appointment.date, appointment.time)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-4 py-6 font-montserrat text-[10px] text-[#7a8079]">You’re all caught up.</p>
              )}
              {pendingAppointments.length > 8 && (
                <Link href={appointmentsHref} onClick={() => setNotificationsOpen(false)} className="flex min-h-11 items-center justify-center border-t border-[#334b39]/8 font-montserrat text-[9px] font-bold uppercase tracking-[0.1em] text-[#526b56] hover:bg-[#f1f2ec]">View all appointments</Link>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
