import type { Metadata } from "next";
import SettingsWorkspace from "@/components/admin/SettingsWorkspace";
import { getContentEntries } from "@/lib/site-content";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Settings | Aesthera Mère Admin",
  description: "Manage the clinic details shown on the public website.",
};

export default function SettingsPage() {
  return <Suspense fallback={<div className="p-8" aria-label="Loading clinic settings">Loading settings…</div>}><SettingsContent /></Suspense>;
}

async function SettingsContent() {
  return <SettingsWorkspace initialEntries={await getContentEntries()} />;
}
