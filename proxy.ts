import { NextResponse, type NextRequest } from "next/server";
import { roleCanOpenPath } from "@/lib/admin-role-access";

// Preview route visibility only. Authentication is intentionally not enforced here.
export function proxy(request: NextRequest) {
  if (!roleCanOpenPath("admin", request.nextUrl.pathname)) {
    return new NextResponse("Not Found", { status: 404 });
  }
  return NextResponse.next();
}

export const config = { matcher: "/admin/:path*" };
