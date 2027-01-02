// Where passes are kept: a folder of this machine, and the shared cache's bucket. There are two ways to that: from `ci`, through the Worker, with GitHub's identity token; from a
// worker's machine, through Cloudflare's own API, whose key the session's proxy adds. Neither stores anything secret.

import { randomUUID } from "node:crypto";
import { linkSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { setDefaultAutoSelectFamilyAttemptTimeout } from "node:net";
import { join } from "node:path";
import { AUDIENCE } from "./access.ts";
import { keyOf, MOST_BYTES } from "./artifacts.ts";

const WORKER = "https://civicsmith-build-cache.believeinoakland.workers.dev";
const BUCKET = "civicsmith-build-cache";
/** For how long a lookup is waited for, unless whoever asks gives it longer. */
export const READ_MS = 20_000;
const WRITE_MS = 60_000;
/** How long a connection may take before the host's next address is tried. Node gives each but the last 250 ms, by its
 *  own clock, and fails with ETIMEDOUT: on a machine full of type checks those pass before this process sees that it is
 *  connected, though the host answered at once. */
const CONNECTED_WITHIN_MS = 5_000;

const ZSTD = [0x28, 0xb5, 0x2f, 0xfd];
/** What is kept of a suite: Turborepo's archive, packed by zstd. */
export const isSuitePass = (body: Uint8Array): boolean => ZSTD.every((byte, at) => body[at] === byte);
/** What is kept of whatever Turborepo doesn't run (once.ts). */
export const FILE_PASS = "passed";
export const isFilePass = (body: Uint8Array): boolean => new TextDecoder().decode(body) === FILE_PASS;

/** What is kept under the hash that the files of a suite share, once one of them has passed by itself: no test's pass, and
 *  asked for only to learn whether it is worth asking for each file. */
export const SOME_PASSED = "some passed";
export const isMark = (body: Uint8Array): boolean => new TextDecoder().decode(body) === SOME_PASSED;

/** Whether it is what is kept of anything. */
export const isAnyPass = (body: Uint8Array): boolean => isSuitePass(body) || isFilePass(body) || isMark(body);

/** A refusal that passes by itself: the place was asked too often, or is out of order for a while. */
export class Busy extends Error {
  readonly isTooOften: boolean;
  /** How long it asks to be left alone, or null where it doesn't say. */
  readonly forMs: number | null;
  constructor({ status, headers }: Response) {
    super(`it answered ${status}`);
    this.isTooOften = status === 429;
    // Cloudflare's API gives whole seconds, up to the five minutes for which it refuses everything.
    const seconds = headers.get("retry-after") ?? "";
    this.forMs = /^\d+$/.test(seconds) ? Number(seconds) * 1000 : null;
  }
}

/** A place where passes are kept. Each act rejects where the place can't be reached or refuses. */
export interface Store {
  readonly name: string;
  /** What is kept under a hash, or null. Rejects where no answer came within `ms`. */
  read(hash: string, ms?: number): Promise<Uint8Array<ArrayBuffer> | null>;
  /** Keeps a pass, unless one is kept under the hash already: the first stands. Gives up once `within` is aborted. */
  keep(hash: string, body: Uint8Array<ArrayBuffer>, within?: AbortSignal): Promise<void>;
}

/** Why a place failed, in a few words that hold no address and no key. */
export function whyOf(error: unknown): string {
  const { message, cause } = error instanceof Error ? error : { message: String(error), cause: undefined };
  const { code } = (cause ?? {}) as { code?: unknown };
  return code === undefined ? message : `${message}, ${String(code)}`;
}

/** The passes this machine keeps in `folder`, for every worktree of the repository. */
export function machineStore(folder: string): Store {
  mkdirSync(folder, { recursive: true });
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
 *  other side would put a second pass in place of the first, which must then be looked for before one is sent. With
 *  `saysBusy` a refusal that passes by itself is told from the rest. */
function storeAt(
  name: string,
  address: (hash: string) => string,
  headers: () => Promise<Record<string, string>>,
  { overwrites, saysBusy }: { readonly overwrites: boolean; readonly saysBusy: boolean },
  send: typeof fetch,
): Store {
  const refused = (answer: Response): Error =>
    saysBusy && (answer.status === 429 || answer.status >= 500)
      ? new Busy(answer)
      : new Error(`it answered ${answer.status}`);
  // Something on the way, such as a proxy, may answer 200 with a page of its own.
  const passIn = async (answer: Response): Promise<Uint8Array<ArrayBuffer>> => {
    const body = new Uint8Array(await answer.arrayBuffer());
    if (isAnyPass(body)) return body;
    throw new Error("it answered with what is no pass");
  };
  // A connection that stood idle while a suite ran may be closed at the other end as it is used again. Asking or keeping
  // twice does no harm, so a request that never got an answer is made once more within its time.
  const ask = async (hash: string, signal: AbortSignal, more: RequestInit = {}): Promise<Response> => {
    const request = { ...more, headers: await headers(), signal };
    return send(address(hash), request).catch((error: unknown) => {
      if (signal.aborted) throw error;
      return send(address(hash), request);
    });
  };
  return {
    name,
    async read(hash, ms = READ_MS) {
      const answer = await ask(hash, AbortSignal.timeout(ms));
      if (answer.ok) return passIn(answer);
      await answer.body?.cancel();
      if (answer.status === 404) return null;
      throw refused(answer);
    },
    async keep(hash, body, within) {
      if (body.byteLength > MOST_BYTES) throw new Error(`a pass of ${body.byteLength} bytes is more than it takes`);
      const signal = AbortSignal.any([AbortSignal.timeout(WRITE_MS), ...(within === undefined ? [] : [within])]);
      if (overwrites) {
        const there = await ask(hash, signal);
        if (there.ok) return void (await passIn(there));
        await there.body?.cancel();
        if (there.status !== 404) throw refused(there);
      }
      const answer = await ask(hash, signal, { method: "PUT", body });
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
  // `fetch` takes no such option, and goes by the process's default.
  setDefaultAutoSelectFamilyAttemptTimeout(CONNECTED_WITHIN_MS);
  const { ACTIONS_ID_TOKEN_REQUEST_URL: url, ACTIONS_ID_TOKEN_REQUEST_TOKEN: bearer } = env;
  if (env.GITHUB_ACTIONS === "true") {
    if (!url || !bearer) return null;
    const token = identity(url, bearer, send, now);
    const headers = async () => ({ authorization: `Bearer ${await token()}` });
    return storeAt(
      "the Worker",
      (hash) => `${WORKER}/v8/artifacts/${hash}`,
      headers,
      { overwrites: false, saysBusy: false },
      send,
    );
  }
  if (!env.CLOUDFLARE_ACCOUNT_ID) return null;
  const objects = `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/r2/buckets/${BUCKET}/objects`;
  return storeAt(
    "Cloudflare's API",
    (hash) => `${objects}/${keyOf(hash)}`,
    async () => ({}),
    // Cloudflare's API pays no heed to `if-none-match`.
    { overwrites: true, saysBusy: true },
    send,
  );
}
