// The remote cache Turborepo is given: a server on this machine, for one run, and the only cache Turborepo uses. It
// looks in this machine's own passes and then in the shared cache, and it alone decides what is kept, before anything is
// written, so that no other run can ever take a pass that says nothing sure. Turborepo takes one token for a whole run,
// and a run outlasts GitHub's; and a cache that is down or slow must cost a run little but the tests it would have saved:
// after a minute of waiting for what it holds, or some failures, it is asked nothing more until the run ends.
//
// Only lookups are waited for. A new pass is kept on this machine, Turborepo is answered, and the shared cache is given
// the pass beside the run. Turborepo itself would wait: its tasks once some twenty passes are on their way, and its end
// for every one; and after three answers in a row later than a minute it hands on nothing for half a minute, so those
// passes would be lost. What the shared cache was not given is offered to it at the end, and what fails then once again,
// for about half a minute in all; `trouble` tells how many passes it still lacks.

import { randomUUID } from "node:crypto";
import { createServer, type IncomingMessage } from "node:http";
import { type AddressInfo, setDefaultAutoSelectFamilyAttemptTimeout } from "node:net";
import { HASH } from "./artifacts.ts";
import type { Store } from "./stores.ts";

/** The shared cache is left alone until the run ends after this many failures in a row, or this many in all, or once
 *  some lookup has been overdue, later than an answer may usually be, for this long. That is real time: a second in
 *  which several lookups are overdue counts once. A machine too busy to take an answer in counts as waiting too. */
const FAILURES_IN_A_ROW = 5;
const FAILURES = 20;
const PATIENCE_MS = 60_000;
const USUAL_MS = 2_000;
/** How many passes are given to the shared cache at once: as many as `ci` looks up at once, which it answers quickly. */
const GIVEN_AT_ONCE = 16;
/** For how long, at the end, it is offered the passes it lacks, and how often each. A token GitHub is slow to give may
 *  add its own time. */
const LAST_MS = 30_000;
const LAST_OFFERS = 2;
/** How long a connection may take before the host's next address is tried. Node gives each but the last 250 ms, by its
 *  own clock, and fails with ETIMEDOUT: on a machine full of type checks those pass before this process sees that it is
 *  connected, though the host answered at once. */
const CONNECTED_WITHIN_MS = 5_000;

export type Relay = {
  /** Turborepo's own variables, that send it here. */
  readonly env: Readonly<Record<string, string>>;
  readonly counts: { readonly kept: number; readonly failures: number; readonly withheld: number };
  /** The hashes answered from this machine's own passes. */
  readonly fromMachine: ReadonlySet<string>;
  /** Whether either cache holds a pass under the hash, which this machine then keeps for the run to find. */
  readonly holds: (hash: string) => Promise<boolean>;
  /** Why the shared cache last failed, whether it was too slow and, once the relay has ended, how many new passes it
   *  still lacks; or null. */
  readonly trouble: () => string | null;
  /** Ends the relay, once the shared cache has been offered the passes it was not given. */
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
  // `fetch` takes no such option, and goes by the process's default.
  setDefaultAutoSelectFamilyAttemptTimeout(CONNECTED_WITHIN_MS);
  const token = randomUUID();
  const counts = { kept: 0, failures: 0, withheld: 0 };
  const fromMachine = new Set<string>();
  const fetched = new Set<string>();
  let inARow = 0;
  let waited = 0;
  /** The stretches of time in which an answer was overdue, apart from each other and in order. */
  const overdue: { from: number; to: number }[] = [];
  /** The new passes that wait to be given to the shared cache, those it failed to take, and who is giving. */
  const waiting = new Map<string, Uint8Array<ArrayBuffer>>();
  const failed = new Map<string, Uint8Array<ArrayBuffer>>();
  const givers = new Set<Promise<void>>();
  let ending = false;
  const end = new AbortController();
  let failure: string | null = null;

  const tooSlow = () => waited >= PATIENCE_MS;
  const leftAlone = () => inARow >= FAILURES_IN_A_ROW || counts.failures >= FAILURES || tooSlow();

  /** Adds a wait to `waited`, but for what of it other waits have counted. Waits come in the order they end. */
  function countWait(asked: number, answered: number): void {
    let from = asked + USUAL_MS;
    if (answered <= from) return;
    for (let last = overdue.at(-1); last !== undefined && last.to >= from; last = overdue.at(-1)) {
      from = Math.min(from, last.from);
      waited -= last.to - last.from;
      overdue.pop();
    }
    overdue.push({ from, to: answered });
    waited += answered - from;
  }

  /** What the shared cache answers, or null where it fails. */
  async function attempt<T>(act: () => Promise<T>): Promise<T | null> {
    try {
      const answer = await act();
      inARow = 0;
      return answer;
    } catch (error) {
      if (end.signal.aborted) return null;
      inARow += 1;
      counts.failures += 1;
      const { message, cause } = error instanceof Error ? error : { message: String(error), cause: undefined };
      const { code } = (cause ?? {}) as { code?: unknown };
      failure = code === undefined ? message : `${message}, ${String(code)}`;
      return null;
    }
  }

  async function find(hash: string): Promise<Uint8Array | null> {
    if (barred(hash)) return null;
    const own = await machine.read(hash);
    if (own !== null) {
      if (!fetched.has(hash)) fromMachine.add(hash);
      return own;
    }
    if (shared === null || leftAlone()) return null;
    const asked = now();
    const found = await attempt(() => shared.read(hash));
    countWait(asked, now());
    if (found !== null) await machine.keep(hash, found);
    return found;
  }

  async function keep(hash: string, body: Uint8Array<ArrayBuffer>): Promise<void> {
    if (barred(hash) || changed()) {
      counts.withheld += 1;
      return;
    }
    await machine.keep(hash, body);
    if (shared === null) return;
    waiting.set(hash, body);
    if (givers.size < GIVEN_AT_ONCE) startGiver(shared);
  }

  /** Gives the shared cache the passes that wait, one after another, until none does or it is left alone. */
  async function give(store: Store): Promise<void> {
    // Others take from the map and add to it meanwhile, which its iteration follows.
    for (const [hash, body] of waiting) {
      if (ending ? end.signal.aborted : leftAlone()) return;
      waiting.delete(hash);
      if ((await attempt(() => store.keep(hash, body, end.signal).then(() => true))) === true) counts.kept += 1;
      else failed.set(hash, body);
    }
  }

  function startGiver(store: Store): void {
    const giver = give(store).finally(() => givers.delete(giver));
    givers.add(giver);
  }

  /** Offers the shared cache every pass it lacks, until it has them, each was offered often enough or the time is up. */
  async function shareTheRest(store: Store): Promise<void> {
    ending = true;
    const timer = setTimeout(() => end.abort(), LAST_MS);
    for (let offer = 0; offer < LAST_OFFERS && !end.signal.aborted; offer++) {
      for (const [hash, body] of failed) waiting.set(hash, body);
      failed.clear();
      for (let n = Math.min(waiting.size, GIVEN_AT_ONCE - givers.size); n > 0; n--) startGiver(store);
      await Promise.all(givers);
    }
    clearTimeout(timer);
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
    trouble: () => {
      const lacks = ending ? waiting.size + failed.size : 0;
      const said = [
        failure,
        tooSlow() ? "it answered too slowly, and was left alone" : null,
        lacks > 0 ? `new passes it still lacks: ${lacks}` : null,
      ].filter((each) => each !== null);
      return said.length > 0 ? said.join("; ") : null;
    },
    stop: async () => {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      });
      if (shared !== null) await shareTheRest(shared);
    },
  };
}
