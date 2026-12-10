import DoctorsContent from "./DoctorsContent";
import { getPublicDoctorPageProfiles } from "@/lib/public-content";
import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

async function PublishedDoctors() {
  const doctors = await getPublicDoctorPageProfiles();
  return <DoctorsContent doctors={doctors} />;
}

export default function DoctorsPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#FFFCF3]">
        <section className="mx-auto max-w-[1200px] px-6 pb-5 pt-14 text-center md:px-10 md:pb-8 md:pt-16">
          <h1 className="font-seasons text-[44px] leading-[1.1] text-[#4C5534] sm:text-[50px] md:text-[56px]">
            Meet Our Experts
          </h1>
          <div data-motion="rule" className="mx-auto my-5 h-px w-14 bg-[#B59A67]" />
          <p data-motion="text" data-motion-delay="100" className="mx-auto max-w-[650px] font-montserrat text-[13px] leading-7 text-[#666759] md:text-[14px]">
            Get to know the medical professionals dedicated to personalized aesthetic care.
          </p>
        </section>
        <Suspense
          fallback={
            <div className="mx-auto grid max-w-[1200px] gap-10 px-6 pb-16 pt-8 md:grid-cols-2 md:gap-14 md:px-10 md:pb-20 md:pt-10" aria-label="Loading doctors">
              <div className="aspect-[4/5] rounded-2xl bg-[#eae7dc]" />
              <div className="space-y-6 pt-4" aria-hidden="true">
                <div className="h-10 w-3/4 rounded-lg bg-[#eae7dc]" />
                <div className="h-4 w-1/2 rounded bg-[#eae7dc]" />
                <div className="h-28 rounded-lg bg-[#eae7dc]" />
              </div>
            </div>
          }
        >
          <PublishedDoctors />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
