import "server-only";

import { createClient } from "@supabase/supabase-js";

export type BookingRequestStatus = "pending" | "confirmed" | "completed" | "cancelled";

export type ReportBreakdownItem = {
  label: string;
  count: number;
};

export type OverviewReportData = {
  generatedAt: string;
  bookingRequests: {
    total: number;
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
    weekly: ReportBreakdownItem[];
    byTreatment: ReportBreakdownItem[];
    byDoctor: ReportBreakdownItem[];
    byType: ReportBreakdownItem[];
  };
  treatments: {
    total: number;
    available: number;
    unavailable: number;
  };
  doctors: {
    total: number;
    published: number;
  };
  patients: {
    total: null;
    source: "pending-patient-module";
  };
  appointments: {
    total: null;
    source: "pending-appointments-module";
  };
};

type CountResult = { count: number | null; error: { message: string } | null };

function database() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new Error("Overview & Reports database configuration is missing.");
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function manilaDateKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function dateKeyDaysAgo(days: number, today: string) {
  const [year, month, day] = today.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day - days)).toISOString().slice(0, 10);
}

function increment(map: Map<string, number>, value: string | null | undefined) {
  const label = value?.trim() || "Not specified";
  map.set(label, (map.get(label) ?? 0) + 1);
}

function sortedBreakdown(map: Map<string, number>): ReportBreakdownItem[] {
  return [...map.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

function assertQuery<T extends { error: { message: string } | null }>(result: T, source: string) {
  if (result.error) {
    throw new Error(`Unable to load ${source}: ${result.error.message}`);
  }
}

/**
 * Read-only reporting queries. This intentionally avoids patient contact details.
 * Booking requests are reported separately from confirmed clinic appointments.
 * Patient and appointment totals remain unavailable until those modules provide
 * their authoritative database sources.
 */
export async function getOverviewReportData(): Promise<OverviewReportData> {
  const db = database();
  const today = manilaDateKey(new Date());
  const weekStart = dateKeyDaysAgo(6, today);

  const [
    bookingTotal,
    pending,
    confirmed,
    completed,
    cancelled,
    weeklyRequests,
    treatments,
    doctors,
  ] = await Promise.all([
    db.from("booking_requests").select("id", { count: "exact", head: true }),
    db.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    db.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "confirmed"),
    db.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "completed"),
    db.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "cancelled"),
    db.from("booking_requests")
      .select("preferred_date,status,appointment_type,treatment,preferred_doctor")
      .gte("preferred_date", weekStart)
      .lte("preferred_date", today)
      .order("preferred_date", { ascending: true })
      .limit(5000),
    db.from("treatments").select("id,is_available,is_deleted,content").eq("is_deleted", false).limit(5000),
    db.from("doctor_profiles").select("id,is_published").limit(5000),
  ]);

  assertQuery(bookingTotal, "booking request total");
  assertQuery(pending, "pending booking requests");
  assertQuery(confirmed, "confirmed booking requests");
  assertQuery(completed, "completed booking requests");
  assertQuery(cancelled, "cancelled booking requests");
  assertQuery(weeklyRequests, "weekly booking requests");
  assertQuery(treatments, "treatment catalog");
  assertQuery(doctors, "doctor profiles");

  const requests = weeklyRequests.data ?? [];
  const weeklyCounts = new Map<string, number>();
  const treatmentCounts = new Map<string, number>();
  const doctorCounts = new Map<string, number>();
  const typeCounts = new Map<string, number>();

  for (let offset = 6; offset >= 0; offset -= 1) {
    const key = dateKeyDaysAgo(offset, today);
    weeklyCounts.set(key, 0);
  }

  for (const request of requests) {
    if (request.preferred_date) {
      weeklyCounts.set(
        request.preferred_date,
        (weeklyCounts.get(request.preferred_date) ?? 0) + 1,
      );
    }
    increment(treatmentCounts, request.treatment);
    increment(doctorCounts, request.preferred_doctor);
    increment(typeCounts, request.appointment_type);
  }

  const treatmentRows = treatments.data ?? [];
  const doctorRows = doctors.data ?? [];

  return {
    generatedAt: new Date().toISOString(),
    bookingRequests: {
      total: bookingTotal.count ?? 0,
      pending: pending.count ?? 0,
      confirmed: confirmed.count ?? 0,
      completed: completed.count ?? 0,
      cancelled: cancelled.count ?? 0,
      weekly: [...weeklyCounts.entries()].map(([label, count]) => ({ label, count })),
      byTreatment: sortedBreakdown(treatmentCounts),
      byDoctor: sortedBreakdown(doctorCounts),
      byType: sortedBreakdown(typeCounts),
    },
    treatments: {
      total: treatmentRows.length,
      available: treatmentRows.filter((row) => row.is_available).length,
      unavailable: treatmentRows.filter((row) => !row.is_available).length,
    },
    doctors: {
      total: doctorRows.length,
      published: doctorRows.filter((row) => row.is_published).length,
    },
    patients: {
      total: null,
      source: "pending-patient-module",
    },
    appointments: {
      total: null,
      source: "pending-appointments-module",
    },
  };
}
