import assert from "node:assert/strict";
import test from "node:test";
// @ts-expect-error Node's TypeScript test runner requires the explicit extension.
import { allowedNextStatuses, parseStatusChange } from "../lib/admin-booking-requests.ts";

test("accepts only supported booking request transitions", () => {
  assert.deepEqual(allowedNextStatuses("pending"), ["confirmed", "cancelled"]);
  assert.deepEqual(allowedNextStatuses("confirmed"), ["completed", "cancelled"]);
  assert.deepEqual(allowedNextStatuses("completed"), []);
  assert.deepEqual(allowedNextStatuses("cancelled"), []);
  assert.deepEqual(parseStatusChange({ status: "confirmed", expectedStatus: "pending" }), { status: "confirmed", expectedStatus: "pending" });
  assert.deepEqual(parseStatusChange({ status: "completed", expectedStatus: "confirmed" }), { status: "completed", expectedStatus: "confirmed" });
  for (const value of [null, {}, { status: "confirmed" }, { status: "declined", expectedStatus: "pending" },
    { status: "completed", expectedStatus: "pending" }, { status: "pending", expectedStatus: "confirmed" },
    { status: "confirmed", expectedStatus: "cancelled" },
    { status: "confirmed", expectedStatus: "pending", email: "changed@example.com" }]) {
    assert.equal(parseStatusChange(value), null);
  }
});
