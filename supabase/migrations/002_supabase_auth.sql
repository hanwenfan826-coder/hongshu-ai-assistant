do $$
declare
  legacy_user_id uuid;
begin
  select id into legacy_user_id
  from auth.users
  order by created_at asc
  limit 1;

  if legacy_user_id is null then
    raise exception 'Create at least one Supabase Auth user before running this migration';
  end if;

  alter table public.profiles add column if not exists user_id uuid;
  alter table public.accounts add column if not exists user_id uuid;
  alter table public.ideas add column if not exists user_id uuid;
  alter table public.notes add column if not exists user_id uuid;
  alter table public.generation_logs add column if not exists user_id uuid;

  update public.profiles set user_id = legacy_user_id where user_id is null;
  update public.accounts set user_id = legacy_user_id where user_id is null;
  update public.ideas set user_id = legacy_user_id where user_id is null;
  update public.notes set user_id = legacy_user_id where user_id is null;
  update public.generation_logs set user_id = legacy_user_id where user_id is null;
end;
$$;

alter table public.profiles alter column user_id set not null;
alter table public.accounts alter column user_id set not null;
alter table public.ideas alter column user_id set not null;
alter table public.notes alter column user_id set not null;
alter table public.generation_logs alter column user_id set not null;

alter table public.profiles
  drop constraint if exists profiles_user_id_fkey,
  add constraint profiles_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.accounts
  drop constraint if exists accounts_user_id_fkey,
  add constraint accounts_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.ideas
  drop constraint if exists ideas_user_id_fkey,
  add constraint ideas_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.notes
  drop constraint if exists notes_user_id_fkey,
  add constraint notes_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.generation_logs
  drop constraint if exists generation_logs_user_id_fkey,
  add constraint generation_logs_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;

create unique index if not exists profiles_user_id_key on public.profiles(user_id);
create index if not exists accounts_user_id_idx on public.accounts(user_id);
create index if not exists ideas_user_id_idx on public.ideas(user_id);
create index if not exists notes_user_id_idx on public.notes(user_id);
create index if not exists generation_logs_user_id_idx on public.generation_logs(user_id);

grant select, insert, update, delete on table public.profiles to authenticated;
grant select, insert, update, delete on table public.accounts to authenticated;
grant select, insert, update, delete on table public.ideas to authenticated;
grant select, insert, update, delete on table public.notes to authenticated;
grant select, insert, update, delete on table public.generation_logs to authenticated;
grant usage, select on all sequences in schema public to authenticated;

drop policy if exists "profiles_owner_access" on public.profiles;
create policy "profiles_owner_access"
on public.profiles for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "accounts_owner_access" on public.accounts;
create policy "accounts_owner_access"
on public.accounts for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "ideas_owner_access" on public.ideas;
create policy "ideas_owner_access"
on public.ideas for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "notes_owner_access" on public.notes;
create policy "notes_owner_access"
on public.notes for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "generation_logs_owner_access" on public.generation_logs;
create policy "generation_logs_owner_access"
on public.generation_logs for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
