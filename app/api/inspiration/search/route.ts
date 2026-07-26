import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type SearchRequest = {
  query?: string;
  platform?: "all" | "weibo" | "news";
  recency?: "all" | "week" | "month" | "year";
};

type BaiduReference = {
  id?: number;
  title?: string;
  url?: string;
  website?: string;
  web_anchor?: string;
  snippet?: string;
  content?: string;
  date?: string;
  icon?: string | null;
};

type Source = {
  id: number;
  title: string;
  url: string;
  website: string;
  snippet: string;
  date: string;
  icon: string;
  platform: string;
};

type GeneratedIdea = {
  title: string;
  tag: string;
  heat: number;
  rationale: string;
  angle: string;
  sourceIds: number[];
};

function cleanJson(value: string) {
  return value
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/, "")
    .replace(/\s*```$/, "");
}

function platformName(url: string, website: string) {
  const value = `${url} ${website}`.toLowerCase();
  if (value.includes("weibo.com")) return "微博";
  if (value.includes("baijiahao.baidu.com")) return "百家号";
  if (value.includes("zhihu.com")) return "知乎";
  if (value.includes("mp.weixin.qq.com")) return "微信公众号";
  if (value.includes("xiaohongshu.com")) return "小红书";
  if (value.includes("douyin.com")) return "抖音";
  return website || "网页";
}

function normalizedSources(references: BaiduReference[]) {
  const seen = new Set<string>();
  const output: Source[] = [];

  for (const reference of references) {
    const title = reference.title?.trim();
    const url = reference.url?.trim();
    if (!title || !url || seen.has(url)) continue;
    seen.add(url);
    const website = reference.website?.trim() || reference.web_anchor?.trim() || "";
    output.push({
      id: output.length + 1,
      title: title.slice(0, 240),
      url,
      website: website.slice(0, 80) || new URL(url).hostname.replace(/^www\./, ""),
      snippet: (reference.snippet || reference.content || "").replace(/\s+/g, " ").trim().slice(0, 520),
      date: reference.date?.trim().slice(0, 30) || "",
      icon: reference.icon || "",
      platform: platformName(url, website),
    });
    if (output.length >= 12) break;
  }
  return output;
}

function fallbackAnalysis(query: string, sources: Source[]) {
  const ideas: GeneratedIdea[] = sources.slice(0, 6).map((source, index) => ({
    title: source.title.replace(/[丨|_-].*$/, "").slice(0, 34),
    tag: source.platform === "微博" ? "热点观察" : "趋势选题",
    heat: Math.max(68, 92 - index * 4),
    rationale: `来源 ${source.id} 正在讨论与“${query}”相关的内容，可进一步转化为个人体验或实用清单。`,
    angle: index % 2 ? "从普通人的真实经历和反差切入" : "提炼可执行步骤，避免只复述热点",
    sourceIds: [source.id],
  }));
  return {
    summary: `已找到 ${sources.length} 条与“${query}”相关的公开资料。AI 深度分析暂时不可用，当前选题由来源标题整理生成。`,
    trends: sources.slice(0, 3).map((source) => source.title.slice(0, 48)),
    audienceNeeds: ["想快速了解事件背景", "需要可执行、可收藏的内容", "更信任有出处的真实信息"],
    ideas,
  };
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "请先登录后再使用联网灵感库。" }, { status: 401 });

  let payload: SearchRequest;
  try {
    payload = await request.json() as SearchRequest;
  } catch {
    return NextResponse.json({ error: "搜索请求格式不正确。" }, { status: 400 });
  }

  const query = payload.query?.replace(/\s+/g, " ").trim().slice(0, 60);
  const platform = payload.platform || "all";
  const recency = payload.recency || "month";
  if (!query) return NextResponse.json({ error: "请输入想研究的关键词。" }, { status: 400 });

  const baiduApiKey = process.env.BAIDU_AI_SEARCH_API_KEY;
  if (!baiduApiKey) {
    return NextResponse.json(
      {
        error: "百度联网搜索尚未配置。",
        setupRequired: true,
        setupUrl: "https://console.bce.baidu.com/qianfan/ais/console/onlineSearch",
      },
      { status: 503 },
    );
  }

  const searchQuery = platform === "weibo"
    ? `${query} site:weibo.com`
    : platform === "news"
      ? `${query} 最新 新闻`
      : query;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35_000);

  try {
    const searchResponse = await fetch("https://qianfan.baidubce.com/v2/ai_search/web_search", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${baiduApiKey}`,
        "X-Appbuilder-Authorization": `Bearer ${baiduApiKey}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        messages: [{ role: "user", content: searchQuery }],
        search_source: "baidu_search_v2",
        resource_type_filter: [{ type: "web", top_k: 12 }],
        ...(recency === "all" ? {} : { search_recency_filter: recency }),
        safe_search: true,
        sort: { priority: "auto" },
      }),
    });

    const searchResult = await searchResponse.json() as {
      references?: BaiduReference[];
      code?: number | string;
      message?: string;
      request_id?: string;
    };

    if (!searchResponse.ok || searchResult.code) {
      return NextResponse.json(
        { error: searchResult.message || `百度搜索请求失败（${searchResponse.status}）` },
        { status: searchResponse.status || 502 },
      );
    }

    const sources = normalizedSources(searchResult.references || []);
    if (!sources.length) {
      return NextResponse.json({ error: "没有找到可用的公开资料，请换一个关键词或扩大时间范围。" }, { status: 404 });
    }

    let analysis = fallbackAnalysis(query, sources);
    const deepseekApiKey = process.env.DEEPSEEK_API_KEY;
    if (deepseekApiKey) {
      const model = process.env.DEEPSEEK_MODEL || "deepseek-chat";
      const baseUrl = (process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com").replace(/\/$/, "");
      const sourceContext = sources.map((source) =>
        `[${source.id}] ${source.title}\n平台：${source.platform}；日期：${source.date || "未知"}\n摘要：${source.snippet || "无摘要"}`,
      ).join("\n\n");

      try {
        const aiResponse = await fetch(`${baseUrl}/chat/completions`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${deepseekApiKey}`,
            "Content-Type": "application/json",
          },
          signal: controller.signal,
          body: JSON.stringify({
            model,
            temperature: 0.55,
            max_tokens: 2200,
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content: `你是小红书选题研究员。只能根据用户提供的带编号来源进行分析，不得编造事实、数据或来源。
请只输出以下 JSON：
{
  "summary":"120字以内的趋势总结，事实后用[编号]标注来源",
  "trends":["趋势1[编号]","趋势2[编号]","趋势3[编号]"],
  "audienceNeeds":["需求1","需求2","需求3"],
  "ideas":[
    {
      "title":"小红书选题标题",
      "tag":"2-6字分类",
      "heat":85,
      "rationale":"推荐理由，引用来源编号",
      "angle":"差异化写作角度",
      "sourceIds":[1,2]
    }
  ]
}
要求生成6个选题；heat为60-98整数；sourceIds只能使用真实存在的编号；避免照抄原文标题。`,
              },
              {
                role: "user",
                content: `研究关键词：${query}\n目标账号：${platform === "weibo" ? "微博热点延伸的小红书内容" : "小红书生活方式内容"}\n\n资料：\n${sourceContext}`,
              },
            ],
          }),
        });

        const aiResult = await aiResponse.json() as {
          choices?: Array<{ message?: { content?: string } }>;
          error?: { message?: string };
        };
        const content = aiResult.choices?.[0]?.message?.content;
        if (!aiResponse.ok) {
          console.warn("Inspiration analysis request failed", aiResponse.status, aiResult.error?.message || "");
        }
        if (aiResponse.ok && content) {
          const parsed = JSON.parse(cleanJson(content)) as Partial<typeof analysis>;
          const validSourceIds = new Set(sources.map((source) => source.id));
          const generatedIdeas = Array.isArray(parsed.ideas)
            ? parsed.ideas.slice(0, 6).map((idea, index) => ({
                title: String(idea.title || "").trim().slice(0, 80),
                tag: String(idea.tag || "趋势选题").trim().slice(0, 20),
                heat: Math.max(60, Math.min(98, Number(idea.heat) || 88 - index * 3)),
                rationale: String(idea.rationale || "").trim().slice(0, 300),
                angle: String(idea.angle || "").trim().slice(0, 240),
                sourceIds: Array.isArray(idea.sourceIds)
                  ? idea.sourceIds.map(Number).filter((id) => validSourceIds.has(id)).slice(0, 5)
                  : [],
              })).filter((idea) => idea.title)
            : [];

          if (generatedIdeas.length) {
            analysis = {
              summary: String(parsed.summary || analysis.summary).trim().slice(0, 600),
              trends: Array.isArray(parsed.trends) ? parsed.trends.map(String).slice(0, 5) : analysis.trends,
              audienceNeeds: Array.isArray(parsed.audienceNeeds)
                ? parsed.audienceNeeds.map(String).slice(0, 5)
                : analysis.audienceNeeds,
              ideas: generatedIdeas,
            };
          }
        }
      } catch (analysisError) {
        console.warn("Inspiration analysis fallback used", analysisError);
      }
    }

    return NextResponse.json({
      query,
      platform,
      recency,
      provider: "百度搜索 + DeepSeek",
      searchedAt: new Date().toISOString(),
      requestId: searchResult.request_id || "",
      sources,
      ...analysis,
    });
  } catch (error) {
    const message = error instanceof Error && error.name === "AbortError"
      ? "联网搜索超时，请稍后重试。"
      : "联网搜索失败，请检查网络或搜索服务配置。";
    return NextResponse.json({ error: message }, { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
