"use client";

import { useState } from "react";
import Link from "next/link";
import type { Treatment } from "@/data/treatments";

export default function TreatmentComparison({ treatments, basePath }: { treatments: Treatment[]; basePath: string }) {
  const [selected, setSelected] = useState<string[]>([]);
  if (treatments.length < 2) return null;
  const compared = selected.map((slug) => treatments.find((item) => item.slug === slug)).filter((item): item is Treatment => Boolean(item));

  return <section className="mt-12 border-t border-[#80755F]/20 pt-10" aria-labelledby="compare-heading">
    <div className="max-w-2xl">
      <p className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.18em] text-[#80755F]">Explore your options</p>
      <h2 id="compare-heading" className="font-seasons mt-2 text-4xl text-[#4C5534]">Compare treatments</h2>
      <p className="mt-3 font-montserrat text-sm leading-7 text-[#80755F]">Select up to three treatments to view their published details side by side. Your clinician can discuss suitability during a consultation.</p>
    </div>
    <div className="mt-6 flex flex-wrap gap-2" aria-label="Choose treatments to compare">
      {treatments.map((item) => {
        const active = selected.includes(item.slug);
        return <button key={item.slug} type="button" aria-pressed={active}
          disabled={!active && selected.length >= 3}
          onClick={() => setSelected((current) => active ? current.filter((slug) => slug !== item.slug) : [...current, item.slug])}
          className={`min-h-11 rounded-full border px-4 py-2 text-left font-montserrat text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C5534] disabled:cursor-not-allowed disabled:opacity-45 ${active ? "border-[#4C5534] bg-[#4C5534] text-white" : "border-[#80755F]/35 text-[#4C5534] hover:border-[#4C5534]"}`}>{item.name}</button>;
      })}
    </div>
    <p role="status" className="mt-3 font-montserrat text-xs text-[#80755F]">{selected.length} of 3 selected</p>
    {compared.length > 0 && <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {compared.map((item) => <article key={item.slug} className="comparison-card min-w-0 rounded-[20px] border border-[#80755F]/20 bg-white p-6 shadow-[0_12px_32px_rgba(76,85,52,0.05)]">
        <h3 className="font-seasons text-2xl text-[#4C5534]">{item.name}</h3>
        <p className="mt-3 font-montserrat text-xs leading-6 text-[#80755F]">{item.description}</p>
        {item.benefits.length > 0 && <div className="mt-5"><h4 className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4C5534]">Published benefits</h4><ul className="mt-2 list-disc space-y-1 pl-4 font-montserrat text-xs leading-5 text-[#80755F]">{item.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}</ul></div>}
        <div className="mt-5 border-t border-[#80755F]/15 pt-4 font-montserrat text-xs text-[#4C5534]"><p>{item.priceLabel}: <strong>{item.price}</strong></p>{item.packagePrice && <p className="mt-2">{item.packagePrice}</p>}{item.priceNote && <p className="mt-2 text-[#80755F]">{item.priceNote}</p>}</div>
        <Link href={`${basePath}/${item.slug}`} className="mt-5 inline-flex min-h-11 items-center font-montserrat text-xs font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C5534]">View treatment details</Link>
      </article>)}
    </div>}
  </section>;
}
