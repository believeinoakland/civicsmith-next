// How a question ends: by its member, or its last day judged by the clock; what is cleared then, and what a hold keeps.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { clearStanding, standingNews, standingQuestions, standingWatches, stopStanding } from "../../contract.ts";
import { asks, listed, newsOf, now, searchFor } from "./asks.ts";
import { at, DAY, DUES, everyRow, FEES, HOUR, id, MINUTE, SECOND, TIPS, tollId, world } from "./support.ts";

const team = searchFor("marina", { lanes: ["team"] });
/** When the last day given to a question here is over for the team. */
const OVER = Date.UTC(2026, 11, 25, 4);
const LAST = "2026-12-24";

export const Cases = casesObject({
  // canon:yzad1w — The member stops it at any time
  // canon:wa2jxe — Stop it any time
  "a question stopped is looked for no more, keeps what it told, and is never started again": async (state, env) => {
    const w = await world(state, env, { assistant: true });
    const asked = await asks(w, { ask: team, read: true });
    await w.note({ title: "The marina" });
    await w.pass(DAY);
    w.clock.advance(MINUTE);
    const stopped = await w.done("ann", stopStanding, { question: asked.question });
    assert.deepEqual(stopped.state, { state: "ended", at: at(w.clock.now()), by: "member" });
    assert.deepEqual(stopped.reading, { reads: "off" });
    assert.deepEqual(w.reader.closed, [asked.question]);
    await w.note({ title: "The marina, again" });
    await w.pass(3 * DAY);
    assert.deepEqual(await w.done("ann", stopStanding, { question: asked.question }), stopped);
    const news = await newsOf(w, asked.question);
    assert.deepEqual(
      news.map(({ read }) => read),
      [{ read: "no", why: "reading_ended" }],
    );
    assert.deepEqual(
      (await w.items("ann")).map(({ summary }) => summary.code),
      ["turned_up"],
    );
  },

  // canon:fpjnm3 — The member chooses how often to check and an end date (an end date is required)
  // canon:a54gxs — Choose how often to check, and until when
  "a last day holds by the clock, whichever consumer wakes first": async (state, env) => {
    const w = await world(state, env, { assistant: true });
    const asked = await asks(w, { ask: team, until: LAST, read: true });
    await w.pass(OVER - w.clock.now() - HOUR);
    const { look, state: stands } = await now(w, asked);
    assert.equal(look?.at, at(OVER - DAY), "its last day has its look");
    assert.deepEqual(stands, { state: "running", next: null });
    await w.note({ title: "The marina" });
    // Past the last day, and nothing has fired.
    w.clock.advance(HOUR);
    const ended = { state: "ended", at: at(OVER), by: "last_day" } as const;
    assert.deepEqual((await now(w, asked)).state, ended);
    assert.deepEqual(w.reader.closed, []);
    await w.settle();
    assert.deepEqual(w.reader.closed, [asked.question]);
    const settled = await now(w, asked);
    assert.deepEqual([settled.state, settled.look], [ended, look]);
    assert.deepEqual(await newsOf(w), []);
  },

  // canon:fpjnm3 — The member chooses how often to check and an end date (an end date is required)
  "a look or a handing over that the last day overtakes is not gone on with": async (state, env) => {
    const w = await world(state, env, { assistant: true });
    const tolls = searchFor("marina", { lanes: ["tolls"] });
    const long = await asks(w, { ask: tolls, until: LAST });
    const handed = await asks(w, { ask: team, until: LAST, read: true });
    await w.pass(OVER - DAY - w.clock.now() - SECOND);
    for (let n = 0; n < 5_000; n++) w.tolls.records.push({ record: tollId(n), text: "marina" });
    await w.note({ title: "The marina" });
    const { away } = w.standingStart;
    // The news is found, and then nobody can be asked to read it before the day is over.
    Object.assign(w.standingStart, {
      away: (member: never) => {
        w.here.asked.push("away");
        return away(member);
      },
      activeMember: () => w.here.asked.filter((one) => one === "away").length < 2,
    });
    w.clock.advance(SECOND);
    await w.fire();
    assert.equal(w.reader.read.length, 0);
    Object.assign(w.standingStart, { away, activeMember: () => true });
    assert.ok(everyRow(w).includes(tollId(1)), "the look is under way");
    assert.equal((await newsOf(w, handed.question))[0]?.read.read, "waiting");
    w.clock.advance(DAY);
    assert.deepEqual((await newsOf(w, handed.question))[0]?.read, { read: "no", why: "reading_ended" });
    const told = (await w.items("ann")).map(({ summary, raised }) => [summary.code, raised.at]);
    assert.deepEqual(told, [["turned_up", at(OVER)]]);
    await w.settle();
    assert.equal(w.reader.read.length, 0);
    assert.deepEqual(await newsOf(w, long.question), []);
    assert.ok(!everyRow(w).includes(tollId(1)), "what a look had found when it was dropped is known to nobody");
    assert.deepEqual(
      (await w.items("ann")).map(({ summary, raised }) => [summary.code, raised.at]),
      told,
    );
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
  "clearing removes all of a question, unless a hold covers it or cannot be asked of": async (state, env) => {
    const w = await world(state, env);
    const over = (project: typeof TIPS) => ({ kind: "project", item: project }) as const;
    const tips = await asks(w, { over: over(TIPS) });
    const record = await asks(w);
    const question = await asks(w, { over: { kind: "question", item: id(FEES) } });
    const clear = ({ question: one }: typeof tips) => w.refused("ann", clearStanding, { question: one });
    w.here.holds.set("whole", true).set(DUES, true);
    assert.equal(await clear(record), "hold_in_place");
    assert.equal(await clear(question), "hold_in_place");
    assert.equal(await clear(tips), "accepted", "a hold on another project does not cover it");
    assert.ok(!everyRow(w).includes(tips.question));
    w.here.holds.set("whole", null);
    assert.equal(await clear(record), "hold_unknown");
    assert.equal((await now(w, record)).state.state, "running", "what is refused ends nothing");
    w.here.holds.clear();
    assert.equal(await clear(record), "accepted");
    assert.equal(await clear(record), "standing_unknown");
    assert.deepEqual(await listed(w), [await now(w, question)]);
  },

  // canon:388sqf — A run's context kind must match the item it names
  "one who no longer sees a question's project is told nothing of any hold on it": async (state, env) => {
    const w = await world(state, env);
    const { question } = await asks(w, { over: { kind: "project", item: DUES } });
    w.here.projects.set("ann", [TIPS]);
    w.here.asked.length = 0;
    for (const held of [true, false, null]) {
      w.here.holds.set(DUES, held);
      assert.equal(await w.refused("ann", clearStanding, { question }), "context_absent");
    }
    assert.deepEqual(w.here.asked, [], "no hold was asked of");
    assert.equal((await w.done("ann", stopStanding, { question })).state.state, "ended");
  },

  // canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
  "what ended thirty days ago is cleared, and answers as one that never was though a hold keeps it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [free, held] = [
      await asks(w, { ask: team }),
      await asks(w, { ask: team, over: { kind: "project", item: TIPS } }),
    ];
    await w.note({ title: "The marina" });
    await w.pass(DAY);
    w.here.holds.set(TIPS, true);
    for (const { question } of [free, held]) await w.done("ann", stopStanding, { question });
    await w.pass(30 * DAY - MINUTE);
    assert.equal((await listed(w)).length, 2);
    await w.pass(MINUTE);
    assert.deepEqual([await listed(w), await newsOf(w), await w.items("ann")], [[], [], []]);
    for (const { question } of [free, held]) {
      assert.equal(await w.refused("ann", stopStanding, { question }), "standing_unknown");
      assert.equal(await w.refused("ann", clearStanding, { question }), "standing_unknown");
      const about = { question, after: null, limit: 5 };
      assert.equal(await w.refused("ann", standingNews, about), "standing_unknown");
    }
    assert.deepEqual(
      [free, held].map(({ question }) => everyRow(w).includes(question)),
      [false, true],
    );
    w.here.holds.clear();
    await w.pass(DAY);
    assert.equal(everyRow(w), "[]");
  },

  // canon:6qdt0r — Watch
  // canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
  "a question is linked, kept and stopped as its member's own act, and by no other call": async (state, env) => {
    const w = await world(state, env);
    const watches = standingWatches(w.standing);
    const { question } = await asks(w);
    const [ann, bo, bare] = [await w.as("ann"), await w.as("bo"), await w.as("bare")];
    assert.deepEqual(watches.read(ann, question), { member: "ann", until: "2027-01-31", ended: false });
    for (const ctx of [bo, await w.as("run"), await w.as("scheduler")]) assert.equal(watches.read(ctx, question), null);
    assert.deepEqual(await watches.keep(ann, question, "2027-03-31"), { ok: true, value: true });
    assert.equal(watches.read(ann, question)?.until, "2027-03-31");
    const code = async (made: Promise<{ readonly ok: boolean; readonly code?: string }>) => (await made).code;
    assert.equal(await code(watches.keep(ann, question, "2026-12-01")), "standing_day_refused");
    assert.equal(await code(watches.keep(bo, question, "2027-04-01")), "standing_unknown");
    assert.equal(await code(watches.keep(bare, question, "2027-04-01")), "not_a_session");
    assert.equal(await code(watches.stop(bare, question)), "not_a_session");
    assert.deepEqual(await watches.stop(ann, question), { ok: true, value: true });
    assert.equal(watches.read(ann, question)?.ended, true);
    assert.equal(await code(watches.keep(ann, question, "2027-04-01")), "standing_ended");
  },

  // canon:fpjnm3 — The member chooses how often to check and an end date (an end date is required)
  "more questions than one run of the upkeep takes are all settled and cleared, and are read a hundred at a time":
    async (state, env) => {
      const w = await world(state, env, { assistant: true });
      const made: string[] = [];
      const fifty = async (last: string) => {
        for (let n = 0; n < 50; n++) made.push((await asks(w, { ask: team, read: true, until: last })).question);
      };
      await fifty("2026-12-23");
      for (let n = 0; n < 5; n++) await asks(w, { ask: team, read: true, until: "2026-12-23" }, "bo");
      await w.pass(2 * DAY);
      assert.equal(new Set(w.reader.closed).size, 55);
      assert.equal(w.reader.closed.length, 55, "each is closed once");
      await fifty("2026-12-26");
      await w.pass(3 * DAY);
      await asks(w, { ask: team, until: "2026-12-29" });
      const all = { running: false, after: null, limit: 500 };
      const page = await w.done("ann", standingQuestions, all);
      assert.equal(page.items.length, 100);
      const rest = await w.done("ann", standingQuestions, { ...all, after: page.next });
      assert.deepEqual([rest.items.length, rest.next], [1, null]);
      await w.pass(40 * DAY);
      assert.equal(everyRow(w), "[]");
    },
});
