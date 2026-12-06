# Mission Fall 2028 — cloud workspace

Editable single-user roadmap, HTML/CSS/vanilla JavaScript, Vercel serverless Node.js API and Supabase PostgreSQL. No account creation or email login. One shared password (default `mission2028`) unlocks the dashboard; the API issues a 12-hour HttpOnly same-site cookie. The password is checked server-side; never add it or the database service-role key to public JavaScript. Keep the repository private and consider replacing the default with a stronger password before deployment. This small app does not implement distributed brute-force rate limiting, so use Vercel firewall/rate limiting if available. Anyone with the password can read, modify and delete the workspace. Do not store sensitive or company data.

## Deploy (Vercel + Supabase)

1. Create a free project at https://supabase.com/dashboard . Open SQL Editor, paste all of `schema.sql`, and run it. This creates one private database row, with RLS enabled and no public access.
2. In Supabase project settings, copy the Project URL and the legacy `service_role` API key (server-side only; do not use the anon/publishable key). If you use the newer secret-key format, check the Supabase REST authentication docs first; this implementation uses the legacy JWT key.
3. Extract this ZIP. Create a **private** GitHub repository and push the contents of this folder (including `api`, `public`, `package.json`, `vercel.json`, and `schema.sql`). Do not commit `.env` or real keys.
4. At https://vercel.com/new import the repository. Framework preset: Other. Root: the folder containing `vercel.json`. Output directory: `public` (configured already). No build step or npm dependencies required.
5. In project Settings → Environment Variables add `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and optionally `MISSION_PASSWORD` (use `mission2028` for the requested password). These variables must be server-only, not public frontend variables. Deploy or redeploy after adding them.
6. Open the Vercel HTTPS URL and unlock with the password. First access initializes the database with the original 21-month plan. Open the same URL on a second device and enter the same password.

## Use

- Add/edit/delete months, reorder months, add/edit/delete tasks, mark them complete or reopen them. Edit descriptions, deadlines, priority, notes and learning track.
- Edit technology priorities, research topic, research milestones, admissions and product-project tasks. Adjust weekly hours and theme.
- Log study sessions manually, including date, duration, notes and learning track. View hours and recent activity. History is bounded to 1,500 entries; the UI shows the latest 100. This is not automatic tracking of time spent on other sites.
- Changes auto-save after a short debounce. Wait for `Saved to cloud` before closing. Other open devices refresh approximately every 60 seconds when visible and on focus, or press Sync. Simultaneous edits use optimistic revision checks. If a conflict occurs, export a JSON backup of unsaved changes and refresh; there is no automatic merge. Reapply changes manually rather than overwriting blindly. If a network save fails, use Sync to retry. An expired session may require exporting changes before locking and unlocking again.
- Export/import JSON backups. Version 1 exports from the prior local dashboard can import the completion flags, weekly hours and theme. Import replaces the current workspace, not merges it. Reset progress keeps tasks and logs but clears completion marks.
- Lock on shared or company devices. Access is subject to your employer's IT policies.

## Local development

Use Node 20+ and Vercel CLI. Copy `.env.example` to `.env.local` with real credentials (or use `vercel env pull .env.local` after linking), run `npx vercel dev`, and open the URL printed by the CLI. Opening the HTML directly will not run the API.

`npm run check` checks JS syntax and runs an API integration test using a mocked database. Real Supabase/Vercel deployment must still be configured and verified. The browser environment used to produce this package blocked local navigation, so full browser end-to-end tests could not be completed.

## Costs and limitations

Intended for personal use under free-tier limits. Supabase free projects can pause after inactivity; free plans may change. The state is stored as a versioned JSON document, not separate relational tables, and capped at 1.5 MB per save. This keeps the single-user project simple. There is no offline sync, multi-user account system, background timer, real-time websocket or automatic conflict merge. Keep regular JSON exports. The static dashboard still includes the original educational suggestions; those are guidance, not fixed admissions requirements or confirmed research gaps.
