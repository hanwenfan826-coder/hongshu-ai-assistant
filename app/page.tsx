"use client";

import {
  ArrowUpRight, BarChart3, CalendarDays, Check, ChevronDown, CirclePlus,
  Clock3, Compass, Copy, Download, Eye, Feather, Flame, Heart, Image as ImageIcon,
  LayoutGrid, Lightbulb, Menu, MessageCircle, MoreHorizontal, PenLine, Plus,
  Save, Search, Send, Sparkles, Star, Trash2, TrendingUp, UserRound,
  WandSparkles, X,
} from "lucide-react";
import { useEffect, useMemo, useState, type ChangeEvent } from "react";

type NoteStatus = "草稿" | "待发布" | "已发布";
type Idea = { id: number; title: string; tag: string; heat: number; saved: boolean };
type Note = {
  id: number; title: string; body: string; tags: string[]; status: NoteStatus;
  scheduledAt: string; createdAt: string; views: number; likes: number; comments: number;
};
type ProfileSection = "workspace" | "user";
type CreatorProfile = {
  workspaceName: string;
  workspaceCategory: string;
  workspaceBio: string;
  workspaceAvatar: string;
  userName: string;
  userBio: string;
  email: string;
  userAvatar: string;
};

const defaultProfile: CreatorProfile = {
  workspaceName: "慢慢生活家",
  workspaceCategory: "生活方式",
  workspaceBio: "记录松弛、真实、有生命力的日常。",
  workspaceAvatar: "",
  userName: "林小满",
  userBio: "把喜欢的生活，慢慢写下来。",
  email: "",
  userAvatar: "",
};

const seedIdeas: Idea[] = [
  { id: 1, title: "普通女孩如何用 3 个习惯找回生活掌控感", tag: "成长", heat: 96, saved: true },
  { id: 2, title: "我把下班后的 2 小时过成了理想生活", tag: "生活方式", heat: 92, saved: false },
  { id: 3, title: "停止精神内耗后，我的生活发生了什么？", tag: "情绪", heat: 88, saved: false },
  { id: 4, title: "低成本提升幸福感的 12 件小事", tag: "清单", heat: 84, saved: true },
  { id: 5, title: "独居女生的周末充电计划", tag: "独居", heat: 81, saved: false },
  { id: 6, title: "真正有效的早起，不是逼自己五点起床", tag: "习惯", heat: 79, saved: false },
];

const seedNotes: Note[] = [
  {
    id: 101, title: "周末一个人充电指南", status: "已发布", scheduledAt: "2026-07-22",
    createdAt: "2026-07-20", views: 86200, likes: 4280, comments: 318,
    tags: ["独居生活", "周末充电", "生活方式"],
    body: "一个人的周末，不一定要安排得满满当当。\n\n睡到自然醒，给自己做一顿喜欢的早餐，关掉消息提醒，去公园走一圈。真正的休息，是把注意力慢慢收回到自己身上。\n\n你理想中的周末是什么样？",
  },
  {
    id: 102, title: "我的早起仪式感清单", status: "已发布", scheduledAt: "2026-07-23",
    createdAt: "2026-07-21", views: 112600, likes: 6910, comments: 476,
    tags: ["早起", "仪式感", "自我成长"],
    body: "早起不是为了比别人多完成几件事，而是留一段不被打扰的时间给自己。\n\n拉开窗帘、喝温水、简单拉伸、写下今天最重要的一件事。小小的开始，也能改变一整天的质感。",
  },
  {
    id: 103, title: "下班后的 2 小时，才是生活真正的开始", status: "待发布", scheduledAt: "2026-07-24",
    createdAt: "2026-07-22", views: 0, likes: 0, comments: 0,
    tags: ["下班后的生活", "自我成长", "生活方式"],
    body: "以前总觉得下班回家只想躺着，后来我试着把晚上的时间切成几个小小的「生活切片」：\n\n18:30 好好吃一顿晚饭\n19:15 出门散步，让大脑换个频道\n20:00 学一点真正感兴趣的东西\n21:00 洗澡、护肤、读几页书\n\n不用把每一分钟都塞满。留一点时间给自己，日子会慢慢长出喜欢的样子。",
  },
];

const ideaPool = [
  ["不上班的周末，我如何找回生活的实感", "生活方式"],
  ["戒掉无效努力后，我终于不再焦虑了", "成长"],
  ["一个人住，也可以把日子过得热气腾腾", "独居"],
  ["让普通一天变幸福的 7 个微小动作", "清单"],
  ["情绪低落时，我会做的 5 件小事", "情绪"],
  ["从混乱到松弛：我的房间重启计划", "整理"],
  ["不早起也能拥有高能量上午的方法", "习惯"],
  ["真正治愈我的，不是旅行而是生活秩序", "治愈"],
];

function readStored<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch { return fallback; }
}

function formatNumber(value: number) {
  if (value >= 10000) return `${(value / 10000).toFixed(1)}万`;
  return value.toLocaleString("zh-CN");
}

function buildCopy(topic: string, tone: string) {
  const clean = topic.trim() || "下班后恢复能量的小习惯";
  const titles: Record<string, string> = {
    "松弛治愈": `${clean}｜把时间慢慢还给自己 ✨`,
    "真诚朋友": `聊聊${clean}，这是我亲测有效的方法`,
    "干货清单": `${clean}：普通人也能做到的 7 个方法`,
  };
  const openings: Record<string, string> = {
    "松弛治愈": "以前总觉得日子要过得足够充实才算没有浪费，后来才明白，真正的松弛不是停下来，而是重新听见自己的节奏。",
    "真诚朋友": "说实话，我也曾在这件事上反复失败。试过很多复杂的方法后，真正留下来的反而是这些简单的小动作。",
    "干货清单": "这套方法我连续实践了 30 天，整理成一份可以直接照做的清单，建议先收藏再慢慢试。",
  };
  return {
    title: titles[tone] || titles["松弛治愈"],
    body: `${openings[tone] || openings["松弛治愈"]}\n\n1. 先给自己 15 分钟的空白\n2. 只完成今天最重要的一件事\n3. 把手机放到视线以外\n4. 去户外走一小圈\n5. 认真吃一顿饭\n6. 记录一个值得开心的瞬间\n7. 睡前为明天留一句鼓励\n\n不需要一次做到全部。从最容易的一件开始，生活会在这些小小的选择里，慢慢长出你喜欢的样子。\n\n你最近最想改变的一个生活状态是什么？`,
    tags: tone === "干货清单" ? ["实用干货", "成长清单", "生活方式"] : ["自我成长", "松弛感", "生活方式"],
  };
}

export default function Home() {
  const [activeNav, setActiveNav] = useState("总览");
  const [ideas, setIdeas] = useState<Idea[]>(seedIdeas);
  const [notes, setNotes] = useState<Note[]>(seedNotes);
  const [selectedNoteId, setSelectedNoteId] = useState(seedNotes[2].id);
  const [tone, setTone] = useState("松弛治愈");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("下班后的两小时，可以怎么过？");
  const [newIdea, setNewIdea] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [profileSection, setProfileSection] = useState<ProfileSection>("workspace");
  const [profile, setProfile] = useState<CreatorProfile>(defaultProfile);
  const [profileDraft, setProfileDraft] = useState<CreatorProfile>(defaultProfile);

  useEffect(() => {
    setIdeas(readStored("hongshu-ideas", seedIdeas));
    const storedNotes = readStored("hongshu-notes", seedNotes);
    const storedProfile = readStored("hongshu-profile", defaultProfile);
    setNotes(storedNotes);
    setProfile(storedProfile);
    setProfileDraft(storedProfile);
    if (storedNotes.length) setSelectedNoteId(storedNotes[0].id);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("hongshu-ideas", JSON.stringify(ideas));
    localStorage.setItem("hongshu-notes", JSON.stringify(notes));
  }, [ideas, notes, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("hongshu-profile", JSON.stringify(profile));
  }, [profile, hydrated]);

  const selectedNote = notes.find((note) => note.id === selectedNoteId) || notes[0];
  const published = notes.filter((note) => note.status === "已发布");
  const metrics = {
    views: published.reduce((sum, note) => sum + note.views, 0),
    interactions: published.reduce((sum, note) => sum + note.likes + note.comments, 0),
    likes: published.reduce((sum, note) => sum + note.likes, 0),
    completion: notes.length ? Math.round((published.length / notes.length) * 100) : 0,
  };

  const filteredNotes = notes.filter((note) =>
    `${note.title} ${note.body} ${note.tags.join(" ")}`.toLowerCase().includes(search.toLowerCase())
  );

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }

  function navigate(label: string) {
    setActiveNav(label);
    setMobileMenu(false);
  }

  function openProfile(section: ProfileSection) {
    setProfileSection(section);
    setProfileDraft(profile);
    navigate("账号设置");
  }

  function saveProfile() {
    const next = {
      ...profileDraft,
      workspaceName: profileDraft.workspaceName.trim() || defaultProfile.workspaceName,
      workspaceCategory: profileDraft.workspaceCategory.trim() || defaultProfile.workspaceCategory,
      userName: profileDraft.userName.trim() || defaultProfile.userName,
    };
    setProfile(next);
    setProfileDraft(next);
    notify("头像和资料已保存");
  }

  function uploadAvatar(event: ChangeEvent<HTMLInputElement>, target: "workspaceAvatar" | "userAvatar") {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("请选择图片文件");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      notify("图片请控制在 2MB 以内");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setProfileDraft((old) => ({ ...old, [target]: String(reader.result || "") }));
    reader.onerror = () => notify("图片读取失败，请重试");
    reader.readAsDataURL(file);
  }

  function updateNote(patch: Partial<Note>, id = selectedNoteId) {
    setNotes((old) => old.map((note) => note.id === id ? { ...note, ...patch } : note));
  }

  function createNote(title = "无标题笔记", body = "", tags: string[] = []) {
    const note: Note = {
      id: Date.now(), title, body, tags, status: "草稿",
      scheduledAt: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString().slice(0, 10),
      views: 0, likes: 0, comments: 0,
    };
    setNotes((old) => [note, ...old]);
    setSelectedNoteId(note.id);
    navigate("笔记创作");
    notify("已创建新笔记");
  }

  async function generateNote() {
    if (!topic.trim() || generating) return;
    setGenerating(true);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, tone }),
      });
      const result = await response.json() as { title?: string; body?: string; tags?: string[]; error?: string };
      if (!response.ok || !result.title || !result.body) throw new Error(result.error || "生成失败");
      const copy = { title: result.title, body: result.body, tags: result.tags || [] };
      if (selectedNote) updateNote(copy);
      else createNote(copy.title, copy.body, copy.tags);
      navigate("笔记创作");
      notify("DeepSeek 文案已生成并自动保存");
    } catch (error) {
      const fallback = buildCopy(topic, tone);
      if (selectedNote) updateNote(fallback);
      else createNote(fallback.title, fallback.body, fallback.tags);
      navigate("笔记创作");
      notify(error instanceof Error && error.message.includes("尚未配置")
        ? "API 未配置，已使用本地生成器"
        : "AI 暂时不可用，已生成本地草稿");
    } finally {
      setGenerating(false);
    }
  }

  function ideaToNote(idea: Idea) {
    const copy = buildCopy(idea.title, tone);
    createNote(copy.title, copy.body, [idea.tag, ...copy.tags.slice(0, 2)]);
  }

  function refreshIdeas() {
    const used = new Set(ideas.map((idea) => idea.title));
    const additions = ideaPool.filter(([title]) => !used.has(title)).slice(0, 4);
    const next = additions.length ? additions : [...ideaPool].sort(() => Math.random() - .5).slice(0, 4);
    setIdeas(next.map(([title, tag], index) => ({
      id: Date.now() + index, title, tag, heat: 94 - index * 4, saved: false,
    })));
    notify("灵感库已刷新");
  }

  function addIdea() {
    if (!newIdea.trim()) return;
    setIdeas((old) => [{ id: Date.now(), title: newIdea.trim(), tag: "自定义", heat: 70, saved: true }, ...old]);
    setNewIdea("");
    notify("选题已加入灵感库");
  }

  function deleteNote(id: number) {
    const next = notes.filter((note) => note.id !== id);
    setNotes(next);
    setSelectedNoteId(next[0]?.id || 0);
    notify("笔记已删除");
  }

  async function copySelected() {
    if (!selectedNote) return;
    await navigator.clipboard.writeText(`${selectedNote.title}\n\n${selectedNote.body}\n\n${selectedNote.tags.map((tag) => `#${tag}`).join(" ")}`);
    notify("完整笔记已复制");
  }

  function exportData() {
    const blob = new Blob([JSON.stringify({ ideas, notes }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `红薯生长局-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    notify("运营数据已导出");
  }

  const navItems = [
    { label: "总览", icon: LayoutGrid },
    { label: "选题灵感", icon: Lightbulb },
    { label: "笔记创作", icon: PenLine },
    { label: "发布日历", icon: CalendarDays },
    { label: "数据复盘", icon: BarChart3 },
  ];

  return (
    <main className="shell">
      {toast && <div className="toast"><Check size={17} />{toast}</div>}

      <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Feather size={19} /></div>
          <div><strong>红薯生长局</strong><span>内容，让热爱发生</span></div>
          <button className="close-menu" onClick={() => setMobileMenu(false)} aria-label="关闭菜单"><X /></button>
        </div>
        <button className="account-card" onClick={() => openProfile("workspace")} aria-label="编辑账号资料">
          <div className="avatar">{profile.workspaceAvatar ? <img src={profile.workspaceAvatar} alt="" /> : profile.workspaceName.slice(0, 1)}</div>
          <div className="account-text"><strong>{profile.workspaceName}</strong><span>{profile.workspaceCategory} · 本地工作区</span></div>
          <ChevronDown size={16} />
        </button>
        <nav>
          {navItems.map(({ label, icon: Icon }) => (
            <button key={label} className={activeNav === label ? "active" : ""} onClick={() => navigate(label)}>
              <Icon size={19} /><span>{label}</span>
              {label === "笔记创作" && <i>{notes.filter((note) => note.status === "草稿").length}</i>}
            </button>
          ))}
        </nav>
        <div className="growth-card">
          <div className="tiny-flower">✦</div><span>内容发布进度</span><strong>{metrics.completion}%</strong>
          <div className="progress"><i style={{ width: `${metrics.completion}%` }} /></div>
          <p>{published.length} 篇已发布 · {notes.filter((note) => note.status !== "已发布").length} 篇进行中</p>
        </div>
        <button className="sidebar-user" onClick={() => openProfile("user")} aria-label="编辑个人资料">
          <div className="mini-avatar">{profile.userAvatar ? <img src={profile.userAvatar} alt="" /> : profile.userName.slice(0, 1)}</div>
          <div><strong>{profile.userName}</strong><span>数据保存在当前浏览器</span></div>
          <MoreHorizontal size={18} />
        </button>
      </aside>

      {mobileMenu && <button className="scrim" onClick={() => setMobileMenu(false)} aria-label="关闭菜单" />}

      <section className="content">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMobileMenu(true)}><Menu /></button>
          <div className="crumb"><span>WORKSPACE</span><b>{activeNav}</b></div>
          <div className="header-actions">
            <label className="search"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="搜索笔记、话题..." /></label>
            <button className="icon-button" onClick={exportData} title="导出数据"><Download size={18} /></button>
            <button className="new-note" onClick={() => createNote()}><Plus size={17} />新建笔记</button>
          </div>
        </header>

        <div className="workspace">
          {activeNav === "总览" && (
            <>
              <section className="hero">
                <div className="hero-copy">
                  <span className="eyebrow"><Sparkles size={14} /> YOUR CREATOR DESK</span>
                  <h1>早上好，{profile.userName}。<br /><em>今天也写点有生命力的东西吧。</em></h1>
                  <p>所有内容都会自动保存在当前浏览器，不怕刷新丢失。</p>
                  <div className="hero-actions">
                    <button onClick={() => navigate("笔记创作")}><WandSparkles size={17} />开始创作</button>
                    <button className="ghost" onClick={() => navigate("选题灵感")}><Compass size={17} />逛逛灵感库</button>
                  </div>
                </div>
                <div className="hero-art" aria-hidden="true">
                  <div className="sun" /><div className="poster"><span>把日子</span><strong>过成<br />喜欢的样子</strong><i>✿</i></div>
                  <div className="leaf leaf-one" /><div className="leaf leaf-two" /><div className="spark">✦</div>
                </div>
              </section>
              <MetricCards metrics={metrics} notes={notes} />
              <div className="grid">
                <section className="panel inspiration">
                  <div className="panel-head">
                    <div><span className="section-kicker">IDEA RADAR</span><h2>今日灵感雷达</h2></div>
                    <button onClick={refreshIdeas}>换一批 <ArrowUpRight size={15} /></button>
                  </div>
                  <p className="panel-subtitle">收藏选题，或一键把它写成笔记</p>
                  <IdeaList ideas={ideas.slice(0, 4)} setIdeas={setIdeas} onWrite={ideaToNote} />
                </section>
                <section className="panel calendar-panel">
                  <div className="panel-head">
                    <div><span className="section-kicker">CONTENT PLAN</span><h2>最近发布计划</h2></div>
                    <button onClick={() => navigate("发布日历")}>管理计划 <ArrowUpRight size={15} /></button>
                  </div>
                  <p className="panel-subtitle">真实读取你的笔记状态和发布日期</p>
                  <ScheduleStrip notes={notes} onSelect={(id) => { setSelectedNoteId(id); navigate("笔记创作"); }} />
                </section>
              </div>
              <section className="studio panel" id="studio">
                <div className="studio-intro">
                  <span className="section-kicker">QUICK CREATE</span>
                  <h2>把一个念头，长成一篇好笔记</h2>
                  <p>本地生成器无需 API 密钥，可立即产出结构化初稿。</p>
                  <div className="tone-label">选择表达语气</div>
                  <div className="tone-switch">
                    {["松弛治愈", "真诚朋友", "干货清单"].map((item) => (
                      <button key={item} className={tone === item ? "active" : ""} onClick={() => setTone(item)}>{item}</button>
                    ))}
                  </div>
                  <button className="generate" onClick={generateNote} disabled={generating}>
                    <Sparkles size={17} />{generating ? "DeepSeek 正在创作…" : "AI 生成并进入编辑"}
                  </button>
                </div>
                <div className="quick-prompt">
                  <label>你想分享什么？</label>
                  <textarea value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="例如：下班后恢复能量的几个小习惯" />
                  <div><span>优先使用 DeepSeek V4 Flash，未配置时自动回退本地生成</span><b>{topic.length}/200</b></div>
                </div>
                <PhonePreview note={selectedNote} workspaceName={profile.workspaceName} />
              </section>
            </>
          )}

          {activeNav === "选题灵感" && (
            <section className="view-stack">
              <PageTitle kicker="IDEA LIBRARY" title="选题灵感库" description="收集、收藏并把灵感直接转成可编辑笔记。" />
              <div className="panel add-row">
                <input value={newIdea} onChange={(e) => setNewIdea(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addIdea()} placeholder="输入一个你想写的选题…" />
                <button onClick={addIdea}><CirclePlus size={17} />加入灵感库</button>
                <button className="secondary" onClick={refreshIdeas}><Sparkles size={17} />智能换一批</button>
              </div>
              <section className="panel idea-library">
                <div className="library-stats">
                  <span>全部选题 <b>{ideas.length}</b></span>
                  <span>已收藏 <b>{ideas.filter((idea) => idea.saved).length}</b></span>
                  <span>平均热度 <b>{Math.round(ideas.reduce((s, i) => s + i.heat, 0) / Math.max(ideas.length, 1))}</b></span>
                </div>
                <IdeaList ideas={ideas} setIdeas={setIdeas} onWrite={ideaToNote} expanded />
              </section>
            </section>
          )}

          {activeNav === "笔记创作" && (
            <section className="view-stack">
              <PageTitle kicker="WRITING DESK" title="笔记创作台" description="选择草稿进行编辑，内容会在输入后自动保存。" />
              <div className="writing-layout">
                <aside className="panel note-list">
                  <div className="note-list-head"><strong>我的笔记</strong><button onClick={() => createNote()}><Plus size={15} /></button></div>
                  {filteredNotes.length ? filteredNotes.map((note) => (
                    <button key={note.id} className={selectedNoteId === note.id ? "selected" : ""} onClick={() => setSelectedNoteId(note.id)}>
                      <span>{note.status}</span><strong>{note.title || "无标题笔记"}</strong><small>{note.scheduledAt}</small>
                    </button>
                  )) : <div className="empty-state">没有匹配的笔记</div>}
                </aside>
                {selectedNote ? (
                  <section className="panel editor">
                    <div className="editor-toolbar">
                      <div className="status-control">
                        <label>状态</label>
                        <select value={selectedNote.status} onChange={(e) => updateNote({ status: e.target.value as NoteStatus })}>
                          <option>草稿</option><option>待发布</option><option>已发布</option>
                        </select>
                      </div>
                      <div className="status-control">
                        <label>发布日期</label>
                        <input type="date" value={selectedNote.scheduledAt} onChange={(e) => updateNote({ scheduledAt: e.target.value })} />
                      </div>
                      <span className="autosave"><Check size={13} />自动保存</span>
                    </div>
                    <input className="editor-title" value={selectedNote.title} onChange={(e) => updateNote({ title: e.target.value })} placeholder="输入笔记标题" />
                    <textarea className="editor-body" value={selectedNote.body} onChange={(e) => updateNote({ body: e.target.value })} placeholder="从一个真实的感受开始写…" />
                    <div className="tag-editor">
                      <span>#</span>
                      <input value={selectedNote.tags.join(" ")} onChange={(e) => updateNote({ tags: e.target.value.split(/\s+/).filter(Boolean) })} placeholder="标签之间用空格分隔" />
                    </div>
                    <div className="editor-actions">
                      <button onClick={copySelected}><Copy size={16} />复制发布文案</button>
                      <button onClick={() => notify("笔记已保存到浏览器")}><Save size={16} />保存</button>
                      <button className="danger" onClick={() => deleteNote(selectedNote.id)}><Trash2 size={16} />删除</button>
                      <span>{selectedNote.body.length} 字</span>
                    </div>
                  </section>
                ) : <section className="panel editor empty-state">点击“新建笔记”开始创作</section>}
                <PhonePreview note={selectedNote} workspaceName={profile.workspaceName} />
              </div>
            </section>
          )}

          {activeNav === "发布日历" && (
            <section className="view-stack">
              <PageTitle kicker="CONTENT CALENDAR" title="发布日历" description="调整发布日期和状态，所有改动会同步到总览与数据复盘。" />
              <section className="panel calendar-board">
                {notes.slice().sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)).map((note) => (
                  <article key={note.id}>
                    <div className={`date-badge ${note.status === "已发布" ? "done" : ""}`}>
                      <span>{new Date(`${note.scheduledAt}T00:00:00`).toLocaleDateString("zh-CN", { month: "short" })}</span>
                      <strong>{note.scheduledAt.slice(-2)}</strong>
                    </div>
                    <div className="calendar-note"><i>{note.status}</i><strong>{note.title}</strong><span>{note.tags.map((tag) => `#${tag}`).join(" ")}</span></div>
                    <input type="date" value={note.scheduledAt} onChange={(e) => updateNote({ scheduledAt: e.target.value }, note.id)} />
                    <select value={note.status} onChange={(e) => updateNote({ status: e.target.value as NoteStatus }, note.id)}>
                      <option>草稿</option><option>待发布</option><option>已发布</option>
                    </select>
                    <button onClick={() => { setSelectedNoteId(note.id); navigate("笔记创作"); }}><PenLine size={15} />编辑</button>
                  </article>
                ))}
                {!notes.length && <div className="empty-state">还没有笔记，先创建一篇吧。</div>}
              </section>
            </section>
          )}

          {activeNav === "数据复盘" && (
            <section className="view-stack">
              <PageTitle kicker="PERFORMANCE" title="数据复盘" description="录入小红书后台数据，自动汇总账号表现并保存在本地。" />
              <MetricCards metrics={metrics} notes={notes} />
              <section className="panel data-table-wrap">
                <div className="table-head"><div><strong>内容表现明细</strong><span>仅“已发布”笔记计入顶部汇总</span></div><button onClick={exportData}><Download size={16} />导出 JSON</button></div>
                <div className="data-table">
                  <div className="data-row heading"><span>笔记</span><span>状态</span><span>曝光</span><span>点赞</span><span>评论</span><span>互动率</span></div>
                  {notes.map((note) => {
                    const engagement = note.views ? ((note.likes + note.comments) / note.views * 100).toFixed(1) : "0.0";
                    return (
                      <div className="data-row" key={note.id}>
                        <strong>{note.title}</strong>
                        <select value={note.status} onChange={(e) => updateNote({ status: e.target.value as NoteStatus }, note.id)}><option>草稿</option><option>待发布</option><option>已发布</option></select>
                        <input type="number" min="0" value={note.views} onChange={(e) => updateNote({ views: Number(e.target.value) }, note.id)} />
                        <input type="number" min="0" value={note.likes} onChange={(e) => updateNote({ likes: Number(e.target.value) }, note.id)} />
                        <input type="number" min="0" value={note.comments} onChange={(e) => updateNote({ comments: Number(e.target.value) }, note.id)} />
                        <b>{engagement}%</b>
                      </div>
                    );
                  })}
                </div>
              </section>
            </section>
          )}

          {activeNav === "账号设置" && (
            <section className="view-stack profile-view">
              <PageTitle kicker="CREATOR PROFILE" title="头像与账号资料" description="修改后会同步更新左侧两个入口，并安全保存在当前浏览器。" />
              <div className="profile-tabs" role="tablist" aria-label="资料类型">
                <button className={profileSection === "workspace" ? "active" : ""} onClick={() => setProfileSection("workspace")}>创作账号</button>
                <button className={profileSection === "user" ? "active" : ""} onClick={() => setProfileSection("user")}>个人资料</button>
              </div>

              {profileSection === "workspace" ? (
                <section className="panel profile-card">
                  <div className="profile-avatar-panel">
                    <div className="profile-avatar large">
                      {profileDraft.workspaceAvatar ? <img src={profileDraft.workspaceAvatar} alt="创作账号头像预览" /> : profileDraft.workspaceName.slice(0, 1)}
                    </div>
                    <div>
                      <h2>创作账号头像</h2>
                      <p>建议使用清晰的方形图片，支持 JPG、PNG、WebP，最大 2MB。</p>
                      <div className="avatar-actions">
                        <label><ImageIcon size={15} />上传新头像<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => uploadAvatar(event, "workspaceAvatar")} /></label>
                        {profileDraft.workspaceAvatar && <button onClick={() => setProfileDraft((old) => ({ ...old, workspaceAvatar: "" }))}>移除</button>}
                      </div>
                    </div>
                  </div>
                  <div className="profile-form">
                    <label><span>账号名称</span><input maxLength={24} value={profileDraft.workspaceName} onChange={(event) => setProfileDraft((old) => ({ ...old, workspaceName: event.target.value }))} /><small>{profileDraft.workspaceName.length}/24</small></label>
                    <label><span>内容领域</span><input maxLength={20} placeholder="例如：生活方式" value={profileDraft.workspaceCategory} onChange={(event) => setProfileDraft((old) => ({ ...old, workspaceCategory: event.target.value }))} /></label>
                    <label className="full"><span>账号简介</span><textarea maxLength={120} value={profileDraft.workspaceBio} onChange={(event) => setProfileDraft((old) => ({ ...old, workspaceBio: event.target.value }))} /><small>{profileDraft.workspaceBio.length}/120</small></label>
                  </div>
                  <div className="profile-savebar"><span>保存后，顶部工作区卡片与笔记预览会立即更新。</span><button onClick={saveProfile}><Save size={16} />保存修改</button></div>
                </section>
              ) : (
                <section className="panel profile-card">
                  <div className="profile-avatar-panel">
                    <div className="profile-avatar large">
                      {profileDraft.userAvatar ? <img src={profileDraft.userAvatar} alt="个人头像预览" /> : profileDraft.userName.slice(0, 1)}
                    </div>
                    <div>
                      <h2>个人头像</h2>
                      <p>这张头像会显示在侧栏底部的个人入口。</p>
                      <div className="avatar-actions">
                        <label><ImageIcon size={15} />上传新头像<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => uploadAvatar(event, "userAvatar")} /></label>
                        {profileDraft.userAvatar && <button onClick={() => setProfileDraft((old) => ({ ...old, userAvatar: "" }))}>移除</button>}
                      </div>
                    </div>
                  </div>
                  <div className="profile-form">
                    <label><span>你的名字</span><input maxLength={20} value={profileDraft.userName} onChange={(event) => setProfileDraft((old) => ({ ...old, userName: event.target.value }))} /><small>{profileDraft.userName.length}/20</small></label>
                    <label><span>联系邮箱（选填）</span><input type="email" placeholder="name@example.com" value={profileDraft.email} onChange={(event) => setProfileDraft((old) => ({ ...old, email: event.target.value }))} /></label>
                    <label className="full"><span>个人简介</span><textarea maxLength={120} value={profileDraft.userBio} onChange={(event) => setProfileDraft((old) => ({ ...old, userBio: event.target.value }))} /><small>{profileDraft.userBio.length}/120</small></label>
                  </div>
                  <div className="profile-savebar"><span>头像与资料只保存在你的浏览器中，不会上传到服务器。</span><button onClick={saveProfile}><Save size={16} />保存修改</button></div>
                </section>
              )}
            </section>
          )}

          <footer><div><span>红薯生长局</span><i>✦</i><span>让每一次分享，都有回响</span></div><p>数据仅保存在你的浏览器中。</p></footer>
        </div>
      </section>
    </main>
  );
}

function PageTitle({ kicker, title, description }: { kicker: string; title: string; description: string }) {
  return <div className="page-title"><span className="section-kicker">{kicker}</span><h1>{title}</h1><p>{description}</p></div>;
}

function MetricCards({ metrics, notes }: { metrics: { views: number; interactions: number; likes: number; completion: number }; notes: Note[] }) {
  return (
    <section className="metrics">
      <article><div className="metric-icon rose"><Eye /></div><div><span>累计曝光</span><strong>{formatNumber(metrics.views)}</strong></div><b className="up"><TrendingUp size={13} />已发布</b></article>
      <article><div className="metric-icon peach"><Heart /></div><div><span>累计点赞</span><strong>{formatNumber(metrics.likes)}</strong></div><b className="up">{notes.filter((n) => n.status === "已发布").length} 篇</b></article>
      <article><div className="metric-icon lime"><MessageCircle /></div><div><span>总互动</span><strong>{formatNumber(metrics.interactions)}</strong></div><b className="up">实时汇总</b></article>
      <article><div className="metric-icon violet"><PenLine /></div><div><span>内容完成</span><strong>{metrics.completion}<small>%</small></strong></div><b className="neutral">{notes.length} 篇内容</b></article>
    </section>
  );
}

function IdeaList({ ideas, setIdeas, onWrite, expanded = false }: { ideas: Idea[]; setIdeas: React.Dispatch<React.SetStateAction<Idea[]>>; onWrite: (idea: Idea) => void; expanded?: boolean }) {
  return (
    <div className={`idea-list ${expanded ? "expanded" : ""}`}>
      {ideas.map((idea, index) => (
        <article key={idea.id}>
          <span className="idea-number">{String(index + 1).padStart(2, "0")}</span>
          <div className="idea-main"><div><i>{idea.tag}</i><b><Flame size={12} />热度 {idea.heat}</b></div><h3>{idea.title}</h3></div>
          {expanded && <button className="write-idea" onClick={() => onWrite(idea)}><PenLine size={14} />写笔记</button>}
          <button className={idea.saved ? "saved" : ""} onClick={() => setIdeas((old) => old.map((item) => item.id === idea.id ? { ...item, saved: !item.saved } : item))} aria-label="收藏选题">
            <Star size={17} fill={idea.saved ? "currentColor" : "none"} />
          </button>
        </article>
      ))}
    </div>
  );
}

function ScheduleStrip({ notes, onSelect }: { notes: Note[]; onSelect: (id: number) => void }) {
  const scheduled = notes.slice().sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)).slice(0, 5);
  return (
    <>
      <div className="calendar-strip">
        {scheduled.map((note, index) => (
          <button key={note.id} onClick={() => onSelect(note.id)} className={index === 0 ? "selected" : ""}>
            <span>{new Date(`${note.scheduledAt}T00:00:00`).toLocaleDateString("zh-CN", { weekday: "short" })}</span>
            <strong>{note.scheduledAt.slice(-2)}</strong><i className={["coral", "amber", "mint", "lavender"][index % 4]} />
            <b>{note.status}</b><small>{note.title}</small>
          </button>
        ))}
        {!scheduled.length && <button onClick={() => onSelect(0)}><span>暂无</span><strong>+</strong><i className="blank" /><b>新建内容</b></button>}
      </div>
      <div className="rhythm"><span><Check size={14} />{notes.filter((n) => n.status === "已发布").length} 篇已发布</span><div>{notes.slice(0, 7).map((note) => <i key={note.id} className={note.status === "已发布" ? "" : "empty"} />)}</div><b>{notes.length} 篇</b></div>
    </>
  );
}

function PhonePreview({ note, workspaceName }: { note?: Note; workspaceName: string }) {
  return (
    <div className="phone-preview">
      <div className="phone">
        <div className="phone-top"><span>9:41</span><i /></div>
        <div className="note-image"><span>慢慢生活</span><strong>把时间<br />还给自己</strong><small>{workspaceName}</small><i>✦</i></div>
        <div className="note-copy"><strong>{note?.title || "你的笔记标题会显示在这里"}</strong><p>{note?.body.slice(0, 78) || "开始写下一段真实、有用、让人心里一亮的内容……"}…</p><span>{note?.tags.map((tag) => `#${tag}`).join(" ")}</span></div>
        <div className="phone-actions"><Heart size={15} /><MessageCircle size={15} /><Star size={15} /><Send size={15} /></div>
      </div>
      <span className="preview-label">实时预览</span>
    </div>
  );
}
