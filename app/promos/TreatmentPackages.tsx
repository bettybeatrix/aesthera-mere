"use client";

import { useState, type KeyboardEvent } from "react";
import type { PricingTable } from "@/types/promo";
import styles from "./TreatmentPackages.module.css";

const money = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});
const moneyWithCents = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatMoney(value: number) {
  return money.format(value);
}

function formatSessionPrice(value: number) {
  return Number.isInteger(value) ? formatMoney(value) : moneyWithCents.format(value);
}

function packageSize(table: PricingTable) {
  const [paid, free] = table.packageType.split("+").map(Number);
  return { paid, free, total: paid + free };
}

function savingsForRow(table: PricingTable, row: PricingTable["rows"][number]) {
  const regularValue = row.regular * packageSize(table).total;
  const savings = regularValue - row.package;
  return { regularValue, savings, percentage: Math.round((savings / regularValue) * 100) };
}

function categoryFor(table: PricingTable) {
  if (/facial/i.test(`${table.id} ${table.title}`)) return { id: "facials", label: "Facial Packages" };
  if (/drip/i.test(`${table.id} ${table.title}`)) return { id: "drips", label: "Aesthera Drips" };
  return { id: table.id, label: table.title.replace(/\s*\([^)]*\)\s*$/, "") };
}

function collectionTitle(table: PricingTable) {
  const names: Record<string, string> = {
    "premium-facials": "Premium Facial Collection",
    "elite-facials": "Elite Facial Collection",
    "hero-drips": "Hero Aesthera Drips",
    "divine-drips": "Divine Aesthera Drips",
  };
  return names[table.id] ?? table.title.replace(/\s*\([^)]*\)\s*$/, "");
}

function PackageCollection({ table }: { table: PricingTable }) {
  const { paid, free, total } = packageSize(table);
  const savings = table.rows.map((row) => savingsForRow(table, row).savings);
  const lowest = Math.min(...savings);
  const highest = Math.max(...savings);
  const range = lowest === highest ? formatMoney(lowest) : `${formatMoney(lowest)} – ${formatMoney(highest)}`;

  return (
    <section aria-label={collectionTitle(table)} className="min-w-0">
      <div className="flex flex-col justify-between gap-5 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B39552]">
            Buy {paid} · Get {free} Free
          </p>
          <h3 className="font-seasons mt-2 text-[clamp(1.75rem,3vw,2.125rem)] leading-tight text-[#4C5534]">
            {collectionTitle(table)}
          </h3>
          <p className="font-montserrat mt-1 text-[12px] text-[#4F6442]">
            {total} {categoryFor(table).id === "drips" ? "infusion" : "treatment"} sessions per package
          </p>
          <p className="font-montserrat mt-1 max-w-[500px] text-[11px] leading-5 text-[#4F6442]">
            {table.subtitle}
          </p>
        </div>
        <div className="sm:text-right">
          <p className="font-montserrat text-[10px] font-medium uppercase tracking-[0.14em] text-[#B39552]">
            Package Savings
          </p>
          <p className="font-seasons mt-1 text-[clamp(1.6rem,2.8vw,2rem)] leading-none text-[#B39552]">
            {range}
          </p>
        </div>
      </div>

      <div data-motion="rule" className="h-px w-full bg-[#B39552]" />
      <table className="block w-full border-collapse font-montserrat text-[13px] text-[#4C5534] md:table md:table-fixed">
        <colgroup className="hidden md:table-column-group">
          <col className="w-[35%]" />
          <col className="w-[21%]" />
          <col className="w-[22%]" />
          <col className="w-[22%]" />
        </colgroup>
        <thead className="hidden border-b border-[#4C5534]/15 md:table-header-group">
          <tr className="text-left text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4F6442]">
            <th scope="col" className="py-4 pr-4 font-semibold">Treatment</th>
            <th scope="col" className="px-2 py-4 text-right font-semibold">Regular Value</th>
            <th scope="col" className="px-2 py-4 text-right font-semibold">Package Price</th>
            <th scope="col" className="py-4 pl-2 text-right font-semibold">You Save</th>
          </tr>
        </thead>
        <tbody className="block w-full md:table-row-group">
          {table.rows.map((row) => {
            const { regularValue, savings: saved, percentage } = savingsForRow(table, row);
            return (
              <tr key={row.name} className="grid w-full grid-cols-2 gap-x-4 gap-y-3 border-b border-[#4C5534]/10 py-4 transition-colors hover:bg-[#4C5534]/[0.035] md:table-row md:py-0">
                <th scope="row" className="col-span-2 text-left font-semibold md:py-[18px] md:pr-4">
                  <span className="block leading-5">{row.name}</span>
                  <span className="mt-1 block text-[11px] font-normal text-[#4F6442]">
                    {formatMoney(row.promo)} promo single
                  </span>
                </th>
                <td className="align-middle md:px-2 md:py-[18px] md:text-right">
                  <span className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#4F6442] md:hidden">Regular Value</span>
                  <s className="text-[12px] text-[#80755F] decoration-[#80755F]/65">{formatMoney(regularValue)}</s>
                </td>
                <td className="align-middle text-right md:px-2 md:py-[18px]">
                  <span className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#4F6442] md:hidden">Package Price</span>
                  <span className="block font-semibold">{formatMoney(row.package)}</span>
                  <span className="mt-1 block text-[11px] text-[#4F6442]">
                    {formatSessionPrice(row.package / total)}/session
                  </span>
                </td>
                <td className="col-span-2 align-middle md:py-[18px] md:pl-2 md:text-right">
                  <span className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#4F6442] md:hidden">You Save</span>
                  <span className="block text-[17px] font-semibold leading-tight text-[#B39552]">{formatMoney(saved)}</span>
                  <span className="mt-1 block text-[11px] text-[#4F6442]">{percentage}% savings</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

export default function TreatmentPackages({ pricingTables }: { pricingTables: PricingTable[] }) {
  const categories = Array.from(new Map(pricingTables.map((table) => {
    const category = categoryFor(table);
    return [category.id, category] as const;
  })).values());
  const [selectedCategory, setSelectedCategory] = useState(categories[0]?.id ?? "");
  const activeCategory = categories.some((category) => category.id === selectedCategory)
    ? selectedCategory
    : categories[0]?.id;
  const visibleTables = pricingTables.filter((table) => categoryFor(table).id === activeCategory);

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? categories.length - 1
      : direction ? (index + direction + categories.length) % categories.length : -1;
    if (nextIndex < 0) return;
    event.preventDefault();
    const nextCategory = categories[nextIndex];
    setSelectedCategory(nextCategory.id);
    document.getElementById(`package-tab-${nextCategory.id}`)?.focus();
  }

  return (
    <section id="treatment-packages" aria-labelledby="packages-heading" className="border-t border-[#B39552]/25 bg-[#F6F3ED] px-6 py-14 text-[#4C5534] md:px-10 md:py-20">
      <div className="mx-auto max-w-[1200px]">
        <header className="mx-auto max-w-[760px] text-center">
          <p data-motion="text" className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.28em] text-[#B39552]">
            Exclusive Treatment Offers
          </p>
          <h2 data-motion="title" id="packages-heading" className="font-seasons mt-3 text-[clamp(2.4rem,5vw,3.25rem)] leading-[1.1]">
            Official Treatment Packages
          </h2>
          <p data-motion="text" className="font-montserrat mx-auto mt-3 max-w-[660px] text-[13px] leading-6 text-[#4F6442]">
            Discover exceptional value with our curated treatment packages, designed for your beauty and wellness journey.
          </p>
        </header>

        {categories.length > 1 && (
          <div role="tablist" aria-label="Package categories" className="mx-auto mt-7 flex w-fit max-w-full gap-5 border-b border-[#B39552]/30 sm:gap-9">
            {categories.map((category, index) => (
              <button
                key={category.id}
                type="button"
                role="tab"
                id={`package-tab-${category.id}`}
                aria-selected={activeCategory === category.id}
                aria-controls="package-category-panel"
                tabIndex={activeCategory === category.id ? 0 : -1}
                onClick={() => setSelectedCategory(category.id)}
                onKeyDown={(event) => handleTabKey(event, index)}
                className={`relative min-h-11 px-1 pb-3 font-montserrat text-[12px] font-medium transition-colors after:absolute after:inset-x-0 after:bottom-[-1px] after:h-px after:bg-[#B39552] after:transition-transform after:duration-300 after:ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C5534] motion-reduce:after:transition-none ${activeCategory === category.id ? "text-[#4C5534] after:scale-x-100" : "text-[#4F6442] hover:text-[#4C5534] after:scale-x-0"}`}
              >
                {category.label}
              </button>
            ))}
          </div>
        )}

        <div key={activeCategory} id="package-category-panel" role={categories.length > 1 ? "tabpanel" : undefined} aria-labelledby={categories.length > 1 ? `package-tab-${activeCategory}` : undefined} className={`${styles.categoryContent} mt-10 space-y-11 md:mt-12`}>
          {visibleTables.map((table) => <PackageCollection key={table.id} table={table} />)}
        </div>
        <p className="font-montserrat mt-9 text-[11px] leading-5 text-[#4F6442]">
          Savings are calculated against the total regular price of all included sessions. Final eligibility and availability are confirmed when booking.
        </p>
      </div>
    </section>
  );
}
