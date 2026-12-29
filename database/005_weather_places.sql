-- Places for the weather forecast: a home city for the planner, and an optional city per date.
-- Run once in Supabase: SQL Editor > New query > paste > Run.

alter table public.couples
  add column weather_place text,
  add column weather_latitude double precision,
  add column weather_longitude double precision;

alter table public.dates add column city text;

grant insert (city) on public.dates to authenticated;
grant update (city) on public.dates to authenticated;
