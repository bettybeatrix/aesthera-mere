export type TestimonialStatus = "pending" | "approved" | "hidden";

export type TestimonialRecord = {
  id: string;
  quote: string;
  name: string;
  detail: string;
  rating?: number;
  status: TestimonialStatus;
  isFeatured: boolean;
};
