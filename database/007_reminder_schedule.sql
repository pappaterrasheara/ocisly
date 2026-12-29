-- Checks for reminders every 15 minutes (7 PM the evening before, and 2 hours before).
-- Before running: replace PASTE-CRON-SECRET-HERE with the same CRON_SECRET you saved in Edge Functions > Secrets.
-- Run once in Supabase: SQL Editor > New query > paste > Run.

create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'date-reminders',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := 'https://cxfdhncrjfhnebrsvjsj.supabase.co/functions/v1/notify',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', 'PASTE-CRON-SECRET-HERE'),
    body := jsonb_build_object('type', 'reminders')
  );
  $$
);
