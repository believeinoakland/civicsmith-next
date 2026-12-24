import { jwt, device, chat, anthropic, responses } from "./common.mjs";
export default (c) => { const { host, url, body, json } = c; const p = url.pathname;
  if (p === "/api/oauth/device_authorization") return json({ device_code: "dc", user_code: "ABCD-1234", verification_uri: "https://www.kimi.com/code/authorize_device", verification_uri_complete: "https://www.kimi.com/code/authorize_device?user_code=ABCD-1234", expires_in: 1800, interval: 1 });
  if (p === "/api/oauth/token" && body.includes("refresh_token") && process.env.DEADR) return json({ error: "invalid_grant", error_description: "expired" }, 401);
  if (p === "/api/oauth/token") return device(host, json, body, { access_token: jwt(), refresh_token: "refresh-0", token_type: "Bearer", expires_in: 900, scope: "kimi-code" });
  if (p.endsWith("/models")) return json({ object: "list", data: [{ id: "kimi-for-coding", object: "model", display_name: "Kimi for Coding", limit: { context: 262144, output: 32000 }, supports_tool_use: true }] });
  if (p.endsWith("/chat/completions")) return chat(c); if (p.endsWith("/messages")) return anthropic(c); if (p.endsWith("/responses")) return responses(c);
  return false; };
