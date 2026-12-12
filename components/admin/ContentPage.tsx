import { Suspense } from "react";
import ContentWorkspace from "@/components/admin/ContentWorkspace";
import { getContentEntries } from "@/lib/site-content";

export default function ContentPage({ managePublications = false }: { managePublications?: boolean }) {
  return <Suspense fallback={<div className="min-h-screen bg-[#FFFCF3]" aria-label="Loading content editor" />}>
    <AdminContentData managePublications={managePublications} />
  </Suspense>;
}

async function AdminContentData({ managePublications }: { managePublications: boolean }) {
  return <ContentWorkspace managePublications={managePublications} initialEntries={await getContentEntries()} />;
}
