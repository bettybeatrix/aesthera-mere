import PromotionsWorkspace from "@/components/admin/PromotionsWorkspace";
import { getAllPromos } from "@/lib/promos";
import { getPromoCampaign } from "@/lib/promo-campaign";
import { getPromotionPackages } from "@/lib/promotion-packages";
import { Suspense } from "react";

export const metadata = {
  title: "Promotions | Aesthera Mère Admin",
};

async function PublishedPromotionsWorkspace() {
  const [promos, campaign, packages] = await Promise.all([
    getAllPromos(),
    getPromoCampaign(),
    getPromotionPackages(),
  ]);

  return (
    <PromotionsWorkspace
      initialPromos={promos}
      initialCampaign={campaign}
      initialPackages={packages}
    />
  );
}

export default function AdminPromotionsPage() {
  return <Suspense fallback={<div className="p-8">Loading promotions…</div>}>
    <PublishedPromotionsWorkspace />
  </Suspense>;
}
