# Orbit with Supabase

Use the entire extracted folder as your Vercel project. The app uses Supabase Auth, Postgres, Realtime and a private Storage bucket. It does not require your previous Vercel database, SQLite server, or a service-role key.

## 1. Keep a copy of existing work

Before replacing your deployment, open your current Orbit on the browser and domain where you saved your work. Go to **Settings → Data & backups → Export backup**. Save the JSON file privately. Repeat for other devices if they have different local data. Restores replace a workspace and do not merge multiple backups. Old usernames and passwords are not imported. Keep the old deployment or database until you verify the migration.

## 2. Your Supabase project

This copy includes the public URL and publishable key for project tzioonedlaqpdricugra in supabase-public.js. No manual environment values are required. Never put privileged keys in that file. The workspace table exists and anonymous reads were denied. Verify that the private orbit-private bucket exists and Realtime is enabled for orbit_workspaces. If either step is missing, run the included supabase.sql in SQL Editor. Do not grant anonymous access.

Email registration is currently enabled. For personal use, sign up and confirm your account, then disable new registrations in Supabase Authentication settings. Recovery and verification links require the redirect URL setup below.

## 3. Configure Vercel

1. Remove old VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY overrides if they point to another project. If you intentionally override them, provide a matching HTTPS project URL and sb_publishable_ key. VITE_ takes priority.

2. Replace the previous Orbit application source in your connected Git repository with this package. Do not merge the old api/[route].js, server.mjs or legacy deployment rules into this version. Leave unrelated files intact. Keep the existing production domain if possible. For a new project use **Add New → Project** and import your repository.
3. Set the Vercel root to the folder with package.json, index.html, src, api and vercel.json. Choose Vite, Node.js 24, install command npm ci, build command npm run build and output directory dist. Defaults normally work. Do not upload just dist. Do not set a custom start command or API rewrite.
4. Push to the production branch or choose **Deployments → Redeploy** after setting the variables. Vite reads the values during the build. Every change to the VITE_ settings requires another deployment. The old DATABASE_URL, POSTGRES_URL and VITE_ORBIT_STORAGE are unused by this version.
5. In Supabase under **Authentication → URL Configuration**, set Site URL to your exact production URL, such as https://your-orbit.vercel.app. Add the production URL with trailing slash and the same URL ending in /?reset=1 to Redirect URLs for verification and recovery links. Avoid broad wildcard redirects. Use an address you control for testing email. Custom SMTP may be needed for delivery to users outside your organization.

## 4. Sign in and migrate once

On the production site sign in with the Supabase email and password you created. If using self-registration instead, select Create account, choose a password of at least ten characters and follow the confirmation email. A new account starts with a skippable tour. Examples appear only in the tour. Completing or skipping it opens an empty workspace. Existing accounts retain their data.

Open **Settings → Data & backups → Restore backup** and select your old JSON. Alternatively, on the exact same domain and browser profile, use **Import previous browser workspace** to read the old IndexedDB data. Choose one method only. Confirm replacement and wait for **Cloud synced** before closing the tab. Never import a backup on every device. Sign in using the same email on your other devices.

## 5. Check the live integration

Create a task with a distinctive name. Verify the row exists under **Table Editor → orbit_workspaces**. Sign in on your phone using exactly the same account. With both devices on Tasks and no editor open, complete the task on your phone. The desktop should refresh automatically. Reopen the page if needed. Attach a small file under Links, save, then download on the second device. Verify Storage → orbit-private shows the file beneath your user ID. Sign out on the phone and verify the login screen appears.

## Behavior and troubleshooting

- The workspace includes your saved records, linked items, preferences, timer state, history and trash. Unsaved drafts and active navigation stay on the device. Browser storage keeps the login session and temporary editor drafts. It is not the authoritative copy of saved records.
- Use HTTPS and an internet connection. Realtime signals a refresh. Focus changes and a 20-second poll also check the cloud when the app is visible. Open dialogs defer refresh until closed. Each save checks the workspace revision. If another device saved first, export the unsaved draft before reloading and reapply changes manually. No automatic merging or offline queue. Retry save is for temporary connection failures.
- Attachments are limited to 750 KB each. They are downloaded with the workspace. Removing a record does not purge earlier files from the private bucket. Avoid deleting referenced objects. Take periodic JSON backups and protect them like the original data.
- Missing configuration means the build did not receive both variables. Verify the target environment, then redeploy. Missing table or access errors usually mean the SQL ran in a different project, a policy is missing, or the URL/key pair belongs to another project. Keep row-level security enabled.
- No external AI key is needed for syncing. Optional AI uses the included api/ask.js. Set VITE_ORBIT_AI=true, ORBIT_AI_USER_ID to your Auth user UUID, AI_URL to an OpenAI-compatible chat completions endpoint, AI_MODEL and AI_KEY on Vercel, then redeploy. Only the allowlisted account may use that route. Never prefix AI_KEY with VITE_.
- Local development uses Node 24. Run npm ci then npm run dev. Add your local URL to Supabase redirects if testing recovery. Run npm run lint and npm run build before publishing.
