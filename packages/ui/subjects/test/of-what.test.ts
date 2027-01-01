// What a page says of something it can't tell, says of what it is, with the way on: a contract that only money concerns,
// a claim about one of two people of one name, a birth, a rule that may not be in force, an order that may not stand, a
// sum over more than one quarter, and columns that were given no name.
import assert from "node:assert/strict";
import test from "node:test";
import type { Calculation, FiguresChosen } from "@civicsmith/substrate-analysis";
import type { Entity } from "@civicsmith/substrate-entities";
import type { ClaimsOn, IdentityClaim, IdentityCluster, PersonFact } from "@civicsmith/substrate-people";
import type { Walked } from "@civicsmith/substrate-traverse";
import { type ApartAsked, askApart } from "@civicsmith/ui-apart";
import { keysIn, type Reading, together, type ViewPart } from "@civicsmith/ui-shell";
import { calculation } from "../src/calculation.ts";
import { triedOn } from "../src/calculation-figures.ts";
import { aTable } from "../src/calculation-forms.ts";
import type { CalculationView } from "../src/calculation-page.ts";
import { lookAtSector, type Source } from "../src/choosing.ts";
import { OPS } from "../src/ops.ts";
import type { Named, Names } from "../src/parts.ts";
import { person } from "../src/person.ts";
import { factsOn } from "../src/person-facts.ts";
import { askGraph, connectionsOn } from "../src/person-graph.ts";
import type { Memory, Part, PersonView } from "../src/person-page.ts";
import { inForceSaid } from "../src/person-rule.ts";
import { sameOn } from "../src/person-same.ts";
import { addStatement } from "../src/person-stating.ts";
import { proceeding } from "../src/proceeding.ts";
import { NOW, shown } from "./shown.ts";

const WAITING = { is: "waiting" } as const;
const UNREAD: Reading<never> = { is: "unreached" };
const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const NAMES: Names = {
  entity: (id) => ({ label: `Name of ${id}`, kind: "person" }),
  document: () => "unseen",
  event: () => "unseen",
};
const named = <T>(given: T): Reading<Named<T>> => yes({ given, names: NAMES });
const AT = "2026-12-30T10:00:00.000Z" as Entity["registered"];
const ANN = "ann" as string as PersonFact["by"];
const SELF = "ENT-1" as Entity["id"];
const OTHER = "ENT-7" as Entity["id"];
const PASSAGE = {
  document: "INFO-1",
  extent: { kind: "pdf-page", page: 0, ref: "page 1" },
} as Source["passage"] & PersonFact["cites"];
const SOURCE: Source = { passage: PASSAGE, document: { name: "Notice", address: null }, excerpt: null };
const entity = (id: Entity["id"], more: Partial<Entity> = {}): Entity => ({
  ...{ id, kind: "person", label: "Tobias Fenn", aliases: [], identifiers: [], registered: AT, removed: [] },
  ...more,
});
const WAITS: Part["more"] = {
  ...{ lines: WAITING, relations: WAITING, documents: WAITING, count: WAITING, naming: WAITING, events: WAITING },
  ...{ graph: WAITING, removedLines: WAITING },
};
const part = (draws: (part: Part) => ViewPart, more: Partial<Part["more"]>, memory: Partial<Memory> = {}) =>
  shown(
    {
      memory: person.memory,
      draw: (view: PersonView) => together(draws({ entity: entity(SELF), more: { ...WAITS, ...more }, view })),
    },
    SELF,
    {},
    memory,
  );

const WALKED: Walked = {
  ...{ paths: [], reached: null, level: null, hubs: [], truncated: null, atDepth: [], visited: 1, at: AT, depth: 2 },
  removed: [],
};
/** The ops that are asked of an answer in turn. */
const askedOf = (ask: unknown, answer: unknown): readonly string[] =>
  (ask as { each: { then: (answer: unknown) => readonly { request: { op: string } }[] } }).each
    .then(answer)
    .map(({ request }) => request.op);

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("nothing is said to be joined to somebody only where no money is recorded on them either", () => {
  const graph = askGraph(SELF, person.memory, () => NOW);
  assert.deepEqual(askedOf(graph, WALKED), ["labels_of", "money_of"]);
  // A walk that was cut is told as that, and asks nothing more.
  assert.deepEqual(askedOf(graph, { ...WALKED, truncated: { bound: "nodes", cut: [] } }), ["labels_of"]);
  const said = (...beside: readonly Reading<{ readonly moneyOn: boolean }>[]) => {
    const { says } = part(connectionsOn, { graph: yes({ given: WALKED, names: NAMES, beside }) });
    return ["none", "money", "money-unread"].map((one) => says(`screen.person.connections-${one}`));
  };
  assert.deepEqual(said(yes({ moneyOn: false })), [1, 0, 0]);
  assert.deepEqual(said(yes({ moneyOn: true })), [0, 1, 0]);
  assert.deepEqual(said(UNREAD), [0, 0, 1]);
  assert.deepEqual(said(WAITING), [0, 0, 0]);
});

// canon:b2hfhj — There is one entity per person across every role and every source
test("whoever a claim names is told from another of that name by what is recorded of them", () => {
  const claim: IdentityClaim = {
    ...{
      id: "IDC-1" as IdentityClaim["id"],
      a: SELF,
      b: OTHER,
      kind: "same_as",
      basis: { memberWord: "I know both." },
    },
    ...{ ground: { found: "member_word", bears: true }, inText: null, grade: { scale: "connection", letter: "D" } },
    ...{ note: "I know both.", valid: { valid: { from: null, to: null } }, by: ANN, at: AT, withdrawn: null },
  } as IdentityClaim;
  const claims: ClaimsOn = { standing: [claim], withdrawn: [], removed: [] };
  const cluster: IdentityCluster = { person: SELF, records: [SELF, OTHER], claims: [], removed: [] };
  const asked = (kind: string) => askApart(OTHER, () => NOW).map((one) => JSON.stringify(one).includes(kind));
  assert.deepEqual(
    [asked("read_entity"), asked("lines_of")],
    [
      [true, false],
      [false, true],
    ],
  );
  const numbered = entity(OTHER, { identifiers: [{ space: "person", value: "P-77", valid: null, basis: null }] });
  const drawn = (...beside: readonly Reading<ApartAsked>[]) =>
    part(sameOn, { claims: yes({ given: claims, names: NAMES, beside }), identity: named(cluster) });
  const told = drawn(yes({ entity: numbered }), UNREAD);
  assert.ok(told.text.includes("P-77"));
  assert.deepEqual([told.says("screen.subject.added-on"), told.says("screen.subject.who-unread")], [1, 1]);
  assert.equal(drawn(UNREAD, WAITING).says("screen.subject.who-unread"), 1);
  assert.equal(drawn().says("screen.subject.who-unread"), 0);
});

// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:8ghvb1 — Undetermined is a first-class answer
test("a birth is of its day and never held from one day to another, and of a name it is said what isn't dated", () => {
  const fact = (kind: PersonFact["kind"]): PersonFact => ({
    ...{ id: "PFC-1" as PersonFact["id"], person: SELF, kind, value: "1970-05-01", cites: PASSAGE, inText: true },
    valid: { valid: { from: null, to: null } },
    ...{ grade: { scale: "capture", letter: "C" }, by: ANN, at: AT, withdrawn: null },
  });
  const held = (kind: PersonFact["kind"]) => {
    const { says } = part(factsOn, { facts: named([fact(kind)]) });
    return [says("screen.subject.when-held"), says("screen.subject.no-dates")];
  };
  assert.deepEqual(
    [held("birth"), held("death"), held("name")],
    [
      [0, 0],
      [0, 0],
      [1, 1],
    ],
  );

  const day = (value: string, from: string | null) => {
    const one = { ...fact("death"), value, valid: { valid: { from, to: null, precision: "day" } } } as PersonFact;
    const { says } = part(factsOn, { facts: named([one]) });
    return [says("screen.person.fact-on-is"), says("screen.person.fact-on-none")];
  };
  assert.deepEqual(
    [day("20 September 2026", "2026-09-20"), day("20 September 2026", null), day("2026-09-20", "2026-09-20")],
    [
      [1, 0],
      [0, 1],
      [0, 0],
    ],
  );

  const stating = (kind: string) =>
    part(
      (one) => addStatement(one),
      {},
      {
        stating: `person ${kind}`,
        source: { ...person.memory.source, state: { words: "", chosen: SOURCE } },
      },
    );
  const sent = (kind: string, value: string, on = "") =>
    (
      stating(kind)
        .of(OPS.recordPersonFact)[0]
        ?.args({
          typed: (name: string) =>
            ({ "person-0-value": value, "person-0-from": "2020-01-01", "person-0-on": on })[name] ?? "",
          chosen: () => null,
        }) as { readonly valid: unknown }
    ).valid;
  assert.equal(stating("birth").says("screen.subject.since-field"), 0);
  assert.equal(stating("name").says("screen.subject.since-field"), 1);
  assert.deepEqual(sent("birth", "1970-05-01"), { valid: { from: "1970-05-01", to: null, precision: "day" } });
  const inWords = { valid: { from: "2026-09-20", to: null, precision: "day" } };
  assert.deepEqual(sent("death", "20 September 2026", "2026-09-20"), inWords);
  assert.deepEqual(sent("death", "in May 1970"), { valid: { from: null, to: null, precision: "day" } });
  assert.deepEqual(sent("name", "T. Fenn"), { valid: { from: "2020-01-01", to: null, precision: "day" } });
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("that it can't be told whether a rule is in force, or an order still stands, is said of that and not of the thing", () => {
  const rule = (answer: Parameters<typeof inForceSaid>[0]) => {
    const keys: readonly string[] = keysIn(inForceSaid(answer, () => null));
    return [keys.includes("screen.person.rule-in-force"), keys.includes("screen.standard.end-untold")];
  };
  const reason = { boundNotStated: "end" } as const;
  assert.deepEqual(rule({ source: "norm", answer: { answer: "undetermined", reason, version: null } }), [true, true]);
  assert.deepEqual(rule({ source: "norm", answer: { answer: "in_force", reason, version: null } }), [false, false]);

  const order = (answer: { readonly state: string; readonly why: string }) =>
    shown(proceeding, "ENT-5", {
      entity: yes(entity("ENT-5" as Entity["id"], { kind: "proceeding" })),
      read: named({
        facet: {
          ...{ proceeding: "ENT-5", forum: "ENT-2", number: "RG26-1", kind: "writ", description: "", caption: null },
          ...{ placeUndetermined: [], removed: [], label: "Lease case", by: "ann", at: AT },
        },
        ...{ parties: { parties: [], undetermined: [], truncated: false, removed: [] }, judgments: [] },
      }),
      judged: yes({
        given: { items: [{ norm: "STD-1", form: "order", citation: "Order of 14 December" }], next: null, removed: [] },
        more: { "stands STD-1": yes({ stands: { answer, date: "2026-12-31", removed: [] } }) },
      }),
    }).says("screen.proceeding.stands-whether");
  assert.equal(order({ state: "undetermined", why: "history_unread" }), 1);
  assert.equal(order({ state: "standing", why: "affirmed" }), 0);
});

// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
test("a sum refused since its figures are of more than one quarter offers the days it is worked out for", () => {
  type Over = Extract<FiguresChosen["resolution"], { readonly over: unknown }>["over"];
  const tried = (over: Over, code: string) => {
    const figures: FiguresChosen = { resolution: { by: "asked", over }, combining: "sum", states: null, named: [] };
    const asked = { period: { value: "2026-10-01/2026-12-31" }, terms: { figures } };
    const facts = [
      { name: "reason", code, owner: "@civicsmith/found-calc" },
      { name: "step", value: "total" },
    ];
    return shown(
      { memory: calculation.memory, draw: (view: CalculationView) => together(triedOn(view, null, [], NAMES)) },
      "MSR-1",
      { trial: { is: "refused", refusal: { code: "recipe_refused", facts }, op: null } },
      { tried: { args: asked as Pick<Calculation, "period" | "terms"> } },
    );
  };
  const days = { unit: "named", start: "2026-10-01", end: "2026-12-31" } as const;
  const offers = (page: ReturnType<typeof tried>) => page.says("screen.calculation.days-instead-take");
  const mixed = tried({ unit: "quarter" }, "sum_mixed_period");
  assert.deepEqual([mixed.says("screen.calculation.periods-mixed"), offers(mixed)], [1, 1]);
  assert.equal(offers(tried(days, "sum_mixed_period")), 0);
  assert.equal(offers(tried({ unit: "quarter" }, "sum_mixed_currency")), 0);
});

// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
test("whoever goes on to the columns with none named is asked for their names", () => {
  const needed = (columnsLack: boolean) =>
    shown(
      { memory: calculation.memory, draw: (view: CalculationView) => together(aTable(view)) },
      null,
      {},
      { form: "table", columnsLack },
    ).says("screen.calculation.columns-needed");
  assert.deepEqual([needed(true), needed(false)], [1, 0]);
});

// canon:kvrsbe — An obligor that is not a government body names the public body it acts for and the office that enforces the duty
test("the page on which a form's missing fact is recorded opens beside the form", () => {
  const view = JSON.stringify(lookAtSector({ id: OTHER, label: "The City", kind: "institution" }));
  assert.ok(view.includes('"target":"_blank"'));
});
