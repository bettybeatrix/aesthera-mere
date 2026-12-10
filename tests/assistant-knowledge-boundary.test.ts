import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
// @ts-expect-error Node's TypeScript test runner requires the explicit extension.
import { treatmentCategories } from "../data/treatments.ts";

const treatments = treatmentCategories.flatMap((category) => category.groups.flatMap((group) => group.treatments));
const bySlug = (slug: string) => treatments.find((treatment) => treatment.slug === slug);

test("all 85 public treatments remain available to the chatbot catalog", () => {
  assert.equal(treatments.length, 85);
  assert.equal(new Set(treatments.map((item) => item.slug)).size, 85);
});

test("catalog names and displayed prices remain the treatment source of truth", () => {
  assert.equal(bySlug("hercules-drip")?.name, "Hercules Drip (Myer’s Cocktail)");
  assert.equal(bySlug("hercules-drip")?.price, "₱1,990");
  assert.equal(bySlug("diode-hair-removal")?.price, "₱1,495–₱2,695 by area");
  assert.equal(treatments.some((item) => /achilles/i.test(item.name)), false);
});

test("the public assistant does not ingest provisional pricing tables", () => {
  const source = readFileSync(new URL("../lib/assistant.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /getPricingTables|MOCK_PRICING_TABLES|pricing-\$\{table\.id\}/);
  assert.match(source, /getPublicPromotions\(/);
  assert.match(source, /getPublicTreatmentCategories\(/);
});
