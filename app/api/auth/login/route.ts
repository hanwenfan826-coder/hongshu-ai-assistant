import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求格式不正确。" }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase();
  if (!email || !body.password) {
    return NextResponse.json({ error: "请输入邮箱和密码。" }, { status: 400 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: body.password,
    });
    if (error || !data.user) {
      const message = error?.message.toLowerCase().includes("email not confirmed")
        ? "邮箱尚未确认，请先打开确认邮件。"
        : "邮箱或密码不正确，请重新输入。";
      return NextResponse.json({ error: message }, { status: 401 });
    }

    const response = NextResponse.json({ ok: true, userId: data.user.id });
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  } catch {
    return NextResponse.json({ error: "登录服务暂时不可用，请稍后重试。" }, { status: 503 });
  }
}
