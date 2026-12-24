// The one timestamp of a sealed week: what is asked for, what counts as one, and when it is asked for again.
import assert from "node:assert/strict";
import type { AttestFailure } from "@civicsmith/intake-attestations";
import { sha256 } from "@civicsmith/kernel-grammar";
import { fire } from "@civicsmith/kernel-scheduler";
import { SEAL_TOKEN_BYTES } from "@civicsmith/slice-seal-format";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type Answering,
  create,
  DAY,
  HOUR,
  health,
  iso,
  MONDAY,
  mondayAfter,
  run,
  WEEK,
  type World,
  world,
} from "./support.ts";
import { tokenOver } from "./tokens.ts";

const W50 = "2026-W50";
const FAILURES: readonly AttestFailure[] = [
  "not_reached",
  "refused",
  "unreadable",
  "other_bytes",
  "other_request",
  "no_copy_named",
];

/** Asks once more under that way of answering, at the instant wanted, and returns how long it then waits. */
async function askedAgain(w: World, answering: Answering): Promise<number> {
  w.now.answering = answering;
  const before = w.now.asked.length;
  const { next, held } = await fire(w.scheduler);
  assert.equal(w.now.asked.length, before + 1);
  assert.deepEqual(held, []);
  assert.ok(next !== null, "it is asked again");
  const wait = Date.parse(next) - w.now.at;
  w.now.at = Date.parse(next);
  return wait;
}

export const Cases = casesObject({
  "a week whose timestamp is refused is asked for again, later at each failure and at most a day off, until one is given":
    async (state, env) => {
      const w = await world(state, env);
      create(w, "note");
      w.now.answering = "refused";
      await mondayAfter(w, 1);
      let waited = 0;
      for (let i = 0; i < 14; i++) {
        const why = FAILURES[i % FAILURES.length] ?? "refused";
        const wait = await askedAgain(w, why);
        assert.ok(wait > 0 && wait >= waited && wait <= DAY);
        waited = wait;
        assert.deepEqual(health(w), { unsealed: null, untimestamped: { week: W50, why }, leftOut: null });
      }
      assert.equal(waited, DAY);
      w.now.answering = "good";
      assert.equal((await run(w)).next, null);
      assert.equal(health(w).untimestamped, null);
      assert.equal(new Set(w.now.asked).size, 1, "always over the same statement");
      assert.match(w.now.asked[0] ?? "", /^civicsmith-weekly-seal\/1\nharbor-watch\n2026-W50\n[0-9a-f]{64}\n$/);
    },

  // canon:9xhdps — Every outbound fetch to another party's server is paced per host
  "a host held is not asked before the instant given, though it is days off": async (state, env) => {
    const w = await world(state, env);
    create(w, "note");
    await mondayAfter(w, 1);
    const until = w.now.at + 5 * DAY;
    w.now.answering = { heldUntil: until };
    assert.equal((await run(w)).next, iso(until));
    assert.deepEqual(health(w).untimestamped, { week: W50, why: "host_held" });
    w.now.answering = "good";
    w.now.at = until - 1_000;
    await fire(w.scheduler);
    assert.equal(w.now.asked.length, 1);
    w.now.at = until;
    await run(w);
    assert.equal(w.now.asked.length, 2);
    assert.equal(health(w).untimestamped, null);
  },

  "an instant already past does not leave the wake in the past": async (state, env) => {
    const w = await world(state, env);
    create(w, "note");
    await mondayAfter(w, 1);
    assert.ok((await askedAgain(w, { heldUntil: MONDAY })) > 0);
  },

  // canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
  "only a token over the week's statement that states an instant since the week ended counts": async (state, env) => {
    const w = await world(state, env);
    create(w, "note");
    await mondayAfter(w, 1);
    const unusable: readonly [string, (made: Uint8Array, now: number) => Uint8Array][] = [
      ["not a token", () => new Uint8Array([1, 2, 3])],
      ["nothing", () => new Uint8Array()],
      ["over other bytes", (_, now) => tokenOver(sha256("another week"), now)],
      ["stating no instant", (made) => tokenOver(sha256(made), null)],
      ["stating one before the week ended", (made) => tokenOver(sha256(made), MONDAY + WEEK - 1_000)],
      ["too long", (made, now) => tokenOver(sha256(made), now, SEAL_TOKEN_BYTES)],
    ];
    for (const [what, token] of unusable) {
      assert.ok((await askedAgain(w, { token })) > 0, what);
      assert.deepEqual(health(w).untimestamped, { week: W50, why: "timestamp_unusable" }, what);
    }
    w.now.answering = { token: (made) => tokenOver(sha256(made), MONDAY + WEEK) };
    await run(w);
    assert.equal(health(w).untimestamped, null);
  },

  "weeks without a timestamp are asked for the oldest first, and each gets its own": async (state, env) => {
    const w = await world(state, env);
    w.now.answering = "not_reached";
    for (const week of [0, 1, 2]) {
      w.now.at = MONDAY + week * WEEK + HOUR;
      create(w, "note");
    }
    await mondayAfter(w, 3);
    await run(w);
    assert.equal(w.now.asked.length, 1, "a refusal is the authorities', so no other week is asked for");
    w.now.answering = "good";
    w.now.at += DAY;
    await run(w);
    assert.deepEqual(
      w.now.asked.map((one) => one.split("\n")[2]),
      [W50, W50, "2026-W51", "2026-W52"],
    );
  },

  "a copy many weeks behind asks for ten in a run, and the next run goes on": async (state, env) => {
    const w = await world(state, env);
    for (let week = 0; week < 12; week++) {
      w.now.at = MONDAY + week * WEEK + HOUR;
      create(w, "note");
    }
    await mondayAfter(w, 12);
    const { held, next } = await fire(w.scheduler);
    assert.deepEqual([w.now.asked.length, held], [10, []]);
    assert.ok(next !== null && Date.parse(next) <= w.now.at + 60_000);
    await run(w);
    assert.equal(w.now.asked.length, 12);
    assert.equal(health(w).untimestamped, null);
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "two runs at once ask for one timestamp, and a run that died asking is taken up": async (state, env) => {
    const w = await world(state, env);
    create(w, "note");
    await mondayAfter(w, 1);
    let answer = () => {};
    w.now.answering = { after: new Promise<void>((resolve) => (answer = resolve)) };
    const first = fire(w.scheduler);
    for (let i = 0; i < 200 && w.now.asked.length === 0; i++) await scheduler.wait(5);
    assert.equal(w.now.asked.length, 1);
    // Another instance of the program over the same storage.
    const other = await world(state, env, w);
    w.now.at += 60_000;
    const { next, held } = await fire(other.scheduler);
    assert.equal(w.now.asked.length, 1);
    assert.deepEqual(held, []);
    assert.ok(next !== null && Date.parse(next) > w.now.at);
    // The first never comes back: once its claim has run out, the other asks.
    w.now.answering = "good";
    w.now.at = Date.parse(next);
    await run(other);
    assert.equal(w.now.asked.length, 2);
    assert.equal(health(other).untimestamped, null);
    // It comes back after all, and changes nothing.
    answer();
    await first;
    assert.equal(health(w).untimestamped, null);
    assert.equal((await run(w)).next, null);
  },
});
