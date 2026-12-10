import type { Metadata } from "next";
import { Suspense } from "react";
import HomepageWorkspace from "@/components/admin/HomepageWorkspace";
import { getHomepageHero } from "@/lib/homepage-hero";

export const metadata: Metadata = {
  title: "Homepage | Aesthera Mère Admin",
  description: "Manage the homepage hero images.",
};

async function HomepageEditor() {
  return <HomepageWorkspace initialSettings={await getHomepageHero()} />;
}

export default function AdminHomepagePage() {
  return <Suspense fallback={<main className="min-h-screen bg-[#FFFCF3] p-8" aria-label="Loading homepage images" />}>
    <HomepageEditor />
  </Suspense>;
}
