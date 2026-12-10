import TreatmentsWorkspace from "@/components/admin/TreatmentsWorkspace";
import { getManagedTreatments } from "@/lib/treatments";
import { Suspense } from "react";

export const metadata = {
  title: "Treatments | Aesthera Mère Admin",
  description: "Manage treatment categories, collections, prices and public details.",
};

async function TreatmentsContent() {
  const treatments = await getManagedTreatments();
  return <TreatmentsWorkspace initialTreatments={treatments} />;
}

export default function AdminTreatmentsPage() {
  return <Suspense fallback={<div className="p-8">Loading treatments…</div>}><TreatmentsContent /></Suspense>;
}
