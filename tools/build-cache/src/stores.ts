// The two ways to the shared cache's bucket: from `ci`, through the Worker, with GitHub's identity token; from a
// worker's machine, through Cloudflare's own API, whose key the session's proxy adds. Neither stores anything secret.

import { AUDIENCE } from "./access.ts";
import { keyOf } from "./artifacts.ts";

const WORKER = "https://civicsmith-build-cache.believeinoakland.workers.dev";
const BUCKET = "civicsmith-build-cache";
const READ_MS = 20_000;
const WRITE_MS = 60_000;

/** The shared cache. Each act rejects where the cache can't be reached or refuses. */
export interface Store {
  readonly name: string;
  /** What is kept under a hash, or null. */
  read(hash: string): Promise<Uint8Array | null>;
  keep(hash: string, body: Uint8Array<ArrayBuffer>): Promise<void>;
}

/** Requests one object at a time under `address(hash)`, with the headers of the moment. */
function storeAt(
  name: string,
  address: (hash: string) => string,
  headers: () => Promise<Record<string, string>>,
  send: typeof fetch,
): Store {
  const refused = (answer: Response): Error => new Error(`it answered ${answer.status}`);
  return {
    name,
    async read(hash) {
      const answer = await send(address(hash), { headers: await headers(), signal: AbortSignal.timeout(READ_MS) });
      if (answer.ok) return new Uint8Array(await answer.arrayBuffer());
      await answer.body?.cancel();
      if (answer.status === 404) return null;
      throw refused(answer);
    },
    async keep(hash, body) {
      const signal = AbortSignal.timeout(WRITE_MS);
      const answer = await send(address(hash), { method: "PUT", headers: await headers(), body, signal });
      await answer.body?.cancel();
      if (!answer.ok) throw refused(answer);
    },
  };
}

/** A token GitHub made for this run, renewed a minute before it ends, since a run outlasts it. */
function identity(url: string, bearer: string, send: typeof fetch, now: () => number): () => Promise<string> {
  let held: Promise<{ value: string; ends: number }> | null = null;
  const ask = async () => {
    const answer = await send(`${url}&audience=${AUDIENCE}`, {
      headers: { authorization: `Bearer ${bearer}` },
      signal: AbortSignal.timeout(READ_MS),
    });
    if (!answer.ok) throw new Error(`GitHub gave no identity token (${answer.status})`);
    const { value } = (await answer.json()) as { value: string };
    const claims = JSON.parse(Buffer.from(value.split(".")[1] ?? "", "base64url").toString()) as { exp: number };
    return { value, ends: claims.exp * 1000 };
  };
  return async () => {
    let token = await (held ??= ask()).catch(() => null);
    if (token === null || token.ends - 60_000 <= now()) token = await (held = ask());
    return token.value;
  };
}

/** The way this machine has to the shared cache, or null where it has none. */
export function storeOf(
  env: Readonly<Record<string, string | undefined>>,
  send: typeof fetch = fetch,
  now: () => number = Date.now,
): Store | null {
  const { ACTIONS_ID_TOKEN_REQUEST_URL: url, ACTIONS_ID_TOKEN_REQUEST_TOKEN: bearer } = env;
  if (env.GITHUB_ACTIONS === "true") {
    if (!url || !bearer) return null;
    const token = identity(url, bearer, send, now);
    const headers = async () => ({ authorization: `Bearer ${await token()}` });
    return storeAt("the Worker", (hash) => `${WORKER}/v8/artifacts/${hash}`, headers, send);
  }
  if (!env.CLOUDFLARE_ACCOUNT_ID) return null;
  const objects = `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/r2/buckets/${BUCKET}/objects`;
  return storeAt(
    "Cloudflare's API",
    (hash) => `${objects}/${keyOf(hash)}`,
    async () => ({}),
    send,
  );
}
