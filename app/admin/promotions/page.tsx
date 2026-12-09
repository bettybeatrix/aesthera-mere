import PromotionsWorkspace from "@/components/admin/PromotionsWorkspace";
import { getAllPromos } from "@/lib/promos";
import { getPromoCampaign } from "@/lib/promo-campaign";
import { Suspense } from "react";

export const metadata = {
  title: "Promotions | Aesthera Mère Admin",
};

async function PublishedPromotionsWorkspace() {
  const [promos, campaign] = await Promise.all([
    getAllPromos(),
    getPromoCampaign(),
  ]);

  return (
    <PromotionsWorkspace
      initialPromos={promos}
      initialCampaign={campaign}
    />
  );
}

export default function AdminPromotionsPage() {
  return <Suspense fallback={<div className="p-8">Loading promotions…</div>}>
    <PublishedPromotionsWorkspace />
  </Suspense>;
}
