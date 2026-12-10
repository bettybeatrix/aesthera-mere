import ConsultationClient from "@/components/ConsultationClient";
import { getPublicClinicDetails } from "@/lib/public-content";
import { Suspense } from "react";

async function ConsultationData({ showClassPass = false }: { showClassPass?: boolean }) {
  return <ConsultationClient showClassPass={showClassPass} clinic={await getPublicClinicDetails()} />;
}

export default function Consultation({ showClassPass = false }: { showClassPass?: boolean }) {
  return <Suspense fallback={<section className="min-h-[350px] bg-[#FFFCF3]" aria-label="Loading consultation" />}><ConsultationData showClassPass={showClassPass} /></Suspense>;
}
