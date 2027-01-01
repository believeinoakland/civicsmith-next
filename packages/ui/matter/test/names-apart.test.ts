// Those of one name where a part of the harm, a figure or a plan is about somebody: told apart as they are found, and
// beside the one chosen. And a year looked for with nothing typed. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { Entity, EntityKind } from "@civicsmith/substrate-entities";
import type { Chosen, Found } from "@civicsmith/ui-apart";
import { called, keysIn, type Reading, type View } from "@civicsmith/ui-shell";
import { harmForm } from "../src/harm-making.ts";
import { matter } from "../src/matter.ts";
import type { MatterView } from "../src/matter-seen.ts";
import type { Answer } from "../src/ops.ts";
import { plan } from "../src/plan.ts";
import { type Laying, type Memory, namedByPlan, type PlanView, type Writing } from "../src/plan-seen.ts";
import { whomTo } from "../src/plan-whom.ts";
import { type HarmMade, MONEY_OF, NO_FIGURE, NOTHING_WAS } from "../src/telling-seen.ts";
import { keysNamed } from "../src/things.ts";
import { givenTo } from "./drawn.ts";
import { AT, yes } from "./given.ts";
import { planOn } from "./plan-drawn.ts";
import { PLAN, read as readAs } from "./plan-given.ts";

const UNREAD: Reading<never> = { is: "unreached" };
const WAITING: Reading<never> = { is: "waiting" };
const fenn = (id: string, kind: EntityKind): Entity => ({
  ...{ id: id as Entity["id"], kind, label: "Fenn", aliases: [], identifiers: [] },
  ...{ registered: AT as Entity["registered"], removed: [] },
});
const found = (kind: EntityKind) => {
  const [one, other] = [fenn("ENT-1", kind), fenn("ENT-2", kind)];
  return yes({ items: [one, other], next: null, who: { [one.id]: UNREAD, [other.id]: UNREAD } } satisfies Found);
};
const CHOSEN: Chosen = {
  entity: fenn("ENT-1", "person"),
  others: { is: "read", value: { shared: true, who: null } },
};
/** How often one is told from another, and how often it is said that this couldn't be read. */
const told = (view: View) => {
  const keys: readonly string[] = keysIn(view);
  return ["screen.subject.added-on", "screen.apart.others-unread"].map(
    (key) => keys.filter((one) => one === key).length,
  );
};

const HARM: HarmMade = {
  ...{ does: "harm", nth: 0, place: "harm STD-1 ", determination: "DETR-1", project: "PROJ-1", looking: null },
  ...{ rule: { norm: "STD-1", portion: null }, revises: null, isNothing: false, affected: "person", entity: null },
  ...{ namedIn: null, measure: null, unit: null, how: null, figure: null, shownBy: [], shownByQuestions: [] },
  ...{ cameBy: null, was: NOTHING_WAS, ...NO_FIGURE },
};
const WHO = { id: "ENT-1", shown: called("Fenn") };
const looking = (slot: string) => ({ slot, words: "fenn", document: null, name: null });
const onMatter = (
  readings: Readonly<Record<string, Reading<never>>>,
  remember: (some: { readonly open: HarmMade }) => void = () => {},
) =>
  ({
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? { is: "waiting" } }),
    liking: { language: "en" },
    remember,
  }) as unknown as MatterView;

// canon:b2hfhj — There is one entity per person across every role and every source
// canon:1rd2xv — A harmed party may be a person, the record names a harmed person a document names, and a source or whistleblower stays protected
test("whom a part of the harm reached, and whose money a figure is of, is told from another of the name", () => {
  const subjects = found("person");
  const form = (made: Partial<HarmMade>, readings: Readonly<Record<string, Reading<never>>>) =>
    told(harmForm(onMatter(readings), { ...HARM, ...made }));
  assert.deepEqual(form({ looking: looking("who") }, { subjects }), [2, 0]);
  assert.deepEqual(form({ entity: WHO }, { whoApart: yes(CHOSEN) }), [1, 0]);
  const figure = { how: "computed", figureBy: "fact" } as const;
  assert.deepEqual(form({ ...figure, looking: looking(MONEY_OF) }, { subjects }), [2, 0]);
  // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
  assert.deepEqual(form({ ...figure, moneyOf: WHO }, { moneyApart: UNREAD }), [0, 1]);
});

test("a year looked for with nothing typed says what to write, and goes on listing every fact", () => {
  const facts = yes({ given: { items: [], next: null, removed: [] }, each: [] });
  const made: HarmMade = { ...HARM, how: "computed", figureBy: "fact", entity: WHO, moneyOf: WHO };
  const kept: { readonly open: HarmMade }[] = [];
  const view = onMatter({ facts }, (some) => kept.push(some));
  const first = harmForm(view, made);
  givenTo<{ readonly does: (given: object) => void }>(first, "facts-from").does({ typed: () => " " });
  const open = kept[0]?.open ?? assert.fail("nothing was kept");
  const says = (one: View) => {
    const keys: readonly string[] = keysIn(one);
    return ["screen.matter.facts-from-needed", "screen.matter.no-money-fact"].map((key) => keys.includes(key));
  };
  assert.deepEqual(
    [says(first), says(harmForm(view, open))],
    [
      [false, true],
      [true, true],
    ],
  );
  const address = { subject: "DETR-1", within: null, secret: null };
  const asked = matter.asks(address, { ...matter.memory, open }, null, null, () => 0);
  assert.ok("facts" in asked && "whoApart" in asked && "moneyApart" in asked);
});

const WRITING: Writing = {
  ...{ option: null, began: "", nth: 0, category: "", tier: "", serves: [], takesUp: null, whom: "organization" },
  ...{ to: null, dates: [], dateFrom: "", cites: null, lobbies: null, restores: null, sought: null },
};
const LAYING: Laying = {
  ...{ scenario: null, began: "", nth: 0, since: AT, choosing: 0, owes: null, sought: null },
  phases: [{ key: "one", nth: 0, on: "occurrence", hangs: {}, duty: null }],
};
const NAMED = { id: "ENT-1", name: "Fenn" };

// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
test("whom a step of a plan speaks to, and whose duty it waits for, is told from another of the name", () => {
  const whom = (writing: Partial<Writing>, readings: object) =>
    told(whomTo({ readings } as unknown as PlanView, { ...WRITING, ...writing }, undefined, () => {}));
  assert.deepEqual(whom({ sought: { for: "whom", words: "fenn" } }, { subjects: found("body") }), [2, 0]);
  assert.deepEqual(whom({ to: NAMED }, { toApart: yes(CHOSEN) }), [1, 0]);

  const laid = (laying: Partial<Laying>, more: Readonly<Record<string, Reading<never>>>) =>
    told(planOn({}, "joined", { laying: { ...LAYING, ...laying } }, undefined, undefined, more).view);
  assert.deepEqual(laid({ sought: { for: "owes", words: "fenn" } }, { offices: found("office") }), [2, 0]);
  assert.deepEqual(laid({ owes: NAMED }, { owesApart: yes(CHOSEN) }), [1, 0]);
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("each office that a plan names already is told apart too, as the choice among them is opened", () => {
  const read = readAs<Answer<"readActionPlan">>({ plan: PLAN });
  const given = read.is === "read" ? read.value : assert.fail("the plan is read");
  const labels = yes({ of: "labels", is: [{ id: "ENT-1", label: "Fenn", kind: "office" }] });
  const each = keysNamed(namedByPlan(given)).map((key) => (key === "labels" ? labels : WAITING));
  const kept: Partial<Memory>[] = [];
  const closed = { laying: { ...LAYING, choosing: null } };
  const { view } = planOn({}, "joined", closed, (some) => kept.push(some), undefined, { plan: yes({ given, each }) });
  givenTo<{ readonly does: () => void }>(view, "duty-0").does();
  const laying = kept[0]?.laying ?? assert.fail("nothing was kept");
  assert.deepEqual([laying.choosing, laying.near], [0, [NAMED]]);

  const near = (reading: Reading<never>) =>
    planOn({}, "joined", { laying }, undefined, undefined, { "near:ENT-1": reading });
  assert.deepEqual(
    [yes(CHOSEN), UNREAD].map((reading) => told(near(reading).view)),
    [
      [1, 0],
      [0, 1],
    ],
  );
  const isComing = "screen.subject.who-waiting";
  const coming: Chosen = { ...CHOSEN, others: { is: "waiting" } };
  assert.deepEqual(
    [WAITING, yes(coming), yes(CHOSEN)].map((reading) => near(reading).keys.includes(isComing)),
    [true, true, false],
  );
  const asked = (change: Partial<Laying>) => {
    const memory = { ...plan.memory, laying: { ...laying, ...change } };
    const asks = plan.asks({ subject: "PLAN-1", within: null, secret: null }, memory, null, null, () => 0);
    return ["near:ENT-1", "owesApart"].filter((name) => name in asks);
  };
  assert.deepEqual([asked({}), asked({ owes: NAMED }), asked({ choosing: null })], [["near:ENT-1"], ["owesApart"], []]);
});
