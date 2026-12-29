-- Sends new messages, dates and proposals to both people the moment they change.
-- The privacy rules still apply: each person only receives rows from their own planner.
-- Run once in Supabase: SQL Editor > New query > paste > Run.

alter publication supabase_realtime add table public.messages, public.dates, public.proposals;
