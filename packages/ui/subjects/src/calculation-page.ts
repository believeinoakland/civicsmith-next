// What the parts of the Calculation share: what it reads and remembers, and how a value and an input are told.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-capture";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { Calculation, Input, Workbook } from "@civicsmith/substrate-analysis";
import type { Column, Estimate, RecordedDraw, Table, TableRow, Visit } from "@civicsmith/substrate-datasets";
import type { Page } from "@civicsmith/substrate-entities";
import type { MoneySet } from "@civicsmith/substrate-money";
import { called, link, type Reading, type ScreenView, said, undetermined, type View } from "@civicsmith/ui-shell";
import { type Looking, NOWHERE, type Source } from "./choosing.ts";
import {
  type Bundle,
  calculationAt,
  drawAt,
  figureText,
  formButton,
  inLine,
  moneyAt,
  type Named,
  passageNamed,
  tableAt,
} from "./parts.ts";

export type FormName = "work" | "table" | "workbook" | "bind" | "check" | "note" | "draw" | "saw" | "visit";
export type SourceKey = "table" | "workbook" | "cites" | "photo" | "sample";
type FieldType = Column["type"];
export type Memory = {
  readonly form: FormName | "";
  /** How many times a form was sent, so that its fields begin blank for the next. */
  readonly made: number;
  readonly source: Readonly<Record<SourceKey, Looking<Source>>>;
  /** What is to be worked out, and what a row has to meet to count. */
  readonly kind: string;
  readonly about: string;
  readonly test: string;
  /** The columns named of the table that is being read in, in their order. */
  readonly columns: readonly string[];
  /** Whether an input cell comes from a table or is a figure somebody read. */
  readonly tied: string;
  /** The sample drawn here: no op reads one again, so what was drawn stands until the member leaves. */
  readonly draw: RecordedDraw | null;
  /** The account just recorded here of what the member saw, which a visit rests on. */
  readonly testimony: string;
};
export const BEGUN: Memory = {
  form: "",
  made: 0,
  source: { table: NOWHERE, workbook: NOWHERE, cites: NOWHERE, photo: NOWHERE, sample: NOWHERE },
  kind: "",
  about: "",
  test: "",
  columns: [],
  tied: "",
  draw: null,
  testimony: "",
};
/** What a form leaves behind once it was sent or closed: nothing chosen or written for the next. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export const cleared = ({ made }: Memory): Partial<Memory> => ({
  made: made + 1,
  source: BEGUN.source,
  kind: "",
  about: "",
  test: "",
  columns: [],
  tied: "",
});

export type TableRead = { readonly table: Table; readonly rows: Page<TableRow> };
export type SpotRead = { readonly estimate: Estimate; readonly visits: readonly Visit[] };
export type Reads = {
  readonly read?: Named<Calculation>;
  readonly workbook?: Named<Workbook>;
  readonly table?: TableRead;
  /** What was worked out from what the page is of. */
  readonly over?: Page<Calculation>;
  readonly set?: MoneySet;
  readonly spot?: SpotRead;
  /** The spot-check over each sample that the calculation rests on. */
  readonly spots?: Bundle<Calculation, Readonly<Record<string, SpotRead>>>;
  readonly zone?: string | null;
  /** The document chosen to be read in, for the fingerprint of its file. */
  readonly chosen?: HeldDocument;
} & { readonly [K in SourceKey as `source-${K}`]?: SearchAnswer };
export type CalculationView = ScreenView<Reads, Memory>;

/** What the address is of. */
export type Of =
  { readonly of: "calculation" | "table" | "draw" | "trail"; readonly id: string } | { readonly of: "nothing" };
export const ofAddress = (subject: string | null): Of => {
  if (subject === null) return { of: "nothing" };
  if (subject.startsWith("table-")) return { of: "table", id: subject.slice("table-".length) };
  if (subject.startsWith("draw-")) return { of: "draw", id: subject.slice("draw-".length) };
  return subject.startsWith("MSR-") ? { of: "trail", id: subject } : { of: "calculation", id: subject };
};

export const opens = (
  view: CalculationView,
  name: FormName,
  label: Parameters<typeof formButton>[3],
  primary = false,
): View =>
  formButton(view.memory.form, (form) => view.remember({ ...cleared(view.memory), form }), name, label, primary);

type Value = Calculation["results"]["value"];
/** What came out, or why nothing did. */
// canon:5jqvyt — A comparison gives a labeled computed fact: lower, equal, higher or undetermined
export function valueSaid(value: Value): View {
  if ("figure" in value) return called(figureText(value.figure));
  if ("undetermined" in value) return undetermined(said(codeWord("calc", value.undetermined.why)));
  return "comparison" in value
    ? said(codeWord("analysis", value.comparison))
    : said({ key: "screen.calculation.rows", values: { count: value.rows } });
}
/** A part of one in a hundred, to one place: what the member reads beside the two counts it was taken from. */
export const percent = (share: string): string => `${Math.round(Number(share) * 1_000) / 10}%`;
/** The two that a share or a ratio was taken from, as its last step tells them. */
export function partsOfShare({ results: { trace } }: Pick<Calculation, "results">): {
  readonly part: string;
  readonly whole: string;
} | null {
  const last = trace.findLast(({ op }) => op === "share" || op === "ratio")?.output;
  if (typeof last !== "object" || !("numerator" in last)) return null;
  const { numerator, denominator } = last;
  return "undetermined" in numerator || "undetermined" in denominator
    ? null
    : { part: figureText(numerator), whole: figureText(denominator) };
}

/** What an input is, leading to it. */
export function inputSaid({ ref }: Input, names: Parameters<typeof passageNamed>[0]): View {
  if ("table" in ref) return link(tableAt(ref.table), said("screen.calculation.a-table"));
  if ("calculation" in ref) return link(calculationAt(ref.calculation), said("screen.calculation.another"));
  if ("draw" in ref) return link(drawAt(ref.draw), said("screen.calculation.a-draw"));
  if ("set" in ref) return said("screen.calculation.a-set");
  if ("figure" in ref) return inLine(called(figureText(ref.figure)), passageNamed(names, ref.cites));
  const [first] = ref.moneyFacts;
  const count = said({ key: "screen.calculation.money", values: { count: ref.moneyFacts.length } });
  return first !== undefined && ref.moneyFacts.length === 1 ? link(moneyAt(first), count) : count;
}

/** The cells' types that a column may be read as. */
export const TYPES = {
  string: "screen.calculation.type-text",
  number: "screen.calculation.type-number",
  integer: "screen.calculation.type-whole",
  date: "screen.calculation.type-day",
  datetime: "screen.calculation.type-time",
  boolean: "screen.calculation.type-yes-no",
} as const satisfies Readonly<Record<FieldType, WordKey>>;
export const isRead = <T>(reading: Reading<T> | undefined): T | null => (reading?.is === "read" ? reading.value : null);
