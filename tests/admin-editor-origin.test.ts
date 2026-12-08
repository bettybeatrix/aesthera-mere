import assert from "node:assert/strict";
import test from "node:test";
// @ts-expect-error Node's TypeScript test runner requires the explicit extension.
import { isAdminEditorRequest } from "../lib/admin-editor-origin.ts";

function request(url: string, origin?: string) {
  return new Request(url, { method: "POST", headers: origin ? { Origin: origin } : {} });
}

test("allows same-origin editing on the requested Vercel production site", () => {
  assert.equal(isAdminEditorRequest(request("https://aesthera-mere.vercel.app/api/admin/results", "https://aesthera-mere.vercel.app"), "production"), true);
});

test("denies production preview hosts and cross-origin requests", () => {
  assert.equal(isAdminEditorRequest(request("https://preview-aesthera-mere.vercel.app/api/admin/results", "https://preview-aesthera-mere.vercel.app"), "production"), false);
  assert.equal(isAdminEditorRequest(request("https://aesthera-mere.vercel.app/api/admin/results", "https://another-site.example"), "production"), false);
  assert.equal(isAdminEditorRequest(request("https://aesthera-mere.vercel.app/api/admin/results"), "production"), false);
});

test("local editing remains available only during development", () => {
  assert.equal(isAdminEditorRequest(request("http://localhost:3000/api/admin/promotions", "http://localhost:3000"), "development"), true);
  assert.equal(isAdminEditorRequest(request("http://localhost:3000/api/admin/promotions", "http://localhost:3000"), "production"), false);
});
