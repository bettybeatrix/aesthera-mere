import { NextResponse } from "next/server";
import { ADMIN_DEV_COOKIE, createDevelopmentSession, developmentSessionOptions, localDevelopmentAccess,
  validDevelopmentPassword, validDevelopmentSession } from "@/lib/admin-dev-access";

const headers = { "Cache-Control": "no-store, private", "X-Content-Type-Options": "nosniff" };
const attempts: number[] = [];
function allowed(request: Request) {
  if (!localDevelopmentAccess(request)) return false;
  const source = request.headers.get("origin");
  if (!source) return false;
  try {
    const origin = new URL(source);
    const target = new URL(request.url);
    return origin.protocol === target.protocol && origin.port === target.port &&
      (origin.hostname === "localhost" || origin.hostname === "127.0.0.1");
  } catch { return false; }
}

export async function GET(request: Request) {
  if (!localDevelopmentAccess(request)) return NextResponse.json({ enabled: false, authenticated: false }, { status: 404, headers });
  return NextResponse.json({ enabled: true, authenticated: validDevelopmentSession(request) }, { headers });
}

export async function POST(request: Request) {
  if (!allowed(request)) return NextResponse.json({ error: "Not available." }, { status: 403, headers });
  const now = Date.now();
  while (attempts.length && attempts[0] < now - 5 * 60_000) attempts.shift();
  if (attempts.length >= 5) return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429, headers });
  if (!request.headers.get("content-type")?.startsWith("application/json") ||
    Number(request.headers.get("content-length") || 0) > 256) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400, headers });
  }
  let body: unknown;
  try { const raw = await request.text(); body = raw.length <= 256 ? JSON.parse(raw) : null; }
  catch { body = null; }
  if (!body || typeof body !== "object" || !validDevelopmentPassword((body as { password?: unknown }).password)) {
    attempts.push(now);
    return NextResponse.json({ error: "Incorrect access password." }, { status: 401, headers });
  }
  attempts.length = 0;
  const response = NextResponse.json({ authenticated: true }, { headers });
  response.cookies.set(ADMIN_DEV_COOKIE, createDevelopmentSession(), developmentSessionOptions);
  return response;
}

export async function DELETE(request: Request) {
  if (!allowed(request)) return NextResponse.json({ error: "Not available." }, { status: 403, headers });
  const response = NextResponse.json({ authenticated: false }, { headers });
  response.cookies.set(ADMIN_DEV_COOKIE, "", { ...developmentSessionOptions, maxAge: 0 });
  return response;
}
