import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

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

function databaseAccountId(userId: string, accountId: string) {
  const cleanId = accountId.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 120) || crypto.randomUUID();
  return `${userId}:${cleanId}`;
}

function clientAccountId(userId: string, accountId: string) {
  const prefix = `${userId}:`;
  return accountId.startsWith(prefix) ? accountId.slice(prefix.length) : accountId;
}

async function authenticatedClient() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return { supabase, user: null };
  return { supabase, user };
}

export async function GET() {
  const { user } = await authenticatedClient();
  if (!user) return NextResponse.json({ error: "登录状态已失效。" }, { status: 401 });
  const database = createSupabaseAdminClient();

  try {
    const [profiles, accountsResult, ideasResult, notesResult] = await Promise.all([
      database.from("profiles").select("name,email,bio,avatar").eq("user_id", user.id).limit(1),
      database.from("accounts").select("*").eq("user_id", user.id).order("sort_order", { ascending: true }),
      database.from("ideas").select("*").eq("user_id", user.id).order("id", { ascending: false }),
      database.from("notes").select("*").eq("user_id", user.id).order("id", { ascending: false }),
    ]);

    const error = profiles.error || accountsResult.error || ideasResult.error || notesResult.error;
    if (error) throw error;

    const accountRows = (accountsResult.data || []) as AccountRow[];
    const ideaRows = (ideasResult.data || []) as IdeaRow[];
    const noteRows = (notesResult.data || []) as NoteRow[];
    const dbToClientId = new Map<string, string>();
    const accounts = accountRows.map((row) => {
      const id = clientAccountId(user.id, row.id);
      dbToClientId.set(row.id, id);
      return {
        id,
        name: row.name,
        category: row.category,
        avatar: row.avatar,
        color: row.color,
        platformHandle: row.platform_handle,
        positioning: row.positioning,
        audience: row.audience,
        voice: row.voice,
      };
    });

    const workspaces: WorkspacePayload["workspaces"] = {};
    for (const account of accounts) workspaces[account.id] = { ideas: [], notes: [] };
    for (const row of ideaRows) {
      const accountId = dbToClientId.get(row.account_id) || clientAccountId(user.id, row.account_id);
      workspaces[accountId]?.ideas.push({
        id: row.id,
        title: row.title,
        tag: row.tag,
        heat: row.heat,
        saved: row.saved,
      });
    }
    for (const row of noteRows) {
      const accountId = dbToClientId.get(row.account_id) || clientAccountId(user.id, row.account_id);
      workspaces[accountId]?.notes.push({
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
      userId: user.id,
      email: user.email || "",
      profile: profiles.data?.[0] || null,
      accounts,
      workspaces,
    });
  } catch (error) {
    console.error("Workspace load failed", error);
    return NextResponse.json({ error: "云端数据读取失败" }, { status: 502 });
  }
}

export async function PUT(request: Request) {
  const { user } = await authenticatedClient();
  if (!user) return NextResponse.json({ error: "登录状态已失效。" }, { status: 401 });
  const database = createSupabaseAdminClient();

  try {
    const payload = cleanPayload(await request.json());
    const accountIds = new Set(payload.accounts.map((account) => account.id));
    if (accountIds.size !== payload.accounts.length) throw new Error("Duplicate account id");

    const { error: profileError } = await database.from("profiles").upsert({
      id: user.id,
      user_id: user.id,
      name: payload.profile.name.slice(0, 100),
      email: user.email || "",
      bio: payload.profile.bio.slice(0, 500),
      avatar: payload.profile.avatar,
    }, { onConflict: "user_id" });
    if (profileError) throw profileError;

    const { data: existing, error: existingError } = await database
      .from("accounts")
      .select("id")
      .eq("user_id", user.id);
    if (existingError) throw existingError;

    const desiredDatabaseIds = new Set(
      payload.accounts.map((account) => databaseAccountId(user.id, account.id)),
    );
    const idsToDelete = (existing || [])
      .map((row) => row.id as string)
      .filter((id) => !desiredDatabaseIds.has(id));
    if (idsToDelete.length) {
      const { error } = await database
        .from("accounts")
        .delete()
        .eq("user_id", user.id)
        .in("id", idsToDelete);
      if (error) throw error;
    }

    if (payload.accounts.length) {
      const { error } = await database.from("accounts").upsert(
        payload.accounts.map((account, index) => ({
          id: databaseAccountId(user.id, account.id),
          user_id: user.id,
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
        { onConflict: "id" },
      );
      if (error) throw error;
    }

    for (const account of payload.accounts) {
      const workspace = payload.workspaces[account.id] || { ideas: [], notes: [] };
      if (workspace.ideas.length > 2000 || workspace.notes.length > 2000) {
        throw new Error("Workspace is too large");
      }

      const accountId = databaseAccountId(user.id, account.id);
      const [ideasDelete, notesDelete] = await Promise.all([
        database.from("ideas").delete().eq("user_id", user.id).eq("account_id", accountId),
        database.from("notes").delete().eq("user_id", user.id).eq("account_id", accountId),
      ]);
      if (ideasDelete.error || notesDelete.error) throw ideasDelete.error || notesDelete.error;

      if (workspace.ideas.length) {
        const { error } = await database.from("ideas").insert(
          workspace.ideas.map((idea) => ({
            user_id: user.id,
            account_id: accountId,
            title: idea.title.slice(0, 500),
            tag: idea.tag.slice(0, 100),
            heat: Math.max(0, Math.min(100, Number(idea.heat) || 0)),
            saved: Boolean(idea.saved),
          })),
        );
        if (error) throw error;
      }
      if (workspace.notes.length) {
        const { error } = await database.from("notes").insert(
          workspace.notes.map((note) => ({
            user_id: user.id,
            account_id: accountId,
            title: note.title.slice(0, 500),
            body: note.body,
            tags: note.tags.slice(0, 50),
            status: note.status.slice(0, 100),
            scheduled_at: note.scheduledAt || null,
            views: Math.max(0, Number(note.views) || 0),
            likes: Math.max(0, Number(note.likes) || 0),
            comments: Math.max(0, Number(note.comments) || 0),
          })),
        );
        if (error) throw error;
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
