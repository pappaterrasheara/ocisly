-- Lets signed-in people use the tables (the privacy rules in 001 still decide which rows they can see).
-- Run once in Supabase: SQL Editor > New query > paste > Run.

grant usage on schema public to authenticated;

grant select, update on public.couples to authenticated;
grant select, update on public.members to authenticated;
grant select on public.invites to authenticated;
grant select, insert, update, delete on public.dates to authenticated;
grant select, insert, delete on public.messages to authenticated;

grant execute on function public.is_member(uuid) to authenticated;
