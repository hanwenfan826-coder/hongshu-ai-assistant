import { NextRequest, NextResponse } from "next/server";
import { authCookie, createSessionToken, credentialsAreValid, getAuthConfig } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const config = getAuthConfig();
  if (!config.ready) {
    return NextResponse.json(
      { error: "登录功能尚未配置，请先设置管理员账号、密码和 AUTH_SECRET。" },
      { status: 503 },
    );
  }

  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求格式不正确。" }, { status: 400 });
  }

  if (!body.email || !body.password || !await credentialsAreValid(body.email, body.password)) {
    return NextResponse.json({ error: "邮箱或密码不正确，请重新输入。" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: authCookie.name,
    value: await createSessionToken(body.email),
    httpOnly: true,
    secure: request.nextUrl.protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: authCookie.maxAge,
  });
  return response;
}
