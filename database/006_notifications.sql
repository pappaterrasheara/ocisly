-- Phone notifications: where to send them, and which reminders already went out.
-- Run once in Supabase: SQL Editor > New query > paste > Run.

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;
create policy "people manage their own devices" on public.push_subscriptions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.push_subscriptions to authenticated;

-- Only the notification function reads and writes this, so it has no policies for the app.
create table public.reminders_sent (
  date_id uuid not null references public.dates (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('evening_before', 'two_hours')),
  starts_at timestamptz not null,
  sent_at timestamptz not null default now(),
  primary key (date_id, user_id, kind, starts_at)
);
alter table public.reminders_sent enable row level security;
