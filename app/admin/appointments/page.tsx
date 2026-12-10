import type { Metadata } from "next";
import WebsiteBookingRequestsWorkspace from "@/components/admin/WebsiteBookingRequestsWorkspace";

export const metadata: Metadata = {
  title: "Appointments | Aesthera Mère Admin",
  description: "Manage appointments for Aesthera Mère.",
};

export default function AppointmentsPage() {
  return <WebsiteBookingRequestsWorkspace />;
}
