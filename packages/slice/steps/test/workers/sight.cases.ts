// Who sees a step, and that nothing told of one turns on a hidden project; the lists; who follows a question; and what
// is told of a later find.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { DUES, id, MINE, MINUTE, PAGE, TIPS, type World, world } from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const WORK = "Look for the contract itself";
const AT = "https://city.example.org/lease";
const address = { kind: "address", address: AT } as const;
type Name = "ann" | "bo" | "cy" | "dee";
const follow = (w: World, who: Name, question: string, on: boolean | null) =>
  w.done(who, C.followQuestion, { question, follow: on });
/** Two steps on one question that looked for the same page in vain, and the page since captured. */
const foundLater = async (w: World) => {
  const question = await w.open(LEASE);
  const first = await w.plan(WORK, { place: { on: "questions", questions: [question] }, start: true }, "cy");
  const second = await w.plan("Ask at the counter", { place: { on: "questions", questions: [question] }, start: true });
  await w.look(first, { subject: address }, "cy");
  w.clock.advance(MINUTE);
  await w.look(first, { subject: address }, "cy");
  await w.look(second, { subject: address });
  await w.settle();
  w.clock.advance(MINUTE);
  await w.fetched("ann", AT, "The lease, signed.");
  await w.settle();
  return { question, first, second };
};

export const Cases = casesObject({
  // canon:emcsgr — Who sees a step on questions, a step in a project, and a step for the team
  // canon:ccqk4y — A step is seen wherever it is taken, and one in a hidden project names no project
  "a step is seen by where it was taken, by every read alike": async (state, env) => {
    const w = await world(state, env);
    const [lease, mine] = [await w.open(LEASE), await w.open("Is my rent lawful?", { project: MINE })];
    const steps = {
      question: await w.plan(WORK, lease),
      private: await w.plan("Look up the rent board's rules", mine),
      placed: await w.plan("Hold the intake interview", { place: { on: "project", project: TIPS } }),
      team: await w.plan("List every lease the city signed", {}),
    };
    const seen = async (who: Name | "run" | "hidden" | "scheduler") => {
      const ctx = await w.as(who);
      const names: string[] = [];
      for (const [name, step] of Object.entries(steps)) {
        const is = C.stepOf(w.steps, ctx, step).ok;
        assert.equal(C.stepReader(w.steps)(ctx, id(step)), is, name);
        assert.equal(heldAndVisible(w.start.record, ctx, id(step)).ok, is, name);
        if (who !== "scheduler") {
          assert.equal((await w.ask(ctx, C.readStep, { step })).ok, is, name);
          assert.equal((await w.ask(ctx, C.stepHistory, { step, ...PAGE })).ok, is, name);
        }
        if (is) names.push(name);
      }
      return names;
    };
    assert.deepEqual(await seen("ann"), ["question", "private", "placed", "team"]);
    assert.deepEqual(await seen("bo"), ["question", "placed", "team"]);
    for (const who of ["cy", "dee"] as const) assert.deepEqual(await seen(who), ["question", "team"]);
    assert.deepEqual(await seen("scheduler"), ["question", "private", "placed", "team"]);
    assert.deepEqual(C.stepOf(w.steps, await w.as("ann"), 7), { ok: false, code: "step_unknown" });
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:1249ha — Questions and some notices name the discoverable projects that draw on them
  "a step taken in a hidden project reads field by field as one taken in none, to its members too": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = await w.open(LEASE);
    const place = { on: "questions", questions: [question] } as const;
    const none = await w.plan(WORK, { place });
    const hidden = await w.plan("Ask at the counter", { place, project: MINE });
    const open = await w.plan("Walk the harbor", { place, project: DUES });
    const read = async (step: string, who: Name) => {
      const said = await w.history(step, who);
      return { ...(await w.shown(step, who)), step: null, work: null, at: null, said: said.map((one) => one.did) };
    };
    for (const who of ["ann", "bo"] as const) {
      assert.deepEqual(await read(hidden, who), await read(none, who));
      assert.equal((await w.shown(open, who)).takenIn, DUES);
    }
    // A project's page lists its own steps, and those taken in it on questions while it can be found.
    const placed = await w.plan("Hold the intake interview", { place: { on: "project", project: MINE } });
    const own = await w.plan("Read the bylaws", { place: { on: "project", project: DUES } });
    assert.deepEqual(await w.listed({ of: "project", project: MINE }), [placed]);
    assert.deepEqual(await w.listed({ of: "project", project: DUES }), [own, open]);
    assert.deepEqual(await w.listed({ of: "project", project: MINE }, "bo"), []);
    assert.deepEqual(await w.listed({ of: "project", project: DUES }, "bo"), []);
    assert.deepEqual((await w.shown(placed)).takenIn, null);
    w.here.hidden.set(DUES, new Date(w.clock.now()).toISOString());
    assert.deepEqual(await w.listed({ of: "project", project: DUES }), [own]);
    assert.equal((await w.shown(open)).takenIn, null);
  },

  // canon:aqb9q2 — What is saved, searched and used later is the question, with its work, evidence and answer
  "steps are listed newest first, by state, page by page, saying nothing of what was passed over": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = await w.open(LEASE);
    const mine = await w.open("Is my rent lawful?", { project: MINE });
    const works = ["Read the minutes", "Ask the clerk", "Walk the harbor", "Count the votes"];
    const steps: string[] = [];
    for (const work of works) steps.push(await w.plan(work, question));
    const [a = "", b = "", c = "", d = ""] = steps;
    await w.done("ann", C.setStepAside, { step: b, reason: null });
    const list = async (given: object, who: Name = "bo") =>
      w.done(who, C.steps, { which: { of: "question", question }, states: null, ...PAGE, ...given });
    assert.deepEqual(
      (await list({})).items.map((one) => one.step),
      [d, c, b, a],
    );
    assert.deepEqual(
      (await list({ states: ["set_aside", "ended"] })).items.map((one) => one.step),
      [b],
    );
    const first = await list({ limit: 3 });
    const rest = await list({ limit: 3, after: first.next });
    assert.deepEqual([rest.items.map((one) => one.step), rest.next], [[a], null]);
    const team = await w.plan("List every lease the city signed", {});
    assert.deepEqual(await w.listed({ of: "team" }, "dee"), [team]);
    const code = (which: C.StepsOf, after: string | null = null) =>
      w.refused("bo", C.steps, { which, states: null, after, limit: 1 });
    assert.deepEqual(
      [
        await code({ of: "question", question: mine }),
        await code({ of: "question", question: "INQ-none" }),
        await code({ of: "question", question: await w.read("The Board approved the lease.") }),
        await code({ of: "team" }, "STEP-none"),
        await code({ of: "team" }, first.next),
      ],
      ["question_unknown", "question_unknown", "question_unknown", "position_malformed", "position_malformed"],
    );
    // A position is good still once the step it was given at is gone, or can be seen no longer.
    const { next } = await list({ limit: 1 });
    await w.done("ann", C.deleteStep, { step: d, question });
    assert.deepEqual(
      (await list({ limit: 1, after: next })).items.map((one) => one.step),
      [c],
    );
    assert.equal(await w.refused("bo", C.stepHistory, { step: a, after: "act-none", limit: 1 }), "position_malformed");
    const all: string[] = [];
    let after: string | null = null;
    do {
      const page: C.StepsPage<C.StepAct> = await w.done("bo", C.stepHistory, { step: b, after, limit: 1 });
      all.push(...page.items.map((one) => one.did));
      after = page.next;
    } while (after !== null);
    assert.deepEqual(all, ["set_aside", "planned"]);
  },

  // canon:hjk254 — The assistant never reads material under a keep-away limit
  "a project kept from the assistant is not named to it": async (state, env) => {
    const fence = (ctx: CallContext) => (ctx.class === "assistant" ? ("fenced" as const) : ("open" as const));
    const w = await world(state, env, { start: { fence } });
    const place = { on: "questions", questions: [await w.open(LEASE)] } as const;
    const step = await w.plan("Read the minutes", { place, project: TIPS });
    await w.done("ann", C.setStepWait, { step, awaited: { on: "day", day: "2026-12-29" }, project: TIPS });
    const names = async (who: "bo" | "team") => {
      const { takenIn, waits } = await w.shown(step, who);
      return [takenIn, waits[0]?.setIn];
    };
    assert.deepEqual(
      [await names("bo"), await names("team")],
      [
        [TIPS, TIPS],
        [null, null],
      ],
    );
    assert.deepEqual(await w.listed({ of: "project", project: TIPS }, "run"), []);
  },

  // canon:0ffgc0 — Each member may stop following a question, or start following one
  // canon:n6g1rj — A find goes once to each joined member of every project drawing on the question, in the queue and never by email
  "a member follows what a project they joined draws on, unless they choose otherwise, and is told so alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [question, mine] = [await w.open(LEASE), await w.open("Is my rent lawful?", { project: MINE })];
    await w.draw(TIPS, question);
    const told = async (who: Name | "run" | "away", one = question) => C.toldOfFinds(w.steps, await w.as(who), id(one));
    assert.deepEqual(
      [await told("bo"), await told("dee"), await told("run"), await told("away")],
      [true, false, false, false],
    );
    w.here.idle.add("dee");
    assert.deepEqual(await follow(w, "dee", question, true), { follows: true });
    assert.deepEqual(await follow(w, "bo", question, false), { follows: false });
    assert.deepEqual([await told("dee"), await told("bo")], [true, false]);
    assert.deepEqual((await w.done("bo", C.followChoices, PAGE)).items, [{ question, follow: false }]);
    assert.deepEqual(await follow(w, "bo", question, null), { follows: true });
    assert.deepEqual((await w.done("bo", C.followChoices, PAGE)).items, []);
    assert.equal(await w.refused("dee", C.followQuestion, { question: mine, follow: true }), "question_unknown");
    assert.equal(await w.refused("run", C.followQuestion, { question, follow: true }), "assistant_fenced");
    // What one may no longer see is left out of their choices, and follows nothing.
    await follow(w, "ann", mine, true);
    w.here.parted.add(`${MINE} ann`);
    assert.deepEqual([(await w.done("ann", C.followChoices, PAGE)).items, await told("ann", mine)], [[], false]);
    w.here.parted.clear();
    assert.equal(await told("ann", mine), true);
    await follow(w, "ann", question, true);
    const { items, next } = await w.done("ann", C.followChoices, { after: null, limit: 1 });
    await follow(w, "ann", mine, null);
    const rest = await w.done("ann", C.followChoices, { after: next, limit: 1 });
    assert.deepEqual(
      [...items, ...rest.items],
      [mine, question].map((one) => ({ question: one, follow: true })),
    );
    const code = await w.refused("ann", C.followChoices, { after: "INQ-none", limit: 1 });
    assert.equal(code, "position_malformed");
  },

  // canon:n6g1rj — A find goes once to each joined member of every project drawing on the question, in the queue and never by email
  // canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
  // canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
  "a later find is told once to each who follows, however many looks and steps it answers": async (state, env) => {
    const w = await world(state, env);
    const { question, first, second } = await foundLater(w);
    await w.draw(TIPS, question);
    const [item, ...others] = await w.items("bo");
    assert.deepEqual(
      [item?.summary.code, item?.kind.class, item?.kind.setAside, others.length],
      ["found_later", "noticed", false, 0],
    );
    assert.deepEqual(
      item?.instances.map((one) => one.id),
      [first, second],
    );
    assert.deepEqual(item?.addressed, [{ to: "member", member: "bo" }]);
    assert.ok(item?.basis.derivation?.shown === true && item.basis.derivation.how.code === "same_subject");
    // Cy did one of the steps, and dee neither follows nor did any.
    assert.deepEqual([(await w.items("cy"))[0]?.instances.map((one) => one.id), await w.told("dee")], [[first], []]);
    await follow(w, "dee", question, true);
    assert.deepEqual(await w.told("dee"), ["found_later"]);
    await follow(w, "cy", question, false);
    await follow(w, "bo", question, false);
    assert.deepEqual([await w.told("cy"), await w.told("bo")], [[], []]);
    // A page of one goes on past it.
    assert.equal((await w.items("dee", 1)).length, 1);
  },

  "a later find for a project's own step is told to who joined it, and offers no judgment": async (state, env) => {
    const w = await world(state, env);
    const step = await w.plan("Hold the intake interview", { place: { on: "project", project: TIPS }, start: true });
    await w.look(step, { subject: address });
    await w.settle();
    w.clock.advance(MINUTE);
    await w.fetched("cy", AT, "The lease, signed.");
    await w.settle();
    const [item] = await w.items("bo");
    assert.deepEqual([item?.summary.code, item?.door, await w.told("cy")], ["found_later", null, []]);
  },

  "items are read page by page through every list, and a position not given is refused": async (state, env) => {
    const w = await world(state, env);
    const { question, first } = await foundLater(w);
    await follow(w, "ann", question, true);
    await w.done("ann", C.remindMeOfStep, { step: first, on: "2026-12-22" });
    const more = await w.plan("Walk the harbor", question);
    await w.done("ann", C.remindMeOfStep, { step: more, on: "2026-12-22" });
    assert.deepEqual(await w.told(), ["reminder", "reminder", "found_later"]);
    const pages: string[][] = [];
    let after: string | null = null;
    do {
      const read = await w.itemsAfter("ann", after, 1);
      assert.ok(read.answered);
      pages.push(read.items.map((one) => one.summary.code));
      after = read.next;
    } while (after !== null);
    assert.deepEqual(pages.flat(), ["reminder", "reminder", "found_later"]);
    // Acting on what a page told leaves the next page to be read.
    const { next } = await (async () => {
      const read = await w.itemsAfter("ann", null, 1);
      return read.answered ? read : assert.fail("not answered");
    })();
    await w.done("ann", C.remindMeOfStep, { step: first, on: null });
    const rest = await w.itemsAfter("ann", next, 5);
    assert.ok(rest.answered);
    assert.deepEqual(
      rest.items.map((one) => one.summary.code),
      ["reminder", "found_later"],
    );
    const bad = await w.itemsAfter("ann", "9.none", 1);
    assert.ok(!bad.answered && bad.failure === "position_malformed");
  },
});
