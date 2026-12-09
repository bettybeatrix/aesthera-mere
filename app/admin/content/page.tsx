import ContentWorkspace from "@/components/admin/ContentWorkspace";
import { getContentEntries } from "@/lib/site-content";
import { Suspense } from "react";

export const metadata = {
  title: "Content | Aesthera Mère Admin",
};

export default function AdminContentPage() {
  return <Suspense fallback={<div className="min-h-screen bg-[#FFFCF3]" aria-label="Loading content editor" />}><AdminContentData /></Suspense>;
}

async function AdminContentData() {
  return <ContentWorkspace initialEntries={await getContentEntries()} />;
}
