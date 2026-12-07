import test from "node:test";
import assert from "node:assert/strict";
// @ts-expect-error Node's TypeScript runner requires the explicit extension.
import { treatmentCategories } from "../data/treatments.ts";
// @ts-expect-error Node's TypeScript runner requires the explicit extension.
import { catalogPage, CATALOG_PAGE_SIZE } from "../lib/assistant-catalog.ts";
// @ts-expect-error Node's TypeScript runner requires the explicit extension.
import { readAssistantContext, writeAssistantContext } from "../lib/assistant-context.ts";

test("the complete approved catalog is reachable without omissions or duplicates", () => {
  const approved = treatmentCategories.flatMap((category) => category.groups.flatMap((group) => group.treatments.map((item) => item.name)));
  assert.equal(approved.length, 85);
  const pages = Array.from({ length: Math.ceil(approved.length / CATALOG_PAGE_SIZE) }, (_, page) => catalogPage(treatmentCategories, "en", "all", page)!);
  assert.equal(pages[0].names.length, CATALOG_PAGE_SIZE);
  assert.deepEqual(pages.flatMap((page) => page.names), approved);
  assert.match(pages[0].text, /1–18 of 85/);
  assert.match(pages.at(-1)!.text, /completes the list/);
});

test("category and facial listings use catalog entries only", () => {
  const category = treatmentCategories[0];
  const listed = catalogPage(treatmentCategories, "en", category.slug, 0)!;
  assert.equal(listed.total, category.groups.flatMap((group) => group.treatments).length);
  const facials = treatmentCategories.flatMap((item) => item.groups.flatMap((group) => group.treatments.filter((treatment) => treatment.collection)));
  assert.equal(catalogPage(treatmentCategories, "fil", "facials")!.total, facials.length);
  assert.equal(catalogPage(treatmentCategories, "en", "not-a-category"), null);
});

test("catalog cursor and language survive a short follow-up", () => {
  const intro = writeAssistantContext({ language: "fil", catalog: { categorySlug: "all", page: -1 } });
  assert.deepEqual(readAssistantContext(intro).catalog, { categorySlug: "all", page: -1 });
  const next = writeAssistantContext({ language: "fil", catalog: { categorySlug: "all", page: 1 } });
  assert.deepEqual(readAssistantContext(next), { language: "fil", catalog: { categorySlug: "all", page: 1 } });
  assert.equal(readAssistantContext("c3-en-catalog-secret-7").catalog, undefined);
});
