import FooterClient from "@/components/FooterClient";
import { getPublicClinicDetails } from "@/lib/public-content";
import { Suspense } from "react";

async function FooterData() {
  return <FooterClient clinic={await getPublicClinicDetails()} />;
}

export default function Footer() {
  return <Suspense fallback={<footer className="min-h-[320px] bg-[#FFFCF3]" aria-label="Loading footer" />}><FooterData /></Suspense>;
}
