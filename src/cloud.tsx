import { createClient } from "@supabase/supabase-js";
import { useState } from "react";
const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
export const sb =
  url && key && /^https:\/\//.test(url) && !key.startsWith("sb_secret_")
    ? createClient(url, key)
    : null;
const table = "orbit_workspaces";
const storage = () => sb!.storage.from("orbit-private");
const files = new Map<string, string>();
const refs = new Map<string, string>();
async function store(uid: string, data: string) {
  if (refs.has(data)) return refs.get(data);
  if (!data.startsWith("data:") || data.length > 1050000)
    throw Error("Invalid attachment. Use a file under 750 KB.");
  const blob = await (await fetch(data)).blob();
  const digest = await crypto.subtle.digest(
    "SHA-256",
    await blob.arrayBuffer(),
  );
  const path =
    uid +
    "/" +
    Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
  const { error } = await storage().upload(path, blob, {
    contentType: "application/octet-stream",
    upsert: false,
  });
  if (
    error &&
    String((error as any).statusCode) !== "409" &&
    !/already exists/i.test(error.message)
  )
    throw error;
  refs.set(data, path);
  files.set(path, data);
  return path;
}
async function hydrate(uid: string, item: any) {
  if (!item.filePath) return item;
  const { filePath, ...rest } = item;
  if (!filePath.startsWith(uid + "/"))
    throw Error("Incorrect attachment owner.");
  if (!files.has(filePath)) {
    const { data, error } = await storage().download(filePath);
    if (error) throw error;
    const file = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = reject;
      r.readAsDataURL(data);
    });
    files.set(filePath, file);
    refs.set(file, filePath);
  }
  return { ...rest, file: files.get(filePath) };
}
export async function readCloud(uid: string, after = 0) {
  const { data, error } = await sb!
    .from(table)
    .select("revision,payload")
    .eq("owner", uid)
    .gt("revision", after)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const items = await Promise.all(
    data.payload.items.map((i) => hydrate(uid, i)),
  );
  return { rev: data.revision, db: { items, prefs: data.payload.prefs } };
}
export async function saveCloud(uid: string, rev: number, db: any) {
  const items: any[] = [];
  for (const item of db.items) {
    const { file, filePath, ...rest } = item;
    items.push(file ? { ...rest, filePath: await store(uid, file) } : rest);
  }
  const payload = { items, prefs: db.prefs };
  const update = rev
    ? sb!
        .from(table)
        .update({ revision: rev + 1, payload })
        .eq("owner", uid)
        .eq("revision", rev)
    : sb!.from(table).insert({ owner: uid, revision: 1, payload });
  const { data, error } = await update.select("revision").maybeSingle();
  if (error && error.code !== "23505") throw error;
  if (!data)
    throw Error(
      "Another device saved first. Export your draft, then reload to see the cloud copy.",
    );
  return data.revision;
}
export function observe(uid: string, refresh: () => void) {
  const channel = sb!
    .channel("orbit-" + uid)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table, filter: "owner=eq." + uid },
      refresh,
    )
    .subscribe((s) => {
      if (s === "SUBSCRIBED") refresh();
    });
  const check = () => {
    if (!document.hidden) refresh();
  };
  const timer = setInterval(check, 20000);
  window.addEventListener("focus", check);
  window.addEventListener("online", check);
  document.addEventListener("visibilitychange", check);
  return () => {
    clearInterval(timer);
    window.removeEventListener("focus", check);
    window.removeEventListener("online", check);
    document.removeEventListener("visibilitychange", check);
    void sb!.removeChannel(channel);
  };
}
export function Gate({ reset = false }) {
  const [mode, M] = useState(reset ? "Set password" : "Sign in"),
    [email, E] = useState(""),
    [pass, P] = useState(""),
    [msg, N] = useState(""),
    [busy, B] = useState(false);
  const redirect = location.origin + "/";
  async function submit(e) {
    e.preventDefault();
    B(true);
    N("");
    try {
      const creds = { email: email.trim(), password: pass };
      if (mode === "Forgot password") {
        const { error } = await sb!.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: redirect + "?reset=1",
        });
        if (error) throw error;
        N("Check your email for the recovery link.");
        return;
      }
      if (mode === "Set password") {
        const { error } = await sb!.auth.updateUser({ password: pass });
        if (error) throw error;
      } else {
        const { data, error } =
          mode === "Sign in"
            ? await sb!.auth.signInWithPassword(creds)
            : await sb!.auth.signUp({
                ...creds,
                options: { emailRedirectTo: redirect },
              });
        if (error) throw error;
        if (!data.session) {
          N("Check your email to confirm your account, then sign in.");
          M("Sign in");
          return;
        }
      }
      location.replace(redirect);
    } catch (e: any) {
      N(e.message);
    } finally {
      B(false);
    }
  }
  function change(m) {
    M(m);
    N("");
    P("");
  }
  return (
    <div className="login">
      <form className="panel" onSubmit={submit}>
        <div className="brand">
          <img src="/orbit.svg" />
          <b>Orbit</b>
        </div>
        <h2>{mode}</h2>
        {!sb ? (
          <p>
            Connect Supabase by setting VITE_SUPABASE_URL and
            VITE_SUPABASE_PUBLISHABLE_KEY in Vercel, then redeploy.
          </p>
        ) : (
          <>
            {mode !== "Set password" && (
              <label>
                Email
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => E(e.target.value)}
                />
              </label>
            )}
            {mode !== "Forgot password" && (
              <label>
                Password
                <input
                  required
                  type="password"
                  minLength={mode === "Sign in" ? 1 : 10}
                  placeholder={
                    mode === "Sign in"
                      ? "Your password"
                      : "At least 10 characters"
                  }
                  autoComplete={
                    mode === "Sign in" ? "current-password" : "new-password"
                  }
                  value={pass}
                  onChange={(e) => P(e.target.value)}
                />
              </label>
            )}
            {msg && <p role="status">{msg}</p>}
            <button className="primary" disabled={busy}>
              {busy
                ? "Please wait…"
                : mode === "Forgot password"
                  ? "Send reset link"
                  : mode}
            </button>
            {mode === "Sign in" ? (
              <div className="line">
                <button type="button" onClick={() => change("Create account")}>
                  Create account
                </button>
                <span className="grow" />
                <button type="button" onClick={() => change("Forgot password")}>
                  Forgot password?
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => change("Sign in")}>
                Back to sign in
              </button>
            )}
          </>
        )}
      </form>
    </div>
  );
}
