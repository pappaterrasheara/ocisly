# Mission log: Us, Planned ♡

Everything done so far and everything left, in order. Check boxes off as you go.

## Done

- [x] Built the first version on Base44 (usplanned.base44.app)
- [x] Redesigned it in my portfolio's style (dark, starry, uppercase Barlow, pink hearts)
- [x] Refined the design in Figma (planet orbit, heart toggle, phone screens)
- [x] Accounts: GitHub, Supabase, Vercel
- [x] Installed Git, VS Code, Node.js; allowed npm to run in PowerShell

## Phase 1: Look and layout ✓

- [x] Screens with sample dates running on my laptop
- [x] Laptop and phone layouts checked
- [x] `ocisly` repository on GitHub, first commit pushed

## Phase 2: Accounts and real dates ✓

- [x] Supabase organization and project (Docking Port)
- [x] Project URL and publishable key saved in `.env.local`
- [x] Database set up (`database/001_planner.sql`, `002_permissions.sql`)
- [x] "Confirm email" turned off
- [x] Created my account and started our planner
- [x] Added, favorited and deleted a real date; sent a message
- [x] Commit and push

## Phase 3: Proposals ✓

- [x] Ran `database/003_proposals.sql`
- [x] Only the other person can accept; whose turn it is; time history
- [x] Commit and push
- [X] Try a real back-and-forth with Luis once he joins

## Online ✓

- [x] Deployed on Vercel: https://ocisly-one.vercel.app
- [x] Supabase settings added in Vercel (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)
- [ ] Supabase Site URL set to the Vercel address (Authentication > URL Configuration)
- [x] Ringed heart logo in the tab and header
- [x] Sent Luis the invite link
- [X] Luis created his account and joined

## Phase 4: Live updates ✓

- [x] Ran `database/004_live_updates.sql`
- [x] Phase 4 code copied in
- [x] Messages, new dates and accepted times show up for both of us without refreshing
- [x] Pink dot on dates with messages I haven't read
- [x] Commit and push

## Phase 5: Weather ✓

- [x] Ran `database/005_weather_places.sql`
- [x] Phase 5 code copied in
- [x] Real forecast for each date's city and hour; "Forecast not out yet" when it's too far away
- [x] Forecast shown in the Add date form before sending
- [x] Commit and push
- [X] Picked our home city (first city chosen on any date becomes it)

## Phase 6: Phone app and notifications

- [X] Phase 6 code copied in
- [X] Notification keys made (`npx web-push generate-vapid-keys`); public key in `.env.local` and Vercel
- [X] Ran `database/006_notifications.sql`
- [X] `notify` Edge Function deployed in Supabase, with "Verify JWT" turned off
- [X] Edge Function secrets added: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, CRON_SECRET
- [X] Ran `database/007_reminder_schedule.sql` with my CRON_SECRET pasted in
- [X] Commit and push
- [X] Added to my Home Screen, turned notifications on, test notification arrived
- [X] Luis added it to his Home Screen and turned notifications on

## Optional

- [X] Import old Base44 dates (export the CSVs first)
- [X] A nicer free address than ocisly-one.vercel.app (Vercel > Settings > Domains)
- [X] Apply for the GitHub Student Developer Pack (may include a free domain)
- [X] Custom domain (about $10–15 a year if not free)
- [X] Turn on 2FA for Vercel
- [X] Figma: move the heart component to a "Components" page

## Decisions

- Everything stays on free plans.
- Sign in with email and password (no email confirmation for just the two of us).
- Phone notifications instead of text messages (texts cost money per message).
- Reminders: the evening before at 7 PM and 2 hours before.
- Temperatures in °C.
- Edit files in VS Code, not on the GitHub website, so pushes don't get rejected.
- Supabase's free plan pauses a project after about a week with no use; opening the app every few days keeps it awake, and a paused project can be resumed with its data.
