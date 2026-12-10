import type { Metadata } from "next";
import ResultsGallery from "@/components/ResultsGallery";
import { getPublicResults } from "@/lib/public-content";
import { Suspense } from "react";
import PublicPageFallback from "@/components/PublicPageFallback";

export const metadata: Metadata = {
  title: "Before & After Results | Aesthera Mère",
  description:
    "Browse before-and-after photographs by treatment at Aesthera Mère.",
};

async function PublishedResults() {
  const results = await getPublicResults();
  return <ResultsGallery results={results} />;
}

export default function ResultsPage() {
  return (
    <>
      <main className="bg-[#FFFCF3]">
        <Suspense fallback={<PublicPageFallback label="results" />}>
          <PublishedResults />
        </Suspense>
      </main>
    </>
  );
}
