import PromotionsWorkspace from "@/components/admin/PromotionsWorkspace";
import { getAllPromos, getPricingTables } from "@/lib/promos";
import { getPromoCampaign } from "@/lib/promo-campaign";
import { Suspense } from "react";

export const metadata = {
  title: "Promotions | Aesthera Mère Admin",
};

async function PublishedPromotionsWorkspace() {
  const [promos, pricingTables, campaign] = await Promise.all([
    getAllPromos(),
    getPricingTables(),
    getPromoCampaign(),
  ]);

  return (
    <PromotionsWorkspace
      initialPromos={promos}
      initialPricingTables={pricingTables}
      initialCampaign={campaign}
    />
  );
}

export default function AdminPromotionsPage() {
  return <Suspense fallback={<div className="p-8">Loading promotions…</div>}>
    <PublishedPromotionsWorkspace />
  </Suspense>;
}
