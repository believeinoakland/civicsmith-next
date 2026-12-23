// What a step waits for and how each wait stands; its day; and each member's own reminder.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type ActionReader, DAY, HOUR, id, MINE, TIPS, type World, world } from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const AT = "https://city.example.org/lease";
const WORKS = ["Read the minutes", "Ask the clerk for the ledger", "Walk the harbor", "Count the votes"] as const;

const planned = async (w: World) => {
  const question = await w.open(LEASE);
  const steps: string[] = [];
  for (const work of WORKS) steps.push(await w.plan(work, question));
  const [a = "", b = "", c = "", d = ""] = steps;
  return { question, a, b, c, d };
};
const set = (w: World, step: string, awaited: C.AwaitedAsked, who: "ann" | "bo" | "cy" | "dee" = "ann") =>
  w.ask(who, C.setStepWait, { step, awaited, project: null });
const codeOf = (answer: { readonly ok: boolean; readonly code?: string }): string =>
  answer.ok ? "accepted" : String(answer.code);
const stand = async (w: World, step: string, who: "ann" | "bo" | "cy" | "dee" = "ann") =>
  (await w.shown(step, who)).waits.map((one) => one.state);
/** What the package that keeps actions answers, which a case may change. */
const actions = () => {
  const held = { seen: new Set<string>(["ann", "bo"]), came: null as boolean | null, day: null as string | null };
  const reader: ActionReader = {
    seen: (ctx, action) => action === "ACT-1" && held.seen.has(ctx.caller),
    answered: () => held.came,
    holdsDay: (ctx, _step, day) => held.seen.has(ctx.caller) && day === held.day,
  };
  return { held, reader };
};

export const Cases = casesObject({
  // canon:981gac — A step may wait on another step, a document arriving or a date, and a loop is refused
  // canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
  "a wait for a step is met when it has ended, and stuck when it was set aside": async (state, env) => {
    const w = await world(state, env);
    const { a, b } = await planned(w);
    const waiting = await w.done("bo", C.setStepWait, { step: a, awaited: { on: "step", step: b }, project: TIPS });
    assert.deepEqual(
      waiting.step.waits.map(({ awaited, state: stands, setBy, setIn }) => [awaited, stands, setBy, setIn]),
      [[{ on: "step", step: b }, "waiting", "bo", TIPS]],
    );
    assert.equal(waiting.step.waiting, true);
    // It may be started with the wait beside it.
    assert.equal((await w.begin(a)).step.waiting, true);
    await w.done("ann", C.setStepAside, { step: b, reason: null });
    assert.deepEqual(await stand(w, a), ["stuck"]);
    await w.begin(b);
    assert.deepEqual(await stand(w, a), ["waiting"]);
    await w.done("ann", C.endStep, { step: b, note: null });
    assert.deepEqual(await stand(w, a), ["met"]);
    assert.equal((await w.shown(a)).waiting, false);
  },

  // canon:981gac — A step may wait on another step, a document arriving or a date, and a loop is refused
  "a circle of waits is refused with its steps in order, whatever else they wait for": async (state, env) => {
    const w = await world(state, env);
    const { a, b, c, d } = await planned(w);
    await set(w, a, { on: "step", step: d });
    await set(w, a, { on: "step", step: b });
    await set(w, b, { on: "step", step: c });
    assert.deepEqual(await set(w, c, { on: "step", step: a }), { ok: false, code: "wait_circle", items: [c, a, b] });
    assert.deepEqual(await set(w, a, { on: "step", step: a }), { ok: false, code: "wait_circle", items: [a] });
    assert.equal(codeOf(await set(w, d, { on: "step", step: c })), "accepted");
  },

  // canon:m3nb22 — A count is a disclosure
  "a wait on what a member may not see is told to them nowhere, and a circle through one is written": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { a, b } = await planned(w);
    const mine = await w.plan("Look up the rent board's rules", await w.open("Is my rent lawful?", { project: MINE }));
    await set(w, a, { on: "step", step: mine });
    await set(w, mine, { on: "step", step: b });
    assert.deepEqual([await stand(w, a), await stand(w, a, "bo")], [["waiting"], []]);
    assert.equal((await w.shown(a, "bo")).waiting, false);
    assert.ok(!(await w.history(a, "bo")).some((one) => one.did === "wait_set"));
    assert.equal(codeOf(await set(w, b, { on: "step", step: mine }, "bo")), "awaited_unknown");
    const [hidden] = (await w.shown(a)).waits;
    const end = { step: a, wait: hidden?.wait ?? "", came: false };
    assert.equal(await w.refused("bo", C.endStepWait, end), "step_wait_unknown");
    // Bo closes a circle he cannot see: to ann, who sees it whole, each wait in it is stuck.
    assert.equal(codeOf(await set(w, b, { on: "step", step: a }, "bo")), "accepted");
    assert.deepEqual(
      [await stand(w, b, "bo"), await stand(w, b), await stand(w, a)],
      [["waiting"], ["stuck"], ["stuck"]],
    );
  },

  // canon:981gac — A step may wait on another step, a document arriving or a date, and a loop is refused
  "a wait for a document is met by one that came from its address since, or by a member's word": async (state, env) => {
    const w = await world(state, env);
    const { a } = await planned(w);
    await w.fetched("ann", AT, "An earlier draft.");
    w.clock.advance(HOUR);
    const at = await set(w, a, { on: "document", what: "the signed lease", address: `${AT}#page=2` });
    assert.equal(codeOf(at), "accepted");
    await set(w, a, { on: "document", what: "the clerk's letter", address: null });
    assert.deepEqual(await stand(w, a), ["waiting", "waiting"]);
    const [first, second] = (await w.shown(a, "dee")).waits;
    assert.ok(first?.awaited.on === "document" && first.awaited.what.words === "the signed lease");
    assert.equal(first.awaited.address, AT);
    w.clock.advance(HOUR);
    await w.fetched("bo", AT, "The lease, signed.");
    assert.deepEqual(await stand(w, a), ["met", "waiting"]);
    const { step } = await w.done("bo", C.endStepWait, { step: a, wait: second?.wait ?? "", came: true });
    assert.deepEqual(
      step.waits.map((one) => one.state),
      ["met", "met"],
    );
    // Said again, it ends nothing, and nothing more is told of it.
    await w.done("bo", C.endStepWait, { step: a, wait: second?.wait ?? "", came: true });
    // Said by mistake, it is taken back.
    await w.done("bo", C.endStepWait, { step: a, wait: second?.wait ?? "", came: false });
    assert.equal((await w.shown(a)).waits.length, 1);
    assert.equal(
      await w.refused("bo", C.endStepWait, { step: a, wait: second?.wait ?? "", came: false }),
      "step_wait_unknown",
    );
    assert.deepEqual(
      (await w.history(a)).flatMap((one) =>
        one.did === "wait_ended" && one.said !== null && "came" in one.said ? [one.said.came] : [],
      ),
      [true, false],
    );
  },

  // canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a wait for an action is met by its answer, and what cannot be read is undetermined": async (state, env) => {
    const w = await world(state, env);
    const { a } = await planned(w);
    const awaited = { on: "action", action: "ACT-1" } as const;
    assert.equal(codeOf(await set(w, a, awaited)), "awaited_unknown");
    const { held, reader } = actions();
    assert.ok(C.registerActionReader(w.steps, reader).ok);
    assert.deepEqual(C.registerActionReader(w.steps, reader), { ok: false, code: "action_reader_registered" });
    assert.equal(codeOf(await set(w, a, awaited, "dee")), "awaited_unknown");
    assert.equal(codeOf(await set(w, a, awaited)), "accepted");
    assert.deepEqual([await stand(w, a), await stand(w, a, "dee")], [["undetermined"], []]);
    held.came = false;
    assert.deepEqual(await stand(w, a), ["waiting"]);
    held.came = true;
    assert.deepEqual(await stand(w, a), ["met"]);
    // A member's word that an answer came makes it none: the wait goes.
    held.came = false;
    const [wait] = (await w.shown(a)).waits;
    await w.done("ann", C.endStepWait, { step: a, wait: wait?.wait ?? "", came: true });
    assert.deepEqual(await stand(w, a), []);
  },

  "a reader of actions that throws tells of none, and holds no day": async (state, env) => {
    const w = await world(state, env);
    const { a } = await planned(w);
    const fail = (): never => {
      throw new Error("the actions cannot be read");
    };
    let broken = false;
    C.registerActionReader(w.steps, {
      seen: () => (broken ? fail() : true),
      answered: fail,
      holdsDay: fail,
    });
    await set(w, a, { on: "action", action: "ACT-1" });
    await w.done("ann", C.setStepDay, { step: a, day: "2026-12-24", why: null, was: null });
    assert.deepEqual(await stand(w, a), ["undetermined"]);
    assert.equal((await w.shown(a)).day?.heldByAction, false);
    broken = true;
    assert.deepEqual(await stand(w, a), []);
    await w.pass(3 * DAY);
    assert.deepEqual(await w.told(), ["overdue"]);
  },

  "a wait for a day is met as that day begins in the team's zone": async (state, env) => {
    const w = await world(state, env);
    const { a } = await planned(w);
    assert.equal(codeOf(await set(w, a, { on: "day", day: "2026-12-23" })), "accepted");
    // The cases begin at half past nine in the morning, five hours ahead of the team's zone or less.
    await w.pass(14 * HOUR);
    assert.deepEqual(await stand(w, a), ["waiting"]);
    await w.pass(6 * HOUR);
    assert.deepEqual(await stand(w, a), ["met"]);
  },

  "each refusal of a wait has its cause": async (state, env) => {
    const w = await world(state, env);
    const { a, b } = await planned(w);
    const document = { on: "document", what: "the lease", address: null } as const;
    const code = async (awaited: C.AwaitedAsked, step = a) => codeOf(await set(w, step, awaited, "bo"));
    assert.deepEqual(
      [
        await code({ on: "step", step: "STEP-none" }),
        await code({ ...document, address: "the clerk's office" }),
        await code({ ...document, address: "ftp://city.example.org/lease" }),
        await code({ ...document, what: " " }),
        await code({ on: "day", day: "2026-12-21" }),
        await code({ on: "day", day: "soon" }),
        await w.refused("dee", C.setStepWait, { step: a, awaited: document, project: TIPS }),
      ],
      [
        "awaited_unknown",
        "awaited_unknown",
        "awaited_unknown",
        "text_malformed",
        "day_malformed",
        "day_malformed",
        "project_absent",
      ],
    );
    await w.done("ann", C.setStepAside, { step: b, reason: null });
    assert.equal(await code(document, b), "step_closed");
    for (let i = 0; i < C.STEP_WAITS_MAX; i += 1)
      assert.equal(await code({ ...document, what: `page ${i}` }), "accepted");
    assert.equal(await code(document), "waits_over");
  },

  // canon:1249ha — Questions and some notices name the discoverable projects that draw on them
  "a wait set in a hidden project names none, to its own members too": async (state, env) => {
    const w = await world(state, env);
    const { a } = await planned(w);
    await w.done("ann", C.setStepWait, { step: a, awaited: { on: "day", day: "2026-12-30" }, project: MINE });
    await w.done("ann", C.setStepWait, { step: a, awaited: { on: "day", day: "2026-12-31" }, project: TIPS });
    for (const who of ["ann", "dee"] as const)
      assert.deepEqual(
        (await w.shown(a, who)).waits.map((one) => one.setIn),
        [null, TIPS],
      );
  },

  // canon:2227vx — A step's date changes only how the step looks as it nears, and an overdue one is reported once
  // canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
  "a step's day changes only how it looks as it nears, and is set over the day the member read": async (state, env) => {
    const w = await world(state, env);
    const { a } = await planned(w);
    const day = (on: string | null, was: string | null, why: string | null = null) =>
      w.refused("bo", C.setStepDay, { step: a, day: on, why, was });
    assert.deepEqual(
      [
        await day("2026-12-21", null),
        await day("2026-12-32", null),
        await day("2027-01-05", "2026-12-30"),
        await day("2027-01-05", null, " "),
        await day("2027-01-05", null, "The Board meets that day."),
      ],
      ["day_malformed", "day_malformed", "step_moved", "text_malformed", "accepted"],
    );
    const stands = async () => (await w.shown(a)).day?.stands;
    assert.equal((await w.shown(a)).day?.why?.words, "The Board meets that day.");
    assert.equal(await stands(), "ahead");
    assert.deepEqual(await w.told("bo"), []);
    await w.pass(7 * DAY);
    assert.equal(await stands(), "near");
    assert.deepEqual(await w.told("bo"), []);
    await w.pass(8 * DAY);
    assert.deepEqual([await stands(), (await w.shown(a)).state], ["past", "planned"]);
    await w.done("ann", C.setStepAside, { step: a, reason: null });
    assert.equal(await stands(), null);
    assert.equal(await day(null, "2027-01-05"), "step_closed");
    await w.begin(a);
    assert.equal(await day(null, "2027-01-05"), "accepted");
    assert.equal((await w.shown(a)).day, null);
  },

  // canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
  // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
  "a day that passed is reported once to who set it and who does the step, and to all once neither is left": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { a } = await planned(w);
    const placed = await w.plan("Hold the intake interview", { place: { on: "project", project: TIPS } });
    await w.done("bo", C.setStepDay, { step: a, day: "2026-12-23", why: null, was: null });
    await w.done("bo", C.setStepDay, { step: placed, day: "2026-12-23", why: null, was: null });
    await w.begin(a, "cy");
    await w.pass(2 * DAY);
    const [first, ...others] = await w.items("cy");
    assert.deepEqual([first?.summary.code, first?.subject.title, others.length], ["overdue", WORKS[0], 0]);
    assert.deepEqual(
      first?.door !== null && typeof first?.door !== "string" ? first?.door.map((one) => one.op.name) : [],
      ["end_step"],
    );
    assert.deepEqual(
      first?.options.map((one) => one.op.name),
      ["set_step_day", "set_step_aside"],
    );
    assert.deepEqual([await w.told("bo"), await w.told("ann"), await w.told("dee")], [["overdue", "overdue"], [], []]);
    // The same day is one item however often it is read; another day set is another.
    const key = (await w.items("cy"))[0]?.id;
    assert.equal(key, first?.id);
    // Who set the day leaves the project, and nobody does the step: all who see it are told.
    w.here.parted.add(`${TIPS} bo`);
    assert.deepEqual([await w.told("ann"), await w.told("bo")], [["overdue"], ["overdue"]]);
    w.here.left.add("bo");
    w.here.left.add("cy");
    assert.deepEqual([await w.told("ann"), await w.told("dee")], [["overdue", "overdue"], ["overdue"]]);
    await w.done("ann", C.setStepAside, { step: a, reason: null });
    assert.deepEqual(await w.told("dee"), []);
  },

  // canon:xenz0n — One date gives one reminder
  "a day an action's own clock holds is reported by it to who sees the action, and here to all others": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { a } = await planned(w);
    const { held, reader } = actions();
    C.registerActionReader(w.steps, reader);
    held.seen = new Set(["ann"]);
    held.day = "2026-12-23";
    await w.done("ann", C.setStepDay, { step: a, day: "2026-12-23", why: null, was: null });
    await w.begin(a, "bo");
    assert.deepEqual([(await w.shown(a)).day?.heldByAction, (await w.shown(a, "bo")).day?.heldByAction], [true, false]);
    await w.pass(2 * DAY);
    assert.deepEqual([await w.told("ann"), await w.told("bo")], [[], ["overdue"]]);
  },

  // canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
  "a reminder is its asker's alone, comes on its day, and leaves by another day or none": async (state, env) => {
    const w = await world(state, env);
    const { a } = await planned(w);
    w.here.idle.add("dee");
    const remind = (on: string | null, who: "dee" | "run" = "dee", step = a) =>
      w.refused(who, C.remindMeOfStep, { step, on });
    assert.deepEqual(
      [await remind("2026-12-21"), await remind("2026-12-23", "dee", "STEP-none"), await remind("2026-12-23", "run")],
      ["day_malformed", "step_unknown", "assistant_fenced"],
    );
    assert.equal(await remind("2026-12-23"), "accepted");
    assert.deepEqual([(await w.shown(a, "dee")).reminder, (await w.shown(a)).reminder], ["2026-12-23", null]);
    assert.ok(!(await w.history(a, "dee")).some((one) => one.by === "dee"));
    assert.deepEqual(await w.told("dee"), []);
    await w.pass(DAY);
    const [item] = await w.items("dee");
    assert.deepEqual([item?.summary.code, item?.kind.class, await w.told("ann")], ["reminder", "to_do", []]);
    assert.equal(await remind("2026-12-28"), "accepted");
    assert.deepEqual(await w.told("dee"), []);
    await w.pass(5 * DAY);
    assert.deepEqual(await w.told("dee"), ["reminder"]);
    assert.equal(await remind(null), "accepted");
    assert.deepEqual([await w.told("dee"), (await w.shown(a, "dee")).reminder], [[], null]);
  },

  "what is left to do counts the steps a project's questions and its own hold open, and whether one waits": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question, a, b, c, d } = await planned(w);
    const mine = await w.open("Is my rent lawful?", { project: MINE });
    const hidden = await w.plan("Look up the rent board's rules", mine);
    const left = async (who: "ann" | "bo", questions: readonly string[]) =>
      C.workLeft(w.steps, await w.as(who), TIPS, questions.map(id));
    assert.deepEqual(await left("bo", [question]), { open: true, awaited: false });
    await set(w, a, { on: "day", day: "2026-12-30" });
    assert.deepEqual(await left("bo", [question]), { open: true, awaited: true });
    for (const step of [a, b, c, d]) await w.done("ann", C.setStepAside, { step, reason: null });
    assert.deepEqual(await left("bo", [question, mine]), { open: false, awaited: false });
    await set(w, hidden, { on: "day", day: "2026-12-30" });
    assert.deepEqual(
      [await left("ann", [mine]), await left("bo", [mine])],
      [
        { open: true, awaited: true },
        { open: false, awaited: false },
      ],
    );
    await w.plan("Hold the intake interview", { place: { on: "project", project: TIPS } });
    assert.deepEqual(await left("bo", []), { open: true, awaited: false });
  },
});
