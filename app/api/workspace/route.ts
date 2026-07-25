import { NextResponse } from "next/server";
import { getSupabaseConfig, supabaseRest } from "@/lib/supabase-rest";

type Account = {
  id: string;
  name: string;
  category: string;
  avatar: string;
  color: string;
  platformHandle?: string;
  positioning?: string;
  audience?: string;
  voice?: string;
};

type Idea = {
  id: number;
  title: string;
  tag: string;
  heat: number;
  saved: boolean;
};

type Note = {
  id: number;
  title: string;
  body: string;
  tags: string[];
  status: string;
  scheduledAt: string;
  createdAt: string;
  views: number;
  likes: number;
  comments: number;
};

type UserProfile = {
  name: string;
  email: string;
  bio: string;
  avatar: string;
};

type WorkspacePayload = {
  profile: UserProfile;
  accounts: Account[];
  workspaces: Record<string, { ideas: Idea[]; notes: Note[] }>;
};

type AccountRow = {
  id: string;
  name: string;
  category: string;
  avatar: string;
  color: string;
  platform_handle: string;
  positioning: string;
  audience: string;
  voice: string;
  sort_order: number;
};

type IdeaRow = {
  id: number;
  account_id: string;
  title: string;
  tag: string;
  heat: number;
  saved: boolean;
};

type NoteRow = {
  id: number;
  account_id: string;
  title: string;
  body: string;
  tags: string[];
  status: string;
  scheduled_at: string | null;
  created_at: string;
  views: number;
  likes: number;
  comments: number;
};

function cleanPayload(value: unknown): WorkspacePayload {
  if (!value || typeof value !== "object") throw new Error("Invalid workspace payload");
  const payload = value as Partial<WorkspacePayload>;
  if (!Array.isArray(payload.accounts) || !payload.profile || !payload.workspaces) {
    throw new Error("Workspace payload is incomplete");
  }
  if (payload.accounts.length > 50) throw new Error("Too many accounts");
  return payload as WorkspacePayload;
}

export async function GET() {
  if (!getSupabaseConfig().ready) {
    return NextResponse.json({ configured: false, accounts: [], workspaces: {} });
  }

  try {
    const [profiles, accountRows, ideaRows, noteRows] = await Promise.all([
      supabaseRest<Array<{ name: string; email: string; bio: string; avatar: string }>>(
        "profiles?id=eq.owner&select=name,email,bio,avatar&limit=1",
      ),
      supabaseRest<AccountRow[]>("accounts?select=*&order=sort_order.asc"),
      supabaseRest<IdeaRow[]>("ideas?select=*&order=id.desc"),
      supabaseRest<NoteRow[]>("notes?select=*&order=id.desc"),
    ]);

    const accounts = accountRows.map((row) => ({
      id: row.id,
      name: row.name,
      category: row.category,
      avatar: row.avatar,
      color: row.color,
      platformHandle: row.platform_handle,
      positioning: row.positioning,
      audience: row.audience,
      voice: row.voice,
    }));
    const workspaces: WorkspacePayload["workspaces"] = {};
    for (const account of accounts) workspaces[account.id] = { ideas: [], notes: [] };
    for (const row of ideaRows) {
      workspaces[row.account_id]?.ideas.push({
        id: row.id,
        title: row.title,
        tag: row.tag,
        heat: row.heat,
        saved: row.saved,
      });
    }
    for (const row of noteRows) {
      workspaces[row.account_id]?.notes.push({
        id: row.id,
        title: row.title,
        body: row.body,
        tags: Array.isArray(row.tags) ? row.tags : [],
        status: row.status,
        scheduledAt: row.scheduled_at || "",
        createdAt: row.created_at.slice(0, 10),
        views: row.views,
        likes: row.likes,
        comments: row.comments,
      });
    }

    return NextResponse.json({
      configured: true,
      profile: profiles[0] || null,
      accounts,
      workspaces,
    });
  } catch (error) {
    console.error("Workspace load failed", error);
    return NextResponse.json({ error: "云端数据读取失败" }, { status: 502 });
  }
}

export async function PUT(request: Request) {
  if (!getSupabaseConfig().ready) {
    return NextResponse.json({ error: "Supabase 尚未配置" }, { status: 503 });
  }

  try {
    const payload = cleanPayload(await request.json());
    const accountIds = new Set(payload.accounts.map((account) => account.id));
    if (accountIds.size !== payload.accounts.length) throw new Error("Duplicate account id");

    await supabaseRest("profiles?on_conflict=id", {
      method: "POST",
      prefer: "resolution=merge-duplicates,return=minimal",
      body: [{
        id: "owner",
        name: payload.profile.name.slice(0, 100),
        email: payload.profile.email.slice(0, 320),
        bio: payload.profile.bio.slice(0, 500),
        avatar: payload.profile.avatar,
      }],
    });

    const existing = await supabaseRest<Array<{ id: string }>>("accounts?select=id");
    for (const row of existing) {
      if (!accountIds.has(row.id)) {
        await supabaseRest(`accounts?id=eq.${encodeURIComponent(row.id)}`, { method: "DELETE" });
      }
    }

    if (payload.accounts.length) {
      await supabaseRest("accounts?on_conflict=id", {
        method: "POST",
        prefer: "resolution=merge-duplicates,return=minimal",
        body: payload.accounts.map((account, index) => ({
          id: account.id,
          name: account.name.slice(0, 100),
          category: account.category.slice(0, 100),
          avatar: account.avatar.slice(0, 20),
          color: account.color.slice(0, 30),
          platform_handle: (account.platformHandle || "").slice(0, 100),
          positioning: (account.positioning || "").slice(0, 500),
          audience: (account.audience || "").slice(0, 500),
          voice: (account.voice || "").slice(0, 100),
          sort_order: index,
        })),
      });
    }

    for (const account of payload.accounts) {
      const workspace = payload.workspaces[account.id] || { ideas: [], notes: [] };
      if (workspace.ideas.length > 2000 || workspace.notes.length > 2000) {
        throw new Error("Workspace is too large");
      }
      const accountFilter = encodeURIComponent(account.id);
      await Promise.all([
        supabaseRest(`ideas?account_id=eq.${accountFilter}`, { method: "DELETE" }),
        supabaseRest(`notes?account_id=eq.${accountFilter}`, { method: "DELETE" }),
      ]);
      if (workspace.ideas.length) {
        await supabaseRest("ideas", {
          method: "POST",
          prefer: "return=minimal",
          body: workspace.ideas.map((idea) => ({
            account_id: account.id,
            title: idea.title.slice(0, 500),
            tag: idea.tag.slice(0, 100),
            heat: Math.max(0, Math.min(100, Number(idea.heat) || 0)),
            saved: Boolean(idea.saved),
          })),
        });
      }
      if (workspace.notes.length) {
        await supabaseRest("notes", {
          method: "POST",
          prefer: "return=minimal",
          body: workspace.notes.map((note) => ({
            account_id: account.id,
            title: note.title.slice(0, 500),
            body: note.body,
            tags: note.tags.slice(0, 50),
            status: note.status.slice(0, 100),
            scheduled_at: note.scheduledAt || null,
            views: Math.max(0, Number(note.views) || 0),
            likes: Math.max(0, Number(note.likes) || 0),
            comments: Math.max(0, Number(note.comments) || 0),
          })),
        });
      }
    }

    return NextResponse.json({ ok: true, syncedAt: new Date().toISOString() });
  } catch (error) {
    console.error("Workspace save failed", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "云端数据保存失败" },
      { status: 400 },
    );
  }
}
