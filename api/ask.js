import { createClient } from "@supabase/supabase-js";
import {settings} from "../supabase-public.js";
export default async function handler(req, res) {
  const env = process.env;
  res.setHeader("Cache-Control", "no-store");
  if (
    req.method !== "POST" ||
    !env.AI_URL ||
    !env.AI_MODEL ||
    !env.ORBIT_AI_USER_ID
  )
    return res.status(403).json("Unavailable");
  const {url,key}=settings(env);
  const sb = createClient(url,key);
  const {
    data: { user },
  } = await sb.auth.getUser(
    (req.headers.authorization || "").replace(/^Bearer /, ""),
  );
  if (!user || user.id !== env.ORBIT_AI_USER_ID)
    return res.status(403).json("Denied");
  const r = await fetch(env.AI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + env.AI_KEY,
    },
    body: JSON.stringify({
      model: env.AI_MODEL,
      messages: [
        { role: "user", content: String(req.body.prompt).slice(0, 32000) },
      ],
    }),
  });
  if (!r.ok) return res.status(502).json("Provider unavailable");
  return res.json((await r.json()).choices[0].message.content);
}
