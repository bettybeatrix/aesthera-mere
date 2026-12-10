import { NextResponse, type NextRequest } from "next/server";
import { roleCanOpenPath } from "@/lib/admin-role-access";

// Route visibility for the development workspaces. This is not staff authentication.
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/admin/login") return NextResponse.next();
  if (!roleCanOpenPath("admin", request.nextUrl.pathname)) {
    return new NextResponse("Not Found", { status: 404 });
  }
  return NextResponse.next();
}

export const config = { matcher: "/admin/:path*" };
