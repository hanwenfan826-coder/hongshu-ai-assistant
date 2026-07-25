function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function cleanJson(value) {
  return value
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/, "")
    .replace(/\s*```$/, "");
}

export async function onRequestPost(context) {
  const apiKey = context.env.DEEPSEEK_API_KEY;
  const model = context.env.DEEPSEEK_MODEL || "deepseek-v4-flash";

  if (!apiKey) {
    return json({ error: "DeepSeek API 尚未配置，请先在项目设置中添加 DEEPSEEK_API_KEY Secret。" }, 503);
  }

  let payload;
  try {
    payload = await context.request.json();
  } catch {
    return json({ error: "请求格式不正确。" }, 400);
  }

  const topic = String(payload.topic || "").trim().slice(0, 200);
  const tone = String(payload.tone || "松弛治愈").trim().slice(0, 30);
  if (!topic) return json({ error: "请先输入想分享的主题。" }, 400);

  try {
    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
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
只输出 JSON，格式必须是：
{"title":"20字左右的标题","body":"完整正文","tags":["标签1","标签2","标签3"]}

写作要求：
1. 语气为“${tone}”，像真实创作者分享，不像广告或机器生成。
2. 正文 500-900 个中文字符，开头有真实情境，中间给出可执行内容，结尾用自然问题邀请互动。
3. 适当使用分段、序号和少量 emoji，不堆砌感叹号。
4. 不捏造数据、身份、经历或效果，不使用绝对化表达。
5. tags 返回 3-5 个不带 # 号的中文标签。`,
          },
          { role: "user", content: `请围绕这个主题创作一篇小红书笔记：${topic}` },
        ],
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      return json({ error: result?.error?.message || `DeepSeek 请求失败（${response.status}）` }, response.status);
    }

    const content = result?.choices?.[0]?.message?.content;
    if (!content) return json({ error: "DeepSeek 未返回有效文案，请重试。" }, 502);

    const generated = JSON.parse(cleanJson(content));
    if (typeof generated.title !== "string" || typeof generated.body !== "string") {
      return json({ error: "生成结果格式异常，请重试。" }, 502);
    }

    return json({
      title: generated.title.trim(),
      body: generated.body.trim(),
      tags: Array.isArray(generated.tags)
        ? generated.tags.filter((tag) => typeof tag === "string").slice(0, 5)
        : [],
      model,
    });
  } catch {
    return json({ error: "AI 文案生成失败，请检查网络或 API 配置。" }, 502);
  }
}

export function onRequest(context) {
  if (context.request.method === "POST") return onRequestPost(context);
  return json({ error: "Method not allowed" }, 405);
}
