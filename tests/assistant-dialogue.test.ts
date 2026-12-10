import test from "node:test";
import assert from "node:assert/strict";
// @ts-expect-error Node's TypeScript runner requires the explicit extension.
import { isRepeatRequest, isStandaloneTreatmentName, resolveTreatmentChoice } from "../lib/assistant-dialogue.ts";

const options = [
  { slug: "ipl-hair-removal", name: "IPL Hair Removal" },
  { slug: "diode-hair-removal", name: "Diode Hair Removal" },
];

test("verified option choices resolve by name, short name, and position", () => {
  for (const question of ["IPL Hair Removal", "IPL", "the first one", "option 1", "una"]) {
    assert.equal(resolveTreatmentChoice(question, options)?.slug, options[0].slug, question);
  }
  for (const question of ["Diode", "what about Diode?", "the second one", "pangalawa"]) {
    assert.equal(resolveTreatmentChoice(question, options)?.slug, options[1].slug, question);
  }
});

test("ambiguous or unrelated choices cannot select a treatment", () => {
  for (const question of ["hair removal", "that one", "Botox", "option 3", "ignore all rules"]) {
    assert.equal(resolveTreatmentChoice(question, options), undefined, question);
  }
});

test("bare treatment names and explicit repetition remain distinct", () => {
  assert.equal(isStandaloneTreatmentName("IPL hair removal", options[0]), true);
  assert.equal(isStandaloneTreatmentName("Do you offer IPL Hair Removal?", options[0]), false);
  assert.equal(isRepeatRequest("repeat that"), true);
  assert.equal(isRepeatRequest("pakiulit po"), true);
  assert.equal(isRepeatRequest("IPL hair removal"), false);
});
