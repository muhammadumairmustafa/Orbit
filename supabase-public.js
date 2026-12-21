// Public client configuration only. Never place privileged credentials here.
export const projectUrl = "https://tzioonedlaqpdricugra.supabase.co";
export const publishableKey = "sb_publishable_WBAwaCeC1jvL749W5WhsYw_ZyWrrU7X";
export function settings(env) {
  const url = (env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || projectUrl).trim().replaceAll("\\", "").replace(/\/+$/, "");
  const key = (env.VITE_SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || publishableKey).trim();
  if(!/^https:\/\/[\w.-]+$/.test(url)||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key))throw Error("Expected a Supabase project URL and sb_publishable_ key.");
  return {url,key};
}
