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
- [ ] Try a real back-and-forth with Luis once he joins

## Online ✓

- [x] Deployed on Vercel: https://ocisly-one.vercel.app
- [x] Supabase settings added in Vercel (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)
- [ ] Supabase Site URL set to the Vercel address (Authentication > URL Configuration)
- [x] Ringed heart logo in the tab and header
- [x] Sent Luis the invite link
- [ ] Luis created his account and joined

## Phase 4: Live updates ✓

- [x] Ran `database/004_live_updates.sql`
- [x] Phase 4 code copied in
- [x] Messages, new dates and accepted times show up for both of us without refreshing
- [x] Pink dot on dates with messages I haven't read
- [x] Commit and push

## Phase 5: Weather

- [ ] Ran `database/005_weather_places.sql`
- [ ] Phase 5 code copied in
- [ ] Picked our home city (first city chosen on any date becomes it)
- [ ] Real forecast for each date's city and hour; "Forecast not out yet" when it's too far away
- [ ] Forecast shown in the Add date form before sending
- [ ] Commit and push

## Phase 6: Phone app and notifications

- [ ] Installable on the Home Screen with the ringed heart icon
- [ ] Notifications for new proposals and new messages
- [ ] Reminders the evening before (7 PM) and 2 hours before
- [ ] Added to my Home Screen and Luis's
- [ ] Commit and push

## Optional

- [ ] Import old Base44 dates (export the CSVs first)
- [ ] A nicer free address than ocisly-one.vercel.app (Vercel > Settings > Domains)
- [ ] Apply for the GitHub Student Developer Pack (may include a free domain)
- [ ] Custom domain (about $10–15 a year if not free)
- [ ] Turn on 2FA for Vercel
- [ ] Figma: move the heart component to a "Components" page

## Decisions

- Everything stays on free plans.
- Sign in with email and password (no email confirmation for just the two of us).
- Phone notifications instead of text messages (texts cost money per message).
- Reminders: the evening before at 7 PM and 2 hours before.
- Temperatures in °C.
- Edit files in VS Code, not on the GitHub website, so pushes don't get rejected.
- Supabase's free plan pauses a project after about a week with no use; opening the app every few days keeps it awake, and a paused project can be resumed with its data.
