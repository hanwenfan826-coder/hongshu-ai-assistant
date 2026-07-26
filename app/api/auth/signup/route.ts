import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { email?: string; password?: string; name?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求格式不正确。" }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase();
  const password = body.password || "";
  const name = body.name?.trim().slice(0, 100) || "新朋友";
  if (!email || password.length < 8) {
    return NextResponse.json({ error: "请输入有效邮箱，密码至少需要 8 位。" }, { status: 400 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
        emailRedirectTo: new URL("/auth/callback?next=/", request.url).toString(),
      },
    });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const response = NextResponse.json({
      ok: true,
      signedIn: Boolean(data.session),
      message: data.session
        ? "账号创建成功，正在进入工作台。"
        : "注册成功，请打开邮箱中的确认链接后再登录。",
    });
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  } catch {
    return NextResponse.json({ error: "注册服务暂时不可用，请稍后重试。" }, { status: 503 });
  }
}
