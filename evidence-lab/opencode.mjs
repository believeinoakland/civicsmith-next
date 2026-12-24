import { jwt, device, chat, anthropic, responses } from "./common.mjs";
import { readFileSync } from "node:fs";
export default (c) => { const { host, url, body, json } = c; const p = url.pathname.replace(/^\/console/, "");
  if (p === "/auth/device/code") return json({ device_code: "dc", user_code: "ABCD-1234", verification_uri_complete: "/device?user_code=ABCD-1234", expires_in: 1800, interval: 1 });
  if (p === "/auth/device/token" && body.includes("refresh_token\":") && process.env.DEADR) return json({ error: "invalid_grant" }, 400);
  if (p === "/auth/device/token") return device(host, json, body, { access_token: "at-0", refresh_token: "refresh-0", expires_in: 3600, org_id: null });
  if (p === "/api/user") return json({ id: "u1", email: "m@example.org" }); if (p === "/api/orgs") return json([{ id: "org_1", name: "Mine" }]);
  if (p.endsWith("/chat/completions")) return chat(c); if (p.endsWith("/messages")) return anthropic(c); if (p.endsWith("/responses")) return responses(c);
  if (host === "models.opencode.ai") { try { const f = readFileSync(new URL("./oc-api.json", import.meta.url)); c.r.writeHead(200, {"content-type":"application/json"}).end(f); return; } catch { return false; } }
  return false; };
