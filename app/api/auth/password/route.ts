import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { verifyPassword } from "@/lib/supabase/verify-password";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { currentPassword?: string; newPassword?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求格式不正确。" }, { status: 400 });
  }

  if (!body.currentPassword || !body.newPassword || body.newPassword.length < 8) {
    return NextResponse.json({ error: "新密码至少需要 8 位。" }, { status: 400 });
  }
  if (body.currentPassword === body.newPassword) {
    return NextResponse.json({ error: "新密码不能与当前密码相同。" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return NextResponse.json({ error: "登录状态已失效。" }, { status: 401 });

  if (!await verifyPassword(user.email, body.currentPassword)) {
    return NextResponse.json({ error: "当前密码不正确。" }, { status: 403 });
  }

  const { error } = await supabase.auth.updateUser({ password: body.newPassword });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const response = NextResponse.json({ ok: true });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
