import type { StaticImageData } from "next/image";
import { treatmentCategories, type TreatmentCategory } from "@/data/treatments";
import type { TreatmentResult } from "@/data/results";
import { getTreatmentResults } from "@/lib/results";
import { getTestimonials } from "@/lib/testimonials";
import { FAQ_ITEMS, type FAQItem } from "@/app/faq/faqData";
import type { HomeDoctor } from "@/data/doctor-page";
import { getDoctorProfiles } from "@/lib/doctors";
import { getPromos } from "@/lib/promos";

/** Public page data boundary. Current values are the existing frontend seeds. */
export async function getPublicTreatmentCategories(): Promise<TreatmentCategory[]> {
  return treatmentCategories;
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
  return FAQ_ITEMS;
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
  return {
    addressLines: ["Unit 3 No. 4, Madison Square,", "Pioneer St., Mandaluyong City,", "Metro Manila"],
    regularHours: ["Monday–Tuesday & Thursday–Sunday", "10:00 AM–8:00 PM"],
    closedHours: "Wednesday · Closed",
    phoneDisplay: "+63 918 936 5679",
    phoneHref: "tel:+639189365679",
    mapsUrl: "https://www.google.com/maps/place/Aesthera+Mere+Beauty+Creations/@14.570535,121.0493446,17z/data=!4m8!3m7!1s0x3397c9ff0d4effff:0x8f90fb8a8325a1c2!8m2!3d14.5705298!4d121.0519195!9m1!1b1!16s%2Fg%2F11nb_t70wc",
    mapEmbedUrl: "https://www.google.com/maps?q=14.5705298,121.0519195&z=16&output=embed",
    socialLinks: [
      { label: "Facebook", href: "https://www.facebook.com/aestheramereph/" },
      { label: "Instagram", href: "https://www.instagram.com/aestheramereph/" },
      { label: "TikTok", href: "https://www.tiktok.com/@aestheramere" },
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
