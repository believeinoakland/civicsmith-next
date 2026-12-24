import { jwt, device, chat, anthropic, responses } from "./common.mjs";
import { readFileSync } from "node:fs";
export default (c) => { const { host, url, body, json } = c; const p = url.pathname;
  if (p === "/token") { if (body.includes("BAD")) return json({ error: "invalid_grant", error_description: "bad code" }, 400); return json({ api_key: "poe-key-0", access_token: "poe-key-0", token_type: "Bearer", api_key_expires_in: null }); }
  if (p === "/v1/models") return json({ object: "list", data: [{ id: "claude-sonnet-5.5", object: "model", owned_by: "Anthropic" }, { id: "gpt-6", object: "model", owned_by: "OpenAI" }] });
  if (p.endsWith("/chat/completions")) return chat(c); if (p.endsWith("/messages")) return anthropic(c); if (p.endsWith("/responses")) return responses(c);
  return false; };
