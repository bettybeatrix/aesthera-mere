import type { TreatmentCategory } from "../data/treatments";
import type { AssistantLanguage } from "./assistant-policy";

export const CATALOG_PAGE_SIZE = 18;

export function catalogPage(categories: TreatmentCategory[], language: AssistantLanguage, categorySlug = "all", requestedPage = 0) {
  const selected = categorySlug === "all" || categorySlug === "facials" ? categories : categories.filter((category) => category.slug === categorySlug);
  if (!selected.length) return null;
  const items = selected.flatMap((category) => category.groups.flatMap((group) => group.treatments
    .filter((treatment) => categorySlug !== "facials" || Boolean(treatment.collection)).map((treatment) => ({
    category: category.name, group: group.title, name: treatment.name,
  }))));
  const lastPage = Math.max(0, Math.ceil(items.length / CATALOG_PAGE_SIZE) - 1);
  const page = Math.max(0, Math.min(requestedPage, lastPage));
  const start = page * CATALOG_PAGE_SIZE;
  const visible = items.slice(start, start + CATALOG_PAGE_SIZE);
  let previousCategory = "";
  let previousGroup = "";
  const lines: string[] = [];
  for (const item of visible) {
    if (item.category !== previousCategory) {
      lines.push(`**${item.category}**`);
      previousCategory = item.category;
      previousGroup = "";
    }
    if (item.group !== previousGroup) {
      lines.push(item.group);
      previousGroup = item.group;
    }
    lines.push(`- ${item.name}`);
  }
  const range = `${start + 1}–${start + visible.length} ${language === "fil" ? "sa" : "of"} ${items.length}`;
  const lead = language === "fil"
    ? `**Mga treatment (${range})**`
    : `**Treatments (${range})**`;
  const next = page < lastPage
    ? language === "fil" ? "Sabihin ang **next** para sa kasunod na listahan." : "Say **next** for the next part of the list."
    : language === "fil" ? "Iyan na ang buong listahan. Sabihin ang pangalan ng treatment para sa details o displayed price." : "That completes the list. Ask about any treatment for details or its displayed price.";
  return { text: `${lead}\n\n${lines.join("\n")}\n\n${next}`, contextId: `catalog-${categorySlug}-${page}`, page, total: items.length, names: visible.map((item) => item.name) };
}
