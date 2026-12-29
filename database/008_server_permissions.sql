-- Lets the notification function (which runs as the server role) read and write the tables.
-- Run once in Supabase: SQL Editor > New query > paste > Run.

grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
