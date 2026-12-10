import type { Metadata } from "next";
import AppointmentSources from "@/components/admin/AppointmentSources";

export const metadata: Metadata = {
  title: "Appointments | Aesthera Mère Admin",
  description: "Manage appointments for Aesthera Mère.",
};

export default function AppointmentsPage() {
  return <AppointmentSources />;
}
