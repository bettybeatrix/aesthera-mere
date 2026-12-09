import type { FAQCategory } from "@/app/faq/faqData";

export type ContentCategory = "About Us" | "FAQ" | "Contact Details" | "Clinic Hours";

export type ContentStatus = "published" | "draft";

export type ContentEntry = {
  id: string;
  category: ContentCategory;
  title: string;
  body: string;
  status: ContentStatus;
  updatedAt: string;
  faqCategory?: FAQCategory;
};
