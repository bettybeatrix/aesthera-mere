import type { Metadata } from "next";
import FAQContent from "./FAQContent";
import { getPublicFAQsWithCare } from "@/lib/public-content";
import { Suspense } from "react";
import PublicPageFallback from "@/components/PublicPageFallback";

export const metadata: Metadata = {
  title: "FAQs | Aesthera Mère",
  description:
    "Find helpful information about Aesthera Mère consultations, treatments, promotions, and clinic visits.",
};

export default function FAQPage() {
  return <Suspense fallback={<PublicPageFallback label="FAQs" />}><FAQContentData /></Suspense>;
}

async function FAQContentData() {
  const items = await getPublicFAQsWithCare();
  return (
    <>
      <main className="min-h-screen bg-[#FFFCF3] text-[#4C5534]">
        <FAQContent items={items} />
      </main>
    </>
  );
}
