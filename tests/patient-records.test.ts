import assert from "node:assert/strict";
import test from "node:test";
// @ts-expect-error Node's TypeScript test runner requires the explicit extension.
import { parsePatientInput } from "../lib/patient-records.ts";

const validPatient = {
  name: "Test Patient",
  phone: "+63 917 555 0100",
  email: "TEST@example.com",
  birthday: "1995-04-12",
  status: "Active",
  source: "Website",
  notes: "Test record",
  appointmentIds: ["APT-1024", "APT-1024"],
};

test("normalizes valid patient input and deduplicates appointment links", () => {
  assert.deepEqual(parsePatientInput(validPatient), {
    ...validPatient,
    email: "test@example.com",
    appointmentIds: ["APT-1024"],
  });
});

test("rejects invalid patient fields", () => {
  for (const value of [
    null,
    {},
    { ...validPatient, name: "" },
    { ...validPatient, email: "not-an-email" },
    { ...validPatient, birthday: "04/12/1995" },
    { ...validPatient, status: "Archived" },
    { ...validPatient, notes: "x".repeat(2001) },
    { ...validPatient, appointmentIds: ["not-an-appointment"] },
  ]) {
    assert.equal(parsePatientInput(value), null);
  }
});
