import { getCookieCache } from "better-auth/cookies";
import { NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
  const session = await getCookieCache(request);

  if (!session) {
    return NextResponse.redirect(new URL("/auth/sign-in", request.url));
  }

  if (
    request.nextUrl.pathname.startsWith("/admin") &&
    session.user.role !== "admin"
  ) {
    return NextResponse.redirect(new URL("/profile", request.url));
  }

  if (
    request.nextUrl.pathname.startsWith("/profile") &&
    session.user.role === "admin"
  ) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/profile"],
};
