// What Money trail says of a figure that the words cited for it weren't found to have, wherever it gives one; of two that
// can never be one amount; of a payment that no event dates; and how many of a trail's figures were withdrawn.
// Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { FactLabel, FigureInText, FigureState, MoneyFact, Party } from "@civicsmith/substrate-money";
import type { AmountCheck, Reconciled } from "@civicsmith/substrate-money-sums";
import { keysIn, type Reading, together, type View } from "@civicsmith/ui-shell";
import { figuresShown } from "../src/calculation-figures.ts";
import { moneyTrail } from "../src/money.ts";
import { checksOn } from "../src/money-checks.ts";
import { figuresOn, type Row } from "../src/money-figures.ts";
import { linesOf } from "../src/money-graph.ts";
import type { FactLabels, Memory, MoneyView, Reads, SetRead } from "../src/money-page.ts";
import { OPS } from "../src/ops.ts";
import type { Names } from "../src/parts.ts";
import { shown } from "./shown.ts";

const AT = "2026-12-29T10:00:00.000Z" as MoneyFact["at"];
const BY = "ann" as MoneyFact["by"];
const NAMES: Names = { entity: () => null, document: () => "unseen", event: () => "unseen" };
const [ONE, TWO] = ["MNY-1" as MoneyFact["id"], "MNY-2" as MoneyFact["id"]];
const read = <T>(value: T): Reading<T> => ({ is: "read", value });
const YEAR: MoneyFact["period"] = {
  period: { value: "2026-04-01/2027-03-31", precision: "edtf", zone: "Europe/London" },
  fiscal: { label: "2026-27", body: null },
};
const figure = (more: Partial<MoneyFact> = {}): MoneyFact => ({
  ...{ id: ONE, kind: "payment", phase: "actual", stage: "paid", adjusts: null, basis: "cash" },
  figure: { asRead: "£90,000", value: "90000", sign: "+", precision: "exact", currency: "GBP" },
  ...{ period: YEAR, standing: { standing: "undetermined", why: "not_read" }, standingRemoved: [], debtPart: null },
  ...{ payer: { stated: false }, payee: { stated: false }, balanceClass: null, buys: null, concerns: [] },
  source: { passage: { document: "INFO-1", extent: { kind: "document", ref: "document" } } } as MoneyFact["source"],
  ...{ method: "typed", attestations: [], inquiry: null },
  grade: { reading: { scale: "capture", letter: "C" }, parties: null },
  ...{ by: BY, at: AT, withdrawn: null },
  ...more,
});
const rowOf = (fact: MoneyFact, more: Partial<Row> = {}): Row => ({ fact, names: NAMES, ...more });
/** The table of figures, each row opened, with what is compared beneath it. */
const table = (
  rows: readonly Row[],
  readings: { readonly [K in keyof Reads]?: Reading<Reads[K]> } = {},
  memory: Partial<Memory> = {},
) =>
  shown(
    { memory: moneyTrail.memory, draw: (view: MoneyView) => figuresOn(view, null, rows, "screen.money.none", []) },
    "MSR-1",
    readings,
    memory,
  );
const FOUND = [
  "screen.money.amount-not-found",
  "screen.money.year-not-found",
  "screen.money.not-found-help",
  "screen.money.amount-untold",
  "screen.money.year-untold",
] as const;
const counts = ({ says }: { readonly says: (key: string) => number }): readonly number[] => FOUND.map(says);

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("a figure that wasn't found is told so in its row, one that can't be told so once opened, and one found or citing no passage not at all", () => {
  const of = (inText?: FigureInText, more: Partial<MoneyFact> = {}) =>
    counts(table([rowOf(figure({ ...(inText !== undefined && { inText }), ...more }))]));
  // The cells' two, and the help of `foundOrNot`.
  assert.deepEqual(of({ amount: false, period: false }), [1, 1, 1, 0, 0]);
  assert.deepEqual(of({ amount: true, period: false }), [0, 1, 1, 0, 0]);
  assert.deepEqual(of({ amount: null, period: null }), [0, 0, 0, 1, 1]);
  assert.deepEqual(of({ amount: true, period: true }), [0, 0, 0, 0, 0]);
  assert.deepEqual(of(), [0, 0, 0, 0, 0]);
  // One withdrawn can't be withdrawn again.
  const withdrawn = { by: BY, at: AT, reason: "Misread." };
  assert.deepEqual(of({ amount: false, period: true }, { withdrawn }), [1, 0, 0, 0, 0]);
});

const LABEL: FactLabel = {
  ...{ figure: "£90,000", currency: "GBP", kind: "payment", phase: "actual", stage: "paid", period: YEAR },
  ...{ standing: "undetermined", payer: { stated: false }, payee: { stated: false }, withdrawn: false },
};
const NOT_FOUND: FigureInText = { amount: false, period: null };
const labels = (...doubted: readonly (FigureInText | undefined)[]): FactLabels =>
  doubted.map((inText, nth) => ({
    id: `MNY-${nth + 1}`,
    label: { ...LABEL, ...(inText !== undefined && { inText }) },
  }));
const AMOUNT = "screen.money.amount-not-found";

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("another state of a figure, one compared and one in the picture each say that it wasn't found", () => {
  const state = (fact: MoneyFact["id"], more: Partial<FigureState> = {}): FigureState => ({
    ...{ fact, figure: figure().figure, standing: figure().standing, standingRemoved: [], place: null, laterThan: [] },
    ...more,
  });
  const stands = {
    states: { states: [state(ONE), state(TWO, { inText: NOT_FOUND })], others: [], said: [], removed: [] },
    ...{ mayBeOne: { facts: [], more: false }, standings: [], ties: [], removed: [] },
  };
  assert.equal(table([rowOf(figure(), { stands })]).says(AMOUNT), 1);

  const doubted = figure({ inText: NOT_FOUND });
  const pair: Reconciled = { related: { figure: "two" }, removed: [], consistent: true };
  const two = [rowOf(doubted), rowOf(figure({ id: TWO }))];
  // Its cell, and beneath the two amounts.
  assert.equal(table(two, { pair: read(pair) }, { pair: [ONE, TWO] }).says(AMOUNT), 2);

  const keys = (fact: MoneyFact): readonly string[] =>
    keysIn(together(...linesOf([{ fact, names: NAMES }]).flatMap(({ card }) => card as readonly View[])));
  assert.deepEqual(
    [doubted, figure()].map((fact) => keys(fact).includes(AMOUNT)),
    [true, false],
  );
});

const CHECK = {
  chosen: { states: null, facts: [], resolution: { by: "natural" } },
  check: "committed_against_paid",
  ...{ counted: [ONE, TWO], leftOut: [], shareRemoved: [], removed: [] },
} as const;
const SUM = ["screen.money.sum-not-found-one", "screen.money.sum-not-found"] as const;

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("a sum says how many of the figures that it counts weren't found, and a check without a sum doesn't", () => {
  const closed: AmountCheck = { ...CHECK, noticed: null };
  const open: AmountCheck = { ...CHECK, undetermined: "period_undetermined", waitsOn: [], suggested: null };
  const said = (check: AmountCheck, known: FactLabels) => {
    const checks = read({ given: [check], labels: known, sources: {} });
    const { says, text } = shown(
      {
        memory: moneyTrail.memory,
        draw: (view: MoneyView) => checksOn(view, { contract: "ENT-5", at: "page" }, checks),
      },
      "ENT-5",
      {},
    );
    return { told: SUM.map(says), text };
  };
  assert.deepEqual(said(closed, labels(NOT_FOUND, undefined)).told, [1, 0]);
  const both = said(closed, labels(NOT_FOUND, NOT_FOUND));
  assert.deepEqual(both.told, [0, 1]);
  assert.ok(both.text.includes('"values":{"count":2}'));
  assert.deepEqual(said(closed, labels({ amount: null, period: false })).told, [0, 0]);
  assert.deepEqual(said(open, labels(NOT_FOUND)).told, [0, 0]);

  const results: Parameters<typeof figuresShown>[0]["results"] = {
    figures: [
      {
        ...{ input: "paid", count: 1, standings: {}, span: null, unplaced: 0, chosen: null },
        listed: [{ of: { fact: ONE }, period: null, standing: "undetermined" }],
        leftOut: { count: 0, listed: [] },
      },
    ],
  };
  const figures = { resolution: { by: "natural" }, combining: null, states: null, named: [] } as const;
  const worked = (known: FactLabels): readonly string[] => {
    const inputs = [{ name: "paid", ref: { moneyFacts: [ONE] } }];
    const of = { engine: "recipe", terms: { figures }, results, inputs } as const;
    return keysIn(together(figuresShown(of, NAMES, read(known))));
  };
  assert.deepEqual(
    [labels(NOT_FOUND), labels(undefined)].map((known) => worked(known).includes(SUM[0])),
    [true, false],
  );
});

// canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
test("of two that can never be one amount nothing is asked, and of two that a longer period or an unstated basis tells apart both answers are", () => {
  type Differs = Extract<Reconciled, { readonly consistent: false }>["differs"];
  const compared = (
    differs: Differs,
    related: Reconciled["related"] = { figure: "undetermined", why: "told_apart" },
  ) => {
    const pair: Reconciled = { related, removed: [], consistent: false, differs };
    const drawn = table([rowOf(figure()), rowOf(figure({ id: TWO }))], { pair: read(pair) }, { pair: [ONE, TWO] });
    return [
      drawn.says("screen.money.never-one"),
      drawn.says("money-sums.told_apart"),
      drawn.of(OPS.sayWhetherSame).length,
    ];
  };
  const stage: Differs = [{ dimension: "stage", a: "encumbered", b: "" }];
  assert.deepEqual(compared(stage), [1, 0, 0]);
  assert.deepEqual(compared([{ dimension: "basis", a: "cash", b: "accrual" }]), [1, 0, 0]);
  assert.deepEqual(compared([{ dimension: "basis", a: "cash", b: "undetermined" }]), [0, 1, 2]);
  assert.deepEqual(compared([{ dimension: "period", a: "2026-09-01", b: "2026-09-14" }]), [1, 0, 0]);
  assert.deepEqual(compared([{ dimension: "period", a: "2026-09", b: "2026-09-14" }]), [0, 1, 2]);
  // Said to be two already: that they are one is offered only where it may be.
  assert.deepEqual(compared(stage, { figure: "two" }), [0, 0, 0]);
  assert.deepEqual(compared([{ dimension: "amount", a: "1", b: "2" }], { figure: "two" }), [0, 0, 1]);
  const beside = (label: FactLabel, sources: Row["sources"] = {}, own: Partial<MoneyFact> = {}) => {
    const stands = {
      states: { states: [], others: [TWO], said: [], removed: [] },
      ...{ mayBeOne: { facts: [], more: false }, standings: [], ties: [], removed: [] },
    };
    return table([rowOf(figure(own), { stands, labels: [{ id: TWO, label }], sources })]).of(OPS.sayWhetherSame).length;
  };
  assert.deepEqual([beside(LABEL), beside({ ...LABEL, stage: "encumbered" })], [1, 0]);
  // Of one that was read, how it was counted is known too.
  const counted = (basis: MoneyFact["basis"]) =>
    beside(LABEL, { [TWO]: read({ fact: figure({ id: TWO, basis }), names: NAMES }) });
  assert.deepEqual([counted("accrual"), counted("undetermined")], [0, 1]);
  const day = (value: string): MoneyFact["period"] => ({
    period: { value, precision: "day", zone: "Europe/London" },
    fiscal: null,
  });
  const on = (value: string) => beside({ ...LABEL, period: day(value) }, {}, { period: day("2026-09-01") });
  assert.deepEqual([on("2026-09-14"), on("2026-09-01")], [0, 1]);
});

// canon:cypkr2 — Period, of an amount
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("a payment says that no event tells when it moved, beside the day of its period, and the same where an event tied to it isn't there to see", () => {
  const DAY: MoneyFact["period"] = {
    period: { value: "2026-09-04", precision: "day", zone: "Europe/London" },
    fiscal: null,
  };
  const payer: Party = {
    ...{ stated: true, entity: "ENT-1" as never, fund: null, account: null, asWritten: null, identifier: null },
  };
  const of = (more: Partial<MoneyFact>) => {
    const { says } = table([rowOf(figure(more))]);
    return ["moved-untold", "moved-day-is", "moved-day", "moved-record", "moved-helps"].map((key) =>
      says(`screen.money.${key}`),
    );
  };
  assert.deepEqual(of({ period: DAY, payer }), [1, 1, 1, 1, 0]);
  assert.deepEqual(of({}), [1, 0, 0, 0, 1]);
  const concerns = ["EVT-1" as MoneyFact["concerns"][number]];
  assert.deepEqual(of({ period: DAY, payer, concerns }), [1, 1, 1, 1, 0]);
});

// canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
test("a trail says how many of its figures were withdrawn, only where each was read", () => {
  const facts = [figure(), figure({ id: TWO, withdrawn: { by: BY, at: AT, reason: "Misread." } })];
  const acts = facts.map(({ id }) => ({ fact: id, act: "include" as const, reason: "The same pier.", by: BY, at: AT }));
  const trail = (all: readonly MoneyFact[]): Reading<SetRead> =>
    read({
      given: {
        ...{ id: "MSR-1" as SetRead["given"]["id"], purpose: "trail", label: "Pier 7", concerns: null, focus: null },
        ...{ by: BY, at: AT, reason: null, included: acts, acts, removed: [], proposed: [] },
      },
      more: Object.fromEntries(
        all.map((fact) => [
          fact.id,
          read({
            given: {
              ...{ fact, adjustments: [], standings: [], ties: [], removed: [], mayBeOne: { facts: [], more: false } },
              states: { states: [], others: [], said: [], removed: [] },
            },
            names: NAMES,
          }),
        ]),
      ),
    });
  const said = (all: readonly MoneyFact[]) => {
    const { says, text } = shown(moneyTrail, "MSR-1", { set: trail(all) });
    return [
      says("screen.money.count"),
      says("screen.money.count-withdrawn"),
      text.split('"values":{"count":2,"withdrawn":1}').length - 1,
    ];
  };
  assert.deepEqual(said(facts), [0, 1, 1]);
  assert.deepEqual(said(facts.slice(1)), [1, 0, 0]);
});
