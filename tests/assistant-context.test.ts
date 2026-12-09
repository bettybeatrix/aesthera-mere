import test from "node:test";
import assert from "node:assert/strict";
// @ts-expect-error Node's TypeScript test runner requires the explicit extension.
import { readAssistantContext, writeAssistantContext } from "../lib/assistant-context.ts";
// @ts-expect-error Node's TypeScript test runner requires the explicit extension.
import { conversationLanguage, isContextFollowUp, isShortFollowUp } from "../lib/assistant-policy.ts";

test("IPL and Diode remain a bounded option set through both and price follow-ups", () => {
  const first = writeAssistantContext({ language: "fil", options: ["ipl-hair-removal", "diode-hair-removal"] });
  assert.equal(readAssistantContext(first).language, "fil");
  assert.deepEqual(readAssistantContext(first).options, ["ipl-hair-removal", "diode-hair-removal"]);
  assert.equal(conversationLanguage("both", readAssistantContext(first).language), "fil");
  const selected = writeAssistantContext({ language: "fil", options: readAssistantContext(first).options, selected: "diode-hair-removal" });
  assert.equal(readAssistantContext(selected).topicId, "treatment-diode-hair-removal");
  assert.equal(conversationLanguage("how much?", readAssistantContext(selected).language), "fil");
});

test("the other one is resolvable only after a pair selection", () => {
  const options = ["ipl-hair-removal", "diode-hair-removal"];
  assert.equal(readAssistantContext(writeAssistantContext({ options })).selected, undefined);
  assert.equal(readAssistantContext(writeAssistantContext({ options, selected: options[0] })).selected, options[0]);
});

test("context transitions from a comparison to a new treatment or clinic topic", () => {
  const comparison = readAssistantContext(writeAssistantContext({ options: ["ipl-hair-removal", "diode-hair-removal"] }));
  assert.equal(comparison.options?.length, 2);
  const newTreatment = readAssistantContext(writeAssistantContext({ topicId: "treatment-botox" }));
  assert.equal(newTreatment.options, undefined);
  assert.equal(newTreatment.topicId, "treatment-botox");
  assert.equal(readAssistantContext(writeAssistantContext({ topicId: "clinic-hours" })).topicId, "clinic-hours");
});

test("Taglish and English short follow-ups keep the earlier language", () => {
  for (const question of ["both", "how much is it?", "what about Friday?", "the other one", "magkano yan?"]) {
    assert.equal(isShortFollowUp(question), true, question);
    assert.equal(conversationLanguage(question, "fil"), "fil");
  }
  assert.equal(conversationLanguage("Tell me about Botox", "fil"), "en");
  assert.equal(conversationLanguage("Ano ang IPL?", "en"), "fil");
  assert.equal(isContextFollowUp("how much?"), true);
});

test("legacy treatment and doctor context IDs remain readable", () => {
  assert.equal(readAssistantContext("treatment-diode-hair-removal").topicId, "treatment-diode-hair-removal");
  assert.equal(readAssistantContext("doctor-availability-dr-ian").topicId, "doctor-availability-dr-ian");
  assert.deepEqual(readAssistantContext("option-set-ipl-hair-removal--diode-hair-removal").options, ["ipl-hair-removal", "diode-hair-removal"]);
});

test("bounded dialogue stages survive treatment and option selection", () => {
  const overview = writeAssistantContext({ language: "en", topicId: "treatment-ipl-hair-removal", stage: "overview" });
  assert.equal(readAssistantContext(overview).stage, "overview");
  const options = writeAssistantContext({ language: "fil", options: ["ipl-hair-removal", "diode-hair-removal"], stage: "options" });
  assert.equal(readAssistantContext(options).stage, "options");
  assert.deepEqual(readAssistantContext(options).options, ["ipl-hair-removal", "diode-hair-removal"]);
  const selected = writeAssistantContext({ language: "fil", options: ["ipl-hair-removal", "diode-hair-removal"], selected: "ipl-hair-removal", stage: "details" });
  assert.equal(readAssistantContext(selected).stage, "details");
  assert.equal(readAssistantContext(selected).selected, "ipl-hair-removal");
  assert.equal(readAssistantContext("c4-en-x-treatment-ipl-hair-removal").topicId, undefined);
});

test("malformed or oversized client context is discarded", () => {
  for (const value of ["c2-en-pair-1-unknown", "c2-en-pair-3-ipl--diode", "c2-en-option-set-a--a", "treatment-<script>", "x".repeat(121)]) {
    const parsed = readAssistantContext(value);
    assert.equal(parsed.topicId, undefined, value);
    assert.equal(parsed.options, undefined, value);
  }
  assert.equal(writeAssistantContext({ topicId: "x".repeat(121) }), undefined);
});
