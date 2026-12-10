import type { Metadata } from "next";
import { connection } from "next/server";
import ReportsWorkspace from "@/components/admin/ReportsWorkspace";
import { getReportBookings } from "@/lib/overview-reports";

export const metadata: Metadata = {
  title: "Reports | Aesthera Mère Admin",
  description: "Booking activity and attendance reports for Aesthera Mère.",
};

export default async function ReportsPage() {
  await connection();
  const reportData = await getReportBookings().catch(() => ({ sourceAvailable: false, bookings: [] }));
  return <ReportsWorkspace bookings={reportData.bookings} sourceAvailable={reportData.sourceAvailable} />;
}
