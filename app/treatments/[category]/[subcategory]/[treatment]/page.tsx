import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import TreatmentDetailPage from "@/components/TreatmentDetailPage";
import TreatmentRouteFallback from "@/components/TreatmentRouteFallback";
import { getPublicTreatmentCategories, getPublicTreatment } from "@/lib/public-content";
import { getLegacyTreatmentRedirect } from "@/data/treatments";

type Props = PageProps<"/treatments/[category]/[subcategory]/[treatment]">;

export async function generateStaticParams() {
  return (await getPublicTreatmentCategories()).flatMap((category) =>
    category.groups.flatMap((group) =>
      group.treatments.map((treatment) => ({
        category: category.slug,
        subcategory: group.slug,
        treatment: treatment.slug,
      })),
    ),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: categorySlug, subcategory, treatment: treatmentSlug } = await params;
  const result = await getPublicTreatment(categorySlug, subcategory, treatmentSlug);
  if (!result) return {};
  return {
    title: `${result.treatment.name} | Aesthera Mère`,
    description: result.treatment.description,
  };
}

export default function TreatmentPage({ params }: Props) {
  return (
    <Suspense fallback={<TreatmentRouteFallback />}>
      <TreatmentContent params={params} />
    </Suspense>
  );
}

async function TreatmentContent({ params }: Pick<Props, "params">) {
  const { category: categorySlug, subcategory, treatment: treatmentSlug } = await params;
  const legacyDestination = getLegacyTreatmentRedirect(categorySlug, subcategory, treatmentSlug);
  if (legacyDestination) permanentRedirect(legacyDestination);
  const result = await getPublicTreatment(categorySlug, subcategory, treatmentSlug);
  if (!result) notFound();
  return <TreatmentDetailPage category={result.category} group={result.group} treatment={result.treatment} />;
}
