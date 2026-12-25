// Makers of calculations as a case states them, and of what the tests change in them.
import assert from "node:assert/strict";
import { evaluate, type Figure, type Recipe, type TableInput } from "@civicsmith/found-calc";
import { type Id, type Instant, parseInstant, parseSha256, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import {
  type CalculationInput,
  type CaseCalculation,
  calculationKey,
  calculationResults,
  type RecipeCalculation,
  type WorkbookCalculation,
  writeCalculationInput,
} from "../contract.ts";

export function digest(text: string): Sha256Hex {
  const read = parseSha256(sha256(text));
  assert.ok(read.ok);
  return read.value;
}
export function instant(text = "2026-09-01T10:00:00Z"): Instant {
  const read = parseInstant(text);
  assert.ok(read.ok);
  return read.value;
}

export const LEASE = digest("the lease");
const PHOTO = digest("the photo");

/** The rents of four berths, one of them waived: a quarter of 4,200,000 dollars. */
export const RENTS: TableInput = {
  fields: [
    { name: "berth", type: "string" },
    { name: "waived", type: "boolean" },
    { name: "amount", type: "number", currency: "USD", locale: "en-US" },
  ],
  rows: [
    { berth: "1", waived: true, amount: "1,050,000" },
    { berth: "2", waived: false, amount: "3,000,000" },
    { berth: "3", waived: false, amount: "150,000" },
    { berth: "4", waived: false, amount: "0" },
  ],
};
export const SHARE: Recipe = {
  method: "bio-calc/1",
  inputs: [{ name: "rents", kind: "table" }],
  steps: [
    { as: "waived", op: "select", from: "rents", where: [{ field: "waived", test: "eq", value: true }] },
    { as: "share", op: "share", part: "waived", whole: "rents", field: "amount" },
  ],
  output: "share",
};
export const RENTS_FILE = writeCalculationInput(RENTS);
const RATE: Figure = { value: "93.5", sign: "+", precision: "exact", currency: "USD", asRead: "$93.50 a yard" };
const RATE_FILE = writeCalculationInput(RATE);
/** An input of a calculation: with no more said the table of rents, or the rate where it is a figure; and with neither
 *  its digest nor its figure where it is not carried. */
export const input = (
  over: {
    readonly [K in keyof CalculationInput]?: CalculationInput[K];
  } = {},
): CalculationInput => {
  const figure = over.is === "figure";
  const carried = over.carried === undefined || over.carried === true;
  return {
    name: "rents",
    is: "table",
    figure: figure && carried ? RATE : null,
    sha256: carried ? digest(figure ? RATE_FILE : RENTS_FILE) : null,
    readFrom: [],
    people: false,
    carried: true,
    ...over,
  } as CalculationInput;
};
/** What a recipe comes to over these tables and figures, as a case states it. */
export function resultsOf(recipe: Recipe, bindings: Parameters<typeof evaluate>[1], options = {}) {
  const evaluation = evaluate(recipe, bindings, options);
  if (!evaluation.ok) assert.fail(`refused with ${evaluation.code}`);
  return calculationResults(evaluation);
}
const terms = { counts: "The rent of each berth", population: null, definition: null, measuresOn: null } as const;
const period = { value: "2024", precision: "edtf", zone: "America/Los_Angeles" } as const;
/** A calculation by recipe, under the key its own recipe and inputs give. */
export const calculation = (over: Partial<RecipeCalculation> = {}): RecipeCalculation => {
  const made: RecipeCalculation = {
    calculation: "CALC-2026-0001-lease-share" as Id<"CALC">,
    question: "What share of the rent was waived?",
    terms,
    period,
    kind: "share",
    recipe: SHARE,
    methodNote: null,
    settings: { calendar: null, identifiers: [] },
    moneyFacts: null,
    inputs: [input()],
    results: resultsOf(SHARE, { rents: RENTS }),
    resultKey: digest("none yet"),
    workbook: null,
    method: "bio-calc/1",
    recomputed: "agrees",
    disclosed: null,
    ...over,
  };
  return { ...made, resultKey: over.resultKey ?? calculationKey(made.recipe, made.inputs, made.method) };
};
/** A calculation by workbook, whose cells are tied to a table and to a figure. */
const workbook = (
  over: Partial<Omit<WorkbookCalculation, "workbook">> = {},
  book: Partial<WorkbookCalculation["workbook"]> = {},
): WorkbookCalculation => ({
  calculation: "CALC-2026-0003-by-sheet" as Id<"CALC">,
  question: "What was paid for dredging?",
  terms,
  period,
  kind: null,
  recipe: null,
  methodNote: null,
  inputs: [input(), input({ name: "rate", is: "figure" })],
  method: "bio-calc/1",
  recomputed: "agrees",
  disclosed: null,
  workbook: {
    copy: digest("the cleaned workbook"),
    original: digest("the workbook as supplied"),
    nothingToClean: false,
    bindings: [
      { sheet: "Paid", range: "B2:B5", input: "rents", inputRange: "C2:C5", agreed: true },
      { sheet: "Paid", range: "D1", input: "rate", inputRange: null, agreed: true },
    ],
    results: [{ sheet: "Paid", cell: "B9", value: "$9,300,000" }],
    recompute: {
      at: instant(),
      outcome: "agrees",
      engine: {
        name: "sheet-engine",
        version: "4.2",
        agreement: { cells: "99.8%", workbooks: "97%", measuredOn: "2026-07-01" },
      },
    },
    checks: [],
    ...book,
  },
  ...over,
});

/** Calculations that between them use every form one has: two by recipe, then two by workbook. */
export const everyCalculation = (): readonly CaseCalculation[] => [
  calculation({
    terms: {
      counts: "Rent the port did not ask for",
      population: "Every berth let by the port",
      definition: "Rent waived in writing",
      measuresOn: { ...period, value: "2024-12-31", precision: "day" },
    },
    period: { ...period, value: "2023-07-01/2024-06-30", precision: "edtf" },
    methodNote: "Waived rent over all rent owed",
    moneyFacts: { withdrawn: 2, transfers: true },
    settings: {
      calendar: {
        office: { venue: "the harbor court" },
        weekend: ["sat", "sun"],
        years: [{ year: 2024, closed: ["2024-01-01", "2024-01-15"] }],
      },
      identifiers: [{ space: "parcel", version: "the rules of May 2026", sha256: digest("readings") }],
    },
  }),
  calculation({
    calculation: "CALC-2026-0002-from-photo" as Id<"CALC">,
    inputs: [input({ readFrom: [PHOTO], people: true, carried: { notCarried: PHOTO } })],
    results: {
      output: {
        is: "table",
        fields: [
          { name: "payee", type: "string" },
          { name: "paid", type: "number", currency: "USD" },
        ],
        rows: [
          ["Pier One", "750,125"],
          [null, { value: "12", sign: "+", precision: "exact", currency: "USD" }],
        ],
      },
      undeterminedRows: 3,
      steps: [
        {
          step: "n",
          op: "sort",
          inputRows: 5,
          output: { is: "rows", rows: 2 },
          apart: [{ why: "cell_empty", side: null, rows: 3 }],
        },
        {
          step: "j",
          op: "join",
          inputRows: 5,
          output: { is: "undetermined", why: "resolver_absent" },
          apart: [{ why: "crosswalk_unmatched", side: "right", rows: 1 }],
        },
        { step: "c", op: "compare", inputRows: null, output: { is: "comparison", stands: "lower" }, apart: [] },
        {
          step: "f",
          op: "sum",
          inputRows: 2,
          output: {
            is: "figure",
            figure: { low: "-2", high: "3", sign: "-", precision: "range", approximate: true, unit: "berths" },
          },
          apart: [],
        },
      ],
    },
    recomputed: "unbound",
    disclosed: "The workbook is gone",
  }),
  workbook(),
  workbook(
    {
      calculation: "CALC-2026-0004-by-sheet" as Id<"CALC">,
      kind: "budget_against_actuals",
      methodNote: {
        purpose: "To set what was paid against the budget",
        sources: "The port's ledger",
        steps: "Summed by month",
        limitations: "March is missing",
      },
      recomputed: "differs",
      disclosed: "One cell is off",
    },
    {
      checks: [{ outcome: "could_not_check", at: instant() }],
      copy: digest("another cleaned workbook"),
      bindings: [{ sheet: "Sheet1", range: "A1", input: "rate", inputRange: null, agreed: false }],
      recompute: { at: instant(), outcome: "not_recomputed_here", why: "no_worker" },
    },
  ),
];
