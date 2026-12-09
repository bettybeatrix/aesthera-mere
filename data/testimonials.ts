import seed from './testimonials-seed.json';
import type { TestimonialRecord } from '@/types/testimonial';

// The current website reviews are the seed for new Supabase environments.
export const allTestimonials = seed as TestimonialRecord[];
export const featuredTestimonials = allTestimonials.filter((item) => item.isFeatured);
export const supportingTestimonials = allTestimonials.filter((item) => !item.isFeatured);
