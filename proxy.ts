import { getCookieCache } from "better-auth/cookies";
import { NextRequest, NextResponse } from "next/server";

// Note: The middleware file convention is deprecated and has been renamed to proxy
export async function proxy(request: NextRequest) {
  const session = await getCookieCache(request);

  if (!session) {
    return NextResponse.redirect(new URL("/auth/sign-in", request.url));
  }

  if (
    request.nextUrl.pathname.startsWith("/admin") &&
    session.user.role !== "admin"
  ) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/profile/:path*"],
};
