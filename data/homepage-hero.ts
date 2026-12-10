import type { HomepageHeroSettings } from "@/types/homepage-hero";

export const INITIAL_HOMEPAGE_HERO: HomepageHeroSettings = {
  desktop: [
    { src: "/images/hero/hero1.png", position: "center center" },
    { src: "/images/hero/hero2.png", position: "center center" },
    { src: "/images/hero/hero3-neck-pose.png", position: "center center" },
    { src: "/images/hero/hero3.png", position: "center center" },
    { src: "/images/hero/hero4-two-men.png", position: "center center" },
    { src: "/images/hero/hero6.png", position: "center center" },
    { src: "/images/hero/hero7.png", position: "center center" },
  ],
  mobile: [
    { src: "/images/hero/mobile-portrait.png", position: "center 25%" },
    { src: "/images/hero/mobile-portrait1.png", position: "center 30%" },
    { src: "/images/hero/mobile-group.png", position: "62% center" },
  ],
};

export function isHomepageHeroSettings(value: unknown): value is HomepageHeroSettings {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const settings = value as Record<string, unknown>;
  return (["desktop", "mobile"] as const).every((kind) => {
    const slides = settings[kind];
    return Array.isArray(slides) && slides.length === INITIAL_HOMEPAGE_HERO[kind].length &&
      slides.every((slide) => slide && typeof slide === "object" &&
        typeof slide.src === "string" && slide.src.length > 0 &&
        typeof slide.position === "string" && slide.position.length > 0);
  });
}
