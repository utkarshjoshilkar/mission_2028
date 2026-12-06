# Mission 2028 — V3: detailed curriculum

## Upgrade your existing Vercel deployment (no database reset)

1. Open your current dashboard, wait until **Saved to cloud**, then export a JSON backup. Close other open dashboard tabs.
2. Extract this archive. Copy the contents of `mission2028-cloud` over your existing Git repository (keep its `.git` directory and any local configuration). You may also replace only `public/index.html`, `public/style.css`, `public/script.js`, and add `public/curriculum.js` for a frontend-only upgrade.
3. Commit and push to the same branch connected to Vercel. Wait for a successful deployment; reload the site. Do not create a new Supabase project, run a destructive reset, or change your environment variables.
4. On the first successful load, the app expands matching original topics into detailed checklists and saves the upgraded workspace. Existing completed topics initialize all their subtasks as completed. Existing incomplete topics initialize new subtasks as incomplete. Renamed or custom topics are left intact with an empty checklist, and deleted topics are not recreated. Existing notes, logs, research topic, history and task IDs remain unchanged.
5. Check the save status. Open Advanced Java and OOP and test a subtask on one device; refresh another device to confirm it syncs. Export a new backup. If there is a revision conflict, export the local backup before refreshing.

The database schema and workspace version remain compatible with V2. The separate `curriculumVersion: 3` flag prevents regeneration of deleted steps. The optional updated API also supports newer `sb_secret_` keys under the existing environment variable name. Keep existing working keys until you are ready to migrate. The fixed shared password is weak; use a stronger `MISSION_PASSWORD` on publicly accessible deployments, and do not store confidential company data.

## What's new

- 21 months, 134 default topics, 676 actionable learning steps including research, admissions and product work.
- Nested checklists, step-level cloud progress, add/edit/remove steps, search by step content, current-month focus and continue-studying navigation.
- Parent completion controls all subtasks; completing every subtask completes the parent. Overall and month progress count individual steps (topics with no steps count as one). Research/admission/project badges count completed parent topics.
- A responsive redesigned interface with light and dark mode.
- Run `npm run check` for syntax, migration and backend tests. Live deployment and browser interaction must be checked manually.

---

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
