"use client";

import {
  ArrowUpRight, BarChart3, CalendarDays, Check, ChevronDown, CirclePlus,
  BookOpenText, Camera, Clock3, Compass, Copy, Database, Download, ExternalLink, Eye, Flame, Globe2, Heart,
  Image as ImageIcon, KeyRound, LayoutGrid, Lightbulb, LogOut, Menu, MessageCircle,
  LoaderCircle, PenLine, Plus, Save, Search, Send, Settings, ShieldCheck, Sparkles, Star, Trash2,
  TrendingUp, UserRound, UserX,
  WandSparkles, X,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";

type NoteStatus = "草稿" | "待发布" | "已发布";
type Idea = { id: number; title: string; tag: string; heat: number; saved: boolean };
type ResearchSource = {
  id: number; title: string; url: string; website: string; snippet: string;
  date: string; icon: string; platform: string;
};
type ResearchIdea = {
  title: string; tag: string; heat: number; rationale: string; angle: string; sourceIds: number[];
};
type ResearchResult = {
  query: string; platform: string; recency: string; provider: string; searchedAt: string;
  summary: string; trends: string[]; audienceNeeds: string[]; ideas: ResearchIdea[]; sources: ResearchSource[];
};
type Note = {
  id: number; title: string; body: string; tags: string[]; status: NoteStatus;
  scheduledAt: string; createdAt: string; views: number; likes: number; comments: number;
};
type Account = {
  id: string; name: string; category: string; avatar: string; color: string;
  platformHandle?: string; positioning?: string; audience?: string; voice?: string;
};
type AccountDraft = Omit<Account, "id">;
type UserProfile = {
  name: string;
  email: string;
  bio: string;
  avatar: string;
};

const defaultUserProfile: UserProfile = {
  name: "林小满",
  email: "hanwenfan@gmail.com",
  bio: "认真生活，也认真记录每一次成长。",
  avatar: "",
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

const seedAccounts: Account[] = [
  {
    id: "slow-life", name: "慢慢生活家", category: "生活方式", avatar: "慢", color: "#233e31",
    platformHandle: "慢慢生活家", positioning: "记录独居生活与日常治愈时刻",
    audience: "希望找回生活节奏的都市女性", voice: "松弛治愈",
  },
  {
    id: "growth-notes", name: "成长手记", category: "自我成长", avatar: "长", color: "#a84c3f",
    platformHandle: "成长手记", positioning: "分享普通人的长期成长方法",
    audience: "关注自我提升与职场成长的年轻人", voice: "真诚朋友",
  },
];

const accountColors = ["#233e31", "#a84c3f", "#315d65", "#8d5d3f", "#72547b", "#9a4852"];

function emptyAccountDraft(): AccountDraft {
  return {
    name: "", category: "", avatar: "", color: accountColors[1],
    platformHandle: "", positioning: "", audience: "", voice: "松弛治愈",
  };
}

const growthIdeas: Idea[] = [
  { id: 201, title: "停止假装努力后，我重新设计了自己的目标", tag: "成长", heat: 93, saved: true },
  { id: 202, title: "普通人建立长期主义的 4 个小方法", tag: "方法论", heat: 89, saved: false },
  { id: 203, title: "工作三年后，我终于学会了有效复盘", tag: "职场", heat: 86, saved: true },
  { id: 204, title: "低谷期不要逼自己振作，先做好这几件事", tag: "情绪", heat: 82, saved: false },
];

const growthNotes: Note[] = [
  {
    id: 201, title: "我的月度复盘模板，告别无效努力", status: "已发布", scheduledAt: "2026-07-20",
    createdAt: "2026-07-18", views: 45800, likes: 3260, comments: 217,
    tags: ["月度复盘", "自我成长", "效率方法"],
    body: "复盘不是给过去打分，而是为下一阶段找到更清晰的方向。\n\n我会从成果、能量和选择三个维度回看这个月，并只保留一个最重要的改进动作。",
  },
  {
    id: 202, title: "真正的长期主义，是允许自己慢一点", status: "待发布", scheduledAt: "2026-07-26",
    createdAt: "2026-07-24", views: 0, likes: 0, comments: 0,
    tags: ["长期主义", "个人成长", "行动力"],
    body: "长期主义不是每天都保持高强度，而是在状态不好时，也愿意用更小的动作继续前进。\n\n把目标拆小，把注意力放回今天，稳定比用力更重要。",
  },
];

function seedWorkspace(accountId: string) {
  if (accountId === "growth-notes") return { ideas: growthIdeas, notes: growthNotes };
  return { ideas: seedIdeas, notes: seedNotes };
}

function workspaceKey(accountId: string, type: "ideas" | "notes") {
  return `hongshu-account-${accountId}-${type}`;
}

type WorkspaceBundle = { ideas: Idea[]; notes: Note[] };
type CloudWorkspaceResponse = {
  configured: boolean;
  userId: string;
  email: string;
  profile?: UserProfile | null;
  accounts: Account[];
  workspaces: Record<string, WorkspaceBundle>;
};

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
  const [accounts, setAccounts] = useState<Account[]>(seedAccounts);
  const [activeAccountId, setActiveAccountId] = useState(seedAccounts[0].id);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [accountEditorMode, setAccountEditorMode] = useState<"create" | "edit" | null>(null);
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [accountDraft, setAccountDraft] = useState<AccountDraft>(emptyAccountDraft);
  const [ideas, setIdeas] = useState<Idea[]>(seedIdeas);
  const [notes, setNotes] = useState<Note[]>(seedNotes);
  const [selectedNoteId, setSelectedNoteId] = useState(seedNotes[2].id);
  const [tone, setTone] = useState("松弛治愈");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("下班后的两小时，可以怎么过？");
  const [newIdea, setNewIdea] = useState("");
  const [researchPlatform, setResearchPlatform] = useState<"all" | "weibo" | "news">("all");
  const [researchRecency, setResearchRecency] = useState<"all" | "week" | "month" | "year">("month");
  const [researchResult, setResearchResult] = useState<ResearchResult | null>(null);
  const [researching, setResearching] = useState(false);
  const [researchError, setResearchError] = useState("");
  const [researchSetupUrl, setResearchSetupUrl] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile>(defaultUserProfile);
  const [profileDraft, setProfileDraft] = useState<UserProfile>(defaultUserProfile);
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const workspaceCache = useRef<Record<string, WorkspaceBundle>>({});
  const cloudSyncTimer = useRef<number | null>(null);
  const storageScope = useRef("hongshu-user-offline-");
  const [cloudReady, setCloudReady] = useState(false);
  const [securityAction, setSecurityAction] = useState<"password" | "delete" | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [securityBusy, setSecurityBusy] = useState(false);
  const [securityError, setSecurityError] = useState("");

  function localWorkspaceKey(accountId: string, type: "ideas" | "notes") {
    return `${storageScope.current}${workspaceKey(accountId, type)}`;
  }

  useEffect(() => {
    async function hydrateWorkspace() {
      let cloud: CloudWorkspaceResponse | null = null;
      try {
        const response = await fetch("/api/workspace", { cache: "no-store" });
        if (response.ok) cloud = await response.json() as CloudWorkspaceResponse;
      } catch {
        // User-scoped local storage remains the offline fallback.
      }

      storageScope.current = `hongshu-user-${cloud?.userId || "offline"}-`;
      const scopedKey = (key: string) => `${storageScope.current}${key}`;
      const storedAccounts = readStored(scopedKey("accounts"), seedAccounts);
      const storedActiveId = window.localStorage.getItem(scopedKey("active-account"));
      const initialAccountId = storedAccounts.some((account) => account.id === storedActiveId)
        ? storedActiveId as string
        : storedAccounts[0]?.id || seedAccounts[0].id;
      const storedProfile = readStored(scopedKey("profile"), {
        ...defaultUserProfile,
        email: cloud?.email || defaultUserProfile.email,
      });
      const localWorkspaces: Record<string, WorkspaceBundle> = {};

      for (const account of storedAccounts) {
        const seeds = seedWorkspace(account.id);
        localWorkspaces[account.id] = {
          ideas: readStored(scopedKey(workspaceKey(account.id, "ideas")), seeds.ideas),
          notes: readStored(scopedKey(workspaceKey(account.id, "notes")), seeds.notes),
        };
      }

      workspaceCache.current = localWorkspaces;
      let nextAccounts = storedAccounts;
      let nextAccountId = initialAccountId;
      let nextProfile = storedProfile;
      let nextWorkspaces = localWorkspaces;

      if (cloud?.configured && cloud.accounts.length) {
        nextAccounts = cloud.accounts;
        nextAccountId = cloud.accounts.some((account) => account.id === storedActiveId)
          ? storedActiveId as string
          : cloud.accounts[0].id;
        nextProfile = cloud.profile || { ...storedProfile, email: cloud.email };
        nextWorkspaces = cloud.workspaces;
        workspaceCache.current = cloud.workspaces;
      } else if (cloud?.configured) {
        nextProfile = { ...storedProfile, email: cloud.email };
        await fetch("/api/workspace", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profile: nextProfile,
            accounts: storedAccounts,
            workspaces: localWorkspaces,
          }),
        });
      }

      const activeWorkspace = nextWorkspaces[nextAccountId] || { ideas: [], notes: [] };
      setAccounts(nextAccounts);
      setActiveAccountId(nextAccountId);
      setIdeas(activeWorkspace.ideas);
      setNotes(activeWorkspace.notes);
      setSelectedNoteId(activeWorkspace.notes[0]?.id || 0);
      setUserProfile(nextProfile);
      setProfileDraft(nextProfile);
      setHydrated(true);
      setCloudReady(true);
    }

    void hydrateWorkspace();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    workspaceCache.current[activeAccountId] = { ideas, notes };
    const scopedKey = (key: string) => `${storageScope.current}${key}`;
    localStorage.setItem(scopedKey("accounts"), JSON.stringify(accounts));
    localStorage.setItem(scopedKey("active-account"), activeAccountId);
    localStorage.setItem(scopedKey(workspaceKey(activeAccountId, "ideas")), JSON.stringify(ideas));
    localStorage.setItem(scopedKey(workspaceKey(activeAccountId, "notes")), JSON.stringify(notes));
  }, [accounts, activeAccountId, ideas, notes, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(`${storageScope.current}profile`, JSON.stringify(userProfile));
  }, [userProfile, hydrated]);

  useEffect(() => {
    if (!hydrated || !cloudReady) return;
    workspaceCache.current[activeAccountId] = { ideas, notes };
    if (cloudSyncTimer.current) window.clearTimeout(cloudSyncTimer.current);

    cloudSyncTimer.current = window.setTimeout(() => {
      void fetch("/api/workspace", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: userProfile,
          accounts,
          workspaces: workspaceCache.current,
        }),
      });
    }, 1000);

    return () => {
      if (cloudSyncTimer.current) window.clearTimeout(cloudSyncTimer.current);
    };
  }, [accounts, activeAccountId, ideas, notes, userProfile, hydrated, cloudReady]);

  const activeAccount = accounts.find((account) => account.id === activeAccountId) || accounts[0] || seedAccounts[0];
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

  function switchAccount(accountId: string) {
    if (accountId === activeAccountId) {
      setAccountMenuOpen(false);
      return;
    }

    workspaceCache.current[activeAccountId] = { ideas, notes };
    const seeds = seedWorkspace(accountId);
    const cached = workspaceCache.current[accountId];
    const nextIdeas = cached?.ideas || readStored(localWorkspaceKey(accountId, "ideas"), seeds.ideas);
    const nextNotes = cached?.notes || readStored(localWorkspaceKey(accountId, "notes"), seeds.notes);
    const nextAccount = accounts.find((account) => account.id === accountId);

    setActiveAccountId(accountId);
    setIdeas(nextIdeas);
    setNotes(nextNotes);
    setSelectedNoteId(nextNotes[0]?.id || 0);
    setSearch("");
    setAccountMenuOpen(false);
    notify(`已切换到「${nextAccount?.name || "新账号"}」`);
  }

  function openAccountEditor(mode: "create" | "edit", account?: Account) {
    setAccountEditorMode(mode);
    setEditingAccountId(account?.id || null);
    setAccountDraft(account ? {
      name: account.name,
      category: account.category,
      avatar: account.avatar,
      color: account.color,
      platformHandle: account.platformHandle || "",
      positioning: account.positioning || "",
      audience: account.audience || "",
      voice: account.voice || "松弛治愈",
    } : emptyAccountDraft());
    setAccountMenuOpen(false);
  }

  function closeAccountEditor() {
    setAccountEditorMode(null);
    setEditingAccountId(null);
    setAccountDraft(emptyAccountDraft());
  }

  function saveAccount() {
    const name = accountDraft.name.trim();
    if (!name) return;
    const normalized: AccountDraft = {
      ...accountDraft,
      name,
      category: accountDraft.category.trim() || "待设置领域",
      avatar: accountDraft.avatar.trim().slice(0, 2) || name.slice(0, 1),
      platformHandle: accountDraft.platformHandle?.trim(),
      positioning: accountDraft.positioning?.trim(),
      audience: accountDraft.audience?.trim(),
      voice: accountDraft.voice?.trim() || "松弛治愈",
    };

    if (accountEditorMode === "edit" && editingAccountId) {
      setAccounts((old) => old.map((account) =>
        account.id === editingAccountId ? { ...account, ...normalized } : account
      ));
      closeAccountEditor();
      notify(`已更新「${name}」的账号档案`);
      return;
    }

    const account: Account = {
      id: `account-${Date.now()}`,
      ...normalized,
    };

    workspaceCache.current[activeAccountId] = { ideas, notes };
    workspaceCache.current[account.id] = { ideas: [], notes: [] };
    setAccounts((old) => [...old, account]);
    setActiveAccountId(account.id);
    setIdeas([]);
    setNotes([]);
    setSelectedNoteId(0);
    closeAccountEditor();
    notify(`已创建「${account.name}」，数据空间独立保存`);
  }

  function duplicateAccount(source: Account) {
    workspaceCache.current[activeAccountId] = { ideas, notes };

    const id = `account-${Date.now()}`;
    const account: Account = { ...source, id, name: `${source.name} 副本` };
    const seeds = seedWorkspace(source.id);
    const cachedSource = workspaceCache.current[source.id];
    const sourceIdeas = source.id === activeAccountId
      ? ideas
      : cachedSource?.ideas || readStored(localWorkspaceKey(source.id, "ideas"), seeds.ideas);
    const sourceNotes = source.id === activeAccountId
      ? notes
      : cachedSource?.notes || readStored(localWorkspaceKey(source.id, "notes"), seeds.notes);
    const copiedIdeas = JSON.parse(JSON.stringify(sourceIdeas)) as Idea[];
    const copiedNotes = JSON.parse(JSON.stringify(sourceNotes)) as Note[];

    localStorage.setItem(localWorkspaceKey(id, "ideas"), JSON.stringify(copiedIdeas));
    localStorage.setItem(localWorkspaceKey(id, "notes"), JSON.stringify(copiedNotes));
    workspaceCache.current[id] = { ideas: copiedIdeas, notes: copiedNotes };
    setAccounts((old) => [...old, account]);
    setActiveAccountId(id);
    setIdeas(copiedIdeas);
    setNotes(copiedNotes);
    setSelectedNoteId(copiedNotes[0]?.id || 0);
    setAccountMenuOpen(false);
    notify(`已复制「${source.name}」及其全部本地内容`);
  }

  function deleteAccount(account: Account) {
    if (accounts.length <= 1) {
      notify("至少保留一个运营账号");
      return;
    }
    if (!window.confirm(`确定删除「${account.name}」吗？该账号的本地选题、笔记和数据将一并删除。`)) return;

    const remaining = accounts.filter((item) => item.id !== account.id);
    localStorage.removeItem(localWorkspaceKey(account.id, "ideas"));
    localStorage.removeItem(localWorkspaceKey(account.id, "notes"));
    delete workspaceCache.current[account.id];
    setAccounts(remaining);

    if (account.id === activeAccountId) {
      const nextAccount = remaining[0];
      const seeds = seedWorkspace(nextAccount.id);
      const cached = workspaceCache.current[nextAccount.id];
      const nextIdeas = cached?.ideas || readStored(localWorkspaceKey(nextAccount.id, "ideas"), seeds.ideas);
      const nextNotes = cached?.notes || readStored(localWorkspaceKey(nextAccount.id, "notes"), seeds.notes);
      setActiveAccountId(nextAccount.id);
      setIdeas(nextIdeas);
      setNotes(nextNotes);
      setSelectedNoteId(nextNotes[0]?.id || 0);
    }

    setAccountMenuOpen(false);
    notify(`已删除「${account.name}」`);
  }

  function navigate(label: string) {
    setActiveNav(label);
    setMobileMenu(false);
    setAccountMenuOpen(false);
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

  async function researchIdeas() {
    const query = newIdea.trim();
    if (!query || researching) return;
    setResearching(true);
    setResearchError("");
    setResearchSetupUrl("");
    try {
      const response = await fetch("/api/inspiration/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          platform: researchPlatform,
          recency: researchRecency,
        }),
      });
      const result = await response.json() as ResearchResult & {
        error?: string;
        setupRequired?: boolean;
        setupUrl?: string;
      };
      if (!response.ok) {
        setResearchSetupUrl(result.setupRequired ? result.setupUrl || "" : "");
        throw new Error(result.error || "搜索失败，请稍后重试。");
      }
      setResearchResult(result);
      notify(`已找到 ${result.sources.length} 条来源并生成 ${result.ideas.length} 个选题`);
    } catch (error) {
      setResearchError(error instanceof Error ? error.message : "联网搜索失败，请稍后重试。");
    } finally {
      setResearching(false);
    }
  }

  function saveResearchIdea(idea: ResearchIdea) {
    setIdeas((old) => {
      const existing = old.find((item) => item.title === idea.title);
      if (existing) {
        return old.map((item) => item.id === existing.id ? { ...item, saved: true } : item);
      }
      return [{
        id: Date.now(),
        title: idea.title,
        tag: idea.tag,
        heat: idea.heat,
        saved: true,
      }, ...old];
    });
    notify("选题及标题已收藏到灵感库");
  }

  function writeResearchIdea(idea: ResearchIdea) {
    const sources = (researchResult?.sources || []).filter((source) => idea.sourceIds.includes(source.id));
    const references = sources.length
      ? `\n\n参考来源：\n${sources.map((source) => `[${source.id}] ${source.title}\n${source.url}`).join("\n\n")}`
      : "";
    const body = `选题研究说明：${idea.rationale}\n\n建议切入角度：${idea.angle}${references}\n\n—— 以下开始撰写正文 ——\n\n`;
    createNote(idea.title, body, [idea.tag, "AI辅助选题"]);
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
    const blob = new Blob([JSON.stringify({ account: activeAccount, ideas, notes }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeAccount.name}-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    notify("运营数据已导出");
  }

  function openProfileSettings() {
    setProfileDraft(userProfile);
    setProfileOpen(true);
    setMobileMenu(false);
  }

  function saveUserProfile() {
    const name = profileDraft.name.trim();
    if (!name) {
      notify("请填写昵称");
      return;
    }
    setUserProfile({
      ...profileDraft,
      name,
      bio: profileDraft.bio.trim(),
    });
    setProfileOpen(false);
    notify("个人资料已同步到云端");
  }

  function chooseProfileAvatar(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("请选择图片文件");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      notify("头像图片不能超过 2MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProfileDraft((old) => ({ ...old, avatar: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/login");
  }

  function resetSecurityForm() {
    setSecurityAction(null);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
    setDeleteConfirmation("");
    setSecurityError("");
  }

  async function changeLoginPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (securityBusy) return;
    if (newPassword !== confirmNewPassword) {
      setSecurityError("两次输入的新密码不一致。");
      return;
    }

    setSecurityBusy(true);
    setSecurityError("");
    try {
      const response = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "密码修改失败。");
      resetSecurityForm();
      notify("登录密码已安全更新");
    } catch (error) {
      setSecurityError(error instanceof Error ? error.message : "密码修改失败。");
    } finally {
      setSecurityBusy(false);
    }
  }

  async function deleteUserAccount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (securityBusy) return;

    setSecurityBusy(true);
    setSecurityError("");
    try {
      const response = await fetch("/api/auth/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: currentPassword, confirmation: deleteConfirmation }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "账号注销失败。");

      for (let index = localStorage.length - 1; index >= 0; index -= 1) {
        const key = localStorage.key(index);
        if (key?.startsWith(storageScope.current)) localStorage.removeItem(key);
      }
      window.location.assign("/login?deleted=1");
    } catch (error) {
      setSecurityError(error instanceof Error ? error.message : "账号注销失败。");
      setSecurityBusy(false);
    }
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
      {accountEditorMode && (
        <div className="account-dialog-backdrop" onMouseDown={(event) => {
          if (event.currentTarget === event.target) closeAccountEditor();
        }}>
          <section className="account-dialog" role="dialog" aria-modal="true" aria-labelledby="account-dialog-title">
            <header>
              <div>
                <span>ACCOUNT PROFILE</span>
                <h2 id="account-dialog-title">{accountEditorMode === "create" ? "新建运营账号" : "编辑账号档案"}</h2>
                <p>这是工作台中的本地内容档案，不会连接或登录小红书。</p>
              </div>
              <button type="button" onClick={closeAccountEditor} aria-label="关闭账号编辑"><X size={19} /></button>
            </header>
            <form onSubmit={(event) => { event.preventDefault(); saveAccount(); }}>
              <div className="account-profile-grid">
                <label>
                  <span>工作台名称 <b>*</b></span>
                  <input
                    value={accountDraft.name}
                    onChange={(event) => setAccountDraft((old) => ({ ...old, name: event.target.value }))}
                    placeholder="例如：慢慢生活家"
                    autoFocus
                    required
                  />
                </label>
                <label>
                  <span>内容领域</span>
                  <input
                    value={accountDraft.category}
                    onChange={(event) => setAccountDraft((old) => ({ ...old, category: event.target.value }))}
                    placeholder="例如：生活方式"
                  />
                </label>
                <label>
                  <span>小红书昵称 / 账号 ID</span>
                  <input
                    value={accountDraft.platformHandle}
                    onChange={(event) => setAccountDraft((old) => ({ ...old, platformHandle: event.target.value }))}
                    placeholder="仅作备注，不会自动连接"
                  />
                </label>
                <label>
                  <span>表达风格</span>
                  <select
                    value={accountDraft.voice}
                    onChange={(event) => setAccountDraft((old) => ({ ...old, voice: event.target.value }))}
                  >
                    <option>松弛治愈</option>
                    <option>真诚朋友</option>
                    <option>干货清单</option>
                    <option>专业理性</option>
                    <option>轻松幽默</option>
                  </select>
                </label>
                <label className="account-profile-wide">
                  <span>账号定位</span>
                  <textarea
                    value={accountDraft.positioning}
                    onChange={(event) => setAccountDraft((old) => ({ ...old, positioning: event.target.value }))}
                    placeholder="这个账号长期分享什么？希望建立怎样的辨识度？"
                    rows={3}
                  />
                </label>
                <label className="account-profile-wide">
                  <span>目标人群</span>
                  <textarea
                    value={accountDraft.audience}
                    onChange={(event) => setAccountDraft((old) => ({ ...old, audience: event.target.value }))}
                    placeholder="内容主要写给谁？他们最关心什么？"
                    rows={2}
                  />
                </label>
              </div>
              <div className="account-appearance">
                <div>
                  <span>头像文字</span>
                  <input
                    value={accountDraft.avatar}
                    onChange={(event) => setAccountDraft((old) => ({ ...old, avatar: event.target.value.slice(0, 2) }))}
                    placeholder={accountDraft.name.slice(0, 1) || "薯"}
                    maxLength={2}
                  />
                </div>
                <div className="account-colors">
                  <span>主题颜色</span>
                  <div>
                    {accountColors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={accountDraft.color === color ? "selected" : ""}
                        style={{ background: color }}
                        onClick={() => setAccountDraft((old) => ({ ...old, color }))}
                        aria-label={`选择颜色 ${color}`}
                      >
                        {accountDraft.color === color && <Check size={14} />}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="account-avatar-preview" style={{ background: accountDraft.color }}>
                  {accountDraft.avatar || accountDraft.name.slice(0, 1) || "薯"}
                </div>
              </div>
              <aside className="account-local-notice">
                <UserRound size={17} />
                <div><strong>无需平台授权</strong><span>请勿填写小红书密码、验证码或 Cookie；这里的信息只用于内容规划。</span></div>
              </aside>
              <footer>
                <button type="button" onClick={closeAccountEditor}>取消</button>
                <button type="submit" className="primary" disabled={!accountDraft.name.trim()}>
                  {accountEditorMode === "create" ? "创建账号档案" : "保存修改"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {profileOpen && (
        <div className="account-dialog-backdrop" onMouseDown={(event) => {
          if (event.currentTarget === event.target) setProfileOpen(false);
        }}>
          <section className="account-dialog user-profile-dialog" role="dialog" aria-modal="true" aria-labelledby="profile-dialog-title">
            <header>
              <div>
                <span>PERSONAL PROFILE</span>
                <h2 id="profile-dialog-title">编辑个人资料</h2>
                <p>这些信息用于工作台中的个人展示，与运营的小红书账号档案相互独立。</p>
              </div>
              <button type="button" onClick={() => setProfileOpen(false)} aria-label="关闭个人资料编辑"><X size={19} /></button>
            </header>
            <form onSubmit={(event) => { event.preventDefault(); saveUserProfile(); }}>
              <div className="user-avatar-editor">
                <div className="user-avatar-large">
                  {profileDraft.avatar
                    ? <img src={profileDraft.avatar} alt="" />
                    : <span>{profileDraft.name.slice(0, 1) || "薯"}</span>}
                </div>
                <div>
                  <strong>个人头像</strong>
                  <p>支持 JPG、PNG、WebP，图片不超过 2MB。</p>
                  <div className="avatar-actions">
                    <label>
                      <Camera size={15} />选择图片
                      <input type="file" accept="image/*" onChange={chooseProfileAvatar} />
                    </label>
                    {profileDraft.avatar && (
                      <button type="button" onClick={() => setProfileDraft((old) => ({ ...old, avatar: "" }))}>移除头像</button>
                    )}
                  </div>
                </div>
              </div>
              <div className="account-profile-grid user-profile-fields">
                <label>
                  <span>昵称<b>*</b></span>
                  <input
                    value={profileDraft.name}
                    maxLength={24}
                    onChange={(event) => setProfileDraft((old) => ({ ...old, name: event.target.value }))}
                    placeholder="输入你的昵称"
                    required
                  />
                </label>
                <label>
                  <span>登录邮箱</span>
                  <input value={profileDraft.email} readOnly aria-readonly="true" />
                  <small>登录邮箱需在账号与安全中修改</small>
                </label>
                <label className="account-profile-wide">
                  <span>个人简介</span>
                  <textarea
                    value={profileDraft.bio}
                    maxLength={120}
                    rows={4}
                    onChange={(event) => setProfileDraft((old) => ({ ...old, bio: event.target.value }))}
                    placeholder="介绍一下你自己、你的创作方向或正在做的事"
                  />
                  <small>{profileDraft.bio.length}/120</small>
                </label>
              </div>
              <aside className="account-local-notice">
                <Database size={17} />
                <div><strong>已启用云端同步</strong><span>个人资料会同步到 Supabase，浏览器本地存储作为离线备用。</span></div>
              </aside>
              <footer>
                <button type="button" onClick={() => setProfileOpen(false)}>取消</button>
                <button type="submit" className="primary" disabled={!profileDraft.name.trim()}>保存资料</button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {settingsOpen && (
        <div className="account-dialog-backdrop" onMouseDown={(event) => {
          if (event.currentTarget === event.target) {
            setSettingsOpen(false);
            resetSecurityForm();
          }
        }}>
          <section className="account-dialog settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-dialog-title">
            <header>
              <div>
                <span>ACCOUNT SETTINGS</span>
                <h2 id="settings-dialog-title">账号设置</h2>
                <p>管理登录安全、账号状态以及未来的数据同步方式。</p>
              </div>
              <button type="button" onClick={() => { setSettingsOpen(false); resetSecurityForm(); }} aria-label="关闭账号设置"><X size={19} /></button>
            </header>
            <div className="settings-body">
              <section className="settings-account-summary">
                <UserAvatar profile={userProfile} className="settings-avatar" />
                <div><strong>{userProfile.name}</strong><span>{userProfile.email}</span></div>
                <b><ShieldCheck size={14} />云端账号</b>
              </section>

              <section className="settings-group">
                <div className="settings-group-heading">
                  <div><span>SECURITY</span><h3>账号与安全</h3></div>
                  <p>账号由 Supabase Auth 管理，敏感操作需要再次验证当前密码。</p>
                </div>
                <article className="settings-row">
                  <div className="settings-row-icon"><KeyRound size={18} /></div>
                  <div><strong>修改登录密码</strong><span>验证当前密码后安全更新，至少需要 8 位。</span></div>
                  <button type="button" onClick={() => {
                    resetSecurityForm();
                    setSecurityAction("password");
                  }}>修改密码</button>
                </article>
                {securityAction === "password" && (
                  <form className="security-editor" onSubmit={changeLoginPassword}>
                    <label><span>当前密码</span><input type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required /></label>
                    <label><span>新密码</span><input type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required /></label>
                    <label><span>确认新密码</span><input type="password" autoComplete="new-password" minLength={8} value={confirmNewPassword} onChange={(event) => setConfirmNewPassword(event.target.value)} required /></label>
                    {securityError && <p role="alert">{securityError}</p>}
                    <footer>
                      <button type="button" onClick={resetSecurityForm}>取消</button>
                      <button type="submit" className="primary" disabled={securityBusy}>{securityBusy ? "正在更新…" : "确认修改"}</button>
                    </footer>
                  </form>
                )}
                <article className="settings-row">
                  <div className="settings-row-icon"><LogOut size={18} /></div>
                  <div><strong>退出当前账号</strong><span>清除本机登录状态，不会删除创作数据。</span></div>
                  <button type="button" onClick={logout}>退出登录</button>
                </article>
                <article className="settings-row danger">
                  <div className="settings-row-icon"><UserX size={18} /></div>
                  <div><strong>注销账号</strong><span>永久删除 Supabase 账号及其全部云端数据，此操作无法恢复。</span></div>
                  <button type="button" onClick={() => {
                    resetSecurityForm();
                    setSecurityAction("delete");
                  }}>注销账号</button>
                </article>
                {securityAction === "delete" && (
                  <form className="security-editor danger-editor" onSubmit={deleteUserAccount}>
                    <div className="security-warning"><UserX size={17} /><span><strong>这是不可撤销的操作</strong>账号档案、选题、笔记和生成记录都会永久删除。</span></div>
                    <label><span>当前密码</span><input type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required /></label>
                    <label><span>输入“永久注销”确认</span><input value={deleteConfirmation} onChange={(event) => setDeleteConfirmation(event.target.value)} placeholder="永久注销" required /></label>
                    {securityError && <p role="alert">{securityError}</p>}
                    <footer>
                      <button type="button" onClick={resetSecurityForm}>取消</button>
                      <button type="submit" className="danger-confirm" disabled={securityBusy || deleteConfirmation !== "永久注销"}>{securityBusy ? "正在注销…" : "永久注销账号"}</button>
                    </footer>
                  </form>
                )}
              </section>

              <section className="settings-group">
                <div className="settings-group-heading">
                  <div><span>DATA</span><h3>数据与同步</h3></div>
                  <p>内容会自动保存到云端，同时保留本地离线副本。</p>
                </div>
                <article className="settings-row">
                  <div className="settings-row-icon"><Database size={18} /></div>
                  <div><strong>Supabase 云端数据库</strong><span>头像、简介、账号档案、选题和笔记会在登录后自动同步。</span></div>
                  <b className="storage-status">已连接</b>
                </article>
              </section>
            </div>
          </section>
        </div>
      )}

      <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Image src="/hongshumiao-logo.png" alt="红薯苗 Logo" width={40} height={40} priority />
          </div>
          <div><strong>红薯苗</strong><span>内容，让热爱发生</span></div>
          <button className="close-menu" onClick={() => setMobileMenu(false)} aria-label="关闭菜单"><X /></button>
        </div>
        <div className="account-switcher">
          <button
            className={`account-card ${accountMenuOpen ? "open" : ""}`}
            onClick={() => setAccountMenuOpen((open) => !open)}
            aria-expanded={accountMenuOpen}
            aria-haspopup="listbox"
          >
            <div className="avatar" style={{ background: activeAccount.color }}>{activeAccount.avatar}</div>
            <div className="account-text"><strong>{activeAccount.name}</strong><span>{activeAccount.category} · 独立数据</span></div>
            <ChevronDown className="account-chevron" size={16} />
          </button>
          {accountMenuOpen && (
            <div className="account-menu" role="listbox" aria-label="选择运营账号">
              <div className="account-menu-title"><span>我的账号</span><b>{accounts.length}</b></div>
              <div className="account-options">
                {accounts.map((account) => (
                  <div className={`account-option-row ${account.id === activeAccountId ? "selected" : ""}`} key={account.id}>
                    <button
                      className="account-option-main"
                      onClick={() => switchAccount(account.id)}
                      role="option"
                      aria-selected={account.id === activeAccountId}
                    >
                      <i style={{ background: account.color }}>{account.avatar}</i>
                      <span>
                        <strong>{account.name}</strong>
                        <small>{account.category}{account.voice ? ` · ${account.voice}` : ""}</small>
                      </span>
                      {account.id === activeAccountId && <Check size={15} />}
                    </button>
                    <div className="account-option-actions">
                      <button type="button" onClick={() => openAccountEditor("edit", account)} title="编辑账号"><PenLine size={13} /></button>
                      <button type="button" onClick={() => duplicateAccount(account)} title="复制账号"><Copy size={13} /></button>
                      <button type="button" className="danger" onClick={() => deleteAccount(account)} title="删除账号"><Trash2 size={13} /></button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="account-menu-actions">
                <button type="button" onClick={() => openAccountEditor("edit", activeAccount)}>
                  <PenLine size={15} />管理当前账号
                </button>
                <button type="button" className="primary" onClick={() => openAccountEditor("create")}>
                  <CirclePlus size={16} />新建账号档案
                </button>
              </div>
              <p>本地内容档案 · 无需小红书授权</p>
            </div>
          )}
        </div>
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
        <div className="sidebar-user">
          <button className="user-profile-button" onClick={openProfileSettings} title="编辑个人资料">
            <UserAvatar profile={userProfile} />
            <span><strong>{userProfile.name}</strong><small>{userProfile.bio || "完善你的个人简介"}</small></span>
          </button>
          <button
            className="settings-button"
            onClick={() => { setSettingsOpen(true); setMobileMenu(false); }}
            title="账号设置"
            aria-label="账号设置"
          >
            <Settings size={17} />
          </button>
        </div>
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
                  <h1>早上好，小满。<br /><em>今天也写点有生命力的东西吧。</em></h1>
                  <p>所有内容会自动同步到云端，同时保留本地离线副本。</p>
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
                <PhonePreview note={selectedNote} account={activeAccount} />
              </section>
            </>
          )}

          {activeNav === "选题灵感" && (
            <section className="view-stack">
              <PageTitle kicker="IDEA RESEARCH" title="联网选题灵感库" description="搜索公开资料，查看真实来源，再把趋势变成有依据的内容选题。" />
              <div className="panel research-search">
                <div className="research-search-main">
                  <Search size={18} />
                  <input
                    value={newIdea}
                    onChange={(event) => setNewIdea(event.target.value)}
                    onKeyDown={(event) => event.key === "Enter" && void researchIdeas()}
                    placeholder="输入关键词，例如：独居女生的周末生活"
                    maxLength={60}
                  />
                  <button onClick={() => void researchIdeas()} disabled={researching || !newIdea.trim()}>
                    {researching ? <LoaderCircle className="spin" size={17} /> : <Globe2 size={17} />}
                    {researching ? "正在研究…" : "联网找灵感"}
                  </button>
                </div>
                <div className="research-filters">
                  <label>
                    来源范围
                    <select value={researchPlatform} onChange={(event) => setResearchPlatform(event.target.value as typeof researchPlatform)}>
                      <option value="all">全网公开资料</option>
                      <option value="weibo">微博内容</option>
                      <option value="news">新闻资讯</option>
                    </select>
                  </label>
                  <label>
                    发布时间
                    <select value={researchRecency} onChange={(event) => setResearchRecency(event.target.value as typeof researchRecency)}>
                      <option value="week">最近7天</option>
                      <option value="month">最近30天</option>
                      <option value="year">最近1年</option>
                      <option value="all">不限时间</option>
                    </select>
                  </label>
                  <span>使用百度搜索获取链接，DeepSeek 负责分析；不会编造来源。</span>
                </div>
              </div>

              {researchError && (
                <div className="research-error" role="alert">
                  <div><strong>暂时无法联网研究</strong><span>{researchError}</span></div>
                  {researchSetupUrl && <a href={researchSetupUrl} target="_blank" rel="noreferrer">配置百度搜索 <ExternalLink size={14} /></a>}
                </div>
              )}

              {researchResult && (
                <ResearchResults
                  result={researchResult}
                  savedTitles={new Set(ideas.filter((idea) => idea.saved).map((idea) => idea.title))}
                  onSave={saveResearchIdea}
                  onWrite={writeResearchIdea}
                />
              )}

              <section className="panel idea-library">
                <div className="library-stats">
                  <span>我的选题 <b>{ideas.length}</b></span>
                  <span>已收藏 <b>{ideas.filter((idea) => idea.saved).length}</b></span>
                  <span>平均热度 <b>{Math.round(ideas.reduce((s, i) => s + i.heat, 0) / Math.max(ideas.length, 1))}</b></span>
                  <div className="library-actions">
                    <button onClick={addIdea} disabled={!newIdea.trim()}><CirclePlus size={14} />直接收藏关键词</button>
                    <button onClick={refreshIdeas}><Sparkles size={14} />本地换一批</button>
                  </div>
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
                <PhonePreview note={selectedNote} account={activeAccount} />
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

        <footer><div><span>红薯苗</span><i>✦</i><span>让每一次分享，都有回响</span></div><p>数据仅保存在你的浏览器中。</p></footer>
        </div>
      </section>
    </main>
  );
}

function UserAvatar({ profile, className = "" }: { profile: UserProfile; className?: string }) {
  return (
    <span className={`user-avatar ${className}`}>
      {profile.avatar
        ? <img src={profile.avatar} alt={`${profile.name}的头像`} />
        : <i>{profile.name.slice(0, 1) || "薯"}</i>}
    </span>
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

function ResearchResults({
  result,
  savedTitles,
  onSave,
  onWrite,
}: {
  result: ResearchResult;
  savedTitles: Set<string>;
  onSave: (idea: ResearchIdea) => void;
  onWrite: (idea: ResearchIdea) => void;
}) {
  const sourceById = new Map(result.sources.map((source) => [source.id, source]));
  const searchedAt = new Date(result.searchedAt).toLocaleString("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <>
      <section className="panel research-overview">
        <div className="research-overview-head">
          <div>
            <span className="section-kicker">AI RESEARCH BRIEF</span>
            <h2>“{result.query}”选题研究简报</h2>
          </div>
          <span><Globe2 size={13} />{result.provider} · {searchedAt}</span>
        </div>
        <p>{result.summary}</p>
        <div className="research-insights">
          <div><strong>正在出现的趋势</strong>{result.trends.map((trend) => <span key={trend}>{trend}</span>)}</div>
          <div><strong>读者可能需要</strong>{result.audienceNeeds.map((need) => <span key={need}>{need}</span>)}</div>
        </div>
      </section>

      <div className="research-grid">
        <section className="panel research-ideas">
          <div className="research-section-head">
            <div><span>AI TOPIC IDEAS</span><h2>基于来源生成的选题</h2></div>
            <b>{result.ideas.length} 个建议</b>
          </div>
          <div className="research-idea-list">
            {result.ideas.map((idea, index) => (
              <article key={`${idea.title}-${index}`}>
                <div className="research-idea-top">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div><i>{idea.tag}</i><b><Flame size={11} />热度 {idea.heat}</b></div>
                </div>
                <h3>{idea.title}</h3>
                <p>{idea.rationale}</p>
                <div className="idea-angle"><Sparkles size={13} /><span>{idea.angle}</span></div>
                <div className="citation-row">
                  <span>参考</span>
                  {idea.sourceIds.map((sourceId) => {
                    const source = sourceById.get(sourceId);
                    return source ? (
                      <a key={sourceId} href={source.url} target="_blank" rel="noreferrer" title={source.title}>[{sourceId}]</a>
                    ) : null;
                  })}
                </div>
                <div className="research-idea-actions">
                  <button className={savedTitles.has(idea.title) ? "saved" : ""} onClick={() => onSave(idea)}>
                    <Star size={14} fill={savedTitles.has(idea.title) ? "currentColor" : "none"} />
                    {savedTitles.has(idea.title) ? "已收藏" : "收藏选题"}
                  </button>
                  <button onClick={() => onWrite(idea)}><PenLine size={14} />带资料去写笔记</button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="panel research-sources">
          <div className="research-section-head">
            <div><span>SOURCE LIST</span><h2>引用来源</h2></div>
            <b>{result.sources.length} 条</b>
          </div>
          <div className="source-list">
            {result.sources.map((source) => (
              <article key={source.id}>
                <div className="source-number">{source.id}</div>
                <div>
                  <span>{source.platform}{source.date ? ` · ${source.date.slice(0, 10)}` : ""}</span>
                  <h3>{source.title}</h3>
                  {source.snippet && <p>{source.snippet}</p>}
                  <a href={source.url} target="_blank" rel="noreferrer">
                    {source.website}<ExternalLink size={12} />
                  </a>
                </div>
              </article>
            ))}
          </div>
          <div className="source-note"><BookOpenText size={14} />只保存标题、摘要与原文链接；请打开原文核对重要信息。</div>
        </aside>
      </div>
    </>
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

function PhonePreview({ note, account }: { note?: Note; account: Account }) {
  return (
    <div className="phone-preview">
      <div className="phone">
        <div className="phone-top"><span>9:41</span><i /></div>
        <div className="note-image"><span>{account.category}</span><strong>把时间<br />还给自己</strong><small>{account.name}</small><i>✦</i></div>
        <div className="note-copy"><strong>{note?.title || "你的笔记标题会显示在这里"}</strong><p>{note?.body.slice(0, 78) || "开始写下一段真实、有用、让人心里一亮的内容……"}…</p><span>{note?.tags.map((tag) => `#${tag}`).join(" ")}</span></div>
        <div className="phone-actions"><Heart size={15} /><MessageCircle size={15} /><Star size={15} /><Send size={15} /></div>
      </div>
      <span className="preview-label">实时预览</span>
    </div>
  );
}
