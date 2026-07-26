import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type GenerateRequest = {
  topic?: string;
  tone?: string;
};

function cleanJson(value: string) {
  return value
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/, "")
    .replace(/\s*```$/, "");
}

export async function POST(request: Request) {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  const model = process.env.DEEPSEEK_MODEL || "deepseek-v4-flash";
  const baseUrl = (process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com").replace(/\/$/, "");

  if (!apiKey) {
    return NextResponse.json(
      { error: "DeepSeek API 尚未配置，请先设置 DEEPSEEK_API_KEY。" },
      { status: 503 },
    );
  }

  let payload: GenerateRequest;
  try {
    payload = await request.json() as GenerateRequest;
  } catch {
    return NextResponse.json({ error: "请求格式不正确。" }, { status: 400 });
  }

  const topic = payload.topic?.trim().slice(0, 200);
  const tone = payload.tone?.trim().slice(0, 30) || "松弛治愈";
  if (!topic) {
    return NextResponse.json({ error: "请先输入想分享的主题。" }, { status: 400 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        thinking: { type: "disabled" },
        temperature: 0.85,
        max_tokens: 1600,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `你是一位资深小红书内容策划，擅长把真实生活体验写成自然、有用、有共鸣的中文笔记。
请只输出 JSON，格式必须是：
{"title":"20字左右的标题","body":"完整正文","tags":["标签1","标签2","标签3"]}

写作要求：
1. 语气为“${tone}”，像真实创作者分享，不要像广告或机器生成。
2. 正文 500-900 个中文字符，开头有真实情境，中间给出可执行内容，结尾用一个自然问题邀请互动。
3. 适当使用分段、序号和少量 emoji，不堆砌感叹号。
4. 不捏造数据、身份、经历或效果，不使用“保证、一定、最”等绝对化表达。
5. tags 返回 3-5 个不带 # 号的中文标签。`,
          },
          { role: "user", content: `请围绕这个主题创作一篇小红书笔记：${topic}` },
        ],
      }),
    });

    const result = await response.json() as {
      error?: { message?: string };
      choices?: Array<{ message?: { content?: string } }>;
    };

    if (!response.ok) {
      return NextResponse.json(
        { error: result.error?.message || `DeepSeek 请求失败（${response.status}）` },
        { status: response.status },
      );
    }

    const content = result.choices?.[0]?.message?.content;
    if (!content) {
      return NextResponse.json({ error: "DeepSeek 未返回有效文案，请重试。" }, { status: 502 });
    }

    const generated = JSON.parse(cleanJson(content)) as {
      title?: unknown;
      body?: unknown;
      tags?: unknown;
    };

    if (typeof generated.title !== "string" || typeof generated.body !== "string") {
      return NextResponse.json({ error: "生成结果格式异常，请重试。" }, { status: 502 });
    }

    const output = {
      title: generated.title.trim(),
      body: generated.body.trim(),
      tags: Array.isArray(generated.tags)
        ? generated.tags.filter((tag): tag is string => typeof tag === "string").slice(0, 5)
        : [],
      model,
    };

    try {
      const supabase = await createSupabaseServerClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const database = createSupabaseAdminClient();
        const { error } = await database.from("generation_logs").insert({
          user_id: user.id,
          topic,
          tone,
          title: output.title,
          body: output.body,
          tags: output.tags,
          model,
        });
        if (error) throw error;
      }
    } catch (logError) {
      console.warn("Generation log could not be saved", logError);
    }

    return NextResponse.json(output);
  } catch (error) {
    const message = error instanceof Error && error.name === "AbortError"
      ? "DeepSeek 响应超时，请稍后重试。"
      : "AI 文案生成失败，请检查网络或 API 配置。";
    return NextResponse.json({ error: message }, { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
