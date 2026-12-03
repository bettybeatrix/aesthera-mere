import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
// @ts-expect-error Node's TypeScript runner requires the explicit extension.
import { readAdminValue, writeAdminValue } from "../lib/admin-local-storage.ts";

const originalWindow = globalThis.window;
const stored = new Map<string, string>();

beforeEach(() => {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      localStorage: {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => stored.set(key, value),
      },
    },
  });
});

afterEach(() => {
  stored.clear();
  if (originalWindow) {
    Object.defineProperty(globalThis, "window", { configurable: true, value: originalWindow });
  } else {
    Reflect.deleteProperty(globalThis, "window");
  }
});

test("admin data can be read back after writing", () => {
  const data = [{ id: "one", title: "Sample" }];
  const isValid = (value: unknown): value is typeof data =>
    Array.isArray(value) &&
    value.every((item) =>
      typeof item === "object" &&
      item !== null &&
      "id" in item &&
      typeof item.id === "string" &&
      "title" in item &&
      typeof item.title === "string",
    );

  writeAdminValue("test-admin-data", data);

  assert.deepEqual(readAdminValue("test-admin-data", isValid), data);
});

test("missing admin data returns null", () => {
  const isArray = (value: unknown): value is unknown[] => Array.isArray(value);
  assert.equal(readAdminValue("missing-admin-data", isArray), null);
});

test("invalid saved JSON reports an error", () => {
  stored.set("invalid-admin-data", "{");
  const isArray = (value: unknown): value is unknown[] => Array.isArray(value);

  assert.throws(
    () => readAdminValue("invalid-admin-data", isArray),
    /not valid JSON/,
  );
});

test("saved data that fails validation reports an error", () => {
  stored.set("unexpected-admin-data", JSON.stringify({ id: "one" }));
  const isArray = (value: unknown): value is unknown[] => Array.isArray(value);

  assert.throws(
    () => readAdminValue("unexpected-admin-data", isArray),
    /unexpected format/,
  );
});
