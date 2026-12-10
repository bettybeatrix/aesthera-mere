import assert from "node:assert/strict";
import test from "node:test";
// @ts-expect-error Node's TypeScript test runner requires the explicit extension.
import { parseBookingRequest } from "../lib/booking-request.ts";

const valid = {
  firstName: "Maria", lastName: "Reyes", phone: "+63 917 123 4567",
  email: "MARIA@example.com", date: "2026-12-08", time: "10:00 AM",
  appointmentType: "consultation", consultationType: "in-clinic",
  treatment: "", doctor: "", notes: "First visit", privacyAccepted: true,
};
const now = new Date("2026-12-07T03:00:00Z");

test("accepts and normalizes a valid booking request", () => {
  assert.deepEqual(parseBookingRequest(valid, now), {
    ...valid, email: "maria@example.com", consultationType: "in-clinic",
    treatment: null, doctor: null,
  });
});

test("rejects malformed, past, and non-calendar dates", () => {
  for (const date of ["2026-12-06", "2026-02-30", "2026-12-8"]) {
    assert.equal(parseBookingRequest({ ...valid, date }, now), null);
  }
});

test("requires consent and a selected treatment for treatment bookings", () => {
  assert.equal(parseBookingRequest({ ...valid, privacyAccepted: false }, now), null);
  assert.equal(parseBookingRequest({ ...valid, appointmentType: "treatment" }, now), null);
  assert.equal(parseBookingRequest({ ...valid, appointmentType: "treatment", treatment: "Facial" }, now)?.treatment, "Facial");
});

test("rejects unsupported time slots and oversized notes", () => {
  assert.equal(parseBookingRequest({ ...valid, time: "9:00 PM" }, now), null);
  assert.equal(parseBookingRequest({ ...valid, notes: "x".repeat(2001) }, now), null);
});
