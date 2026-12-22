import { NextResponse, type NextRequest } from "next/server";

// Legacy bookmarks only. Data access is checked independently by the API.
export function middleware(request: NextRequest) {
  const destination = request.nextUrl.pathname === "/admin/request"
    ? "/studio/permintaan"
    : "/studio";
  return NextResponse.redirect(new URL(destination, request.url), 303);
}

export const config = { matcher: ["/admin/:path*"] };
