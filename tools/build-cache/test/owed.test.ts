// What the shared cache refuses for now waits, is made again, and is handed up by a later run.

import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { MOST_BYTES } from "../src/artifacts.ts";
import { owedIn } from "../src/owed.ts";
import { startRelay } from "../src/relay.ts";
import { Busy, FILE_PASS, type Store, storeOf } from "../src/stores.ts";
import { begin, runnable, storeIn } from "./support.ts";

type Held = Map<string, Uint8Array<ArrayBuffer>>;
const FREE = { barred: () => false, changed: () => false };
const pass = () => new TextEncoder().encode(FILE_PASS);
const busy = (status: number, after?: string): Busy =>
  new Busy(new Response(null, { status, headers: after === undefined ? {} : { "retry-after": after } }));
const hashOf = (n: number): string => n.toString(16).padStart(16, "0");

/** A made-up clock, which a wait moves on and notes, and a folder of notes. */
function bench(t: TestContext) {
  const folder = mkdtempSync(join(tmpdir(), "build-cache-"));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const clock = { now: 0, waits: [] as number[] };
  const wait = async (ms: number): Promise<void> => {
    clock.waits.push(ms);
    clock.now += ms;
  };
  return { clock, now: () => clock.now, owed: owedIn(join(folder, "owed")), wait };
}

/** A shared cache that answers each write with the next of `refusals`, and takes it once there is none. */
function refusing(held: Held, refusals: (Error | null)[]): Store {
  return {
    ...storeIn(held),
    keep: async (hash, body) => {
      const refusal = refusals.shift() ?? null;
      if (refusal !== null) throw refusal;
      held.set(hash, body);
    },
  };
}

test("only Cloudflare's API says that a refusal is for now, and for how long where the answer does", async () => {
  const refusalOf = async (env: Record<string, string>, answer: () => Response): Promise<unknown> => {
    const token = `x.${Buffer.from(JSON.stringify({ exp: 9_999_999_999 })).toString("base64url")}.x`;
    const send = (async (url: string) =>
      url.startsWith("https://github.example/") ? Response.json({ value: token }) : answer()) as typeof fetch;
    return (storeOf(env, send) as Store).keep(hashOf(1), pass()).catch((error: unknown) => error);
  };
  const answer = (status: number, after?: string) => () =>
    new Response(null, { status, headers: after === undefined ? {} : { "retry-after": after } });
  const machine = { CLOUDFLARE_ACCOUNT_ID: "a1" };
  for (const [status, after, forMs] of [
    [429, "127", 127_000],
    [429, undefined, null],
    [503, "Sat, 02 Jan 2027 12:00:00 GMT", null],
  ] as const) {
    const refusal = await refusalOf(machine, answer(status, after));
    assert.ok(refusal instanceof Busy);
    assert.deepEqual(
      [refusal.message, refusal.isTooOften, refusal.forMs],
      [`it answered ${status}`, status === 429, forMs],
    );
  }
  assert.equal((await refusalOf(machine, answer(403))) instanceof Busy, false);
  const ci = {
    GITHUB_ACTIONS: "true",
    ACTIONS_ID_TOKEN_REQUEST_URL: "https://github.example/token?x=1",
    ACTIONS_ID_TOKEN_REQUEST_TOKEN: "ask",
  };
  const refusal = await refusalOf(ci, answer(429, "127"));
  assert.ok(refusal instanceof Error && !(refusal instanceof Busy));
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a write refused for now waits as long as it is asked to, or ever longer, and only a fault counts against the cache", async (t) => {
  const { clock, now, owed, wait } = bench(t);
  const held: Held = new Map();
  const refusals = [busy(429, "7"), busy(429, "0"), busy(429), busy(503), null];
  const relay = await startRelay(storeIn(new Map()), refusing(held, refusals), FREE, now, { owed, wait });
  await relay.give(hashOf(1), pass());
  await relay.stop();
  assert.deepEqual(clock.waits, [7_000, 1_000, 4_000, 8_000]);
  assert.deepEqual([...held.keys()], [hashOf(1)]);
  assert.deepEqual(relay.counts, { kept: 1, failures: 1, withheld: 0, handedUp: 0 });
  assert.deepEqual(owed.all(), []);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("while it refuses, two are given at once and no more, and sixteen again once it has taken one", async (t) => {
  const { clock, now, owed } = bench(t);
  const held: Held = new Map();
  let [under, most, resumed] = [0, 0, 0];
  let isOver = false;
  const shared: Store = {
    ...storeIn(held),
    keep: async (hash, body) => {
      under += 1;
      most = Math.max(most, under);
      await new Promise((done) => setImmediate(done));
      if (isOver && held.size === 0) resumed = under;
      under -= 1;
      if (!isOver) throw busy(429, "5");
      held.set(hash, body);
    },
  };
  const waiting: (() => void)[] = [];
  const wait = (): Promise<void> => new Promise((done) => waiting.push(done));
  const relay = await startRelay(storeIn(new Map()), shared, FREE, now, { owed, wait });
  for (let n = 0; n < 40; n++) await relay.give(hashOf(n), pass());
  while (waiting.length < 2) await new Promise((done) => setImmediate(done));
  for (let n = 0; n < 5; n++) await new Promise((done) => setImmediate(done));
  assert.deepEqual([waiting.length, most, held.size], [2, 16, 0]);
  [isOver, most, clock.now] = [true, 0, 5_000];
  for (const go of waiting) go();
  while (held.size < 40) await new Promise((done) => setImmediate(done));
  await relay.stop();
  assert.deepEqual([resumed, most], [2, 16]);
  assert.deepEqual([relay.counts.kept, relay.counts.failures, relay.trouble()], [40, 0, null]);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("only what a run kept is noted, and only a pass under its own hash is handed up by a later one", async (t) => {
  const { now, owed } = bench(t);
  const [machine, held]: [Held, Held] = [new Map(), new Map()];
  const [mine, large, gone, noPass, barred, changed] = [1, 2, 3, 4, 8, 9].map(hashOf) as [
    string,
    string,
    string,
    string,
    string,
    string,
  ];
  const rules = { barred: (hash: string) => hash === barred, changed: (hash: string) => hash === changed };
  // It asks for five minutes, and the run's end doesn't wait for them.
  const wait = (_: number, within: AbortSignal): Promise<void> =>
    new Promise((done) => within.addEventListener("abort", () => done()));
  const refusals = Array.from({ length: 9 }, () => busy(429, "300"));
  const first = await startRelay(storeIn(machine), refusing(held, refusals), rules, now, { owed, wait });
  const headers = { authorization: `Bearer ${first.env.TURBO_TOKEN}` };
  for (const hash of [barred, changed])
    await fetch(`${first.env.TURBO_API}/v8/artifacts/${hash}`, { method: "PUT", headers, body: FILE_PASS });
  await first.give(mine, pass());
  await first.give(large, new Uint8Array(MOST_BYTES + 1));
  await first.stop();
  assert.deepEqual([owed.all(), held.size], [[mine], 0]);
  assert.equal(first.trouble(), "it answered 429; new passes it still lacks: 2; the next run here offers it 1 of them");

  machine.set(noPass, new TextEncoder().encode("<html>"));
  for (const hash of [gone, noPass, barred]) owed.add(hash);
  const second = await startRelay(storeIn(machine), storeIn(held), rules, now, { owed, wait });
  await second.handUp();
  await second.stop();
  assert.deepEqual([[...held.keys()], owed.all()], [[mine], [barred]]);
  assert.deepEqual([second.counts.kept, second.counts.handedUp, second.trouble()], [0, 1, null]);
});

/** Runs the command on a worker's machine whose shared cache lacks everything and answers each write with `status`. */
async function run(t: TestContext, root: string, status: number, ...args: string[]) {
  const record = `--import=data:text/javascript,${encodeURIComponent(`
    import { writeSync } from "node:fs";
    process.env.CLOUDFLARE_ACCOUNT_ID = "a";
    globalThis.fetch = async (url, { method = "GET" } = {}) => {
      if (method === "GET") return new Response(null, { status: 404 });
      writeSync(1, "put\\n");
      return new Response(null, { status: ${status}, headers: { "retry-after": "300" } });
    };`)}`;
  const { ended, said } = begin(t, root, [record, join(root, "tools/build-cache/src/cli.ts"), ...args]);
  assert.equal(await ended, 0, said());
  return said();
}

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("passes that the cache refused are handed up by a second check, which runs nothing, and every command till then says that they wait", async (t) => {
  const root = runnable(t);
  const notes = join(root, ".turbo/owed");
  const refused = await run(t, root, 429, "check", "x/low");
  const count = Number(refused.match(/new passes it still lacks: (\d+); the next run here offers it \1 of them/)?.[1]);
  assert.ok(count > 0, refused);
  const noted = readdirSync(notes);
  assert.equal(noted.length, count);
  const still = await run(t, root, 429, "once", "packages/x/low/test/low.test.ts");
  assert.match(still, new RegExp(`the next run here offers it ${count} of them`));
  assert.deepEqual(readdirSync(notes), noted);

  const taken = await run(t, root, 200, "check", "x/low");
  assert.match(taken, new RegExp(`${count} passes of earlier runs here that it had lacked, handed up now`));
  assert.doesNotMatch(taken, /[1-9] ran|still lacks/);
  assert.equal(taken.match(/^put$/gm)?.length, count);
  assert.deepEqual(readdirSync(notes), []);
});
