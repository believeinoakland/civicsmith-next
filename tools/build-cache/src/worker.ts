// Cloudflare entry point of the build cache (wrangler.toml).

import { KEYS_URL, type SigningKey } from "./access.ts";
import { type Env, handle } from "./artifacts.ts";

/** GitHub's keys, kept by Cloudflare's own cache for ten minutes. */
async function publishedKeys(): Promise<readonly SigningKey[]> {
  const answer = await fetch(KEYS_URL, { cf: { cacheTtl: 600, cacheEverything: true } });
  if (!answer.ok) throw new Error("keys_unavailable");
  return ((await answer.json()) as { keys: SigningKey[] }).keys;
}

export default {
  fetch: (request: Request, env: Env): Promise<Response> => handle(request, env, Date.now(), publishedKeys),
};
