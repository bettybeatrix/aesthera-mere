import DoctorsContent from "./DoctorsContent";
import { getPublicDoctorPageProfiles } from "@/lib/public-content";
import { Suspense } from "react";

async function PublishedDoctors() {
  const doctors = await getPublicDoctorPageProfiles();
  return <DoctorsContent doctors={doctors} />;
}

export default function DoctorsPage() {
  return <Suspense fallback={<div className="min-h-screen bg-[#f8f5ee]" aria-label="Loading doctors" />}>
    <PublishedDoctors />
  </Suspense>;
}
