// What a project's page says is open before a closing and what it keeps, and what the page leads to, drawn part by part from
// given readings; and, on Objective, that an amount rests on what members entered. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { type Arguments, type Reading, together, type View } from "@civicsmith/ui-shell";
import { objective } from "../src/objective.ts";
import { going } from "../src/objective-measure.ts";
import type { Answer, OPS } from "../src/ops.ts";
import { project } from "../src/project.ts";
import { actsBeside } from "../src/project-beside-rules.ts";
import { ending } from "../src/project-life.ts";
import type { ProjectView } from "../src/project-seen.ts";
import { workedOut } from "../src/project-worked.ts";
import { AT, drawn, yes } from "./drawn.ts";

const PROJECT = "PROJ-1";
type Of<Name extends keyof typeof OPS> = Arguments<Answer<Name>>;
type Item<Name extends keyof typeof OPS> = Of<Name> extends { readonly items: readonly (infer One)[] } ? One : never;

const refused: Reading<never> = { is: "refused", refusal: { code: "not_joined" }, op: null };
const standing = (position: Of<"projectStanding">["position"]) => {
  const is: Of<"projectStanding"> = {
    ...{ project: PROJECT, name: "The sewer fund", position, administrator: false, sight: "hidden", active: true },
  };
  return yes(is);
};
type Work = Pick<Of<"readProject">, "stage" | "questions" | "work" | "watched" | "withheld">;
const work = (life: Work["stage"]["life"] = { is: "open" }) => {
  const is: Work = {
    stage: { stage: "forming", atLeast: null, life, withheld: false, stages: [] },
    questions: { open: 0, concluded: 0, deferred: 0, dismissed: 0, left: 0 },
    work: { open: false, awaited: false, fetches: false, quietSince: null, withheld: false },
    ...{ watched: null, withheld: false },
  };
  return yes(is);
};
type Readings = Readonly<Record<string, Reading<never>>>;
/** One part of the project's page. */
const part = (
  draw: (view: ProjectView) => View | null,
  readings: Readings,
  position: "owner" | "uninvited" = "owner",
) =>
  drawn(
    { ...project, draw: (view: ProjectView) => together(draw(view)) },
    {
      subject: PROJECT,
      readings: { standing: standing(position), work: work(), ...readings },
    },
  );

// ---- closing it ----

const actions = (state: Item<"actions">["state"], next: string | null = null) => yes({ items: [{ state }], next });
const plans = (state: Item<"plans">["state"]) => yes({ given: { items: [{ state }], next: null }, each: [] });
const milestones = (stands: Item<"milestones">["stands"]) =>
  yes({ items: [{ stands }], next: null, withheld: false, sourceWithheld: false });
const OPEN = ["actions", "plans", "dates", "untold"].map((one) => `screen.project.close-${one}`);
const toldOpen = (readings: Readings) => OPEN.filter((key) => part(ending, readings).says(key));

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("before a closing it is said that an action, a plan or a milestone is open, or that it can't be told", () => {
  const [actionsSaid, plansSaid, datesSaid, untold] = OPEN;
  const open = { actions: actions("awaiting"), plans: plans("paused"), milestones: milestones("stuck") };
  assert.deepEqual(toldOpen(open), [actionsSaid, plansSaid, datesSaid]);
  const done = { actions: actions("resolved"), plans: plans("closed"), milestones: milestones("met") };
  assert.deepEqual(toldOpen(done), []);
  assert.deepEqual(toldOpen({ ...done, actions: actions("abandoned", "ACT-1") }), [untold]);
  assert.deepEqual(toldOpen({ ...done, plans: refused }), [untold]);
  assert.deepEqual(toldOpen({ ...open, milestones: milestones("undetermined") }), [actionsSaid, plansSaid, untold]);
  assert.deepEqual(toldOpen({}), []);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a project closed with no measure of success says that it had none, not that what it lacked can't be worked out", () => {
  const closed = (state: "cannot_be_computed" | "not_met") =>
    work({
      ...{ is: "closed", as: "resolved", by: "dev", at: AT, why: null, supersededBy: null },
      left: { state, gaps: [], more: false, withheld: false },
    });
  const none = part(ending, { work: closed("cannot_be_computed") });
  assert.ok(none.says("screen.project.left-no-measure") && !none.says("screen.project.left"));
  const some = part(ending, { work: closed("not_met") });
  assert.ok(some.says("screen.project.left") && !some.says("screen.project.left-no-measure"));
});

// ---- what it leads to ----

const beside: Item<"determinations"> = {
  ...{ determination: "DET-1", project: PROJECT, act: { event: "EVT-1", office: "ENT-1" } },
  norms: [
    {
      ...{ norm: "NORM-1", portion: null, reads: "not_followed", called: "noncompliant" },
      ...{ outcome: "noncompliant", determined: "noncompliant", part: null },
    },
  ],
  ...{ standing: { is: "live" }, stirred: [], withheld: false, by: "ana", at: AT },
};
const name: Of<"namesOfNorms">[number]["name"] = { kind: "statute", citation: "Code 12", superseded: false };
const offices: Of<"labelsOf"> = [{ id: "ENT-1", label: "The permit office", kind: "body" }];
const acts = (items: readonly Item<"determinations">[]) =>
  yes({
    given: { items, next: null },
    each: [
      { of: "rules", is: [{ id: "NORM-1", name }] },
      { of: "offices", is: offices },
    ].map(yes),
  });

// canon:e7r034 — Project
test("an act beside a rule leads to its page by its rule and its office, and no outcome stands in the row", () => {
  const { text, says } = part(actsBeside, { besideRules: acts([beside]) });
  assert.ok(["DET-1", "Code 12", "The permit office", `/app/matter/new/${PROJECT}`].every((one) => text.includes(one)));
  assert.ok(!/followed|compliant/.test(text) && !says("screen.plan.no-acts"));
  const none = part(actsBeside, { besideRules: acts([]) }, "uninvited");
  assert.ok(none.says("screen.plan.no-acts") && !none.text.includes("/app/matter/new"));
});

// canon:e7r034 — Project
test("what was worked out for the project leads to its page, with whether it was accepted", () => {
  type Worked = Pick<Item<"calculationsOf">, "id" | "question" | "accepted">;
  const made: Worked = { id: "CALC-1", question: "What was paid?", accepted: null };
  const accepted: Worked = { ...made, id: "CALC-2", accepted: { by: "ana", at: AT } };
  const worked = (items: readonly Worked[]) => yes({ items, next: null, removed: [] });
  const { text, says } = part(workedOut, { worked: worked([made, accepted]) });
  assert.ok(
    ["/app/calculation/CALC-1", "/app/calculation/CALC-2", "What was paid?"].every((one) => text.includes(one)),
  );
  assert.ok(says("screen.project.worked-open") && says("screen.project.worked-accepted"));
  assert.ok(part(workedOut, { worked: worked([]) }).says("screen.project.worked-none"));
});

// canon:e7r034 — Project
test("the project's page has both lists", () => {
  const { says } = drawn(project, { subject: PROJECT, readings: { standing: standing("joined") } });
  assert.ok(says("screen.project.beside-rules") && says("screen.project.worked"));
});

// ---- Objective ----

// canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
test("what an instance comes to says that it rests on what members entered, where a figure wasn't found", () => {
  const need = { key: "need-1", needs: "flow" } as const;
  const measured: Pick<Of<"readProject">, "progress" | "condition"> = {
    progress: {
      ...{ state: "undetermined", why: "some_undetermined", at: AT },
      needs: [
        {
          ...{ ...need, state: "undetermined", why: "some_undetermined", removed: [] },
          ...{ matched: 1, meeting: 0, short: 0, undetermined: 1, share: 100 },
        },
      ],
    },
    condition: {
      needs: [
        {
          ...{ ...need, progression: "purchase", of: "ENT-1", through: null, ofKind: null, amount: null },
          ...{ stages: ["award"], letter: null, share: 100 },
        },
      ],
      ...{ withheld: false, by: "dev", at: AT, why: { act: "a", drafted: null, words: "why", gone: null } },
    },
  };
  const told = (unfound: readonly string[]) => {
    const one: Item<"instancesOf"> = {
      ...{ of: "ENT-1", state: "undetermined", lacks: [], noneExists: [], discharged: [], letter: null, weakest: null },
      amount: { total: "270", from: ["FACT-1", "FACT-2"], ...(unfound.length > 0 && { unfound }) },
      removed: [],
    };
    const instances = yes({ given: { items: [one], next: null, withheld: false }, each: [yes(offices)] });
    const { says } = drawn(
      { ...objective, draw: going },
      {
        subject: PROJECT,
        memory: { counted: { need: "need-1", on: [] } },
        readings: { work: yes(measured), instances },
      },
    );
    assert.ok(says("screen.objective.comes-to"));
    return ["screen.money.sum-not-found-one", "screen.money.sum-not-found"].filter(says);
  };
  assert.deepEqual(told(["FACT-1"]), ["screen.money.sum-not-found-one"]);
  assert.deepEqual(told(["FACT-1", "FACT-2"]), ["screen.money.sum-not-found"]);
  assert.deepEqual(told([]), []);
});
