import type { StaticImageData } from "next/image";
import type { TreatmentCategory } from "@/data/treatments";
import { getTreatmentCategories } from "@/lib/treatments";
import type { TreatmentResult } from "@/data/results";
import { getTreatmentResults } from "@/lib/results";
import { getTestimonials } from "@/lib/testimonials";
import type { FAQItem } from "@/app/faq/faqData";
import { getContentEntries, publishedContent } from "@/lib/site-content";
import type { HomeDoctor } from "@/data/doctor-page";
import { getDoctorProfiles } from "@/lib/doctors";
import { getPromos } from "@/lib/promos";
import { readPublicPublications } from "@/lib/clinic-management-db";

/** Public page data boundary. Current values are the existing frontend seeds. */
export async function getPublicTreatmentCategories(): Promise<TreatmentCategory[]> {
  return getTreatmentCategories();
}

export async function getPublicTreatmentCategory(slug: string) {
  return (await getPublicTreatmentCategories()).find((category) => category.slug === slug);
}

export async function getPublicTreatmentGroup(categorySlug: string, groupSlug: string) {
  const category = await getPublicTreatmentCategory(categorySlug);
  const group = category?.groups.find((item) => item.slug === groupSlug);
  return category && group ? { category, group } : undefined;
}

export async function getPublicTreatment(categorySlug: string, groupSlug: string, treatmentSlug: string) {
  const result = await getPublicTreatmentGroup(categorySlug, groupSlug);
  const treatment = result?.group.treatments.find((item) => item.slug === treatmentSlug);
  return result && treatment ? { ...result, treatment } : undefined;
}

export type TreatmentNavigationCategory = {
  title: string;
  slug: string;
  items: { title: string; slug: string; section?: string }[];
};

export async function getPublicTreatmentNavigation(): Promise<TreatmentNavigationCategory[]> {
  return (await getPublicTreatmentCategories()).map((category) => ({
    title: category.name,
    slug: category.slug,
    items: category.groups.map((group) => ({ title: group.title, slug: group.slug, section: group.section })),
  }));
}

export type BookingTreatmentOption = { name: string; doctorLed: boolean };

export async function getPublicBookingTreatments(): Promise<BookingTreatmentOption[]> {
  const doctorLedGroups = new Set([
    "botox-treatments", "dermal-fillers", "signature-skin-boosters",
    "renewal-therapy", "collagen-treatments", "weight-management",
  ]);
  return (await getPublicTreatmentCategories()).flatMap((category) =>
    category.groups.flatMap((group) => group.treatments.map((treatment) => ({
      name: treatment.name,
      doctorLed: doctorLedGroups.has(group.slug),
    }))),
  );
}

export async function getPublicResults(): Promise<TreatmentResult[]> {
  return getTreatmentResults();
}

export async function getPublicTestimonials() {
  const approved = (await getTestimonials()).filter((item) => item.status === "approved");
  return { featured: approved.filter((item) => item.isFeatured), supporting: approved.filter((item) => !item.isFeatured) };
}

export async function getPublicFAQs(): Promise<FAQItem[]> {
  return (await getContentEntries()).filter((item) => item.category === "FAQ" && item.status === "published" && item.faqCategory)
    .map((item) => ({ id: item.id.replace(/^faq-/, ""), category: item.faqCategory!, question: item.title, answer: item.body }));
}

export async function getPublicFAQsWithCare(): Promise<FAQItem[]> {
  const ids = ["pre-treatment-care", "post-treatment-care"] as const;
  const [faq, care] = await Promise.all([getPublicFAQs(), readPublicPublications([...ids])]);
  for (const id of ids) {
    const publication = care.get(id);
    if (publication?.visibility === "published" && publication.published?.body) {
      faq.push({
        id: `managed-${id}`,
        category: "Safety & Aftercare",
        question: id === "pre-treatment-care" ? "How should I prepare for treatment?" : "How should I care for my skin after treatment?",
        answer: publication.published.body,
      });
    }
  }
  return faq;
}

export async function getPublicDoctorPageProfiles() {
  const profiles = await getDoctorProfiles();
  return profiles.map((doctor) => ({
    id: doctor.id,
    name: doctor.name,
    shortName: doctor.shortName,
    title: doctor.title,
    tagline: doctor.tagline,
    image: doctor.image,
    bio: doctor.biography,
    expertise: doctor.expertise,
    credentials: doctor.credentials,
    affiliations: doctor.affiliations,
  }));
}

export async function getHomeDoctors(): Promise<HomeDoctor[]> {
  const profiles = await getDoctorProfiles();
  return profiles.map((doctor) => ({
    id: doctor.id,
    name: doctor.shortName || doctor.name,
    specialty: doctor.title,
    credentials: doctor.homeSummary,
    image: doctor.homeImage || doctor.image,
  }));
}

export async function getPublicClinicDetails() {
  const entries = await getContentEntries();
  const body = (id: string) => publishedContent(entries, id).body;
  const phoneDisplay = body("contact-phone");
  const addressLines = body("contact-address").split("\n").filter(Boolean);
  const mapQuery = encodeURIComponent(addressLines.join(" "));
  return {
    addressLines,
    regularHours: body("clinic-hours-regular").split("\n").filter(Boolean),
    closedHours: body("clinic-hours-closed"),
    phoneDisplay,
    phoneHref: `tel:${phoneDisplay.replace(/[^+\d]/g, "")}`,
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${mapQuery}`,
    mapEmbedUrl: `https://www.google.com/maps?q=${mapQuery}&z=16&output=embed`,
    socialLinks: [
      { label: "Facebook", href: body("contact-facebook") },
      { label: "Instagram", href: body("contact-instagram") },
      { label: "TikTok", href: body("contact-tiktok") },
    ],
  };
}

export const getPublicPromotions = getPromos;

export async function getHomePromotions() {
  return getPromos();
}

export type HomeResult =
  | { id: string; title: string; kind: "combined"; combined: string }
  | { id: string; title: string; kind: "split"; before: string | StaticImageData; after: string | StaticImageData };

export async function getHomeResults(): Promise<HomeResult[]> {
  const results = await getPublicResults();
  const bodyPeel = results.find((result) => result.id === "body-peel");
  const juvelook = results.find((result) => result.id === "juvelook");
  const featured: HomeResult[] = [
    { id: "facial-contouring", title: "Facial Contouring", kind: "combined", combined: "/images/results/result1.png" },
    { id: "botox", title: "Botox", kind: "combined", combined: "/images/results/result2.png" },
    { id: "nose-lift", title: "Nose Lift", kind: "combined", combined: "/images/results/result3.png" },
  ];
  for (const result of [bodyPeel, juvelook]) {
    const photo = result?.photos[0];
    if (result && photo) featured.push({ id: result.id, title: result.title, kind: "split", before: photo.before, after: photo.after });
  }
  return featured;
}
