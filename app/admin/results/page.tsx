import ResultsWorkspace from "@/components/admin/ResultsWorkspace";
import { getAdminTreatmentResults } from "@/lib/results";
import { Suspense } from "react";

export const metadata = {
  title: "Results | Aesthera Mère Admin",
};

async function ResultDraftWorkspace() {
  const results = await getAdminTreatmentResults();
  return <ResultsWorkspace initialResults={results} />;
}

export default function AdminResultsPage() {
  return <Suspense fallback={<div className="p-8">Loading treatment results…</div>}>
    <ResultDraftWorkspace />
  </Suspense>;
}
