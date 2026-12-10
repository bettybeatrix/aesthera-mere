import TestimonialsWorkspace from "@/components/admin/TestimonialsWorkspace";
import { getTestimonials } from "@/lib/testimonials";

export const metadata = {
  title: "Testimonials | Aesthera Mère Admin",
};

export default async function AdminTestimonialsPage() {
  return <TestimonialsWorkspace initialTestimonials={await getTestimonials()} />;
}
