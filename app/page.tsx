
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

export default async function Home() {
  const [doctors, treatments, results, testimonials, promotions] = await Promise.all([
    getHomeDoctors(), getPublicTreatmentCategories(), getHomeResults(), getPublicTestimonials(), getHomePromotions(),
  ]);
  return (
    <>
      <Navbar />

      <main id="top">
        {/* 1. Hero */}
        <Hero />

        {/* 2. Meet Our Doctors */}
        <div data-scroll-reveal="up">
          <MeetOurDoctors doctors={doctors} />
        </div>

        {/* 3. Our Treatments */}
        <div data-scroll-reveal="up">
          <Treatments categories={treatments} />
        </div>

        {/* 4. Treatment Results */}
        <div data-scroll-reveal="up">
          <Results results={results} />
        </div>

        {/* 5. Client Testimonials */}
        <div data-scroll-reveal="up">
          <Testimonials featuredTestimonials={testimonials.featured} supportingTestimonials={testimonials.supporting} />
        </div>

        {/* 6. About Aesthera */}
        <div data-scroll-reveal="up">
          <About />
        </div>

        {/* 7. Our Promotions */}
        <div data-scroll-reveal="up">
          <Promos promotions={promotions} />
        </div>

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
