import assert from "node:assert/strict";
import test from "node:test";
// @ts-expect-error Node's TypeScript test runner requires the explicit extension.
import { ADMIN_MODULES, ROLE_MODULES, clinicWorkspaceHref, isAdminNavigationActive, moduleHref, roleCanOpenPath } from "../lib/admin-role-access.ts";

test("admin navigation is confined to clinic workspace routes", () => {
  for (const moduleName of ROLE_MODULES.admin) assert.equal(roleCanOpenPath("admin", moduleHref("admin", moduleName)), true);
  assert.equal(roleCanOpenPath("admin", "/admin/overview"), true);
  assert.equal(roleCanOpenPath("admin", "/frontdesk/appointments"), false);
  assert.equal(roleCanOpenPath("admin", "/admin/messages"), false);
  assert.equal(roleCanOpenPath("admin", "/admin/promotions"), false);
  assert.equal(roleCanOpenPath("admin", "/marketing/promotions"), false);
});

test("marketing navigation is confined to approved website content routes", () => {
  assert.equal(roleCanOpenPath("marketing", "/marketing/promotions"), true);
  assert.equal(roleCanOpenPath("marketing", "/marketing/results"), true);
  assert.equal(roleCanOpenPath("marketing", "/marketing/content"), true);
  assert.equal(roleCanOpenPath("marketing", "/admin/patients"), false);
  assert.equal(roleCanOpenPath("marketing", "/admin/treatments"), false);
});

test("superadmin can reach every original module on its own route", () => {
  assert.equal(roleCanOpenPath("superadmin", "/superadmin"), true);
  for (const moduleName of ADMIN_MODULES) assert.equal(roleCanOpenPath("superadmin", moduleHref("superadmin", moduleName)), true);
  assert.equal(roleCanOpenPath("superadmin", "/admin/settings"), false);
  assert.equal(roleCanOpenPath("superadmin", "/api/admin/appointments"), false);
});

test("Overview and website navigation stay highlighted across role routes", () => {
  assert.equal(isAdminNavigationActive("/admin", "/admin"), true);
  assert.equal(isAdminNavigationActive("/admin", "/admin/overview"), true);
  assert.equal(isAdminNavigationActive("/superadmin", "/superadmin/overview"), true);
  assert.equal(isAdminNavigationActive("/admin/appointments", "/admin/calendar"), false);
  assert.equal(isAdminNavigationActive("/marketing", "/marketing/promotions"), true);
});

test("clinic links stay in their current workspace", () => {
  assert.equal(clinicWorkspaceHref("/admin/appointments?status=Pending", "/superadmin/patients"), "/superadmin/appointments?status=Pending");
  assert.equal(clinicWorkspaceHref("/admin/calendar", "/superadmin"), "/superadmin/calendar");
  assert.equal(clinicWorkspaceHref("/admin/calendar", "/admin"), "/admin/calendar");
});
