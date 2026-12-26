// The interests that projects have stated, and the order in which more than a firing's work is done.
import assert from "node:assert/strict";
import { documentsAt } from "@civicsmith/intake-capture";
import { judgeOrder, keepBrowser, readPublicAddress } from "@civicsmith/intake-fetch";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { pauseFetching, resumeFetching } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  followReadings,
  type InterestRead,
  type InterestSource,
  interestRowsOf,
  interestTurns,
  readingsSettledAfter,
  registerFollowOrder,
  registerInterestSource,
  runningOf,
  type StatedInterest,
} from "../../contract.ts";
import {
  actor,
  at,
  captured,
  DAY,
  follow,
  HOUR,
  MINE,
  registerOf,
  SCHEDULER,
  START,
  TIPS,
  type World,
  world,
} from "./world.ts";

const interest = (n: number) => `RINT-2026-${String(n).padStart(16, "0")}` as Id<string>;
const stated = (n: number, over: Partial<StatedInterest> = {}): StatedInterest => ({
  interest: interest(n),
  project: TIPS,
  behind: { member: actor("bo"), since: at(START), active: true },
  every: "weekly",
  until: null,
  ...over,
});
const FILE = "https://filings.example.org/2026.csv";

/** A world with stated interests, which a test changes; what each reading comes to, in turn; and what was read when. */
async function begun(state: DurableObjectState, env: Parameters<typeof world>[1]) {
  const w = world(state, env);
  w.fill();
  for (const who of ["ann", "bo"]) keepBrowser(w.fetching, await w.as(who));
  const held = new Map<string, StatedInterest>();
  const comes: (InterestRead | Error)[] = [];
  const read: string[] = [];
  const counted: string[] = [];
  const source: InterestSource = {
    standing: (after, limit) =>
      [...held.values()]
        .sort((a, b) => (a.interest < b.interest ? -1 : 1))
        .filter((one) => after === null || one.interest > after)
        .slice(0, limit),
    read: async (_ctx, id, since) => {
      read.push(id);
      counted.push(since);
      const came = comes.shift() ?? { came: "unchanged" };
      if (came instanceof Error) throw came;
      return came;
    },
    covers: (_id, address, reached) => address === FILE && reached === "asked",
    rowsOf: followReadings,
  };
  assert.equal(interestRowsOf(w.readings), null);
  assert.equal(registerInterestSource(w.readings, source).ok, true);
  assert.deepEqual(registerInterestSource(w.readings, source), { ok: false, code: "slot_filled" });
  assert.equal(interestRowsOf(w.readings), followReadings);
  /** States an interest, and has the alarm set, as the package that keeps them does. */
  const state_ = (one: StatedInterest) => held.set(one.interest, one);
  return { w, held, comes, read, counted, state: state_, turns: interestTurns(w.readings) };
}
const ordered = async (w: World, who: string, act: Id<string>, address: string): Promise<string> => {
  const read = readPublicAddress(address);
  if (!read.ok) return read.code;
  const directedBy = { directed: "act", kind: "follow", act } as const;
  const judged = judgeOrder(w.fetching, await w.as(who), { address: read.value, directedBy, signIn: null });
  return judged.ok ? "may" : judged.code;
};

export const Cases = casesObject({
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "a stated interest is read once a week by whoever keeps it, and what that found is told to its project": async (
    state,
    env,
  ) => {
    const { w, comes, read, state: states, turns } = await begun(state, env);
    states(stated(1));
    const rows = { added: 2, changed: 0, gone: 1, notFound: 3 };
    comes.push({ came: "going_on" }, { came: "going_on" }, { came: "read", reading: "R-1", rows });
    // One that goes on is asked of again a while later, not firing after firing.
    await w.settle();
    assert.deepEqual([read.length, turns(interest(1)).runs], [1, true]);
    for (const times of [2, 3]) {
      w.clock.advance(60_000);
      await w.settle();
      assert.equal(read.length, times);
    }
    // Its week counts from when the reading began.
    assert.deepEqual(turns(interest(1)), { next: at(START + 7 * DAY), runs: true });
    w.clock.advance(6 * DAY);
    await w.settle();
    assert.equal(read.length, 3);
    comes.push(
      { came: "unchanged" },
      { came: "read", reading: "R-3", rows: { added: 0, changed: 0, gone: 0, notFound: 0 } },
      { came: "cut" },
    );
    for (const times of [4, 5, 6]) {
      w.clock.advance(7 * DAY);
      await w.settle();
      assert.equal(read.length, times);
    }
    const told = async (who: string) => readingsSettledAfter(w.readings, await w.as(who), null, null, 9).settled;
    const [found, ...others] = await told("bo");
    assert.deepEqual(others, []);
    assert.deepEqual([found?.of, found?.project, found?.reading], [interest(1), TIPS, "R-1"]);
    assert.deepEqual(found?.found, [{ found: "rows", rows: { added: 2, changed: 0, removed: 1, undetermined: 3 } }]);
    assert.deepEqual(await told("dee"), []);
  },

  // canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
  // canon:rsmtt6 — The instance fetches only what the record's own state authorizes
  "an interest that isn't read says why, and only one that stands directs a fetch, of what it is read at": async (
    state,
    env,
  ) => {
    const { w, held, read, state: states, turns } = await begun(state, env);
    const one = interest(5);
    states(stated(3));
    states(stated(5, { until: "2026-12-31" }));
    await w.settle();
    assert.deepEqual([read, await ordered(w, SCHEDULER, one, FILE)], [[interest(3), one], "may"]);
    assert.notEqual(await ordered(w, SCHEDULER, one, "https://filings.example.org/2025.csv"), "may");
    // In a member's own call it presents as them, where they see its project.
    assert.deepEqual(
      [await ordered(w, "ann", one, FILE), await ordered(w, "dee", one, FILE)],
      ["may", "act_not_in_force"],
    );
    // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
    const why = () => {
      const turn = turns(one);
      return turn.runs ? [] : [...turn.why];
    };
    await w.done("ann", pauseFetching, { reason: null });
    states(stated(5, { behind: { ...stated(5).behind, active: null } }));
    const project = w.here.projects.get(TIPS) ?? assert.fail();
    project.active = false;
    assert.deepEqual(why(), ["fetching_paused", "member_gone", "project_deactivated"]);
    assert.equal(await ordered(w, SCHEDULER, one, FILE), "act_not_in_force");
    await w.done("ann", resumeFetching, {});
    project.active = true;
    // One read at closed addresses alone is read no more.
    await captured(w, FILE, "id,name");
    const [document] = documentsAt(w.capturing, FILE);
    const ground = { ground: "unlawful_to_hold" };
    await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." } as never);
    states(stated(5, { addresses: [FILE, "https://filings.example.org/open.csv"] }));
    assert.deepEqual(why(), []);
    states(stated(5, { addresses: [FILE] }));
    assert.deepEqual(why(), ["address_closed"]);
    // No turn comes after its last day, and one that is stated no longer has ended.
    states(stated(5, { until: "2026-12-25" }));
    assert.deepEqual(turns(one), { next: null, runs: true });
    held.delete(one);
    assert.deepEqual(turns(one), { next: null, runs: false, why: ["ended"] });
    assert.equal(await ordered(w, "bo", one, FILE), "act_not_in_force");
  },

  // canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
  "a reading of an interest that throws is tried again, and keeps nothing else from being read": async (state, env) => {
    const { w, comes, read, counted, state: states } = await begun(state, env);
    states(stated(1));
    comes.push(new Error("the register can't be opened"));
    w.here.pages.set(`https://records.example.org/${follow(1)}`, { body: "The register." });
    w.moves("made", registerOf(follow(1)));
    await w.settle();
    assert.deepEqual([read.length, runningOf(w.readings, [follow(1)])[0]?.due], [1, false]);
    w.clock.advance(HOUR);
    await w.settle();
    assert.equal(read.length, 2);
    // It is the same reading that is asked for, so that one that ended unheard is answered again.
    assert.equal(counted[1], counted[0]);
    w.clock.advance(DAY / 2);
    await w.settle();
    assert.equal(read.length, 2);
  },

  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  "more than a firing's work is ordered by how long it waited past its cadence, then by what it serves": async (
    state,
    env,
  ) => {
    const { w, comes, read, state: states } = await begun(state, env);
    const serves = new Map<string, "objective_gap" | "aspiration">([
      ["the third", "aspiration"],
      [interest(1), "objective_gap"],
    ]);
    const weighed: unknown[] = [];
    const order: Parameters<typeof registerFollowOrder>[1] = (asked) => {
      weighed.push(asked);
      return serves.get(asked.over ?? asked.followed) ?? null;
    };
    assert.equal(registerFollowOrder(w.readings, order).ok, true);
    assert.deepEqual(registerFollowOrder(w.readings, order), { ok: false, code: "slot_filled" });
    const ids = Array.from({ length: 14 }, (_, i) => follow(i + 1));
    // A host for each: one host's pace, whose gaps are drawn, would end a batch where they came out short.
    const address = (n: number) => `https://records.of-${n}.example.org/${follow(n)}`;
    for (let n = 1; n <= ids.length; n += 1) w.here.pages.set(address(n), { body: "The register." });
    // The first has waited longer than a day, the others an hour less for each.
    w.moves("made", registerOf(follow(1), { reads: { of: "register", address: address(1), about: null } }));
    w.clock.advance(2 * HOUR);
    for (let n = 2; n <= ids.length; n += 1) {
      const about = n === 13 ? ({ of: "entity", id: "the third" } as const) : null;
      w.moves("made", registerOf(follow(n), { project: MINE, reads: { of: "register", address: address(n), about } }));
      w.clock.advance(HOUR);
    }
    w.clock.advance(DAY + HOUR - 14 * HOUR);
    states(stated(1));
    let asked: string[] = [];
    w.here.asking = (at_) => void asked.push(at_);
    const ofRecords = () => asked.filter((each) => each.startsWith("https://records."));
    // At the least gap a host's allowance runs out before all are asked, and what is left waits for it to fill again.
    w.pace.drawn = 0;
    const allAsked = async () => {
      asked = [];
      await w.settle();
      assert.ok(ofRecords().length < ids.length);
      for (let i = 0; i < 60 && ofRecords().length < ids.length; i += 1) {
        w.clock.advance(1000);
        await w.settle();
      }
    };
    await allAsked();
    assert.deepEqual(ofRecords(), [1, 13, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14].map(address));
    assert.deepEqual(read, [interest(1)]);
    assert.deepEqual(weighed[0], { followed: follow(2), project: MINE, over: null });
    // What goes on and was kept waiting longer than its own cadence goes before what came due a moment ago.
    comes.push({ came: "going_on" });
    w.clock.advance(7 * DAY);
    await allAsked();
    assert.equal(ofRecords().length, ids.length);
    await w.done("ann", pauseFetching, { reason: null });
    w.clock.advance(8 * DAY);
    for (const n of [...ids.keys()]) w.moves("stopped", registerOf(follow(n + 1), { stands: "stopped" }));
    for (const n of [...ids.keys()])
      w.moves(
        "set_going",
        registerOf(follow(n + 1), { reads: { of: "register", address: address(n + 1), about: null } }),
      );
    asked = [];
    w.here.asking = (at_) => void asked.push(`${at_} ${read.length}`);
    const before = read.length;
    await w.done("ann", resumeFetching, {});
    await w.settle();
    assert.equal(asked.find((each) => each.startsWith("https://records."))?.split(" ")[1], String(before + 1));
  },
});
