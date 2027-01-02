// The remote cache Turborepo is given: a server on this machine, for one run, and the only cache Turborepo uses. It
// looks in this machine's own passes and then in the shared cache, and it alone decides what is kept, before anything is
// written, so that no other run can ever take a pass that says nothing sure. Turborepo takes one token for a whole run,
// and a run outlasts GitHub's; and a cache that is down or slow must cost a run little but the tests it would have saved:
// after a minute of waiting for lookups that then failed, or some failures, it is asked nothing more until the run ends.
// An answer that came, however late, says nothing against it: a machine full of type checks takes every answer in late.
//
// All that a run is to do is looked up before it begins (`lookUp`), with patience: those lookups say whether something
// has to run. What is asked during the run only finds what others have passed since.
//
// Only lookups are waited for. A new pass is kept on this machine, Turborepo is answered, and the shared cache is given
// the pass beside the run. Turborepo itself would wait: its tasks once some twenty passes are on their way, and its end
// for every one; and after three answers in a row later than a minute it hands on nothing for half a minute, so those
// passes would be lost. What the shared cache was not given is offered to it at the end, and what fails then once again,
// for half a minute in all, or some two more where many passes wait; `trouble` tells how many passes it still lacks.
//
// Cloudflare's API refuses everything for up to five minutes once it was asked 1,200 times in five. So a write that it
// refuses for now waits as long as it asks and is made again, by fewer at once. Where that is longer than the run lasts,
// the passes it lacks are noted on this machine (owed.ts), and a later run offers them (`handUp`).

import { randomUUID } from "node:crypto";
import { createServer, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import { setTimeout as pause } from "node:timers/promises";
import { HASH, MOST_BYTES } from "./artifacts.ts";
import type { Owed } from "./owed.ts";
import { Busy, isAnyPass, isSuitePass, type Store, whyOf } from "./stores.ts";

/** The shared cache is left alone until the run ends after this many failures in a row, or this many in all, or once
 *  lookups that failed took this long together. */
const FAILURES_IN_A_ROW = 5;
const FAILURES = 20;
const PATIENCE_MS = 60_000;
/** How many passes are given to the shared cache at once: as many as `ci` looks up at once, which it answers quickly. */
const GIVEN_AT_ONCE = 16;
const LOOKED_UP_AT_ONCE = 16;
/** ... and how many while it refuses them for now. */
const GIVEN_WHILE_REFUSED = 2;
/** The pause after such a refusal that doesn't say how long it holds: the first, and the longest, as each doubles. It is
 *  the least for one that says so, too. */
const FIRST_PAUSE_MS = 1_000;
const LONGEST_PAUSE_MS = 30_000;
/** How long one timer waits at most: one of more than some 24 days would end at once. */
const TIMER_MS = 300_000;
/** How many of the passes that earlier runs left over one run offers. Each takes two requests of the 1,200 in five
 *  minutes that all machines share, and lookups need theirs. */
const HANDED_UP = 300;
/** For how long, at the end, it is offered the passes it lacks, and how often each. A token GitHub is slow to give may
 *  add its own time. */
const LAST_MS = 30_000;
const LAST_OFFERS = 2;
/** What is added to that for each pass that still waits, and at most, unless it was left alone. */
const LAST_EACH_MS = 200;
const LAST_MORE_MS = 120_000;

export type Relay = {
  /** Turborepo's own variables, that send it here. */
  readonly env: Readonly<Record<string, string>>;
  readonly counts: {
    readonly kept: number;
    readonly failures: number;
    readonly withheld: number;
    /** The passes of earlier runs that the shared cache has now. */
    readonly handedUp: number;
  };
  /** The hashes answered from this machine's own passes. */
  readonly fromMachine: ReadonlySet<string>;
  /** Looks up all that a run is to do before it begins, while the machine isn't loaded yet: the passes found are kept on
   *  this machine for the run to find. `asked` is the shared cache as it is asked for this (patience.ts). Answers the
   *  hashes that neither holds, and those for which no answer came. With `isAlone` nobody else makes these passes, and
   *  the shared cache isn't asked again for what it lacks. What isn't a pass by `isPass` is no answer. */
  readonly lookUp: (
    hashes: readonly string[],
    asked: Store | null,
    isAlone?: boolean,
    isPass?: (body: Uint8Array) => boolean,
  ) => Promise<{ readonly lacking: ReadonlySet<string>; readonly unanswered: ReadonlySet<string> }>;
  /** Keeps what the run itself has found to have passed, on code that whoever calls knows stood still, as any pass of the
   *  run: beside it, within the same bounds. Without `isShared` on this machine alone. */
  readonly give: (hash: string, body: Uint8Array<ArrayBuffer>, isShared?: boolean) => Promise<void>;
  /** Offers the shared cache, beside the run, what earlier runs on this machine noted that it lacks. */
  readonly handUp: () => Promise<void>;
  /** Why the shared cache last failed, whether its failures took too long and, once the relay has ended, how many new
   *  passes it still lacks; or null. */
  readonly trouble: () => string | null;
  /** Ends the relay, once the shared cache has been offered the passes it was not given, and notes those it still lacks. */
  readonly stop: () => Promise<void>;
};

/** What a run may use of the caches. */
export type Rules = {
  /** Whether a hash is of a test that must run each time: neither found nor kept. */
  readonly barred: (hash: string) => boolean;
  /** Whether something that the hash's task rests on has changed since the run began, so that its pass is kept nowhere. */
  readonly changed: (hash: string) => boolean;
};

export type More = {
  /** Where it is noted what the shared cache lacks at the end; nothing is where it is left out. */
  readonly owed?: Owed;
  /** Waits that long, or until `within` is aborted. */
  readonly wait?: (ms: number, within: AbortSignal) => Promise<void>;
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
  { owed, wait = (ms, signal) => pause(ms, undefined, { signal }).catch(() => {}) }: More = {},
): Promise<Relay> {
  const token = randomUUID();
  const counts = { kept: 0, failures: 0, withheld: 0, handedUp: 0 };
  const fromMachine = new Set<string>();
  const fetched = new Set<string>();
  /** The hashes that the shared cache isn't asked for again. */
  const lacking = new Set<string>();
  let inARow = 0;
  let waited = 0;
  /** The new passes that wait to be given to the shared cache, those it failed to take, and who is giving. */
  const waiting = new Map<string, Uint8Array<ArrayBuffer>>();
  const failed = new Map<string, Uint8Array<ArrayBuffer>>();
  const givers = new Set<Promise<void>>();
  let giving = 0;
  /** The passes of earlier runs among them, those left for a later one, and how many of all that are lacking are noted. */
  const earlier = new Set<string>();
  let forLater = 0;
  let noted = 0;
  let ending = false;
  const runs = new AbortController();
  const end = new AbortController();
  let endsAt = Number.POSITIVE_INFINITY;
  let failure: string | null = null;
  /** Whether the last that was heard of writes is a refusal for now, which, until when, and the pause after it. */
  let refusal: string | null = null;
  let refusedUntil = 0;
  let pauseMs = 0;

  const tooSlow = () => waited >= PATIENCE_MS;
  const leftAlone = () => inARow >= FAILURES_IN_A_ROW || counts.failures >= FAILURES || tooSlow();

  /** What the shared cache answers, or `failed` where it fails. */
  async function attempt<T>(act: () => Promise<T>, isWrite = false): Promise<T | "failed" | "refused"> {
    try {
      const answer = await act();
      inARow = 0;
      return answer;
    } catch (error) {
      if (end.signal.aborted) return "failed";
      const isForNow = isWrite && error instanceof Busy;
      if (isForNow) pauseFor(error);
      // That writes come too often says nothing against the cache.
      if (isForNow && error.isTooOften) return "refused";
      inARow += 1;
      counts.failures += 1;
      failure = whyOf(error);
      return isForNow ? "refused" : "failed";
    }
  }

  async function find(hash: string): Promise<Uint8Array | null> {
    if (barred(hash)) return null;
    const own = await machine.read(hash);
    if (own !== null) {
      if (!fetched.has(hash)) fromMachine.add(hash);
      return own;
    }
    if (shared === null || lacking.has(hash) || leftAlone()) return null;
    const asked = now();
    const found = await attempt(() => shared.read(hash));
    if (found === "failed" || found === "refused") {
      waited += now() - asked;
      return null;
    }
    if (found !== null) await machine.keep(hash, found);
    return found;
  }

  async function keep(hash: string, body: Uint8Array<ArrayBuffer>): Promise<void> {
    if (barred(hash) || changed(hash)) {
      counts.withheld += 1;
      return;
    }
    await give(hash, body);
  }

  async function give(hash: string, body: Uint8Array<ArrayBuffer>, isShared = true): Promise<void> {
    await machine.keep(hash, body);
    if (shared === null || !isShared) return;
    waiting.set(hash, body);
    startGivers(shared, 1);
  }

  /** Nothing is written until the refusal is over. Those refused side by side count as one. */
  function pauseFor({ message, forMs }: Busy): void {
    refusal = message;
    if (forMs === null && refusedUntil > now()) return;
    pauseMs = Math.min(Math.max(2 * pauseMs, FIRST_PAUSE_MS), LONGEST_PAUSE_MS);
    refusedUntil = Math.max(refusedUntil, now() + (forMs === null ? pauseMs : Math.max(forMs, FIRST_PAUSE_MS)));
  }

  /** Gives the shared cache the passes that wait, one after another, until none does, it is left alone, or it refuses
   *  them for longer than there is time. */
  async function handOn(store: Store): Promise<void> {
    giving += 1;
    try {
      while (waiting.size > 0) {
        if (refusal !== null && giving > GIVEN_WHILE_REFUSED) return;
        if (ending ? end.signal.aborted || refusedUntil > endsAt : leftAlone()) return;
        const left = refusedUntil - now();
        if (left > 0) {
          await wait(Math.min(left, TIMER_MS), ending ? end.signal : runs.signal);
          continue;
        }
        // The one that has waited longest.
        for (const [hash, body] of waiting) {
          waiting.delete(hash);
          await giveOne(store, hash, body);
          break;
        }
      }
    } finally {
      giving -= 1;
    }
  }

  async function giveOne(store: Store, hash: string, body: Uint8Array<ArrayBuffer>): Promise<void> {
    const answer = await attempt(() => store.keep(hash, body, end.signal), true);
    if (answer === "refused") waiting.set(hash, body);
    else if (answer === "failed") failed.set(hash, body);
    else {
      if (earlier.delete(hash)) counts.handedUp += 1;
      else counts.kept += 1;
      owed?.drop(hash);
      // One that was on its way before the refusal doesn't end it.
      if (refusal === null || refusedUntil > now()) return;
      refusal = null;
      pauseMs = 0;
      startGivers(store);
    }
  }

  /** Starts as many givers as there is work and room for, or `most`. */
  function startGivers(store: Store, most = waiting.size): void {
    const room = (refusal === null ? GIVEN_AT_ONCE : GIVEN_WHILE_REFUSED) - giving;
    for (let n = Math.min(most, room); n > 0; n--) {
      const giver = handOn(store).finally(() => givers.delete(giver));
      givers.add(giver);
    }
  }

  /** Offers the shared cache every pass it lacks, until it has them, each was offered often enough or the time is up, and
   *  notes what it lacks then. Each of those was kept by this relay, or by the one that noted it. */
  async function shareTheRest(store: Store): Promise<void> {
    const ms = LAST_MS + (leftAlone() ? 0 : Math.min(waiting.size * LAST_EACH_MS, LAST_MORE_MS));
    ending = true;
    endsAt = now() + ms;
    runs.abort();
    const timer = setTimeout(() => end.abort(), ms);
    for (let offer = 0; offer < LAST_OFFERS && !end.signal.aborted; offer++) {
      for (const [hash, body] of failed) waiting.set(hash, body);
      failed.clear();
      startGivers(store);
      while (givers.size > 0) await Promise.all(givers);
    }
    clearTimeout(timer);
    for (const [hash, body] of [...waiting, ...failed])
      if (earlier.has(hash) || (body.byteLength <= MOST_BYTES && owed?.add(hash))) noted += 1;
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
    give,
    handUp: async () => {
      if (shared === null || owed === undefined) return;
      const hashes = owed.all().filter((hash) => !barred(hash));
      forLater = Math.max(hashes.length - HANDED_UP, 0);
      for (const hash of hashes.slice(0, HANDED_UP)) {
        const body = await machine.read(hash);
        if (body === null || !isAnyPass(body)) owed.drop(hash);
        else if (!waiting.has(hash) && !failed.has(hash)) {
          earlier.add(hash);
          waiting.set(hash, new Uint8Array(body));
        }
      }
      startGivers(shared);
    },
    lookUp: async (hashes, asked, isAlone = false, isPass = isSuitePass) => {
      const [none, unanswered] = [new Set<string>(), new Set<string>()];
      const left = [...new Set(hashes)];
      const look = async (): Promise<void> => {
        for (let hash = left.shift(); hash !== undefined; hash = left.shift()) {
          if (barred(hash)) none.add(hash);
          else if (isPass((await machine.read(hash)) ?? new Uint8Array())) fromMachine.add(hash);
          else {
            const found = asked === null ? null : await asked.read(hash).catch(() => "failed" as const);
            if (found === null) {
              none.add(hash);
              if (isAlone) lacking.add(hash);
            } else if (found === "failed" || !isPass(found)) unanswered.add(hash);
            else {
              await machine.keep(hash, found);
              fetched.add(hash);
            }
          }
        }
      };
      await Promise.all(Array.from({ length: LOOKED_UP_AT_ONCE }, look));
      return { lacking: none, unanswered };
    },
    trouble: () => {
      const lacks = ending ? waiting.size + failed.size + forLater : 0;
      const said = [
        failure ?? (lacks > 0 ? refusal : null),
        tooSlow() ? "it left lookups unanswered for too long, and was left alone" : null,
        lacks > 0 ? `new passes it still lacks: ${lacks}` : null,
        noted + forLater > 0 ? `the next run here offers it ${noted + forLater} of them` : null,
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
