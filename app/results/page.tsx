import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ResultsGallery from "@/components/ResultsGallery";
import { getPublicResults } from "@/lib/public-content";
import { Suspense } from "react";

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
      <Navbar />
      <main className="bg-[#FFFCF3]">
        <Suspense fallback={<div className="min-h-[520px] bg-[#FFFCF3]" aria-label="Loading results" />}>
          <PublishedResults />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
