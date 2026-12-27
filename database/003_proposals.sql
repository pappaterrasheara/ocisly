-- Proposals: one person proposes a time, the other accepts or proposes another.
-- Run once in Supabase: SQL Editor > New query > paste > Run.

create table public.proposals (
  id uuid primary key default gen_random_uuid(),
  date_id uuid not null references public.dates (id) on delete cascade,
  proposed_by uuid not null references auth.users (id) on delete cascade,
  starts_at timestamptz not null,
  status text not null default 'open' check (status in ('open', 'accepted', 'replaced')),
  created_at timestamptz not null default now()
);
create index proposals_by_date on public.proposals (date_id, created_at);
-- Only one time can be waiting for an answer per date.
create unique index one_open_proposal_per_date on public.proposals (date_id) where status = 'open';

alter table public.proposals enable row level security;
create policy "members read proposals" on public.proposals
  for select using (
    exists (select 1 from public.dates d where d.id = date_id and public.is_member(d.couple_id))
  );
grant select on public.proposals to authenticated;

-- Status and time now change only through the functions below, so nobody can accept their own proposal.
revoke insert, update on public.dates from authenticated;
grant insert (couple_id, title, starts_at, location_name, latitude, longitude, previous_date_id) on public.dates to authenticated;
grant update (title, location_name, latitude, longitude, is_favorite) on public.dates to authenticated;

-- A new date starts as a proposal from the person who added it.
create or replace function public.start_first_proposal()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into proposals (date_id, proposed_by, starts_at) values (new.id, new.created_by, new.starts_at);
  return new;
end;
$$;

create trigger dates_first_proposal
  after insert on public.dates
  for each row execute function public.start_first_proposal();

-- Give dates that already exist and are still pending their first proposal.
insert into public.proposals (date_id, proposed_by, starts_at)
select d.id, d.created_by, d.starts_at
from public.dates d
where d.status = 'pending'
  and not exists (select 1 from public.proposals p where p.date_id = d.id);

-- Propose a new time (also used for "Suggest another time" on a confirmed date).
create or replace function public.propose_time(p_date_id uuid, p_starts_at timestamptz)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  target_couple uuid;
begin
  select couple_id into target_couple from dates where id = p_date_id;
  if target_couple is null or not is_member(target_couple) then
    raise exception 'That date was not found.';
  end if;

  update proposals set status = 'replaced' where date_id = p_date_id and status = 'open';
  insert into proposals (date_id, proposed_by, starts_at) values (p_date_id, auth.uid(), p_starts_at);
  update dates set starts_at = p_starts_at, status = 'pending' where id = p_date_id;
end;
$$;

-- Accept the time the other person proposed.
create or replace function public.accept_proposal(p_date_id uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  target_couple uuid;
  waiting record;
begin
  select couple_id into target_couple from dates where id = p_date_id;
  if target_couple is null or not is_member(target_couple) then
    raise exception 'That date was not found.';
  end if;

  select * into waiting from proposals where date_id = p_date_id and status = 'open' for update;
  if not found then
    raise exception 'There is no time waiting to be accepted.';
  end if;
  if waiting.proposed_by = auth.uid() then
    raise exception 'The other person needs to accept a time you proposed.';
  end if;

  update proposals set status = 'accepted' where id = waiting.id;
  update dates set status = 'confirmed', starts_at = waiting.starts_at where id = p_date_id;
end;
$$;

revoke execute on function public.start_first_proposal() from public, anon, authenticated;
revoke execute on function public.propose_time(uuid, timestamptz) from public, anon;
revoke execute on function public.accept_proposal(uuid) from public, anon;
grant execute on function public.propose_time(uuid, timestamptz) to authenticated;
grant execute on function public.accept_proposal(uuid) to authenticated;
