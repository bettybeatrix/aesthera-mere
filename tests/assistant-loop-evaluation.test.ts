import test from "node:test";
import assert from "node:assert/strict";

const base = process.env.ASSISTANT_TEST_BASE_URL;
const selected = (process.env.ASSISTANT_TEST_SCENARIOS ?? "").split(",").map(Number).filter((number) => number > 0);
type Answer = { text: string; contextId?: string; consult: boolean; mode: string };
type Scenario = { name: string; questions: string[]; check: (answers: Answer[]) => void };

const scenarios: Scenario[] = [
  { name: "reported IPL selection loop", questions: ["ipl hair removal", "yes", "ipl hair removal", "how much?", "what about Diode?", "no"], check: (a) => {
    assert.match(a[0].text, /IPL Hair Removal[\s\S]*Light-based hair reduction/i);
    assert.match(a[1].text, /IPL Hair Removal[\s\S]*Diode Hair Removal/);
    assert.match(a[2].text, /IPL Hair Removal[\s\S]*hair follicle/i);
    assert.notEqual(a[2].text, a[0].text);
    assert.doesNotMatch(a[2].text, /Would you like to see the available options/i);
    assert.match(a[3].text, /IPL Hair Removal[\s\S]*₱/);
    assert.match(a[4].text, /Diode Hair Removal[\s\S]*hair follicle/i);
    assert.match(a[5].text, /let me know|sige/i);
  } },
  { name: "repeat name progresses, explicit repeat restores details", questions: ["ipl hair removal", "yes", "ipl hair removal", "ipl hair removal", "repeat"], check: (a) => {
    assert.match(a[2].text, /hair follicle/i);
    assert.match(a[3].text, /₱/);
    assert.notEqual(a[2].text, a[3].text);
    assert.match(a[4].text, /hair follicle/i);
  } },
  { name: "details then price", questions: ["Diode Hair Removal", "tell me more", "how much?"], check: (a) => {
    assert.match(a[1].text, /hair follicle/i);
    assert.match(a[2].text, /Diode Hair Removal[\s\S]*₱/);
  } },
  { name: "comparison then first option", questions: ["IPL and Diode hair removal", "the first one"], check: (a) => {
    assert.match(a[1].text, /^\*\*IPL Hair Removal\*\*[\s\S]*hair follicle/i);
  } },
  { name: "comparison then second option", questions: ["IPL and Diode hair removal", "the second one"], check: (a) => {
    assert.match(a[1].text, /^\*\*Diode Hair Removal\*\*[\s\S]*hair follicle/i);
  } },
  { name: "category list then first treatment", questions: ["Skin Enhancements", "all", "the first one"], check: (a) => {
    assert.match(a[1].text, /Aqua Reset Facial/);
    assert.match(a[2].text, /^\*\*Aqua Reset Facial\*\*/);
  } },
  { name: "availability request then details", questions: ["Do you offer Diode Hair Removal?", "tell me more"], check: (a) => {
    assert.match(a[0].text, /Yes.*Diode Hair Removal/i);
    assert.match(a[1].text, /hair follicle/i);
    assert.notEqual(a[0].text, a[1].text);
  } },
  { name: "other available options then selection", questions: ["Diode Hair Removal", "what else?", "IPL Hair Removal"], check: (a) => {
    assert.match(a[1].text, /IPL Hair Removal/);
    assert.match(a[2].text, /IPL Hair Removal[\s\S]*hair follicle/i);
  } },
  { name: "promo inquiry then treatment topic", questions: ["What promos do you have?", "IPL Hair Removal"], check: (a) => {
    assert.match(a[1].text, /IPL Hair Removal/i);
    assert.doesNotMatch(a[1].text, /Which option would you like to know more about/i);
  } },
  { name: "doctor schedule follow-up", questions: ["Is Doc Ian available Monday?", "What about Friday?"], check: (a) => {
    assert.equal(a[0].consult, true);
    assert.match(a[1].text, /Friday[\s\S]*confirm|Friday[\s\S]*can't check/i);
    assert.equal(a[1].consult, true);
  } },
  { name: "topic switch then named return", questions: ["IPL Hair Removal", "How much is Botox?", "IPL Hair Removal"], check: (a) => {
    assert.match(a[1].text, /Botox|TheraTox/i);
    assert.match(a[2].text, /IPL Hair Removal/i);
    assert.doesNotMatch(a[2].text, /Botox|TheraTox/i);
  } },
  { name: "Filipino and Taglish short replies", questions: ["Meron ba kayong IPL Hair Removal?", "oo", "IPL"], check: (a) => {
    assert.match(a[1].text, /IPL Hair Removal[\s\S]*Diode Hair Removal/);
    assert.match(a[2].text, /IPL Hair Removal[\s\S]*hair follicle/i);
    assert.match(a[2].contextId ?? "", /^c4-fil-/);
  } },
  { name: "missing session guidance stays unconfirmed", questions: ["Diode Hair Removal", "How many sessions?"], check: (a) => {
    assert.match(a[1].text, /clinic|confirm|consultation/i);
    assert.doesNotMatch(a[1].text, /exactly \d+ sessions/i);
  } },
  { name: "AI-disabled local fallback", questions: ["What is Diode Hair Removal?", "how much?"], check: (a) => {
    assert.equal(a[0].mode, "website");
    assert.equal(a[1].mode, "website");
    assert.match(a[1].text, /₱/);
  } },
  { name: "description and price in one question", questions: ["Hello", "What is IPL Hair Removal and how much does it cost?"], check: (a) => {
    assert.match(a[1].text, /hair follicle[\s\S]*₱/i);
  } },
  { name: "repeated request for more does not loop", questions: ["IPL Hair Removal", "tell me more", "tell me more", "repeat"], check: (a) => {
    assert.match(a[1].text, /hair follicle/i);
    assert.match(a[2].text, /full published description/i);
    assert.notEqual(a[1].text, a[2].text);
    assert.match(a[3].text, /hair follicle/i);
  } },
];

test("16 multi-turn dialogue paths", { skip: !base, concurrency: 4 }, async (t) => {
  const pending = scenarios.map((scenario, index) => t.test(`${index + 1}. ${scenario.name}`, {
    skip: selected.length > 0 && !selected.includes(index + 1),
  }, async () => {
    let contextId: string | undefined;
    const answers: Answer[] = [];
    for (const message of scenario.questions) {
      const response = await fetch(`${base}/api/assistant`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-vercel-forwarded-for": `198.51.100.${index + 80}` },
        body: JSON.stringify({ message, contextId }),
        signal: AbortSignal.timeout(30000),
      });
      assert.equal(response.status, 200, `${scenario.name}: ${message} returned ${response.status}`);
      const answer = await response.json() as Answer;
      answers.push(answer);
      contextId = answer.contextId;
    }
    scenario.check(answers);
  }));
  await Promise.all(pending);
});
