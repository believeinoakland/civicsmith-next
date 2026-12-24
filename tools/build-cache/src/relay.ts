// The remote cache Turborepo is given: a server on this machine, for one run, and the only cache Turborepo uses. It
// looks in this machine's own passes and then in the shared cache, and it alone decides what is kept, before anything is
// written, so that no other run can ever take a pass that says nothing sure. Turborepo takes one token for a whole run,
// and a run outlasts GitHub's; and a cache that is down or slow must cost a run little but the tests it would have saved.

import { randomUUID } from "node:crypto";
import { createServer, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import { HASH } from "./artifacts.ts";
import type { Store } from "./stores.ts";

/** The shared cache is left alone for the rest of a run after this many failures in a row, or this many in all, or once
 *  its answers have together taken this long beyond what one may take. */
const FAILURES_IN_A_ROW = 5;
const FAILURES = 20;
const PATIENCE_MS = 60_000;
const USUAL_MS = 2_000;

export type Relay = {
  /** Turborepo's own variables, that send it here. */
  readonly env: Readonly<Record<string, string>>;
  readonly counts: { readonly kept: number; readonly failures: number; readonly withheld: number };
  /** The hashes answered from this machine's own passes. */
  readonly fromMachine: ReadonlySet<string>;
  /** Whether either cache holds a pass under the hash, which this machine then keeps for the run to find. */
  readonly holds: (hash: string) => Promise<boolean>;
  /** Why the shared cache last failed or was left alone, or null. */
  readonly trouble: () => string | null;
  readonly stop: () => Promise<void>;
};

/** What a run may use of the caches. */
export type Rules = {
  /** Whether a hash is of a test that must run each time: neither found nor kept. */
  readonly barred: (hash: string) => boolean;
  /** Whether the code has changed since the run began, so that a pass made now is kept nowhere. */
  readonly changed: () => boolean;
};

async function bodyOf(request: IncomingMessage): Promise<Uint8Array<ArrayBuffer>> {
  const pieces: Buffer[] = [];
  for await (const piece of request) pieces.push(piece as Buffer);
  return new Uint8Array(Buffer.concat(pieces));
}

/** Starts the relay over this machine's passes and the shared cache, where it has one. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
export async function startRelay(
  machine: Store,
  shared: Store | null,
  { barred, changed }: Rules,
  now: () => number = Date.now,
): Promise<Relay> {
  const token = randomUUID();
  const counts = { kept: 0, failures: 0, withheld: 0 };
  const fromMachine = new Set<string>();
  const fetched = new Set<string>();
  let inARow = 0;
  let waited = 0;
  let trouble: string | null = null;

  async function attempt<T>(act: (store: Store) => Promise<T>): Promise<T | null> {
    if (shared === null || inARow >= FAILURES_IN_A_ROW || counts.failures >= FAILURES || waited >= PATIENCE_MS)
      return null;
    const asked = now();
    try {
      const answer = await act(shared);
      inARow = 0;
      return answer;
    } catch (error) {
      inARow += 1;
      counts.failures += 1;
      const { message, cause } = error instanceof Error ? error : { message: String(error), cause: undefined };
      const { code } = (cause ?? {}) as { code?: unknown };
      trouble = code === undefined ? message : `${message}, ${String(code)}`;
      return null;
    } finally {
      waited += Math.max(0, now() - asked - USUAL_MS);
      if (waited >= PATIENCE_MS) trouble = "it answered too slowly, and was left alone";
    }
  }

  async function find(hash: string): Promise<Uint8Array | null> {
    if (barred(hash)) return null;
    const own = await machine.read(hash);
    if (own !== null) {
      if (!fetched.has(hash)) fromMachine.add(hash);
      return own;
    }
    const found = await attempt((store) => store.read(hash));
    if (found !== null) await machine.keep(hash, found);
    return found;
  }

  async function keep(hash: string, body: Uint8Array<ArrayBuffer>): Promise<void> {
    if (barred(hash) || changed()) {
      counts.withheld += 1;
      return;
    }
    await machine.keep(hash, body);
    if ((await attempt((store) => store.keep(hash, body).then(() => true))) === true) counts.kept += 1;
  }

  const server = createServer((request, response) => {
    void (async () => {
      const answer = (status: number, body: unknown = {}) => {
        response.writeHead(status, { "content-type": "application/json" });
        response.end(JSON.stringify(body));
      };
      const body = await bodyOf(request);
      if (request.headers.authorization !== `Bearer ${token}`) return answer(401);
      const name = new URL(request.url ?? "/", "http://relay").pathname.replace("/v8/artifacts/", "");
      if (name === "status") return answer(200, { status: "enabled" });
      if (name === "events") return answer(200);
      if (!HASH.test(name)) return answer(404);
      if (request.method === "PUT") {
        await keep(name, body);
        return answer(202, { urls: [] });
      }
      const found = await find(name);
      if (found === null) return answer(404);
      response.writeHead(200, { "content-length": found.byteLength, "x-artifact-duration": "0" });
      response.end(request.method === "HEAD" ? undefined : found);
    })().catch(() => response.destroy());
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    env: {
      TURBO_API: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
      TURBO_TOKEN: token,
      TURBO_TEAMID: "team_civicsmith",
    },
    counts,
    fromMachine,
    holds: async (hash) => {
      const found = await find(hash);
      if (found !== null && !fromMachine.has(hash)) fetched.add(hash);
      return found !== null;
    },
    trouble: () => trouble,
    stop: () =>
      new Promise((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}
