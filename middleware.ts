import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

export async function middleware(request: NextRequest) {
  const config = getSupabasePublicConfig();
  const pathname = request.nextUrl.pathname;
  const isLoginPage = pathname === "/login";
  let response = NextResponse.next({ request });

  if (!config.ready) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Supabase Auth 尚未配置。" }, { status: 503 });
    }
    return isLoginPage ? response : NextResponse.redirect(new URL("/login", request.url));
  }

  const supabase = createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();

  if (isLoginPage && user) {
    const redirect = NextResponse.redirect(new URL("/", request.url));
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    redirect.headers.set("Cache-Control", "private, no-store");
    return redirect;
  }

  if (!isLoginPage && !user) {
    if (pathname.startsWith("/api/")) {
      const unauthorized = NextResponse.json({ error: "请先登录后再使用此功能。" }, { status: 401 });
      response.cookies.getAll().forEach((cookie) => unauthorized.cookies.set(cookie));
      unauthorized.headers.set("Cache-Control", "private, no-store");
      return unauthorized;
    }
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    const redirect = NextResponse.redirect(loginUrl);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    redirect.headers.set("Cache-Control", "private, no-store");
    return redirect;
  }

  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/|favicon.ico|robots.txt|sitemap.xml|hongshumiao-logo\\.png|api/auth|auth/).*)",
  ],
};
