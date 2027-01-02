// What a spreadsheet's tied cells were held against; what a check says of the year of a figure that waits; what stands of a
// withdrawn figure's events; and what is made from something of a project by who has joined it and who hasn't, with who can
// read it. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { Calculation, Workbook } from "@civicsmith/substrate-analysis";
import type { Entity } from "@civicsmith/substrate-entities";
import type { EventTie, MoneyFact } from "@civicsmith/substrate-money";
import type { AmountCheck } from "@civicsmith/substrate-money-sums";
import type { Reading } from "@civicsmith/ui-shell";
import { calculation } from "../src/calculation.ts";
import { workOut } from "../src/calculation-forms.ts";
import type { CalculationView } from "../src/calculation-page.ts";
import { moneyTrail } from "../src/money.ts";
import type { ChecksRead, FactAsked, Reads, SetRead } from "../src/money-page.ts";
import { OPS } from "../src/ops.ts";
import type { Names } from "../src/parts.ts";
import { shown } from "./shown.ts";

const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const AT = "2026-12-29T10:00:00.000Z" as MoneyFact["at"];
const BY = "ann" as MoneyFact["by"];
const PROJECT = "PROJ-1" as ProjectStanding["project"];
const NAMES: Names = { entity: () => null, document: () => "unseen", event: () => "unseen" };
const own = (position: ProjectStanding["position"]): Reading<readonly ProjectStanding[]> =>
  yes([
    {
      ...{ project: PROJECT, name: "Pier" as ProjectStanding["name"], position, administrator: false },
      ...{ sight: null, active: true },
    },
  ]);

// ---- calculations ----

const FIGURE = { value: "90000", sign: "+", precision: "exact" } as const;
const worked = (more: Partial<Calculation>): Calculation => ({
  ...{ id: "CALC-1" as Calculation["id"], engine: "recipe", kind: "total", question: "What was paid?" },
  terms: {
    ...{ counts: "payments", population: null, definition: null, measuresOn: null },
    figures: { resolution: { by: "natural" }, combining: null, states: null, named: [] },
  },
  period: { value: "2025", precision: "edtf", zone: "Europe/London" },
  inputs: [],
  ...{ recipe: null, workbook: null, threshold: null, method: "bio-calc/2", methodNote: null, evidenceOf: [] },
  resultKey: null,
  results: {
    ...{ value: { figure: FIGURE }, denominator: null, transfersBetweenFunds: false, figures: null, trace: [] },
    apart: { undetermined: 0, outOfView: 0, withdrawn: 0 },
  },
  ...{ computedAt: AT, target: null, passagesUndetermined: [], status: "agrees", accepted: null, focus: null },
  grade: { grade: { scale: "capture", letter: "C" }, parties: null, inputs: [], method: "bio-calc/2" },
  ...{ by: BY, at: AT },
  ...more,
});

// canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
test("cells tied to a figure entered are never told as held against their source, and those tied to a table are", () => {
  const given = worked({
    engine: "workbook",
    kind: null,
    workbook: "b".repeat(64) as NonNullable<Calculation["workbook"]>,
  });
  const tie = { passagesUndetermined: [], by: BY, at: AT, withdrawn: null } as const;
  const cites = { document: "INFO-1", extent: { kind: "document", ref: "document" } } as Extract<
    Workbook["bindings"][number]["source"],
    { readonly figure: unknown }
  >["cites"];
  const table = "c".repeat(64) as Extract<Workbook["bindings"][number]["source"], { readonly table: unknown }>["table"];
  const book: Workbook = {
    ...{ calculation: given.id, capture: "b".repeat(64) as Workbook["capture"], recomputes: [], atAcceptance: null },
    bindings: [
      { ...tie, id: "CALC-1-B1", sheet: "Model", range: "A1:A2", source: { figure: FIGURE, cites } },
      { ...tie, id: "CALC-1-B2", sheet: "Model", range: "B1:B3", source: { table, range: "Sum" } },
    ],
    comparisons: [
      { binding: "CALC-1-B1", agree: 1, differ: 1, differing: [] },
      { binding: "CALC-1-B2", agree: 3, differ: 0, differing: [] },
    ],
    ...{ lint: [], methodNotes: [], checks: [], grade: given.grade },
    results: { cells: [{ sheet: "Model", cell: "C9", value: "90000" }], more: 0, untold: 0, allRead: true },
  };
  const named = <T>(of: T) => yes({ given: of, names: NAMES });
  const { says } = shown(calculation, given.id, { read: named(given), workbook: named(book) });
  assert.deepEqual(
    ["agree", "agree-entered", "differ", "differ-entered"].map((key) => says(`screen.calculation.cells-${key}`)),
    [1, 1, 0, 1],
  );
  assert.equal(says("screen.calculation.book-gives-tied"), 1, "what the file gives stands on the page");
});

// canon:x6e7zq — Calculation
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
test("what is worked out again from a project's calculation is made there, and told who reads it, by who has joined alone", () => {
  const again = worked({
    focus: PROJECT,
    inputs: [{ name: "rows", ref: { moneyFacts: ["MNY-1" as MoneyFact["id"]] }, fingerprint: null }],
  });
  const typed = (name: string) =>
    ({ "question-0": "What was paid?", "counts-0": "payments", "from-0": "2025" })[name] ?? "";
  const made = (position: ProjectStanding["position"]) => {
    const draw = (view: CalculationView) => workOut(view, { again });
    const readings = { projects: own(position), zone: yes("Europe/London") };
    const { says, of } = shown({ memory: calculation.memory, draw }, again.id, readings);
    const [create] = of(OPS.createCalculation);
    const { focus } = create?.args({ typed, chosen: () => null, reason: "" }) as Partial<Calculation>;
    return [focus, ...["who-sees", "not-joined"].map((key) => says(`screen.calculation.start-${key}`))];
  };
  assert.deepEqual(made("joined"), [PROJECT, 1, 0]);
  assert.deepEqual(made("uninvited"), [null, 0, 1]);
});

// ---- money ----

const ONE = "MNY-1" as MoneyFact["id"];
const figure = (more: Partial<MoneyFact> = {}): MoneyFact => ({
  ...{ id: ONE, kind: "payment", phase: "actual", stage: "paid", adjusts: null, basis: "cash" },
  figure: { asRead: "£36,000.00", value: "36000.00", sign: "+", precision: "exact", currency: "GBP" },
  period: { period: { value: "2026-09-04", precision: "day", zone: "Europe/London" }, fiscal: null },
  ...{ standing: { standing: "undetermined", why: "not_read" }, standingRemoved: [], debtPart: null },
  ...{ payer: { stated: false }, payee: { stated: false }, balanceClass: null, buys: null, concerns: [] },
  source: { passage: { document: "INFO-1", extent: { kind: "document", ref: "document" } } } as MoneyFact["source"],
  ...{ method: "typed", attestations: [], inquiry: null },
  grade: { reading: { scale: "capture", letter: "C" }, parties: null },
  ...{ by: BY, at: AT, withdrawn: null },
  ...more,
});
const asked = (fact: MoneyFact, ties: readonly EventTie[] = []): Reading<FactAsked> =>
  yes({
    given: {
      ...{ fact, adjustments: [], standings: [], ties, removed: [] },
      ...{ mayBeOne: { facts: [], more: false }, states: { states: [], others: [], said: [], removed: [] } },
    },
    names: NAMES,
  });

// canon:ctghwy — Money trail
// canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
test("a withdrawn figure still says which events it was tied to and parted from, by whom, with nothing to do about them", () => {
  const [first, second] = ["EVT-1", "EVT-2"] as unknown as readonly [EventTie["event"], EventTie["event"]];
  const ties = [
    { event: first, tied: true, by: BY, at: AT },
    { event: second, tied: false, by: BY, at: AT },
  ];
  const withdrawn = { by: BY, at: AT, reason: "Misread." };
  const fact = asked(figure({ concerns: [first], withdrawn, dayWithdrawn: true }), ties);
  const { says, of } = shown(moneyTrail, ONE, { fact });
  assert.deepEqual(
    ["tied-by", "parted-by", "tie-back-says", "tie-withdrawn", "tie-say"].map((key) => says(`screen.money.${key}`)),
    [1, 1, 0, 0, 0],
  );
  assert.equal(of(OPS.tieToEvent).length, 0);
});

// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
test("a check that waits says of each figure to choose from that its year, or that of the one beneath it, wasn't found", () => {
  const state = { ...{ figure: figure().figure, standing: figure().standing, standingRemoved: [] }, place: null };
  const check: AmountCheck = {
    chosen: { states: null, facts: [], resolution: { by: "natural" } },
    ...{ check: "committed_against_paid", counted: [], leftOut: [], shareRemoved: [], removed: [] },
    ...{ undetermined: "states_to_choose", suggested: null },
    waitsOn: [
      {
        why: "choice_needed",
        states: [
          { ...state, fact: ONE, laterThan: [], inText: { amount: true, period: false } },
          { ...state, fact: "MNY-2" as typeof ONE, laterThan: [], beneath: { amount: true, period: false } },
        ],
      },
    ],
  };
  const checks: ChecksRead = { given: [check], labels: [], sources: {} };
  const entity: Entity = {
    ...{ id: "ENT-5" as Entity["id"], kind: "contract", label: "Contract No. 2026-14", registered: AT },
    ...{ aliases: [], identifiers: [], removed: [] },
  };
  const facts: Reads["facts"] = { given: { given: { items: [], next: null, removed: [] }, names: NAMES }, more: {} };
  const readings = {
    entity: yes(entity),
    facts: yes(facts),
    sets: yes({ items: [], next: null }),
    checks: yes(checks),
  };
  const { says } = shown(moneyTrail, "ENT-5", readings);
  assert.deepEqual([says("screen.money.year-not-found"), says("screen.money.year-not-found-beneath")], [1, 1]);
});

// canon:7gkfw3 — A trail is a record of the team that may name a project as its focus
test("a project's trail is read by who hasn't joined with no act in it, and the next trail is begun outside the project", () => {
  const include = { fact: ONE, act: "include" as const, reason: "The same pier.", by: BY, at: AT };
  const set: Reading<SetRead> = yes({
    given: {
      ...{ id: "MSR-1" as SetRead["given"]["id"], purpose: "trail", label: "Pier 7", concerns: null, focus: PROJECT },
      ...{ by: BY, at: AT, reason: null, included: [include], acts: [include], removed: [], proposed: [] },
    },
    more: { [ONE]: asked(figure()) },
  });
  const page = (position: ProjectStanding["position"]) => {
    const { says, of } = shown(moneyTrail, "MSR-1", { set, projects: own(position) }, { form: "start" });
    const [begins] = of(OPS.createSet);
    const sent = begins?.args({ typed: () => "Decking", reason: "To add it up." }) as { readonly focus: string | null };
    const told = ["trail-not-joined", "start-who-sees", "start-not-joined", "bring"];
    return [of(OPS.actInSet).length, sent.focus, ...told.map((key) => says(`screen.money.${key}`))];
  };
  // The one act on a figure that is in the trail already is leaving it out.
  assert.deepEqual(page("joined"), [1, PROJECT, 0, 1, 0, 1]);
  assert.deepEqual(page("uninvited"), [0, null, 1, 0, 1, 0]);
});
