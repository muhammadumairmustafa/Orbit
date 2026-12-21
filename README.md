![Moon over the blue mountain ridges in Orbit’s dashboard](public/horizon.webp)

# Orbit

**A personal workspace for turning research into projects and making time to finish them.**

Orbit brings tasks, calendars, notes, experiments and business records into one place. You can trace a decision back to the research behind it, see what needs doing today and pick up the same work on another device.

Built with React, TypeScript, Vite and Supabase. Each account has its own workspace. The optional first-run tour uses examples that disappear when you finish or skip it.

[What you can do](#what-you-can-do) · [Quick start](#quick-start) · [Deploy to Vercel](#deploy-to-vercel) · [How sync works](#how-sync-works) · [Backups](#backups-and-migration)

## What you can do

| Area | Features |
| --- | --- |
| Daily planning | Today view, quick capture, priority matrix, time blocks, focus sessions and recurring tasks |
| Projects | Linked tasks, milestones, roadmap timelines, dependencies, boards and saved views |
| Research and Lab | Sources, evidence, hypotheses, success criteria, results and side-by-side comparisons |
| Knowledge | Markdown notes, revision history, linked records, resources and reusable templates |
| Business | Sales pipeline, follow-ups, activity logs, transactions and financial scenarios |
| Personal | Habits, journal entries, learning plans, time tracking and guided review fields |

### A first project in five minutes

Suppose you want to learn whether a shorter quote form makes enquiries easier to complete.

1. In **Research**, save the question and the evidence you already have.
2. Open the saved record and use **Convert to → Lab**. Orbit keeps a link to the original research.
3. In the experiment, define how you will compare the two forms and what result would change your decision.
4. Create a linked task and give it a date, start time and duration. It appears on **Calendar**.
5. Record the result in **Lab**. If the change is worthwhile, turn it into a project and plan the rollout.

### Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `⌘ K` or `Ctrl K` | Search records and commands |
| `N` | Quick add |
| `F` | Open a focus session |
| `Esc` | Close the current panel |
| `⌘ Z` or `Ctrl Z` | Undo the last workspace change outside an editor |

## Quick start

Use Node.js 24, npm and a dedicated [Supabase project](https://supabase.com/dashboard). Run the commands from the repository root.

### 1. Set up Supabase

1. In **SQL Editor**, run [supabase.sql](supabase.sql). It creates the workspace table, owner-only row policies, a private attachment bucket and the Realtime publication entry.
2. Enable email and password authentication. For a personal deployment, create your user first and disable public registration afterward.
3. Copy the project URL and publishable key from the Supabase dashboard.

### 2. Configure your environment

Create `.env.local` at the repository root and replace both placeholders.

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
```

> **Deploying a fork?** This distribution includes fallback project settings in `supabase-public.js`. Set both variables for your own project before signing in. Remove the fallback values before distributing a general-purpose fork.

Vite includes public configuration in the browser bundle. Keep database passwords, Supabase secret keys, service-role credentials and AI keys out of client code and all `VITE_` variables.

### 3. Run Orbit

```bash
npm ci
npm run dev
```

Open the URL printed by Vite. Add that origin to the allowed Supabase Auth redirect URLs if testing verification or password recovery locally.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the frontend with ESLint |
| `npm run build` | Type-check and build the application into `dist/` |
| `npm start` | Preview the built frontend locally |

The Vite preview server serves the frontend. The optional AI endpoint runs as a Vercel Function.

## Deploy to Vercel

1. Import the repository into [Vercel](https://vercel.com/new). Select the directory containing `package.json`, `src/` and `vercel.json` as the root.
2. Choose **Vite**, Node.js 24, build command `npm run build` and output directory `dist`.
3. Add the two Supabase variables under **Settings → Environment Variables** for Production. Use a separate Supabase project for preview deployments when possible.
4. Deploy. In Supabase **Authentication → URL Configuration**, set **Site URL** to the production origin. Allow the exact production URLs for `/` and `/?reset=1`.
5. Sign in on two devices with the same account. Create a task on one, complete it on the other and confirm the change appears on both. Repeat with an attachment.

Redeploy after changing build-time variables. For an existing Orbit deployment, [export your workspace](#backups-and-migration) before changing backends.

### Optional AI assistant

Core features work without an AI provider. To enable the assistant, configure the following Vercel variables and redeploy.

| Variable | Purpose |
| --- | --- |
| `VITE_ORBIT_AI` | Set to `true` to enable the interface |
| `ORBIT_AI_USER_ID` | Supabase Auth UUID allowed to use the server endpoint |
| `AI_URL` | Full OpenAI-compatible chat completions endpoint |
| `AI_MODEL` | Model identifier accepted by the provider |
| `AI_KEY` | Server-only provider credential |

The assistant asks for confirmation before sending the prompt and selected record context to the provider. Review the content before approving.

## How sync works

Supabase Auth identifies the user. PostgreSQL stores each account’s records and preferences in a single versioned workspace. Row-level security restricts access to the owner. Private Storage holds attachments.

Orbit listens for Realtime changes and checks again when a visible tab regains focus, reconnects or reaches its 20-second refresh interval. Open dialogs defer refresh to protect work in progress.

| Current behavior | What to expect |
| --- | --- |
| Concurrent edits | The first save wins. A stale save is blocked, even when the devices edited different records. Export the draft before reloading and reconcile the changes manually. |
| Connectivity | Saving requires a connection. Wait for **Cloud synced** before switching devices. An unsaved draft can be local to one browser tab. |
| Attachments | One file per record, up to 750 KB. Files load with the workspace. Removing a record can leave a file in private Storage. |
| Calendar | Basic ICS import and export. Recurring entries generate their next occurrence on completion. There is no live Google Calendar connection. |

## Backups and migration

Use **Settings → Data & backups → Export backup**. Store the JSON privately because it can contain notes, financial records and attachments.

To migrate from a previous Orbit version, sign in and choose **Restore backup**. If you used browser storage on the same domain and browser profile, **Import previous browser workspace** is another option.

**Restoring replaces the current workspace.** Export the destination first. Import once, wait for sync and verify on a second device. Keep the original backup until you have checked your records and files.

## Code guide

| File | Responsibility |
| --- | --- |
| [src/main.tsx](src/main.tsx) | Navigation, onboarding, workspace views and editing |
| [src/model.ts](src/model.ts) | Record definitions, relationships and calculations |
| [src/cloud.tsx](src/cloud.tsx) | Authentication, versioned saves, subscriptions and attachments |
| [src/browser.ts](src/browser.ts) | Migration from the earlier IndexedDB workspace |
| [src/style.css](src/style.css) | Themes, layouts and responsive styles |
| [supabase.sql](supabase.sql) | Database schema, storage policies and Realtime setup |
| [api/ask.js](api/ask.js) | Optional authenticated AI endpoint |
