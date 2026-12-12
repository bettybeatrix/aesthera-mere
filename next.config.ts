import type { NextConfig } from "next";

// Keep this test branch from inheriting the shared Preview database configuration.
if (process.env.VERCEL === "1" && process.env.VERCEL_GIT_COMMIT_REF === "task/content-and-clinic-settings") {
  const isolatedUrl = "https://pscuaqzbmaigqgfuaceh.supabase.co";
  if (process.env.VERCEL_ENV !== "preview" || process.env.AESTHERA_ISOLATED_PREVIEW !== "true"
    || process.env.NEXT_PUBLIC_SUPABASE_URL !== isolatedUrl) {
    throw new Error("This branch requires the isolated Aesthera Mère Preview database.");
  }
}

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    qualities: [75, 85, 90],
    remotePatterns: supabaseHost ? ["promotion-images", "doctor-images", "treatment-images", "homepage-images"].map((bucket) => ({
      protocol: "https" as const,
      hostname: supabaseHost,
      pathname: `/storage/v1/object/public/${bucket}/**`,
    })) : [],
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      // Only Tailwind's entry file needs this loader. Applying `as: "*.css"`
      // to CSS Modules makes them global and removes their class-name exports.
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
