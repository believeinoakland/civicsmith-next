// What a choice between sources says of each figure whose amount or year wasn't found, or that of the one it was read
// from; what Calculation lists as worked out already; and in which project a trail's total is made. Drawn from given
// readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { Calculation, CalculationPage } from "@civicsmith/substrate-analysis";
import type { FactLabel, MoneyFact, MoneySet } from "@civicsmith/substrate-money";
import { keysIn, type Reading, together } from "@civicsmith/ui-shell";
import { calculation } from "../src/calculation.ts";
import { triedOn } from "../src/calculation-figures.ts";
import type { CalculationView } from "../src/calculation-page.ts";
import { moneyTrail } from "../src/money.ts";
import { figuresOn } from "../src/money-figures.ts";
import { countedDoubt, type MoneyView } from "../src/money-page.ts";
import { OPS } from "../src/ops.ts";
import type { Names } from "../src/parts.ts";
import { addressOf, NOW, shown } from "./shown.ts";

const AT = "2026-12-29T10:00:00.000Z" as MoneyFact["at"];
const BY = "ana" as MoneyFact["by"];
const ONE = "MNY-1" as MoneyFact["id"];
const NAMES: Names = { entity: () => null, document: () => "unseen", event: () => "unseen" };
const read = <T>(value: T): Reading<T> => ({ is: "read", value });
const [AMOUNT, YEAR] = ["screen.money.amount-not-found", "screen.money.year-not-found"];
const DOUBTS = [AMOUNT, YEAR, `${AMOUNT}-beneath`, `${YEAR}-beneath`] as const;

// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("a choice between sources says of each figure what wasn't found in the words cited for it, or beneath it", () => {
  const said = (...among: readonly (readonly (readonly [name: string, code: string])[])[]) => {
    const facts = among.flatMap((lacks, nth) => [
      { name: "input", value: "paid" },
      { name: "money_fact", value: `MNY-${nth + 1}` },
      { name: "figure", value: `${nth + 1}00 USD` },
      ...lacks.map(([name, code]) => ({ name, code })),
      { name: "period", value: "2024-03" },
      { name: "standing", code: "undetermined" },
    ]);
    const refusal = { code: "figures_wait", facts: [{ name: "reason", code: "choice_needed" }, ...facts] };
    const draw = (view: CalculationView) => together(triedOn(view, null, [], NAMES));
    const trial = { is: "refused", refusal, op: null };
    const { says } = shown({ memory: calculation.memory, draw }, "MSR-1", { trial }, { tried: { args: {} } });
    return DOUBTS.map(says);
  };
  assert.deepEqual(said([], []), [0, 0, 0, 0]);
  const own = [
    ["not_in_text", "amount"],
    ["not_in_text", "period"],
  ] as const;
  assert.deepEqual(said([], own), [1, 1, 0, 0]);
  assert.deepEqual(said(own, [["not_in_text_beneath", "amount"]]), [1, 1, 1, 0]);
});

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("of a figure read from another it is said that the other wasn't found, never that it wasn't itself", () => {
  const period: MoneyFact["period"] = {
    period: { value: "2026-09-04", precision: "day", zone: "Europe/London" },
    fiscal: null,
  };
  const fact: MoneyFact = {
    ...{ id: ONE, kind: "payment", phase: "actual", stage: "paid", adjusts: null, basis: "cash", period },
    figure: { asRead: "£90,000", value: "90000", sign: "+", precision: "exact", currency: "GBP" },
    ...{ standing: { standing: "undetermined", why: "not_read" }, standingRemoved: [], debtPart: null },
    ...{ payer: { stated: false }, payee: { stated: false }, balanceClass: null, buys: null, concerns: [] },
    ...{ source: { fact: "MNY-2" as MoneyFact["id"] }, beneath: { amount: false, period: false } },
    ...{ method: "typed", attestations: [], inquiry: null, by: BY, at: AT, withdrawn: null },
    grade: { reading: { scale: "capture", letter: "C" }, parties: null },
  };
  const said = (more: Partial<MoneyFact> = {}) => {
    const rows = [{ fact: { ...fact, ...more }, names: NAMES }];
    const draw = (view: MoneyView) => figuresOn(view, null, rows, "screen.money.none", []);
    return DOUBTS.map(shown({ memory: moneyTrail.memory, draw }, "MSR-1", {}).says);
  };
  assert.deepEqual(said(), [0, 0, 1, 1]);
  const unread = {
    period: null,
    fiscal: { label: "2026-27", body: null },
    undetermined: { why: "year_unstated", years: [] },
  } as const;
  // The cell, in whose place the table puts why the period can't be told, and then what opens beneath (`foundOrNot`).
  assert.deepEqual(said({ period: unread }), [0, 0, 1, 2]);

  const label: FactLabel = {
    ...{ figure: "£90,000", currency: "GBP", kind: "payment", phase: "actual", stage: "paid", period },
    ...{ standing: "undetermined", payer: { stated: false }, payee: { stated: false }, withdrawn: false },
  };
  const counted = (beneath: NonNullable<FactLabel["beneath"]>) =>
    keysIn(together(countedDoubt([ONE], [{ id: ONE, label: { ...label, beneath } }])));
  assert.ok(counted({ amount: false, period: true }).includes("screen.money.sum-not-found-one"));
  assert.ok(!counted({ amount: true, period: false }).includes("screen.money.sum-not-found-one"));
});

const PROJECT = "PRJ-1" as ProjectStanding["project"];
const include = { fact: ONE, act: "include" as const, reason: "The same pier.", by: BY, at: AT };
const TRAIL: MoneySet = {
  ...{ id: "MSR-1" as MoneySet["id"], purpose: "trail", label: "Pier 7", concerns: null, focus: PROJECT },
  ...{ by: BY, at: AT, reason: null, included: [include], acts: [include], removed: [], proposed: [] },
};

// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
test("a trail's total is made in its project, but for a member who was read to take no part in it", () => {
  const typed = (name: string) =>
    ({ "question-0": "What was paid?", "counts-0": "payments", "from-0": "2025" })[name] ?? "";
  const focusOf = (position: ProjectStanding["position"] | null) => {
    const standing = { project: PROJECT, name: "Pier" as ProjectStanding["name"], administrator: false };
    const all: readonly ProjectStanding[] =
      position === null ? [] : [{ ...standing, position, sight: null, active: true }];
    return { projects: read(all) };
  };
  const sent = (readings: object) => {
    const given = { set: read(TRAIL), zone: read("Europe/London"), ...readings };
    const [create] = shown(calculation, "MSR-1", given).of(OPS.createCalculation);
    const { inputs, focus } = create?.args({ typed, chosen: () => null, reason: "" }) as Partial<Calculation>;
    return [inputs, focus];
  };
  const inputs = [{ name: "rows", ref: { moneyFacts: [ONE] } }];
  assert.deepEqual(sent(focusOf("joined")), [inputs, PROJECT]);
  assert.deepEqual(sent(focusOf("owner")), [inputs, PROJECT]);
  assert.deepEqual(
    [sent(focusOf("invited")), sent(focusOf(null))],
    [
      [inputs, null],
      [inputs, null],
    ],
  );
  // Until it is read, the project is named, and a refusal would be told.
  assert.deepEqual(sent({}), [inputs, PROJECT]);
});

// canon:x6e7zq — Calculation
test("Calculation lists all that the team worked out, and on a trail what was worked out from its figures", () => {
  const worked: Calculation = {
    ...{ id: "CALC-7" as Calculation["id"], engine: "recipe", kind: "total", question: "What was paid?" },
    terms: { counts: "payments", population: null, definition: null, measuresOn: null, figures: null },
    period: { value: "2025", precision: "edtf", zone: "Europe/London" },
    inputs: [],
    ...{ recipe: null, workbook: null, threshold: null, method: "bio-calc/1", methodNote: null, evidenceOf: [] },
    resultKey: null,
    results: {
      value: { figure: { value: "90000", sign: "+", precision: "exact", currency: "GBP" } },
      denominator: null,
      apart: { undetermined: 0, outOfView: 0, withdrawn: 0 },
      ...{ transfersBetweenFunds: false, figures: null, trace: [] },
    },
    ...{ computedAt: AT, target: null, passagesUndetermined: [], status: "unchecked", accepted: null, focus: null },
    grade: { grade: { scale: "capture", letter: "C" }, parties: null, inputs: [], method: "bio-calc/1" },
    ...{ by: BY, at: AT },
  };
  const page = (...items: readonly Calculation[]): CalculationPage => ({ items, next: null, removed: [] });
  const all = shown(calculation, null, { over: read(page(worked)) });
  assert.deepEqual([all.says("screen.calculation.over-all"), all.text.includes("/app/calculation/CALC-7")], [1, true]);
  assert.equal(shown(calculation, null, { over: read(page()) }).says("screen.calculation.over-all-none"), 1);
  // Beside its result, the line of each says that a figure that it rests on wasn't found, as its own page does.
  const marked = shown(calculation, null, { over: read(page({ ...worked, countsUnfound: true }, worked)) });
  assert.deepEqual(
    [all, marked].map(({ says }) => says("screen.calculation.counts-unfound-one")),
    [0, 1],
  );

  const onTrail = (over: CalculationPage) =>
    shown(calculation, "MSR-1", { set: read(TRAIL), overFigures: read(read(over)) });
  const some = onTrail(page(worked));
  const title = some.says("screen.calculation.over-figures");
  assert.deepEqual([title, some.text.includes("/app/calculation/CALC-7")], [1, true]);
  assert.equal(onTrail(page()).says("screen.calculation.over-none"), 1);

  const asks = (subject: string | null) =>
    calculation.asks(addressOf(subject), calculation.memory, null, null, () => NOW);
  assert.match(JSON.stringify(asks(null).over), /"focus":null,"input":null/);
  const { then } = (asks("MSR-1").overFigures as unknown as { each: { then: (set: MoneySet) => readonly object[] } })
    .each;
  assert.match(JSON.stringify(then(TRAIL)), /"input":\["MNY-1"\]/);
  // Nothing is asked by a trail of no figures, since that would ask for every calculation.
  assert.deepEqual(then({ ...TRAIL, included: [] }), []);
});
