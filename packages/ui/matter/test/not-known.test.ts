// What is told where something isn't known, isn't there, or stands elsewhere: never as none, and never as an answer.
import assert from "node:assert/strict";
import test from "node:test";
import { figureText } from "../src/figures.ts";
import { matter } from "../src/matter.ts";
import { namedByJudged } from "../src/matter-seen.ts";
import { OPS } from "../src/ops.ts";
import { plan } from "../src/plan.ts";
import { BEGINS, type Laying, type Memory } from "../src/plan-seen.ts";
import { drawn, whole } from "./drawn.ts";
import { determination, NO, NO_HARM, norm, OWN, question, read, yes } from "./given.ts";
import { planOn } from "./plan-drawn.ts";
import { PLAN } from "./plan-given.ts";

const BESIDE = { within: null, secret: null };
/** What an ask of an op is made with. */
const argsOf = (ask: unknown): unknown => (ask as { readonly request: { readonly args: unknown } }).request.args;
const asksOf = (subject: string | null, memory: Partial<Memory>) =>
  plan.asks({ subject, ...BESIDE }, { ...BEGINS, ...memory }, null, null, () => 0);

const CHOOSING: Partial<Memory> = { choosing: { for: "new", value: "" } };
const NOTHING = yes({ items: [], next: null });
const page = (ids: readonly string[], next: string | null = null) =>
  yes({ items: ids.map((id) => ({ question: id, words: `Asked: ${id}` })), next });
/** The form that opens a plan of a project, with these questions to choose among. */
const opening = (questions: ReturnType<typeof yes>, askedThere: ReturnType<typeof yes>) => {
  const shown = drawn(plan, {
    subject: "PROJ-1",
    memory: CHOOSING,
    readings: {
      own: yes([{ project: "PROJ-1", name: "Repairs", position: "joined" }]),
      court: yes({ tell: false, told: [] }),
      listed: NOTHING,
      questions,
      askedThere,
      determinations: yes({ given: { items: [], next: null }, each: [] }),
    },
  });
  const field = shown.fields.find(({ name }) => name === "question-new");
  const { one = [] } = (field?.takes ?? {}) as { readonly one?: readonly { readonly value: string }[] };
  const notes = shown.keys.filter((key) => key === "screen.plan.asked-not-drawn").length;
  return { ...shown, offered: one.map(({ value }) => JSON.parse(value).question), notes };
};

// canon:k78vkr — The member opens a plan while the inquiry is still young, and sees what it rests on
test("a plan can be about a question that was only asked in its project, which is offered once and says so", () => {
  const asked = asksOf("PROJ-1", CHOOSING);
  const by = { states: ["open", "concluded"], about: null, after: null, limit: 50 };
  assert.deepEqual(argsOf(asked.questions), { ...by, project: { project: "PROJ-1", how: "draws" } });
  assert.deepEqual(argsOf(asked.askedThere), { ...by, project: { project: "PROJ-1", how: "asked_in" } });
  const ofNone = asksOf("PLAN-1", { choosing: { for: "add", value: "" } });
  assert.deepEqual(argsOf(ofNone.questions), { ...by, project: null });
  assert.equal(ofNone.askedThere, undefined);

  const both = opening(page(["INQ-1"]), page(["INQ-2", "INQ-1"]));
  assert.deepEqual(both.offered, ["INQ-1", "INQ-2"]);
  assert.equal(both.notes, 1);
  // Whether the project draws on it can't be told while not every question that it draws on was read.
  assert.equal(opening(page(["INQ-1"], "more"), page(["INQ-2"])).notes, 0);
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("that there is nothing to plan for is said only once the questions asked in the project were read too", () => {
  assert.ok(opening(page([]), page([])).says("screen.plan.nothing-to-plan"));
  const unread = opening(page([]), NO("arguments_malformed"));
  assert.ok(!unread.says("screen.plan.nothing-to-plan"));
  assert.ok(unread.says("screen.project.choices-unread"));
});

// canon:mfsxfm — Action plan
test("an address that names no plan is asked for all the same, and leads on to the lists there are", () => {
  assert.deepEqual(argsOf(asksOf(null, {}).plan), { plan: "" });
  const own = yes([{ project: "PROJ-1", name: "Repairs", position: "owner" }]);
  const none = drawn(plan, { readings: { own, plan: NO("plan_unknown") } });
  assert.ok(!none.says("screen.shell.loading"));
  for (const to of ["/app/action-plan/PROJ-1", "/app/projects"]) assert.ok(none.text.includes(`"${to}"`), to);
  const noAct = drawn(matter, { subject: "DETR-9", readings: { judged: NO("determination_unknown") } });
  assert.ok(noAct.text.includes('"/app/projects"'));
});

// canon:3w3fb6 — A recorded change of state commits in the obligations' own scope, and a plan step reads it by date
test("a phase can wait for a duty or a prohibition, and not for what an office only may do", () => {
  const laying: Laying = {
    ...{ scenario: null, began: "", nth: 0, since: "2026-10-08T16:12:00.000Z", phases: [], choosing: 0 },
    ...{ owes: { id: "ENT-1", name: "Harbor Master" }, sought: null },
  };
  const { modalities } = argsOf(asksOf("PLAN-1", { laying }).duties) as { readonly modalities: unknown };
  assert.deepEqual(modalities, ["duty", "prohibition"]);
  assert.equal(OPS.obligationsOf.name, "obligations_of");
});

// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
test("beside the line of time it is said that the dates of an option not started yet stand at the option", () => {
  const line = yes({ given: { items: [], next: null, unread: false, withheld: false }, each: [] });
  const on = (options: typeof PLAN.options) => planOn({ options }, "joined", {}, undefined, undefined, { line });
  const { says } = on(PLAN.options);
  assert.ok(says("screen.plan.line-ahead-none") && says("screen.plan.line-not-started"));
  for (const change of [{ dates: [] }, { action: "ACT-2" }, { disposition: "declined" as const }])
    assert.ok(!on(PLAN.options.map((one) => ({ ...one, ...change }))).says("screen.plan.line-not-started"));
});

/** Matter on a determination of this one rule. */
const matterOf = (rule: object) =>
  drawn(matter, {
    subject: "DETR-1",
    readings: {
      own: yes(OWN),
      court: yes({ tell: false, told: [] }),
      judged: whole({ determination: determination({ norms: [rule] }) }, namedByJudged([])),
      harm: yes({ given: NO_HARM, each: [] }),
    },
  });

// canon:8ghvb1 — Undetermined is a first-class answer
test("what a question that isn't known would read is said to be only that, and not where the documents show it both ways", () => {
  const [yesWay, noWay] = [read("yes").shown, read("no").shown];
  const says = (reads: object, rule = "undetermined") =>
    matterOf(norm(rule, { answers: [question("yes", { reads })] })).says("screen.matter.would-read-sure");
  assert.ok(says(read("not_known", { shown: yesWay })));
  assert.ok(!says(read("not_known", { shown: [...yesWay, ...noWay], why: ["shown_both_ways"] })));
  assert.ok(!says(read("not_known")));
  assert.ok(!says(read("yes"), "followed"));
});

// canon:tgmwsy — A figure is kept as read, with an explicit sign, its unit, its currency and its precision
test("a sum of money is written as a reader writes it, with every digit the record holds", () => {
  assert.equal(figureText({ value: "72000", sign: "+", currency: "GBP" }), "£72,000");
  assert.equal(figureText({ value: "36000.00", sign: "-", currency: "USD" }), "−$36,000.00");
  assert.equal(figureText({ low: "1200", high: "1500", currency: "EUR" }), "€1,200 – €1,500");
  assert.equal(figureText({ value: "1200", currency: "CHF" }), "CHF 1,200");
  assert.equal(figureText({ value: "5", unit: "percent" }), "5%");
  // The two ends of a range carry their own signs, and what was given as about so much is told as that.
  assert.equal(figureText({ low: "-1200", high: "300", sign: "-", currency: "USD" }), "−$1,200 – $300");
  assert.equal(figureText({ value: "40", sign: "+", precision: "approximate" }), "≈ 40");
  // So is what its source rounded, a range's two ends each by itself.
  assert.equal(figureText({ value: "4200000", sign: "+", currency: "USD", precision: "rounded" }), "≈ $4,200,000");
  assert.equal(
    figureText({ low: "2000000", high: "3000000", currency: "USD", precision: "range", highPrecision: "rounded" }),
    "$2,000,000 – ≈ $3,000,000",
  );
});

// canon:z17m3g — "In force on this date?" has four answers, each with its reason
test("the days a rule was in force are told as from the one until the other, and a bound that isn't stated is said to be so", () => {
  const start = { stated: true, date: { value: "2026-04-01", precision: "day" } };
  const end = { stated: true, date: { value: "2026-11-09", precision: "day" } };
  const none = { stated: false };
  const on = (covered: object) => {
    const { keys } = matterOf(
      norm("followed", { inForce: { answer: "in_force", reason: { covered }, version: "STD-1" } }),
    );
    return ["from", "until", "no-start", "no-end"].filter((key) => keys.includes(`screen.subject.${key}`));
  };
  assert.deepEqual(on({ start, end }), ["from", "until"]);
  assert.deepEqual(on({ start, end: none }), ["from", "no-end"]);
  assert.deepEqual(on({ start: none, end }), ["until", "no-start"]);
  assert.deepEqual(on({ start: none, end: none }), ["no-start", "no-end"]);
});
