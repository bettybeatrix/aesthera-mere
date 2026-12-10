
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import MeetOurDoctors from "@/components/MeetOurDoctors";
import Treatments from "@/components/Treatments";
import Results from "@/components/Results";
import Testimonials from "@/components/Testimonials";
import About from "@/components/About";
import Promos from "@/components/Promos";
import Consultation from "@/components/Consultation";
import Footer from "@/components/Footer";
import { getHomeDoctors, getHomePromotions, getHomeResults, getPublicTestimonials, getPublicTreatmentCategories } from "@/lib/public-content";
import { Suspense } from "react";
import { getContentEntries, publishedContent } from "@/lib/site-content";
import { getHomepageHero } from "@/lib/homepage-hero";

async function HomeHero() {
  return <Hero settings={await getHomepageHero()} />;
}

async function HomeDoctors() {
  const doctors = await getHomeDoctors();
  return <div data-scroll-reveal="up"><MeetOurDoctors doctors={doctors} /></div>;
}

async function HomeResults() {
  const results = await getHomeResults();
  return <div data-scroll-reveal="up"><Results results={results} /></div>;
}

async function HomePromos() {
  const promotions = await getHomePromotions();
  return <div data-scroll-reveal="up"><Promos promotions={promotions} /></div>;
}

async function HomeTestimonials() {
  const testimonials = await getPublicTestimonials();
  return <div data-scroll-reveal="up"><Testimonials featuredTestimonials={testimonials.featured} supportingTestimonials={testimonials.supporting} /></div>;
}

async function HomeAbout() {
  const entries = await getContentEntries();
  return <div data-scroll-reveal="up"><About heading={publishedContent(entries, "about-home-heading").body} description={publishedContent(entries, "about-home-body").body} /></div>;
}

export default async function Home() {
  const treatments = await getPublicTreatmentCategories();
  return (
    <>
      <Navbar />

      <main id="top">
        {/* 1. Hero */}
        <Suspense fallback={<div className="min-h-[650px] bg-[#4C5534] lg:min-h-[730px]" aria-label="Loading homepage hero" />}>
          <HomeHero />
        </Suspense>

        {/* 2. Meet Our Doctors */}
        <Suspense fallback={<div className="min-h-[520px] bg-[#FFFCF3]" aria-label="Loading doctors" />}>
          <HomeDoctors />
        </Suspense>

        {/* 3. Our Treatments */}
        <div data-scroll-reveal="up">
          <Treatments categories={treatments} />
        </div>

        {/* 4. Treatment Results */}
        <Suspense fallback={<div className="min-h-[480px] bg-[#FFFCF3]" aria-label="Loading results" />}>
          <HomeResults />
        </Suspense>

        {/* 5. Client Testimonials */}
        <Suspense fallback={<div className="min-h-[450px] bg-[#FFFCF3]" aria-label="Loading testimonials" />}>
          <HomeTestimonials />
        </Suspense>

        {/* 6. About Aesthera */}
        <Suspense fallback={<div className="min-h-[500px] bg-[#FFFCF3]" aria-label="Loading About section" />}>
          <HomeAbout />
        </Suspense>

        {/* 7. Our Promotions */}
        <Suspense fallback={<div className="min-h-[480px] bg-[#FFFCF3]" aria-label="Loading promotions" />}>
          <HomePromos />
        </Suspense>

        {/* 8. Ending Card */}
        <div data-scroll-reveal="up">
          <Consultation showClassPass />
        </div>
      </main>

      {/* 9. Footer */}
      <Footer />
    </>
  );
}
