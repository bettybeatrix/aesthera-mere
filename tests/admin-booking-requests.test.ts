import assert from "node:assert/strict";
import test from "node:test";
// @ts-expect-error Node's TypeScript test runner requires the explicit extension.
import { parseStatusChange } from "../lib/admin-booking-requests.ts";

test("accepts only supported status changes", () => {
  for (const status of ["pending", "confirmed", "completed", "cancelled"]) {
    assert.equal(parseStatusChange({ status }), status);
  }
  for (const value of [null, {}, { status: "unknown" }, { status: "confirmed", email: "changed@example.com" }]) {
    assert.equal(parseStatusChange(value), null);
  }
});
