import DoctorsWorkspace from "@/components/admin/DoctorsWorkspace";
import { getDoctorProfiles } from "@/lib/doctors";
import { Suspense } from "react";

export const metadata = {
  title: "Doctors | Aesthera Mère Admin",
  description: "Manage doctor profiles displayed on the Aesthera Mère website.",
};

async function DoctorDraftWorkspace() {
  const doctors = await getDoctorProfiles();
  return <DoctorsWorkspace initialDoctors={doctors} />;
}

export default function AdminDoctorsPage() {
  return <Suspense fallback={<div className="p-8">Loading doctor profiles…</div>}>
    <DoctorDraftWorkspace />
  </Suspense>;
}
