import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import TreatmentListingPage from "@/components/TreatmentListingPage";
import TreatmentRouteFallback from "@/components/TreatmentRouteFallback";
import { getPublicTreatmentCategories, getPublicTreatmentGroup } from "@/lib/public-content";
import { getLegacyTreatmentRedirect } from "@/data/treatments";

type Props = PageProps<"/treatments/[category]/[subcategory]">;

export async function generateStaticParams() {
  return (await getPublicTreatmentCategories()).flatMap((category) =>
    category.groups.map((group) => ({
      category: category.slug,
      subcategory: group.slug,
    })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: categorySlug, subcategory } = await params;
  const result = await getPublicTreatmentGroup(categorySlug, subcategory);
  if (!result) return {};
  return {
    title: `${result.group.title} | Aesthera Mère`,
    description: result.group.description,
  };
}

export default function SubcategoryPage({ params }: Props) {
  return (
    <Suspense fallback={<TreatmentRouteFallback />}>
      <SubcategoryContent params={params} />
    </Suspense>
  );
}

async function SubcategoryContent({ params }: Pick<Props, "params">) {
  const { category: categorySlug, subcategory } = await params;
  const legacyDestination = getLegacyTreatmentRedirect(categorySlug, subcategory);
  if (legacyDestination) permanentRedirect(legacyDestination);
  const result = await getPublicTreatmentGroup(categorySlug, subcategory);
  if (!result) notFound();
  return <TreatmentListingPage category={result.category} group={result.group} />;
}
