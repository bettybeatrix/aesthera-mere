import "server-only";

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const ADMIN_DEV_COOKIE = "am_admin_dev";
const MAX_AGE_SECONDS = 60 * 60;

export function localDevelopmentAccess(request: Request) {
  const url = new URL(request.url);
  return process.env.NODE_ENV === "development" &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1") &&
    Boolean(process.env.ADMIN_DEV_PASSWORD && process.env.ADMIN_DEV_PASSWORD.length >= 12 &&
      process.env.ADMIN_DEV_SESSION_SECRET && process.env.ADMIN_DEV_SESSION_SECRET.length >= 32);
}

function signature(payload: string) {
  return createHmac("sha256", process.env.ADMIN_DEV_SESSION_SECRET!).update(payload).digest("hex");
}

function equalHex(left: string, right: string) {
  if (!/^[0-9a-f]{64}$/.test(left) || !/^[0-9a-f]{64}$/.test(right)) return false;
  return timingSafeEqual(Buffer.from(left, "hex"), Buffer.from(right, "hex"));
}

export function validDevelopmentPassword(value: unknown) {
  if (typeof value !== "string" || value.length > 200 || !process.env.ADMIN_DEV_PASSWORD) return false;
  const key = process.env.ADMIN_DEV_SESSION_SECRET!;
  const expected = createHmac("sha256", key).update(process.env.ADMIN_DEV_PASSWORD).digest("hex");
  const supplied = createHmac("sha256", key).update(value).digest("hex");
  return equalHex(expected, supplied);
}

export function createDevelopmentSession() {
  const payload = `${Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS}.${randomBytes(16).toString("hex")}`;
  return `${payload}.${signature(payload)}`;
}

export function validDevelopmentSession(request: Request) {
  if (!localDevelopmentAccess(request)) return false;
  const cookie = request.headers.get("cookie")?.split(";").map((item) => item.trim())
    .find((item) => item.startsWith(`${ADMIN_DEV_COOKIE}=`))?.slice(ADMIN_DEV_COOKIE.length + 1);
  if (!cookie || cookie.length > 160) return false;
  const match = cookie.match(/^(\d{10})\.([0-9a-f]{32})\.([0-9a-f]{64})$/);
  if (!match) return false;
  const expires = Number(match[1]);
  const now = Math.floor(Date.now() / 1000);
  return expires > now && expires <= now + MAX_AGE_SECONDS &&
    equalHex(signature(`${match[1]}.${match[2]}`), match[3]);
}

export const developmentSessionOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: false,
  path: "/api/admin",
  maxAge: MAX_AGE_SECONDS,
};
