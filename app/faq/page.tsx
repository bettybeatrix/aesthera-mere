import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FAQContent from "./FAQContent";
import { getPublicFAQs } from "@/lib/public-content";

export const metadata: Metadata = {
  title: "FAQs | Aesthera Mère",
  description:
    "Find helpful information about Aesthera Mère consultations, treatments, promotions, and clinic visits.",
};

export default async function FAQPage() {
  const items = await getPublicFAQs();
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#FFFCF3] text-[#4C5534]">
        <FAQContent items={items} />
      </main>
      <Footer />
    </>
  );
}
