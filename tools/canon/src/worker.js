// Cloudflare entry point. Bindings (wrangler.toml): DB (D1), ASSETS (R2); secrets: SESSION_TOKEN, BOB_TOKEN.
import { handle } from "./app.js";
import viewer from "./viewer.html";

export default {
  fetch: (request, env) => handle(request, env, viewer),
};
