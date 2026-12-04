import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ResultsGallery from "@/components/ResultsGallery";
import { getPublicResults } from "@/lib/public-content";

export const metadata: Metadata = {
  title: "Before & After Results | Aesthera Mère",
  description:
    "Browse before-and-after photographs by treatment at Aesthera Mère.",
};

export default async function ResultsPage() {
  const results = await getPublicResults();
  return (
    <>
      <Navbar />
      <main className="bg-[#FFFCF3]">
        <ResultsGallery results={results} />
      </main>
      <Footer />
    </>
  );
}
