-- Us, Planned: tables and privacy rules.
-- Run this once in Supabase: SQL Editor > New query > paste > Run.

-- ---------- Tables ----------

-- One shared planner for two people.
create table public.couples (
  id uuid primary key default gen_random_uuid(),
  season_label text,
  created_at timestamptz not null default now()
);

-- Who belongs to which planner. Each person can be in one planner.
create table public.members (
  couple_id uuid not null references public.couples (id) on delete cascade,
  user_id uuid not null unique references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  timezone text not null default 'America/New_York',
  created_at timestamptz not null default now(),
  primary key (couple_id, user_id)
);

-- Invite codes the first person shares so the second can join.
create table public.invites (
  code text primary key,
  couple_id uuid not null references public.couples (id) on delete cascade,
  created_by uuid not null references auth.users (id) on delete cascade,
  expires_at timestamptz not null default now() + interval '7 days',
  used_at timestamptz
);

create table public.dates (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  status text not null default 'pending' check (status in ('pending', 'confirmed')),
  starts_at timestamptz not null,
  location_name text not null default '',
  latitude double precision,
  longitude double precision,
  is_favorite boolean not null default false,
  previous_date_id uuid references public.dates (id) on delete set null,
  created_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index dates_by_couple on public.dates (couple_id, starts_at);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  date_id uuid not null references public.dates (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index messages_by_date on public.messages (date_id, created_at);

-- ---------- Privacy rules (Row Level Security) ----------
-- Nobody can read or change anything unless they are in that planner.

create or replace function public.is_member(target_couple uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from members where couple_id = target_couple and user_id = auth.uid()
  );
$$;

alter table public.couples enable row level security;
alter table public.members enable row level security;
alter table public.invites enable row level security;
alter table public.dates enable row level security;
alter table public.messages enable row level security;

create policy "members read their planner" on public.couples
  for select using (public.is_member(id));
create policy "members edit their planner" on public.couples
  for update using (public.is_member(id)) with check (public.is_member(id));

create policy "members see each other" on public.members
  for select using (public.is_member(couple_id));
create policy "people edit their own profile" on public.members
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "members see their invites" on public.invites
  for select using (public.is_member(couple_id));

create policy "members read dates" on public.dates
  for select using (public.is_member(couple_id));
create policy "members add dates" on public.dates
  for insert with check (public.is_member(couple_id));
create policy "members edit dates" on public.dates
  for update using (public.is_member(couple_id)) with check (public.is_member(couple_id));
create policy "members delete dates" on public.dates
  for delete using (public.is_member(couple_id));

create policy "members read messages" on public.messages
  for select using (
    exists (select 1 from public.dates d where d.id = date_id and public.is_member(d.couple_id))
  );
create policy "members send messages" on public.messages
  for insert with check (
    user_id = auth.uid()
    and exists (select 1 from public.dates d where d.id = date_id and public.is_member(d.couple_id))
  );
create policy "people delete their own messages" on public.messages
  for delete using (user_id = auth.uid());

-- ---------- Actions the app calls ----------

-- Start a new planner and join it as the first person.
create or replace function public.create_planner(p_display_name text, p_season_label text, p_timezone text)
returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  new_couple uuid;
begin
  if auth.uid() is null then
    raise exception 'Sign in first.';
  end if;
  if exists (select 1 from members where user_id = auth.uid()) then
    raise exception 'You are already in a planner.';
  end if;

  insert into couples (season_label) values (nullif(trim(p_season_label), ''))
  returning id into new_couple;

  insert into members (couple_id, user_id, display_name, timezone)
  values (new_couple, auth.uid(), trim(p_display_name), coalesce(nullif(p_timezone, ''), 'America/New_York'));

  return new_couple;
end;
$$;

-- Make an invite code for the second person.
create or replace function public.create_invite()
returns text
language plpgsql security definer set search_path = public
as $$
declare
  my_couple uuid;
  new_code text;
begin
  select couple_id into my_couple from members where user_id = auth.uid();
  if my_couple is null then
    raise exception 'Start a planner first.';
  end if;
  if (select count(*) from members where couple_id = my_couple) >= 2 then
    raise exception 'Your planner already has two people.';
  end if;

  new_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  insert into invites (code, couple_id, created_by) values (new_code, my_couple, auth.uid());
  return new_code;
end;
$$;

-- Join a planner with an invite code.
create or replace function public.accept_invite(p_code text, p_display_name text, p_timezone text)
returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  invite record;
begin
  if auth.uid() is null then
    raise exception 'Sign in first.';
  end if;
  if exists (select 1 from members where user_id = auth.uid()) then
    raise exception 'You are already in a planner.';
  end if;

  select * into invite from invites
  where code = upper(trim(p_code)) and used_at is null and expires_at > now()
  for update;
  if not found then
    raise exception 'That invite code is not valid or has expired.';
  end if;
  if (select count(*) from members where couple_id = invite.couple_id) >= 2 then
    raise exception 'That planner already has two people.';
  end if;

  insert into members (couple_id, user_id, display_name, timezone)
  values (invite.couple_id, auth.uid(), trim(p_display_name), coalesce(nullif(p_timezone, ''), 'America/New_York'));
  update invites set used_at = now() where code = invite.code;

  return invite.couple_id;
end;
$$;

revoke execute on function public.create_planner(text, text, text) from public, anon;
revoke execute on function public.create_invite() from public, anon;
revoke execute on function public.accept_invite(text, text, text) from public, anon;
grant execute on function public.create_planner(text, text, text) to authenticated;
grant execute on function public.create_invite() to authenticated;
grant execute on function public.accept_invite(text, text, text) to authenticated;
