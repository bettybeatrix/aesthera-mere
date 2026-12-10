import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import Appointments from "@/app/admin/appointments/page";
import Calendar from "@/app/admin/calendar/page";
import Patients from "@/app/admin/patients/page";
import Doctors from "@/app/admin/doctors/page";
import Treatments from "@/app/admin/treatments/page";
import Promotions from "@/app/admin/promotions/page";
import Results from "@/app/admin/results/page";
import Testimonials from "@/app/admin/testimonials/page";
import Content from "@/app/admin/content/page";
import Messages from "@/app/admin/messages/page";
import Reports from "@/app/admin/reports/page";
import Users from "@/app/admin/users/page";
import Settings from "@/app/admin/settings/page";
import AuditLogs from "@/app/admin/audit-logs/page";
import Overview from "@/app/admin/page";

const pages: Record<string, ComponentType> = {
  overview: Overview, appointments: Appointments, calendar: Calendar, patients: Patients,
  doctors: Doctors, treatments: Treatments, promotions: Promotions, results: Results,
  testimonials: Testimonials, content: Content, messages: Messages, reports: Reports,
  users: Users, settings: Settings, "audit-logs": AuditLogs,
};

export default async function SuperadminModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  const Page = pages[module];
  if (!Page) notFound();
  return <Page />;
}
