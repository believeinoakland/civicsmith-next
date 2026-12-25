// What keeps every act from running and who sets it going again: the pause, a member who left; and what an act's history
// says of the turns that passed.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ActEntry,
  actHistory,
  actRunning,
  actSeen,
  actsInOrder,
  fetchingPause,
  fetchingPauses,
  noteTurn,
  pauseFetching,
  resumeFetching,
  type StandingAct,
  standingBehind,
  stopAct,
  takeOverAct,
} from "../../contract.ts";
import { at, DAY, every, HOUR, id, MINUTE, own, TIPS, value, WEEK, type World, world } from "./support.ts";

const history = async (w: World, act: string): Promise<readonly ActEntry[]> =>
  (await w.done("ann", actHistory, { act, after: null, limit: 50 })).items;
const did = async (w: World, act: string) => (await history(w, act)).map((one) => one.did);
const seen = async (w: World, act: string): Promise<StandingAct> =>
  actSeen(w.acts, await w.as("ann"), act) ?? assert.fail("the act is not seen");
/** How often an act's turn was taken. */
const taken = (w: World, act: string): number => w.turns.filter(([one]) => one === act).length;
/** A member looks there and then, as a package that fetches notes it. */
const look = async (w: World, act: StandingAct, by: string) =>
  w.did((tx) => noteTurn(w.holds[act.kind], tx, act, { turn: "taken", next: null, by: by as never }));

export const Cases = casesObject({
  // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
  // canon:4ser98 — Unattended fetching can be paused, and the due slate exported to run by hand
  // canon:sygewt — Every look is recorded, including one that found nothing
  "while paused no turn is taken, every answer says so, and each is due once afterward": async (state, env) => {
    const w = await world(state, env);
    const watch = await w.make("ann", "watch", { pace: every(7 * 24) });
    await w.settle();
    for (const [who, code] of [
      ["ann", "not_an_administrator"],
      ["run", "assistant_fenced"],
    ] as const)
      assert.equal(await w.refused(who, pauseFetching, { reason: null }), code);
    assert.deepEqual(fetchingPause(w.acts), { ok: true, value: null });
    assert.equal(await w.refused("ada", resumeFetching, {}), "fetching_stands");
    assert.equal(await w.refused("ada", pauseFetching, { reason: " " }), "reason_malformed");
    const long = await w.ask("ada", pauseFetching, { reason: "a".repeat(2001) });
    assert.deepEqual(!long.ok && [long.code, long.facts], [
      "reason_malformed",
      [
        { name: "size", value: 2001 },
        { name: "bound", value: 2000 },
      ],
    ]);
    const paused = await w.done("ada", pauseFetching, { reason: "The bill." });
    assert.deepEqual([paused.by, paused.reason], ["ada", "The bill."]);
    assert.equal(await w.refused("ada", pauseFetching, { reason: null }), "fetching_stands");
    assert.deepEqual(fetchingPause(w.acts), { ok: true, value: paused });
    const { act: request } = await w.make("ann", "request", { project: TIPS });
    await w.pass(3 * WEEK);
    assert.deepEqual(w.turns, [[watch.act, "ann"]]);
    const running = actRunning(w.acts, watch);
    assert.ok(!running.runs && running.why[0] === "fetching_paused");
    assert.deepEqual([running.due, running.overdue], [true, true]);
    const list = { kinds: ["watch", "request"], project: null, among: null, order: "turn", limit: 9 } as const;
    const listed = actsInOrder(w.acts, await w.as("ann"), { ...list, after: null }, ({ act }) => act);
    assert.deepEqual(listed, { ok: true, value: { items: [request, watch.act], next: null, paused } });

    // canon:5x3e2t — Check a source now
    // A member who looks meanwhile has the turns missed until then told, since the next is counted from that look.
    await look(w, watch, "ann");
    const missed = async () => (await history(w, watch.act)).filter((one) => one.did === "not_run");
    const [before] = await missed();
    assert.ok(before?.did === "not_run");
    assert.deepEqual([before.why, before.turns, before.by], [["fetching_paused"], 2, null]);
    await w.pass(2 * WEEK);
    const { resumed } = await w.done("ada", resumeFetching, {});
    await w.settle();
    assert.equal(taken(w, watch.act), 2, "due once, whatever turns it missed");
    const [entry, ...more] = await missed();
    assert.ok(entry?.did === "not_run");
    assert.deepEqual([entry.why, entry.turns, more], [["fetching_paused"], 1, [before]]);
    const pauses = await w.done("ann", fetchingPauses, { after: null, limit: 10 });
    assert.deepEqual(pauses.items, [{ paused, resumed: { by: "ada", at: resumed } }]);
    assert.equal(await w.refused("ann", fetchingPauses, { after: "x", limit: 10 }), "position_malformed");
    assert.equal(taken(w, request), 1);
  },
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  "an act whose member left pauses until another takes it over, and then presents as them": async (state, env) => {
    const w = await world(state, env);
    const { act: watch } = await w.make("bo", "watch", { project: TIPS, pace: every(7 * 24) });
    await w.settle();
    assert.equal(await w.refused("ann", takeOverAct, { act: watch }), "act_standing");
    assert.deepEqual(await standingBehind(w.acts, "watch")("bo" as never), [{ ref: watch, project: TIPS }]);
    assert.deepEqual(await standingBehind(w.acts, "sweep")("bo" as never), []);
    w.here.left.add("bo");
    await w.pass(3 * WEEK);
    assert.equal(taken(w, watch), 1);
    const paused = await seen(w, watch);
    const running = actRunning(w.acts, paused);
    assert.ok(!running.runs && running.why.includes("member_gone") && paused.behind.active === false);
    assert.equal(await w.refused("cy", takeOverAct, { act: watch }), "act_unknown");
    assert.equal(await w.refused("ada", takeOverAct, { act: watch }), "not_joined");
    const over = await w.done("ann", takeOverAct, { act: watch });
    assert.deepEqual([over.behind.member, over.behind.active], ["ann", true]);
    await w.settle();
    assert.deepEqual(w.turns.at(-1), [watch, "ann"]);
    assert.deepEqual(await did(w, watch), ["not_run", "taken_over", "made"]);
    const [entry] = await history(w, watch);
    assert.ok(entry?.did === "not_run" && entry.why.includes("member_gone") && entry.turns === 2);
  },
  // canon:wsngq2 — A ratified sweep keeps running after its ratifier stops being an owner, until it is changed or taken out of force
  "a member who comes back has their acts run again, and any member of its project takes a sweep over, ratifying nothing":
    async (state, env) => {
      const w = await world(state, env);
      const { act: watch } = await w.make("bo", "watch");
      w.here.left.add("bo");
      await w.pass(DAY);
      assert.equal(taken(w, watch), 0);
      w.here.left.delete("bo");
      await w.pass(DAY + MINUTE);
      assert.equal(taken(w, watch), 1);

      const sweep = await w.inForce();
      w.here.left.add("ann");
      const over = await w.done("bo", takeOverAct, { act: sweep.act });
      assert.equal(over.behind.member, "bo");
      w.here.left.delete("ann");
      assert.deepEqual(await did(w, sweep.act), ["taken_over", "ratified", "made"]);
      const now = await seen(w, sweep.act);
      assert.deepEqual([now.set, now.standing], [sweep.set, 1]);
    },
  "an act's history is read a page at a time, and its refusals are the usual ones": async (state, env) => {
    const w = await world(state, env);
    const { act: request } = await w.make("ann", "request", { project: TIPS });
    await w.done("ann", stopAct, { act: request, reason: "Enough." });
    const first = await w.done("bo", actHistory, { act: request, after: null, limit: 1 });
    assert.equal(first.items[0]?.did, "stopped");
    const rest = await w.done("bo", actHistory, { act: request, after: first.next, limit: 9 });
    assert.deepEqual([rest.items.map((one) => one.did), rest.next], [["made"], null]);
    assert.equal(await w.refused("bo", actHistory, { act: request, after: "?", limit: 1 }), "position_malformed");
    assert.equal(await w.refused("cy", actHistory, { act: request, after: null, limit: 1 }), "act_unknown");
    assert.equal(await w.refused("cy", stopAct, { act: request, reason: null }), "act_unknown");
    assert.equal(await w.refused("ann", stopAct, { act: id("SWEEP-1"), reason: null }), "act_unknown");
    const { act: other } = await w.make("ann", "request");
    assert.equal(await w.refused("ann", stopAct, { act: other, reason: " " }), "reason_malformed");
    // canon:m3nb22 — A count is a disclosure
    // A position met in one act tells no entry's number in another.
    await w.done("ann", stopAct, { act: other, reason: null });
    const { next } = await w.done("ann", actHistory, { act: other, after: null, limit: 1 });
    assert.ok(next !== null && next !== first.next);
    assert.equal(await w.refused("ann", actHistory, { act: request, after: next, limit: 1 }), "position_malformed");
  },
  // canon:sygewt — Every look is recorded, including one that found nothing
  "turns missed within a day are explained once the act runs again, whoever came back or took it over": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { act: request } = await w.make("bo", "request", { project: TIPS, pace: every(1) });
    await w.pass(2 * HOUR);
    w.here.left.add("bo");
    await w.pass(6 * HOUR);
    const fired = w.alarm();
    assert.ok(fired === null || fired > w.clock.now(), "nothing keeps the alarm firing meanwhile");
    w.here.left.delete("bo");
    await w.pass(DAY);
    const entries = (await history(w, request)).filter((one) => one.did === "not_run");
    assert.equal(entries.length, 1, JSON.stringify(entries));
    assert.ok(entries[0]?.did === "not_run");
    assert.deepEqual(entries[0].why, ["member_gone"]);

    w.here.left.add("bo");
    await w.pass(4 * HOUR);
    await w.done("ann", takeOverAct, { act: request });
    await w.settle();
    assert.deepEqual(await did(w, request), ["not_run", "taken_over", "not_run", "made"]);
  },
  // canon:sygewt — Every look is recorded, including one that found nothing
  "turns missed are told though the act's next turn was worked out anew, or it was stopped, before one was taken":
    async (state, env) => {
      const w = await world(state, env);
      const put = (act: StandingAct) =>
        w.did((tx) => noteTurn(w.holds[act.kind], tx, act, { turn: "put_off", next: at(w.clock.now() + 15 * MINUTE) }));
      const pace = (to: object) => (act: StandingAct) => w.keeps(act, { pace: JSON.stringify(to) });
      const stop = (act: StandingAct) => w.done("ann", stopAct, { act: act.act, reason: null });
      const cases = [
        ["put off", put],
        ["done", pace({ turns: "never", why: "done", ends: null })],
        ["slower", pace(every(30 * 24))],
        ["faster", pace(every(1))],
        ["stopped", stop],
      ] as const;
      const acts: StandingAct[] = [];
      for (const _ of cases) acts.push(await w.make("bo", "watch", { project: TIPS }));
      const ending = await w.make("bo", "watch", { project: TIPS, pace: every(24, at(w.clock.now() + 3 * DAY)) });
      const exact = await w.make("ann", "watch", { project: TIPS, pace: every(30 * 24) });
      await w.settle();
      w.here.left.add("bo");
      await w.pass(6 * DAY);
      w.here.left.delete("bo");
      const missed = async (act: string) =>
        (await history(w, act)).flatMap((one) =>
          one.did === "not_run" ? [[one.turns, one.why, one.from, one.until]] : [],
        );
      const [from, until] = [at(w.clock.now() - 5 * DAY), at(w.clock.now())];
      for (const [n, [, moved]] of cases.entries()) await moved(acts[n] ?? assert.fail());
      await w.pass(15 * MINUTE);
      for (const [n, [name]] of cases.entries()) {
        const act = acts[n] ?? assert.fail();
        await look(w, act, "bo");
        assert.deepEqual(await missed(act.act), [[5, ["member_gone"], from, until]], name);
      }
      // One whose last day passed meanwhile missed none after it.
      value(await w.go("ann", "watch", ending.act));
      assert.deepEqual(await missed(ending.act), [[2, ["member_gone"], from, at(Date.parse(from) + 2 * DAY)]]);
      assert.equal((await did(w, ending.act))[0], "set_going");

      // What a look finds may bring turns that lie before it: none of them passed.
      await w.done("ada", pauseFetching, { reason: null });
      w.clock.advance(Date.parse(actRunning(w.acts, exact).next ?? "") - w.clock.now());
      await w.keeps(exact, { pace: JSON.stringify(every(7 * 24)) });
      await look(w, exact, "ann");
      assert.deepEqual(await missed(exact.act), []);
    },
  // canon:sygewt — Every look is recorded, including one that found nothing
  "every reason for which turns passed is told, one that began after another ended and one that held in a pause too":
    async (state, env) => {
      const w = await world(state, env);
      const sweep = await w.inForce({ pace: every(1) });
      await w.settle();
      w.here.left.add("ann");
      await w.pass(3 * HOUR);
      w.here.standing.set(TIPS, "closed");
      w.here.left.delete("ann");
      await w.pass(3 * HOUR);
      await w.done("ada", pauseFetching, { reason: null });
      w.here.standing.set(TIPS, "deactivated");
      await w.pass(2 * HOUR);
      w.here.standing.clear();
      await w.pass(HOUR);
      await w.done("ada", resumeFetching, {});
      await w.settle();
      const [entry] = await history(w, sweep.act);
      assert.ok(entry?.did === "not_run");
      assert.equal(entry.turns, 8);
      const why = ["member_gone", "project_closed", "fetching_paused", "project_deactivated"];
      assert.deepEqual([...entry.why].sort(), why.sort());
    },
  // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
  "whether fetching is paused, where that cannot be read, stops it and is said": async (state, env) => {
    const w = await world(state, env);
    const watch = await w.make("ann", "watch");
    const { sql } = w.state.storage;
    sql.exec(`ALTER TABLE ${own("pause")} RENAME TO ${own("pause")}_away`);
    await w.pass(HOUR);
    assert.deepEqual(w.turns, []);
    assert.deepEqual(fetchingPause(w.acts), { ok: false, code: "pause_unread" });
    const running = actRunning(w.acts, watch);
    assert.ok(!running.runs && running.why.includes("pause_unread"));
    sql.exec(`ALTER TABLE ${own("pause")}_away RENAME TO ${own("pause")}`);
    await w.wake();
    await w.settle();
    assert.equal(taken(w, watch.act), 1);
  },
});
