import PromotionsWorkspace from "@/components/admin/PromotionsWorkspace";
import { getAllPromos } from "@/lib/promos";
import { getPromoCampaign } from "@/lib/promo-campaign";
import { getPromotionPackages } from "@/lib/promotion-packages";
import { Suspense } from "react";

export const metadata = {
  title: "Promotions | Aesthera Mère Admin",
};

function PromotionsFallback() {
  const pale = "rounded-full bg-[#80755F]/15";

  return <main aria-label="Loading promotions" aria-busy="true" className="min-h-screen bg-[#FFFCF3] text-[#4C5534]">
    <span className="sr-only" role="status">Loading promotions…</span>
    <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
      <header className="border-b border-[#80755F]/15 bg-[#F1EBDD] px-6 py-7 md:px-10">
        <div className="mx-auto max-w-[1280px]">
          <div className={`h-3 w-36 ${pale}`} />
          <div className={`mt-4 h-11 w-56 max-w-full ${pale}`} />
          <div className={`mt-4 h-3 w-full max-w-[520px] ${pale}`} />
        </div>
      </header>
      <section className="border-b border-[#D8BC84]/35 bg-[#4C5534] px-6 py-14 md:px-10 md:py-20">
        <div className="mx-auto grid max-w-[1280px] items-center gap-9 lg:grid-cols-[minmax(0,1fr)_minmax(280px,390px)]">
          <div className="space-y-5">
            <div className="h-3 w-32 rounded-full bg-white/20" />
            <div className="h-14 w-full max-w-[520px] rounded-xl bg-white/15" />
            <div className="h-14 w-full max-w-[410px] rounded-xl bg-white/15" />
            <div className="h-3 w-full max-w-[390px] rounded-full bg-white/15" />
          </div>
          <div className="mx-auto aspect-[1638/2048] w-full max-w-[320px] rounded-lg border border-[#E1C48B]/30 bg-white/10 lg:mr-0" />
        </div>
      </section>
      <section className="mx-auto max-w-[1280px] px-6 py-7 md:px-10">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => <div key={index} className="h-20 rounded-[18px] border border-[#80755F]/15 bg-[#F7F2E8]" />)}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <div className="h-10 w-64 max-w-full rounded-full bg-[#80755F]/12" />
          <div className="h-10 w-32 rounded-full bg-[#80755F]/12" />
        </div>
        <div className="mt-5 overflow-hidden rounded-[20px] border border-[#80755F]/15 bg-[#F2EBDD]">
          {Array.from({ length: 3 }, (_, index) => <div key={index} className="flex gap-4 border-b border-[#80755F]/10 p-4 last:border-b-0 sm:p-5">
            <div className="h-[104px] w-[92px] shrink-0 rounded-xl bg-[#80755F]/15" />
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-3">
              <div className={`h-3 w-24 ${pale}`} />
              <div className={`h-5 w-full max-w-[260px] ${pale}`} />
              <div className={`h-3 w-full max-w-[180px] ${pale}`} />
            </div>
          </div>)}
        </div>
      </section>
    </div>
  </main>;
}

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
  return <Suspense fallback={<PromotionsFallback />}>
    <PublishedPromotionsWorkspace />
  </Suspense>;
}
