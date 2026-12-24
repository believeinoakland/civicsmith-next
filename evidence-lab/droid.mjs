import { jwt, device, chat, anthropic, responses } from "./common.mjs";
const user = { id: "user_1", email: "m@example.org", first_name: "M", last_name: "B", object: "user", email_verified: true, created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z" };
export default (c) => { const { host, url, body, json } = c; const p = url.pathname;
  if (p === "/user_management/authorize/device") return json({ device_code: "dc", user_code: "ABCD-1234", verification_uri: "https://auth.factory.ai/device", verification_uri_complete: "https://auth.factory.ai/device?user_code=ABCD-1234", expires_in: 300, interval: 1 });
  if (p === "/user_management/authenticate") return device(host, json, body, { user, organization_id: "org_1", access_token: jwt({ org_id: "org_1", external_org_id: "forg_1", role: "owner", feature_flags: [] }), refresh_token: "refresh-0", authentication_method: "OAuth" });
  if (p.endsWith("/chat/completions")) return chat(c); if (p.endsWith("/messages")) return anthropic(c); if (p.endsWith("/responses")) return responses(c);
  if (p === "/api/cli/whoami") return json({ userId: "user_1", orgId: "org_1", email: "m@example.org" });
  return false; };
