import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { roleCanOpenPath } from "@/lib/admin-role-access";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const loginPath = pathname === "/admin/login";
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const allowedEmails = new Set((process.env.ADMIN_EMAILS ?? "").split(",").map((value) => value.trim().toLowerCase()).filter(Boolean));

  if (!url || !key || allowedEmails.size === 0) {
    if (loginPath) return NextResponse.next();
    const destination = request.nextUrl.clone();
    destination.pathname = "/admin/login";
    destination.searchParams.set("reason", "not-configured");
    return NextResponse.redirect(destination);
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() { return request.cookies.getAll(); },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data, error } = await supabase.auth.getClaims();
  const email = typeof data?.claims?.email === "string" ? data.claims.email.toLowerCase() : "";
  const authorized = !error && Boolean(email) && allowedEmails.has(email);

  if (loginPath) {
    if (authorized) {
      const destination = request.nextUrl.clone();
      destination.pathname = "/admin";
      destination.search = "";
      const redirect = NextResponse.redirect(destination);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
    }
    return response;
  }

  if (!authorized) {
    const destination = request.nextUrl.clone();
    destination.pathname = "/admin/login";
    destination.search = "";
    destination.searchParams.set("next", pathname);
    return NextResponse.redirect(destination, { headers: response.headers });
  }

  if (!roleCanOpenPath("admin", pathname)) return new NextResponse("Not Found", { status: 404 });
  return response;
}

export const config = { matcher: ["/admin/:path*"] };
