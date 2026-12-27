# Mission log: Us, Planned ♡

Everything done so far and everything left, in order. Check boxes off as you go.

## Done

- [x] Built the first version on Base44 (usplanned.base44.app)
- [x] Redesigned it in my portfolio's style (dark, starry, uppercase Barlow, pink hearts)
- [x] Brought the design into Figma with html.to.design and refined it with Figma's Agent
  - [x] Fixed buttons on confirmed vs. pending dates, bigger text, phone detail screen, Add Date bar
  - [x] Pink planet orbiting the white rings
  - [x] Heart toggle component (white outline off, pink on)
- [x] Accounts: GitHub, Supabase, Vercel
- [x] Installed Git, VS Code, Node.js; allowed npm to run in PowerShell

## Phase 1: Look and layout ✓

- [x] Screens with sample dates running on my laptop
- [x] Laptop and phone layouts checked
- [x] `ocisly` repository on GitHub, first commit pushed

## Phase 2: Accounts and real dates ✓

- [x] Supabase organization (Docking Port) and project created
- [x] Project URL and publishable key saved in `.env.local`
- [x] Phase 2 code copied in, `npm install` run
- [x] Database set up (`database/001_planner.sql` and `002_permissions.sql` in the SQL Editor)
- [x] "Confirm email" turned off in Supabase Authentication settings
- [x] Created my account and started our planner
- [x] Added, favorited and deleted a real date; sent a message
- [x] Commit and push
- [ ] Sent Luis the invite link and he joined (after phase 7, once it's online)
- [ ] Optional: import old Base44 dates (export the CSVs first)

## Phase 3: Proposals

- [ ] Ran `database/003_proposals.sql` in the SQL Editor
- [ ] Phase 3 code copied in
- [ ] Tested with a second test account: proposed, countered, accepted
- [ ] Deleted the test account in Supabase (Authentication > Users) so Luis's spot is free
- [ ] Commit and push

## Phase 4: Discussion

- [ ] Messages show up live for both of us
- [ ] Commit and push

## Phase 5: Weather

- [ ] Real forecast for the date's place and hour (Open-Meteo, free)
- [ ] Weather shown before sending a proposal
- [ ] Updates on its own when the forecast changes; "Forecast not out yet" when it's too far away
- [ ] Commit and push

## Phase 6: Phone app and notifications

- [ ] Installable on the Home Screen (app icon, name, works full screen)
- [ ] Notifications for new proposals and new messages
- [ ] Reminders the evening before (7 PM) and 2 hours before
- [ ] Commit and push

## Phase 7: Launch

- [ ] Deploy on Vercel (free address like ocisly.vercel.app)
- [ ] Add the Vercel address to Supabase's allowed URLs
- [ ] Add it to my Home Screen and Luis's
- [ ] Commit and push

## Optional

- [ ] Figma: add a Flow starting point on the phone frame to preview it in the Figma app
- [ ] Figma: move the heart component to a "Components" page
- [ ] Apply for the GitHub Student Developer Pack (may include a free domain)
- [ ] Custom domain (about $10–15 a year if not free)
- [ ] Turn on 2FA for Vercel

## Decisions

- Everything stays on free plans.
- Sign in with email and password (no email confirmation needed for just the two of us).
- Phone notifications instead of text messages (texts cost money per message).
- Reminders: the evening before at 7 PM and 2 hours before.
- Temperatures in °C.
- Supabase's free plan pauses a project after about a week with no use; opening the app every few days keeps it awake, and a paused project can be resumed with its data.
