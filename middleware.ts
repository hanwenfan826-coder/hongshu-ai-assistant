import { NextRequest, NextResponse } from "next/server";
import { authCookie, verifySessionToken } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isLoginPage = pathname === "/login";
  const session = await verifySessionToken(request.cookies.get(authCookie.name)?.value);

  if (isLoginPage && session) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (!isLoginPage && !session) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "请先登录后再使用此功能。" }, { status: 401 });
    }
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/|favicon.ico|robots.txt|sitemap.xml|api/auth).*)",
  ],
};
