// What steps cost, and what the owners of projects that share a costed step are told and write to each other.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { DAY, DUES, HOUR, MINE, PAGE, TIPS, type World, world } from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const WORK = "Buy the survey of the harbor";
const pay = (step: string, amount = "120.50", currency = "USD") => ({ step, amount, currency, what: "the survey" });
type Name = "ann" | "bo" | "cy" | "dee";
const shared = async (w: World, who: Name, step: string | null = null) =>
  (await w.done(who, C.sharedCosts, { step, ...PAGE })).items as readonly C.SharedCost[];
/** A costed step on a question two discoverable projects draw on, told to their owners, bo and cy. */
const told = async (w: World) => {
  const question = await w.open(LEASE);
  const step = await w.plan(WORK, question);
  await w.draw(TIPS, question);
  await w.draw(DUES, question);
  await w.done("ann", C.addStepCost, pay(step));
  await w.settle();
  return { question, step };
};

export const Cases = casesObject({
  // canon:np08vw — A step's cost is the team's working figure, never a money fact, and AI use is not counted in it
  "costs are added up exactly, currency by currency, and one taken off stays in the history": async (state, env) => {
    const w = await world(state, env);
    const step = await w.plan(WORK, await w.open(LEASE));
    const code = (given: object) => w.refused("bo", C.addStepCost, { ...pay(step), ...given });
    const bad = ["0", "-3", "1e3", "ten", "", "1,000", "9".repeat(41)];
    for (const amount of bad) assert.equal(await code({ amount }), "cost_malformed", amount);
    for (const currency of ["usd", "US", "DOLLARS"]) assert.equal(await code({ currency }), "cost_malformed", currency);
    assert.equal(await code({ what: " " }), "text_malformed");
    assert.deepEqual((await w.shown(step)).costs, []);
    for (const [amount, currency] of [
      ["0.1", "USD"],
      ["0.2", "USD"],
      ["12345678901234567890.05", "USD"],
      ["3", "EUR"],
    ] as const)
      await w.done("bo", C.addStepCost, pay(step, amount, currency));
    const shown = await w.shown(step, "dee");
    assert.deepEqual(shown.totals, [
      { currency: "EUR", amount: "3" },
      { currency: "USD", amount: "12345678901234567890.35" },
    ]);
    assert.deepEqual([shown.costs[0]?.what.words, shown.costs[0]?.by], ["the survey", "bo"]);
    const cost = shown.costs[2]?.cost ?? "";
    assert.equal(await w.refused("ann", C.removeStepCost, { step, cost: "act-none" }), "cost_unknown");
    const { step: less } = await w.done("ann", C.removeStepCost, { step, cost });
    assert.deepEqual(less.totals.at(-1), { currency: "USD", amount: "0.3" });
    assert.equal(await w.refused("ann", C.removeStepCost, { step, cost }), "cost_unknown");
    const last = (await w.history(step)).at(-1);
    assert.deepEqual(
      [last?.did, last?.said],
      ["cost_removed", { cost, amount: "12345678901234567890.05", currency: "USD" }],
    );
  },

  // canon:26b6nt — Owners of projects sharing a costed step are told the total and who shares, unless any sharing project is hidden
  "the owners of two projects sharing a costed step are told the total and who shares, once for each change": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { step, question } = await told(w);
    const [mine] = await shared(w, "bo");
    assert.deepEqual(
      [mine?.step, mine?.projects, mine?.totals, mine?.messages],
      [step, [TIPS, DUES], [{ currency: "USD", amount: "120.50" }], []],
    );
    assert.deepEqual(await shared(w, "cy", step), [mine]);
    assert.deepEqual([await shared(w, "ann"), await shared(w, "dee")], [[], []]);
    const [item] = await w.items("bo");
    assert.deepEqual(
      [item?.summary.code, item?.kind.class, item?.addressed],
      ["shared", "status", [{ to: "owners", project: TIPS }]],
    );
    assert.deepEqual([await w.told("cy"), await w.told("ann")], [["shared"], []]);
    // A day on, nothing has changed, and nothing is told anew.
    await w.pass(3 * DAY);
    assert.equal((await w.items("bo"))[0]?.id, item?.id);
    await w.done("ann", C.addStepCost, pay(step, "10"));
    await w.pass(DAY);
    assert.notEqual((await w.items("bo"))[0]?.id, item?.id);
    assert.deepEqual((await shared(w, "bo"))[0]?.totals, [{ currency: "USD", amount: "130.50" }]);
    // One project alone shares with nobody.
    const other = await w.plan("Order a map", await w.open("Who owns the pier?"));
    await w.draw(TIPS, question);
    await w.done("ann", C.addStepCost, pay(other));
    await w.pass(DAY);
    assert.equal((await shared(w, "bo")).length, 1);
  },

  // canon:26b6nt — Owners of projects sharing a costed step are told the total and who shares, unless any sharing project is hidden
  // canon:m3nb22 — A count is a disclosure
  "while a hidden project shares a step nobody is told, and one that joins later changes nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = await w.open(LEASE);
    const step = await w.plan(WORK, { place: { on: "questions", questions: [question] }, project: MINE });
    await w.draw(TIPS, question);
    await w.draw(DUES, question);
    await w.done("ann", C.addStepCost, pay(step));
    await w.pass(DAY);
    for (const who of ["ann", "bo", "cy"] as const) assert.deepEqual(await shared(w, who), []);
    assert.equal(await w.refused("bo", C.writeToSharers, { step, text: "Shall we split it?" }), "cost_untold");

    const [open, other] = await (async (): Promise<[string, string]> => {
      const second = await w.open("Who set the dock fees?");
      const planned = await w.plan("Order a map", second);
      await w.draw(TIPS, second);
      await w.draw(DUES, second);
      await w.done("ann", C.addStepCost, pay(planned));
      await w.settle();
      return [planned, second];
    })();
    const before = await shared(w, "bo");
    assert.equal(before.length, 1);
    await w.draw(MINE, other);
    await w.done("ann", C.addStepCost, pay(open, "5"));
    await w.pass(3 * DAY);
    assert.deepEqual(await shared(w, "bo"), before);
  },

  // canon:26b6nt — Owners of projects sharing a costed step are told the total and who shares, unless any sharing project is hidden
  "each owner may write to the others, under their handle, and is not told of their own words": async (state, env) => {
    const w = await world(state, env);
    const { step } = await told(w);
    const write = (who: Name, text: string, one: string = step) =>
      w.refused(who, C.writeToSharers, { step: one, text });
    assert.deepEqual(
      [
        await write("ann", "Hello"),
        await write("bo", " "),
        await write("bo", "x".repeat(2001)),
        await write("bo", "Hi", "STEP-none"),
      ],
      ["cost_untold", "text_malformed", "text_malformed", "cost_untold"],
    );
    w.here.idle.add("bo");
    assert.equal(await write("bo", "Hello"), "capability_missing");
    w.here.idle.clear();
    assert.equal(await write("bo", "Shall we\nsplit it?"), "accepted");
    assert.deepEqual(
      (await shared(w, "cy"))[0]?.messages.map((one) => [one.by, one.text.words]),
      [["bo", "Shall we\nsplit it?"]],
    );
    assert.deepEqual([await w.told("cy"), await w.told("bo")], [["shared", "message"], ["shared"]]);
    assert.ok(!(await w.history(step)).some((one) => one.wrote?.words?.includes("split")));
    // The total changes, and the owners go on in one conversation.
    await w.done("ann", C.addStepCost, pay(step, "10"));
    await w.pass(DAY);
    assert.equal((await shared(w, "cy"))[0]?.messages.length, 1);
  },

  // canon:26b6nt — Owners of projects sharing a costed step are told the total and who shares, unless any sharing project is hidden
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "what was told goes whole, messages and all, once a project it names stops sharing or is hidden": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { step, question } = await told(w);
    await w.done("bo", C.writeToSharers, { step, text: "Shall we split it?" });
    w.here.hidden.set(DUES, new Date(w.clock.now() + 1).toISOString());
    const nothing = async () => {
      for (const who of ["bo", "cy"] as const) {
        assert.deepEqual([await shared(w, who), await w.told(who)], [[], []]);
        assert.equal(await w.refused(who, C.writeToSharers, { step, text: "Still there?" }), "cost_untold");
      }
    };
    await nothing();
    // Discoverable again, it is told anew, and what was said before stays gone.
    w.here.lastHidden.set(DUES, w.here.hidden.get(DUES) ?? "");
    w.here.hidden.delete(DUES);
    await nothing();
    await w.pass(2 * DAY);
    assert.deepEqual(
      (await shared(w, "cy")).map((one) => one.messages),
      [[]],
    );
    await w.done("cy", C.writeToSharers, { step, text: "We are back." });

    w.clock.advance(HOUR);
    await w.draw(DUES, question, false);
    await nothing();
    // Drawn on again before the day's work has ended the telling, it does not come back.
    w.clock.advance(HOUR);
    await w.draw(DUES, question);
    await nothing();
    await w.pass(2 * DAY);
    assert.deepEqual([(await shared(w, "bo"))[0]?.messages, await w.told("bo")], [[], ["shared"]]);
    await w.done("cy", C.writeToSharers, { step, text: "Back once more." });
    w.clock.advance(HOUR);
    await w.draw(DUES, question, false);
    await w.pass(2 * DAY);
    await nothing();
    await w.draw(DUES, question);
    await w.pass(2 * DAY);
    assert.deepEqual((await shared(w, "bo"))[0]?.messages, []);
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  "what the owners wrote is cleared once nobody can read it again, and by its writer before, but not under a hold":
    async (state, env) => {
      const w = await world(state, env);
      const { step, question } = await told(w);
      const { written: first } = await w.done("bo", C.writeToSharers, { step, text: "Dana will pay." });
      await w.done("bo", C.writeToSharers, { step, text: "So will Whitlock." });
      w.here.hold = true;
      w.clock.advance(HOUR);
      await w.draw(DUES, question, false);
      await w.pass(3 * DAY);
      const args = { step, what: [first], ground: { ground: "unlawful_to_hold" }, reason: "It names Dana." } as const;
      assert.equal(await w.refused("cy", C.expungeFromStep, args), "nothing_there");
      assert.equal(await w.refused("bo", C.expungeFromStep, args), "accepted");
      assert.deepEqual([w.keeps("Dana"), w.keeps("Whitlock").length], [[], 1]);
      w.here.hold = false;
      await w.pass(2 * DAY);
      assert.deepEqual([w.keeps("Whitlock"), w.held(step).message, w.held(step).telling], [[], undefined, undefined]);
      // With its costs taken off too, nothing is left to do.
      const [cost] = (await w.shown(step)).costs;
      await w.done("ann", C.removeStepCost, { step, cost: cost?.cost ?? "" });
      await w.pass(2 * DAY);
      const { sql } = state.storage;
      const [table] = sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_steps__step'")
        .toArray();
      assert.equal(sql.exec(`SELECT cost_due FROM "${table?.name}" WHERE step = ?`, step).one().cost_due, null);
    },

  "a third project that comes to share is told anew, and not what the others wrote before": async (state, env) => {
    const w = await world(state, env);
    w.here.hidden.delete(MINE);
    const { step, question } = await told(w);
    await w.done("bo", C.writeToSharers, { step, text: "Shall we split it?" });
    await w.draw(MINE, question);
    await w.pass(2 * DAY);
    assert.deepEqual((await shared(w, "cy"))[0]?.projects, [TIPS, DUES, MINE]);
    assert.deepEqual(
      [(await shared(w, "cy"))[0]?.messages.length, (await shared(w, "ann"))[0]?.messages.length],
      [1, 0],
    );
    await w.done("ann", C.writeToSharers, { step, text: "I came late." });
    assert.equal((await shared(w, "bo"))[0]?.messages.length, 2);
    // Every message goes with the project that leaves, since all were passed to its owners.
    await w.draw(DUES, question, false);
    await w.pass(2 * DAY);
    const [left] = await shared(w, "bo");
    assert.deepEqual([left?.projects, left?.messages], [[TIPS, MINE], []]);
  },

  "shared costs are read page by page, the last told first": async (state, env) => {
    const w = await world(state, env);
    const { step } = await told(w);
    const question = await w.open("Who set the dock fees?");
    const second = await w.plan("Order a map", question);
    await w.draw(TIPS, question);
    await w.draw(DUES, question);
    await w.done("ann", C.addStepCost, pay(second));
    await w.settle();
    const first = await w.done("bo", C.sharedCosts, { step: null, after: null, limit: 1 });
    assert.deepEqual([first.items[0]?.step, first.next !== null], [second, true]);
    const rest = await w.done("bo", C.sharedCosts, { step: null, after: first.next, limit: 1 });
    assert.deepEqual([rest.items[0]?.step, rest.next], [step, null]);
    const refused = { step: null, after: "told-none", limit: 1 };
    assert.equal(await w.refused("bo", C.sharedCosts, refused), "position_malformed");
    assert.equal(await w.refused("run", C.sharedCosts, { ...refused, after: null }), "class_refused");
  },
});
