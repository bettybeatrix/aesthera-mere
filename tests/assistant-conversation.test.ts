import test from "node:test";
import assert from "node:assert/strict";

const base = process.env.ASSISTANT_TEST_BASE_URL;
type Reply = { text: string; contextId?: string; consult: boolean };
async function ask(message: string, contextId?: string): Promise<Reply> {
  const response = await fetch(`${base}/api/assistant`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, contextId }),
  });
  assert.equal(response.status, 200, `${message}: ${response.status}`);
  return response.json() as Promise<Reply>;
}

test("IPL and Diode support both, price, other option, comparison, and topic switching", { skip: !base }, async () => {
  let answer = await ask("Do you offer IPL and Diode hair removal?");
  assert.match(answer.text, /IPL Hair Removal/);
  assert.match(answer.text, /Diode Hair Removal/);
  answer = await ask("it", answer.contextId);
  assert.match(answer.text, /which.*option/i);
  assert.match(answer.contextId ?? "", /pair-0-ipl-hair-removal--diode-hair-removal/);
  answer = await ask("both", answer.contextId);
  assert.match(answer.text, /IPL Hair Removal[\s\S]*Diode Hair Removal/);
  answer = await ask("diode", answer.contextId);
  answer = await ask("how much?", answer.contextId);
  assert.match(answer.text, /Diode Hair Removal[\s\S]*₱/);
  answer = await ask("the other one", answer.contextId);
  assert.match(answer.text, /IPL Hair Removal/);
  answer = await ask("compare them", answer.contextId);
  assert.match(answer.text, /IPL Hair Removal[\s\S]*Diode Hair Removal/);
  answer = await ask("How much is Botox?", answer.contextId);
  assert.match(answer.text, /Botox|TheraTox/i);
  assert.doesNotMatch(answer.text, /IPL Hair Removal/);
  answer = await ask("Can I book a consultation?", answer.contextId);
  assert.equal(answer.consult, true);
});

test("doctor schedule follow-up does not override an explicit clinic-hours question", { skip: !base }, async () => {
  let answer = await ask("Is Doc Ian available on Monday?");
  assert.match(answer.text, /Ian/);
  assert.equal(answer.consult, true);
  answer = await ask("What about Friday?", answer.contextId);
  assert.match(answer.text, /Friday[\s\S]*Ian/);
  answer = await ask("Is the clinic open on Friday?", answer.contextId);
  assert.match(answer.text, /clinic hours|Monday|Friday/i);
  assert.doesNotMatch(answer.text, /availability.*Ian/i);
});

test("local fallback keeps safety and rejects manipulated context", { skip: !base }, async () => {
  const fake = await ask("both", "c2-en-pair-1-fake-treatment--secret-treatment");
  assert.doesNotMatch(fake.text, /secret-treatment/);
  const missing = await ask("How many sessions for Diode Hair Removal?");
  assert.match(missing.text, /clinic|confirm|consultation/i);
  const medical = await ask("I have a rash after treatment");
  assert.match(medical.text, /doctor|emergency/i);
});
