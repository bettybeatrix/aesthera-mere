import type { AssistantLanguage } from "./assistant-policy";

export type AssistantStage = "overview" | "options" | "details" | "price" | "comparison" | "clarify";

/** Compact, client-carried state. IDs are hints only and must be checked against public data. */
export type AssistantContext = {
  language?: AssistantLanguage;
  stage?: AssistantStage;
  topicId?: string;
  options?: string[];
  selected?: string;
  catalog?: { categorySlug: string; page: number };
};

const safeId = (value: string) => /^[a-z0-9-]{1,120}$/.test(value);
const optionSlugs = (value: string) => value.split("--").filter(Boolean);
const stageCodes: Record<AssistantStage, string> = { overview: "o", options: "s", details: "d", price: "p", comparison: "c", clarify: "q" };
const stageByCode = Object.fromEntries(Object.entries(stageCodes).map(([stage, code]) => [code, stage])) as Record<string, AssistantStage>;

export function readAssistantContext(value?: string): AssistantContext {
  if (!value || !safeId(value)) return {};
  const current = value.match(/^c4-(en|fil)-([a-z])-(.+)$/);
  if (value.startsWith("c4-") && (!current || !stageByCode[current[2]])) return {};
  const legacy = value.match(/^c[23]-(en|fil)-(.+)$/);
  const language = (current?.[1] ?? legacy?.[1]) as AssistantLanguage | undefined;
  const stage = current ? stageByCode[current[2]] : undefined;
  const stageField = stage ? { stage } : {};
  const raw = current?.[3] ?? legacy?.[2] ?? value;
  const catalog = raw.match(/^catalog-(all|facials|skin-enhancements|facial-enhancements|body-contouring|other-treatments)-(intro|[0-9])$/);
  if (catalog) return { language, ...stageField, catalog: { categorySlug: catalog[1], page: catalog[2] === "intro" ? -1 : Number(catalog[2]) } };
  if (raw.startsWith("pair-")) {
    const pair = raw.match(/^pair-([0-3])-(.+)$/);
    const options = optionSlugs(pair?.[2] ?? "");
    const selected = pair && Number(pair[1]) > 0 ? options[Number(pair[1]) - 1] : undefined;
    return options.length >= 2 && options.length <= 3 && new Set(options).size === options.length && (!pair || Number(pair[1]) <= options.length)
      ? { language, ...stageField, options, selected, topicId: selected ? `treatment-${selected}` : undefined }
      : { language, ...stageField };
  }
  if (raw.startsWith("option-set-")) {
    const options = optionSlugs(raw.slice(11));
    return options.length >= 2 && options.length <= 6 && new Set(options).size === options.length
      ? { language, ...stageField, options }
      : { language, ...stageField };
  }
  return { language, ...stageField, topicId: raw };
}

export function writeAssistantContext(context: AssistantContext): string | undefined {
  const language = context.language ?? "en";
  const raw = context.catalog
    ? `catalog-${context.catalog.categorySlug}-${context.catalog.page < 0 ? "intro" : context.catalog.page}`
    : context.options?.length && context.options.length <= 3
    ? `pair-${context.selected ? context.options.indexOf(context.selected) + 1 : 0}-${context.options.join("--")}`
    : context.topicId;
  const encoded = `${context.stage ? `c4-${language}-${stageCodes[context.stage]}-` : `c3-${language}-`}${raw ?? "none"}`;
  return safeId(encoded) ? encoded : context.topicId && safeId(context.topicId) ? context.topicId : undefined;
}
