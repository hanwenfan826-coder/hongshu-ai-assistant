import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { verifyPassword } from "@/lib/supabase/verify-password";

export const dynamic = "force-dynamic";

export async function DELETE(request: Request) {
  let body: { password?: string; confirmation?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求格式不正确。" }, { status: 400 });
  }

  if (body.confirmation !== "永久注销") {
    return NextResponse.json({ error: "请输入“永久注销”进行确认。" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return NextResponse.json({ error: "登录状态已失效。" }, { status: 401 });
  if (!body.password || !await verifyPassword(user.email, body.password)) {
    return NextResponse.json({ error: "当前密码不正确。" }, { status: 403 });
  }

  await supabase.auth.signOut();
  const admin = createSupabaseAdminClient();
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return NextResponse.json({ error: "账号注销失败，请稍后重试。" }, { status: 502 });

  const response = NextResponse.json({ ok: true });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
