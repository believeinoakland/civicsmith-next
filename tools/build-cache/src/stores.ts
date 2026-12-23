// Where passes are kept: a folder of this machine, and the shared cache's bucket. There are two ways to that: from `ci`, through the Worker, with GitHub's identity token; from a
// worker's machine, through Cloudflare's own API, whose key the session's proxy adds. Neither stores anything secret.

import { randomUUID } from "node:crypto";
import { linkSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { AUDIENCE } from "./access.ts";
import { keyOf, MOST_BYTES } from "./artifacts.ts";

const WORKER = "https://civicsmith-build-cache.believeinoakland.workers.dev";
const BUCKET = "civicsmith-build-cache";
const READ_MS = 20_000;
const WRITE_MS = 60_000;
/** How long this machine keeps a pass, and how much it keeps: the bucket's own rule, and what a disk can spare. */
const KEPT_MS = 30 * 24 * 60 * 60 * 1000;
const KEPT_BYTES = 10_000_000_000;

/** A place where passes are kept. Each act rejects where the place can't be reached or refuses. */
export interface Store {
  readonly name: string;
  /** What is kept under a hash, or null. */
  read(hash: string): Promise<Uint8Array<ArrayBuffer> | null>;
  /** Keeps a pass, unless one is kept under the hash already: the first stands. */
  keep(hash: string, body: Uint8Array<ArrayBuffer>): Promise<void>;
}

/** The passes this machine keeps in `folder`, for every worktree of the repository. */
export function machineStore(folder: string, now: number = Date.now()): Store {
  mkdirSync(folder, { recursive: true });
  let room = KEPT_BYTES;
  const held = readdirSync(folder).flatMap((name) => {
    // Another run may be clearing the same folder.
    const state = statSync(join(folder, name), { throwIfNoEntry: false });
    return state === undefined ? [] : [{ name, made: state.mtimeMs, size: state.size }];
  });
  for (const { name, made, size } of held.sort((a, b) => b.made - a.made)) {
    room -= size;
    if (room < 0 || now - made > KEPT_MS) rmSync(join(folder, name), { force: true });
  }
  return {
    name: "this machine",
    async read(hash) {
      try {
        return new Uint8Array(readFileSync(join(folder, hash)));
      } catch {
        return null;
      }
    },
    async keep(hash, body) {
      // Written whole under a name of its own first, so that a run that is killed leaves no half of a pass.
      const written = join(folder, `${randomUUID()}.new`);
      try {
        writeFileSync(written, body);
        linkSync(written, join(folder, hash));
      } catch {
        // One is kept already, or the disk is full: the run goes on without.
      } finally {
        rmSync(written, { force: true });
      }
    },
  };
}

/** Requests one object at a time under `address(hash)`, with the headers of the moment. `overwrites` says that the
 *  other side would put a second pass in place of the first, which must then be looked for before one is sent. */
function storeAt(
  name: string,
  address: (hash: string) => string,
  headers: () => Promise<Record<string, string>>,
  overwrites: boolean,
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
      if (body.byteLength > MOST_BYTES) throw new Error(`a pass of ${body.byteLength} bytes is more than it takes`);
      const signal = AbortSignal.timeout(WRITE_MS);
      if (overwrites) {
        const there = await send(address(hash), { headers: await headers(), signal });
        await there.body?.cancel();
        if (there.ok) return;
        if (there.status !== 404) throw refused(there);
      }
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
    return storeAt("the Worker", (hash) => `${WORKER}/v8/artifacts/${hash}`, headers, false, send);
  }
  if (!env.CLOUDFLARE_ACCOUNT_ID) return null;
  const objects = `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/r2/buckets/${BUCKET}/objects`;
  return storeAt(
    "Cloudflare's API",
    (hash) => `${objects}/${keyOf(hash)}`,
    async () => ({}),
    // Cloudflare's API pays no heed to `if-none-match`.
    true,
    send,
  );
}
