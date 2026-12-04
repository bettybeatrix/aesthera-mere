import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import TreatmentCategoryPage from "@/components/TreatmentCategoryPage";
import TreatmentRouteFallback from "@/components/TreatmentRouteFallback";
import { getPublicTreatmentCategories, getPublicTreatmentCategory } from "@/lib/public-content";
import { getLegacyTreatmentRedirect } from "@/data/treatments";

type Props = PageProps<"/treatments/[category]">;

export async function generateStaticParams() {
  return (await getPublicTreatmentCategories()).map((category) => ({ category: category.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug } = await params;
  const category = await getPublicTreatmentCategory(slug);
  if (!category) return {};
  return {
    title: `${category.name} Treatments | Aesthera Mère`,
    description: category.introduction,
  };
}

export default function CategoryPage({ params }: Props) {
  return (
    <Suspense fallback={<TreatmentRouteFallback />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: Pick<Props, "params">) {
  const { category: slug } = await params;
  const legacyDestination = getLegacyTreatmentRedirect(slug);
  if (legacyDestination) permanentRedirect(legacyDestination);
  const category = await getPublicTreatmentCategory(slug);
  if (!category) notFound();
  return <TreatmentCategoryPage category={category} />;
}
