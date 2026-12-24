import { chat, anthropic, responses, flag } from "./common.mjs";
export default (c) => { const { host, url, body, json } = c; const p = url.pathname;
  if (p.endsWith("/cli-login/init")) return json({ status: 0, flow_id: "flow1", poll_interval_sec: 1, expires_at: Math.floor(Date.now() / 1000) + 600 });
  if (p.includes("/cli-login/poll/")) return json(flag("wait") ? { status: 0, state: "pending" } : flag("denied") ? { status: 0, state: "failed", reason: "denied" } : { status: 0, state: "ready", uid: "u1", credential: { api_key: "step-key-0" } });
  if (p.endsWith("/models")) return json({ object: "list", data: [{ id: "step-5-preview", object: "model" }] });
  if (p.endsWith("/chat/completions")) return chat(c); if (p.endsWith("/messages")) return anthropic(c); if (p.endsWith("/responses")) return responses(c);
  return false; };
