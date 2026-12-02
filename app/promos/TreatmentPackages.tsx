"use client";

import { useState, type KeyboardEvent } from "react";
import { holidayMenu, type MenuCollection } from "./holidayMenu";
import styles from "./TreatmentPackages.module.css";

const peso = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 });
const money = (value: number) => peso.format(value);
const pesoWithCents = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const sessionMoney = (value: number) => Number.isInteger(value) ? money(value) : pesoWithCents.format(value);

const packageCategories = holidayMenu.map((category) => ({
  ...category,
  collections: category.collections.map((collection) => ({
    ...collection,
    rows: collection.rows.filter((row) => row.offerPrice !== undefined && row.includedSessions !== undefined),
  })).filter((collection) => collection.rows.length > 0),
})).filter((category) => category.collections.length > 0);

function Collection({ collection, expanded, onToggle }: { collection: MenuCollection; expanded: boolean; onToggle: () => void }) {
  const offers = collection.rows.filter((row) => row.offerPrice !== undefined && row.includedSessions !== undefined);
  const hasOffer = offers.length > 0;
  const savings = offers.map((row) => row.singlePrice * row.includedSessions! - row.offerPrice!);
  const low = Math.min(...savings);
  const high = Math.max(...savings);

  const headingId = `collection-${collection.id}`;
  const panelId = `collection-panel-${collection.id}`;

  return <section aria-labelledby={headingId} className="min-w-0 border-b border-[#B39552]/55">
    <h3 className="font-normal">
      <button id={headingId} type="button" aria-expanded={expanded} aria-controls={panelId} onClick={onToggle}
        className="group flex w-full flex-col items-stretch gap-4 py-8 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C5534] md:flex-row md:items-center md:justify-between md:gap-6 md:py-9">
        <span className="block min-w-0 flex-1">
          <span className="block font-montserrat text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A3803D]">{collection.eyebrow}</span>
          <span className="font-seasons mt-2 block text-[clamp(1.75rem,3vw,2.125rem)] leading-tight text-[#4C5534]">{collection.title}</span>
          {hasOffer && <span className="font-montserrat mt-1 block text-[12px] text-[#4F6442]">{offers[0].includedSessions} sessions per offer</span>}
          {collection.description && <span className="font-montserrat mt-1 block text-[11px] leading-5 text-[#4F6442]">{collection.description}</span>}
        </span>
        <span className="flex shrink-0 items-center justify-end gap-4 sm:gap-5">
          {hasOffer && <span className="block text-right">
            <span className="block font-montserrat text-[10px] font-medium uppercase tracking-[0.14em] text-[#A3803D]">Offer Savings</span>
            <span className="font-seasons mt-1 block text-[clamp(1.4rem,2.8vw,2rem)] leading-none text-[#A3803D]">
              <span className="font-serif tabular-nums">{money(low)}</span>
              {low !== high && <><span> – </span><span className="font-serif tabular-nums">{money(high)}</span></>}
            </span>
          </span>}
          <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#A3803D]/65 text-[#4C5534] transition-colors duration-200 group-hover:border-[#4C5534]">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" className="size-4">
              <path d="M3 8h10" />
              <path d="M8 3v10" className={`origin-center transition-transform duration-[280ms] motion-reduce:transition-none ${expanded ? "scale-y-0" : "scale-y-100"}`} />
            </svg>
          </span>
        </span>
      </button>
    </h3>
    <div id={panelId} role="region" aria-labelledby={headingId} aria-hidden={!expanded} inert={!expanded} data-expanded={expanded} className={styles.accordionPanel}>
      <div className={styles.accordionInner}>
    <table className="block w-full border-collapse font-montserrat text-[13px] text-[#4C5534] md:table md:table-fixed">
      <colgroup className="hidden md:table-column-group"><col className={hasOffer ? "w-[37%]" : "w-[70%]"} /><col className={hasOffer ? "w-[19%]" : "w-[30%]"} />{hasOffer && <><col className="w-[22%]" /><col className="w-[22%]" /></>}</colgroup>
      <thead className="hidden border-b border-[#4C5534]/15 md:table-header-group"><tr className="text-left text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4F6442]">
        <th scope="col" className="py-4 pr-4 font-semibold">Treatment / Area</th>
        <th scope="col" className="px-2 py-4 text-right font-semibold">{collection.singleLabel ?? "1 Session"}</th>
        {hasOffer && <><th scope="col" className="px-2 py-4 text-right font-semibold">{collection.offerLabel ?? "Menu Offer"}</th><th scope="col" className="py-4 pl-2 text-right font-semibold">You Save</th></>}
      </tr></thead>
      <tbody className="block w-full md:table-row-group">{collection.rows.map((row) => {
        const saved = row.offerPrice !== undefined && row.includedSessions !== undefined ? row.singlePrice * row.includedSessions - row.offerPrice : 0;
        const percent = row.includedSessions ? Math.round(saved / (row.singlePrice * row.includedSessions) * 100) : 0;
        return <tr key={row.name} className="grid w-full grid-cols-2 gap-x-4 gap-y-3 border-b border-[#4C5534]/10 py-4 transition-colors hover:bg-[#4C5534]/[0.035] md:table-row md:py-0">
          <th scope="row" className="col-span-2 text-left font-semibold md:py-[18px] md:pr-4"><span className="block leading-5">{row.name}</span>{row.detail && <span className="mt-1 block text-[11px] font-normal text-[#4F6442]">{row.detail}</span>}</th>
          <td className={`align-middle ${hasOffer ? "" : "text-right"} md:px-2 md:py-[18px] md:text-right`}><span className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#4F6442] md:hidden">{collection.singleLabel ?? "1 Session"}</span>{row.pricePrefix && `${row.pricePrefix} `}{money(row.singlePrice)}</td>
          {hasOffer && <><td className="align-middle text-right md:px-2 md:py-[18px]"><span className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#4F6442] md:hidden">{collection.offerLabel ?? "Menu Offer"}</span><span className="block font-semibold">{money(row.offerPrice!)}</span><span className="mt-1 block text-[11px] text-[#4F6442]">{sessionMoney(row.offerPrice! / row.includedSessions!)}/session</span></td>
          <td className="col-span-2 align-middle md:py-[18px] md:pl-2 md:text-right"><span className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#4F6442] md:hidden">You Save</span><span className="block text-[17px] font-semibold leading-tight text-[#A3803D]">{money(saved)}</span><span className="mt-1 block text-[11px] text-[#4F6442]">{percent}% savings</span></td></>}
        </tr>;
      })}</tbody>
    </table>
      </div>
    </div>
  </section>;
}

export default function TreatmentPackages() {
  const [selectedCategory, setSelectedCategory] = useState(packageCategories[0].id);
  const activeCategory = packageCategories.find((category) => category.id === selectedCategory) ?? packageCategories[0];
  const [expandedGroup, setExpandedGroup] = useState<string | null>(packageCategories[0].collections[0].id);
  function selectCategory(category: typeof packageCategories[number]) {
    setSelectedCategory(category.id);
    setExpandedGroup(category.collections[0]?.id ?? null);
  }
  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? packageCategories.length - 1 : direction ? (index + direction + packageCategories.length) % packageCategories.length : -1;
    if (nextIndex < 0) return;
    event.preventDefault();
    const nextCategory = packageCategories[nextIndex];
    selectCategory(nextCategory);
    document.getElementById(`package-tab-${nextCategory.id}`)?.focus();
  }

  return <section id="treatment-packages" aria-labelledby="packages-heading" className="border-t border-[#B39552]/25 bg-[#F6F3ED] px-6 py-14 text-[#4C5534] md:px-10 md:py-20"><div className="mx-auto max-w-[1200px]">
    <header className="mx-auto max-w-[760px] text-center">
      <p data-motion="text" className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.28em] text-[#A3803D]">Exclusive Treatment Offers</p>
      <h2 data-motion="title" id="packages-heading" className="font-seasons mt-3 text-[clamp(2.4rem,5vw,3.25rem)] leading-[1.1]">Official Treatment Packages</h2>
      <p data-motion="text" className="font-montserrat mx-auto mt-3 max-w-[660px] text-[13px] leading-6 text-[#4F6442]">Discover exceptional value with our curated treatment packages, designed for your beauty and wellness journey.</p>
    </header>
    <div role="tablist" aria-label="Package categories" className="mx-auto mt-7 flex max-w-full flex-wrap justify-center gap-x-6 gap-y-0 border-b border-[#B39552]/30 sm:gap-x-9">{packageCategories.map((category, index) => <button key={category.id} type="button" role="tab" id={`package-tab-${category.id}`} aria-selected={activeCategory.id === category.id} aria-controls="package-category-panel" tabIndex={activeCategory.id === category.id ? 0 : -1} onClick={() => selectCategory(category)} onKeyDown={(event) => handleTabKey(event, index)} className={`relative min-h-11 px-1 pb-3 font-montserrat text-[12px] font-medium transition-colors after:absolute after:inset-x-0 after:bottom-[-1px] after:h-px after:bg-[#B39552] after:transition-transform after:duration-300 after:ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C5534] motion-reduce:after:transition-none ${activeCategory.id === category.id ? "text-[#4C5534] after:scale-x-100" : "text-[#4F6442] hover:text-[#4C5534] after:scale-x-0"}`}>{category.label}</button>)}</div>
    <div key={activeCategory.id} id="package-category-panel" role="tabpanel" aria-labelledby={`package-tab-${activeCategory.id}`} className={`${styles.categoryContent} mt-10 border-t border-[#B39552]/55 md:mt-12`}>{activeCategory.collections.map((collection) => <Collection key={collection.id} collection={collection} expanded={expandedGroup === collection.id} onToggle={() => setExpandedGroup((current) => current === collection.id ? null : collection.id)} />)}</div>
    <p className="font-montserrat mt-9 text-[11px] leading-5 text-[#4F6442]">Confirm package availability and treatment details when booking.</p>
  </div></section>;
}
