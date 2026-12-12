import assert from "node:assert/strict";
import { test } from "node:test";
// @ts-expect-error Node's TypeScript test runner requires the explicit extension.
import { applicableDeposit, emptyBookingRules, minimumNoticeError, parseClinicBookingRules, type DepositRule } from "../lib/clinic-booking-rules.ts";

const fixed: DepositRule = { scope: "treatment", treatmentId: null, kind: "fixed", amount: 500, refundable: true, instructions: "Clinic-approved deposit instructions." };
const specific: DepositRule = { ...fixed, scope: "specific", treatmentId: "test-treatment", kind: "percentage", amount: 20 };

test("treatment-specific deposits override only the corresponding treatment rule", () => {
  const rules = parseClinicBookingRules({ ...emptyBookingRules, deposits: [fixed, specific] });
  assert.ok(rules);
  assert.deepEqual(applicableDeposit(rules, "treatment", "test-treatment"), specific);
  assert.deepEqual(applicableDeposit(rules, "treatment", "different-treatment"), fixed);
  assert.equal(applicableDeposit(rules, "consultation"), null);
  assert.equal(applicableDeposit(emptyBookingRules, "treatment", "test-treatment"), null);
});

test("invalid, duplicate, and incomplete deposit rules cannot be activated", () => {
  for (const deposits of [
    [fixed, fixed], [{ ...fixed, amount: 0 }], [{ ...fixed, amount: 1.001 }],
    [{ ...specific, amount: 101 }], [{ ...specific, treatmentId: null }],
    [{ ...fixed, instructions: " " }], [{ ...fixed, refundable: null }],
  ]) {
    assert.equal(parseClinicBookingRules({ ...emptyBookingRules, deposits }), null);
  }
  assert.equal(parseClinicBookingRules({ ...emptyBookingRules, minimumNoticeHours: -1 }), null);
  assert.equal(parseClinicBookingRules({ ...emptyBookingRules, minimumNoticeHours: 1.5 }), null);
});

test("booking notice uses Manila time and permits the exact cutoff", () => {
  const now = Date.parse("2027-01-04T02:30:00Z");
  assert.equal(minimumNoticeError("2027-01-04", "11:30 AM", 1, now), null);
  assert.match(minimumNoticeError("2027-01-04", "11:30 AM", 1, now + 1) ?? "", /at least 1 hour/);
  assert.equal(minimumNoticeError("2027-01-05", "1:00 PM", 24, now), null);
  assert.equal(minimumNoticeError("2027-01-04", "10:00 AM", 0, now), null);
});
