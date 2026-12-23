// What a purge leaves of steps, what a copy put back works out again, how starting is refused, and the steps lane of
// the timeline.
import assert from "node:assert/strict";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerAuthority } from "@civicsmith/slice-looks";
import { createEntity } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { DAY, id, MINUTE, TIPS, type World, world } from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const FEES = "Who set the dock fees?";
const address = { kind: "address", address: "https://city.example.org/lease" } as const;
const bundle = (one: string) => ({ form: "bundle", bundle: id(one) }) as const;
const full = async (w: World, step: string, question: string | null) => {
  if (question !== null)
    await w.done("ann", C.judgeOutcome, { step, question, outcome: "helped", note: "It told of the vote.", was: null });
  await w.look(step, { subject: { kind: "described", words: "the ledger" }, note: "At the counter." });
  await w.done("ann", C.setStepDay, { step, day: "2026-12-30", why: "The Board meets.", was: null });
  await w.done("ann", C.addStepCost, { step, amount: "3", currency: "USD", what: "A copy." });
  await w.done("ann", C.setStepWait, { step, awaited: { on: "day", day: "2026-12-29" }, project: TIPS });
  await w.done("bo", C.remindMeOfStep, { step, on: "2026-12-29" });
};

export const Cases = casesObject({
  // canon:a19qth — Purge clears declared tables only, and names the store it clears
  "a purge of a project clears the steps placed in it, and one on questions names it no more": async (state, env) => {
    const w = await world(state, env);
    const question = await w.open(LEASE);
    const placed = await w.plan("Hold the intake interview", { place: { on: "project", project: TIPS }, start: true });
    const taken = await w.plan("Walk the harbor", { place: { on: "questions", questions: [question] }, project: TIPS });
    await full(w, placed, null);
    await w.done("ann", C.setStepWait, { step: taken, awaited: { on: "step", step: placed }, project: TIPS });
    await w.done("ann", C.setStepWait, { step: taken, awaited: { on: "day", day: "2026-12-29" }, project: TIPS });
    assert.equal((await w.shown(taken)).takenIn, TIPS);
    await w.cleared(bundle(TIPS));
    assert.deepEqual(w.held(placed), {});
    assert.equal(await w.refused("ann", C.readStep, { step: placed }), "step_unknown");
    const shown = await w.shown(taken);
    assert.deepEqual([shown.takenIn, shown.waits.map((one) => [one.awaited.on, one.setIn])], [null, [["day", null]]]);
    await w.settle();
    assert.equal((await w.shown(taken)).state, "planned");
  },

  // canon:a19qth — Purge clears declared tables only, and names the store it clears
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a purge of a question clears what names it, and a step left with none goes whole": async (state, env) => {
    const w = await world(state, env);
    const [lease, fees] = [await w.open(LEASE), await w.open(FEES)];
    const both = { on: "questions", questions: [lease, fees] } as const;
    const step = await w.plan("Read the minutes", { place: both, start: true });
    await full(w, step, lease);
    await w.done("ann", C.judgeOutcome, { step, question: fees, outcome: "dead_end", note: null, was: null });
    await w.cleared(bundle(lease));
    const shown = await w.shown(step, "dee");
    assert.deepEqual([shown.place, shown.outcomes.length], [{ on: "questions", questions: [fees] }, 1]);
    assert.ok(!(await w.history(step)).some((one) => one.question === lease));
    assert.deepEqual(w.keeps("It told of the vote"), []);
    await w.settle();
    assert.equal((await w.shown(step)).state, "under_way");

    await w.cleared(bundle(fees));
    assert.equal(await w.refused("ann", C.readStep, { step }), "step_unknown");
    assert.ok(Object.keys(w.held(step)).length > 1);
    await w.settle();
    assert.deepEqual(Object.keys(w.held(step)), ["changed"]);
    const last = C.stepsChangedAfter(w.steps, null, 500).changes.at(-1);
    assert.deepEqual([last?.step, last?.did, last?.by, last?.questions], [step, "deleted", null, []]);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy put back reads the log's feed again, and brings each find once": async (state, env) => {
    const w = await world(state, env);
    const step = await w.plan("Look for the contract", {
      place: { on: "questions", questions: [await w.open(LEASE)] },
      start: true,
    });
    await w.look(step, { subject: address });
    await w.settle();
    w.clock.advance(MINUTE);
    await w.fetched("bo", address.address, "The lease, signed.");
    await w.settle();
    const { sql } = state.storage;
    for (const { name } of C.STEPS_PACKAGE.tables.filter((table) => table.exportClass === "never")) {
      const [table] = sql.exec("SELECT name FROM sqlite_master WHERE name LIKE ?", `%slice_steps__${name}`).toArray();
      sql.exec(`DELETE FROM "${table?.name}"`);
    }
    w.clock.advance(MINUTE);
    await w.settle();
    assert.equal((await w.looked(step))[0]?.later?.state, "present");
    assert.equal((await w.history(step)).filter((one) => one.did === "found_later").length, 1);
    await w.done("ann", C.endStep, { step, note: null });
    assert.equal(C.stepsChangedAfter(w.steps, null, 10).changes[0]?.did, "ended");
  },

  "starting is refused with the package that would not register it, and its code": async (state, env) => {
    const refusal = async (first: (start: C.StepsStart) => void): Promise<unknown> => {
      let caught: unknown = null;
      await world(state, env, {
        first: (start) => {
          first(start);
          caught = C.startSteps(start);
          throw new Error("refused");
        },
      }).catch(() => undefined);
      return caught;
    };
    assert.deepEqual(await refusal((start) => void registerAuthority(start.looks, "step", () => true)), {
      ok: false,
      code: "registration_refused",
      package: "slice/looks",
      packageCode: "authority_registered",
    });
  },

  "a consumer's name held by another refuses the start": async (state, env) => {
    let caught: unknown = null;
    await world(state, env, {
      first: (start) => {
        const idle = { phase: 1 as never, holdsItself: false, wake: () => null, due: () => null };
        registerConsumer(start.scheduler, { ...idle, name: "steps-looks", run: async () => ({ endedRows: false }) });
        caught = C.startSteps(start);
        throw new Error("refused");
      },
    }).catch(() => undefined);
    assert.deepEqual(caught, {
      ok: false,
      code: "registration_refused",
      package: "kernel/scheduler",
      packageCode: "consumer_name_taken",
    });
  },

  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  "looks go to the log by what their step serves, and what waits longest first": async (state, env) => {
    const w = await world(state, env);
    const [lease, fees] = [await w.open(LEASE), await w.open(FEES)];
    const order = (question: string) => (question === fees ? "objective_gap" : null) as never;
    assert.ok(C.registerStepOrder(w.steps, order).ok);
    assert.deepEqual(C.registerStepOrder(w.steps, order), { ok: false, code: "step_order_registered" });
    const [first, second] = [
      await w.plan("Read the minutes", { place: { on: "questions", questions: [lease] }, start: true }),
      await w.plan("Walk the harbor", { place: { on: "questions", questions: [fees] }, start: true }),
    ];
    for (const step of [first, second]) await w.look(step, { subject: address });
    await w.settle();
    const places = (step: string) =>
      state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_looks%_look'")
        .toArray()
        .flatMap(({ name }) => state.storage.sql.exec(`SELECT write_order AS n, authority FROM "${name}"`).toArray())
        .flatMap((row) => (String(row.authority).includes(step) ? [Number(row.n)] : []));
    assert.ok((places(second)[0] ?? 0) < (places(first)[0] ?? 0));
  },

  // canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
  "the timeline tells when steps on questions about an entity began and ended, under the call's sight": async (
    state,
    env,
  ) => {
    const w = await world(state, env, {});
    const { entity } = await w.done("ann", createEntity, { kind: "body", label: "Harbor Board", aliases: [] } as never);
    const question = await w.open(LEASE, { about: [{ entity }] });
    const step = await w.plan("Read the minutes", { place: { on: "questions", questions: [question] }, start: true });
    await w.plan("Walk the harbor", await w.open(FEES));
    await w.pass(2 * DAY);
    await w.done("ann", C.endStep, { step, note: null });
    const source = C.stepTimeline(w.steps);
    const read = async (from: string | null, to: string | null, who: "bo" | "cy" = "bo") => {
      const answered = source(await w.as(who), { over: [id(entity)], from, to });
      return answered.ok
        ? answered.value.map((one) => [one.kind, one.when?.value, one.lane, one.concerns])
        : answered.code;
    };
    assert.deepEqual(await read(null, null), [
      ["step_started", "2026-12-22", "what_we_did", [entity]],
      ["step_ended", "2026-12-24", "what_we_did", [entity]],
    ]);
    assert.deepEqual(await read("2026-12-23", null), [["step_ended", "2026-12-24", "what_we_did", [entity]]]);
    const other = source(await w.as("bo"), { over: [id("ENT-none")], from: null, to: null });
    assert.deepEqual(other, { ok: true, value: [] });
  },
});
