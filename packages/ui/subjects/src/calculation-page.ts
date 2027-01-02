// What the parts of the Calculation share: what it reads and remembers, and how a value and an input are told.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { ContentPage, ObservationShown } from "@civicsmith/slice-content";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type {
  Calculation,
  CalculationPage,
  FiguresChosen,
  Input,
  Recompute,
  ResolutionSuggested,
  Trial,
  Workbook,
} from "@civicsmith/substrate-analysis";
import type { Column, DrawMade, Estimate, Table, TableRow, Visit } from "@civicsmith/substrate-datasets";
import type { Page } from "@civicsmith/substrate-entities";
import type { MeasureAsked, MeasureColumn, MeasureKind, MeasureRead, ToldBy } from "@civicsmith/substrate-like-cases";
import type { MoneySet } from "@civicsmith/substrate-money";
import type { NormRead } from "@civicsmith/substrate-norm-binding";
import {
  type AskedMemory,
  type AskedRead,
  called,
  layout,
  link,
  loading,
  NOTHING_ASKED,
  type OpRef,
  type Phrase,
  type Reading,
  type ScreenView,
  said,
  undetermined,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import type { WithCells } from "./acts-cells.ts";
import type { ActsMore } from "./acts-table.ts";
import type { MeasuredRead } from "./calculation-behind.ts";
import type { DrawnRead } from "./calculation-draw.ts";
import type { FileRead, TablesRead } from "./calculation-tables.ts";
import { type Looking, NOWHERE, type Source } from "./choosing.ts";
import type { FactLabels } from "./money-page.ts";
import { OPS } from "./ops.ts";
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
  type Turned,
  tableAt,
} from "./parts.ts";

export type FormName =
  | "measure"
  | "work"
  | "table"
  | "workbook"
  | "bind"
  | "check"
  | "note"
  | "draw"
  | "saw"
  | "visit"
  | "data"
  | "ask"
  | "remarks";
export type SourceKey = "table" | "workbook" | "cites" | "photo" | "sample" | "account" | "standing";
/** An account of what the member saw, which a visit rests on: which it is, and when it was seen, as the account says. */
export type Account = { readonly id: string; readonly observedAt: ObservationShown["observedAt"] };
/** An acceptance as it is answered, with what was found as a spreadsheet was worked out again for it. */
export type Acceptance = {
  readonly calculation: string;
  readonly by: Calculation["by"];
  readonly at: Calculation["computedAt"];
  readonly recompute: Recompute | null;
};
type FieldType = Column["type"];
/** A period that figures are combined over. */
export type Period = Extract<FiguresChosen["resolution"], { readonly over: unknown }>["over"];
/** A measure as the form has it: which it is; the table it is of; the acts it is of alone, by the values of one group of
 *  like cases; and what was asked as the member last looked at which acts count, `null` until then. */
export type Measuring = {
  readonly kind: MeasureKind | "";
  readonly within: MeasureAsked["within"];
  readonly asked: MeasureAsked | null;
};
/** What a form would be worked out from, tried and not kept. */
export type Tried = Bundle<Trial, Labeled>;
type Labeled = { readonly labels?: FactLabels };
export type Memory = {
  readonly askedWork: AskedMemory;
  /** Something that the work asked for here names, for a page that is of none such. */
  readonly askedOn: { readonly kind: string; readonly id: string } | null;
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
  /** That the member asked to go on to the columns and had named none. */
  readonly columnsLack?: boolean;
  /** What is chosen to be said of a table's data: how settled its source calls it, the period it is of, and whether the
   *  date of the source is known. */
  readonly settled: string;
  readonly resolution: string;
  readonly sourceDated: string;
  /** What is chosen of the figures that are counted, each blank where nothing was chosen here: the period they are taken
   *  over, with the one that was suggested and taken; how those of one period are made one; which state of a figure
   *  counts; and those chosen by themselves, `null` where that was not touched. */
  readonly over: string;
  readonly taken: Period | null;
  readonly combining: string;
  readonly counting: string;
  readonly named: readonly string[] | null;
  /** What the source of each cited figure is said to call it, by the figure's name among what went in. */
  readonly cited: Readonly<Record<string, string>>;
  /** The cited figures of which all that was said before is taken back, by the same names. */
  readonly anew: readonly string[];
  readonly measuring: Measuring;
  /** What the form said when the member last looked at its figures, as it is tried; or what it lacked. `sent` where
   *  it was worked out and not only looked at. */
  readonly tried: { readonly args: object; readonly sent?: true } | { readonly missing: Phrase } | null;
  /** Whether an input cell comes from a table or is a figure somebody read. */
  readonly tied: string;
  /** The table chosen that an input cell comes from. */
  readonly table: Table | null;
  /** Which of several things a sample is to be drawn from, by its key among them. */
  readonly from: string;
  /** The sample drawn here, by its key: what it is, the record tells. */
  readonly draw: string | null;
  /** The proposal being taken up with changes. */
  readonly proposal: Held | null;
  /** One that the member decided on this page, and how, by its id, so that it keeps its receipt: each by itself, since
   *  another may be under way as it is decided. */
  readonly [decided: `decided-${string}`]: Decided | null;
  /** The member's acceptance here, of the calculation it names. */
  readonly accepted: Acceptance | null;
  /** The account of the member's own that a visit is to rest on. */
  readonly testimony: Account | null;
  /** The pages turned to: of what was worked out from the same thing, of the tables, of all samples, of the things
   *  drawn, of what is proposed, of the samples drawn from each table or set by its key, and of the member's accounts. */
  readonly turnedOver: Turned;
  readonly turnedTables: Turned;
  readonly turnedProposed: Turned;
  /** The same of what was proposed there and set aside. */
  readonly turnedAside: Turned;
  readonly turnedSamples: Turned;
  readonly turnedThings: Turned;
  readonly turnedDraws: Readonly<Record<string, Turned>>;
  readonly turnedAccounts: Turned;
  /** Of a table of acts, the page of its acts. */
  readonly turnedActs: Turned;
  /** The column that a measure is shown by; empty for none. */
  readonly shownBy: string;
};
export const BEGUN: Memory = {
  askedWork: NOTHING_ASKED,
  askedOn: null,
  form: "",
  made: 0,
  source: {
    table: NOWHERE,
    workbook: NOWHERE,
    cites: NOWHERE,
    photo: NOWHERE,
    sample: NOWHERE,
    account: NOWHERE,
    standing: NOWHERE,
  },
  kind: "",
  about: "",
  test: "",
  columns: [],
  settled: "",
  resolution: "",
  sourceDated: "",
  over: "",
  taken: null,
  combining: "",
  counting: "",
  named: null,
  cited: {},
  anew: [],
  measuring: { kind: "", within: [], asked: null },
  tried: null,
  tied: "",
  table: null,
  from: "",
  draw: null,
  proposal: null,
  accepted: null,
  testimony: null,
  turnedOver: [],
  turnedTables: [],
  turnedProposed: [],
  turnedAside: [],
  turnedSamples: [],
  turnedThings: [],
  turnedDraws: {},
  turnedAccounts: [],
  turnedActs: [],
  shownBy: "",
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
  columnsLack: false,
  settled: "",
  resolution: "",
  sourceDated: "",
  over: "",
  taken: null,
  combining: "",
  counting: "",
  named: null,
  cited: {},
  anew: [],
  measuring: BEGUN.measuring,
  tried: null,
  tied: "",
  table: null,
  from: "",
  proposal: null,
  turnedAccounts: [],
});

/** By what the acts of a table ended, and the columns a measure can go by. */
export type ColumnsRead = { readonly by: "decision" | "state"; readonly columns: readonly MeasureColumn[] };
export type TableRead = { readonly table: Table; readonly rows: Page<TableRow> };
/** What is asked because of what a calculation counts: the sample it rests on, what members found of it, the samples
 *  drawn from a table or a set it counts, and what the money figures behind its result are called. */
export type Rested =
  | { readonly drawn: DrawnRead }
  | { readonly spot: SpotRead }
  | { readonly draws: Page<DrawMade> }
  | { readonly labels: FactLabels };
export type SpotRead = { readonly estimate: Estimate; readonly visits: readonly Visit[] };
export type Reads = {
  /** The work that the member asked for about what the page is of. */
  readonly askedWork?: AskedRead;
  readonly read?: Named<Calculation>;
  readonly workbook?: Named<Workbook>;
  /** A table, with the documents that hold the file it was read from, and the one that says how settled its data is. */
  readonly table?: Bundle<
    TableRead,
    { readonly from?: FileRead; readonly says?: HeldDocument } & { readonly [K in keyof ActsMore]?: ActsMore[K] }
  >;
  /** What a calculation goes by that keeps it in the team; and, where it may be a measure of what an office did, what is
   *  behind it. */
  readonly tells?: ToldBy;
  readonly measured?: Bundle<Calculation, MeasuredRead>;
  /** The rule whose limit a member read, where its target is held to that. */
  readonly limit?: Bundle<Calculation, { readonly norm?: NormRead }>;
  /** By which columns the table of the form can be asked, and which acts count of what was asked. */
  readonly columns?: ColumnsRead;
  readonly counted?: WithCells<MeasureRead>;
  /** The tables held, to go to or to choose from. */
  readonly tables?: TablesRead;
  /** The member's own accounts of what they saw, the newest first. */
  readonly accounts?: ContentPage<ObservationShown>;
  /** What was worked out from what the page is of. */
  readonly over?: CalculationPage;
  /** The same of a trail, from any of its figures, read once it is known which they are; `null` where it has none. */
  readonly overFigures?: Reading<CalculationPage> | null;
  readonly set?: MoneySet;
  /** What is suggested for the figures a form is over; and what they come to, tried and not kept. The suggestion is read
   *  once what the form is over is, which is told by itself, and `null` where there is nothing to suggest for. */
  readonly suggested?: Reading<ResolutionSuggested> | null;
  readonly trial?: Tried;
  /** A sample, what members found of it, and the samples drawn from the table that the page is of. */
  readonly drawn?: DrawnRead;
  readonly spot?: SpotRead;
  readonly draws?: Page<DrawMade>;
  /** What is proposed in analysis and waits for the member. */
  readonly proposed?: ProposedRead;
  /** What was proposed there and members set aside. */
  readonly proposedAside?: ProposedRead;
  /** Every sample that the member can see. */
  readonly samples?: Page<DrawMade>;
  readonly rests?: Bundle<Calculation, Readonly<Record<string, Rested>>>;
  readonly zone?: string | null;
  /** The member's projects, where something is asked for in one of them. */
  readonly projects?: readonly ProjectStanding[];
  /** The document chosen to be read in, for the fingerprint of its file. */
  readonly chosen?: HeldDocument;
} & { readonly [K in SourceKey as `source-${K}`]?: SearchAnswer };
/** One proposal in analysis, open or set aside, as it is answered. */
export type Held =
  (typeof OPS)["openAnalysisProposals"] extends OpRef<infer _A, infer T, infer _C, infer _N>
    ? T extends Page<infer P>
      ? P
      : never
    : never;
/** What a proposal names, asked for beside it: a file with its document; a document that is cited; or a calculation. */
export type Beside =
  { readonly file: FileRead } | { readonly document: HeldDocument } | { readonly calculation: Calculation };
/** A proposal that the member decided on the page: how, and what was read beside it. */
export type Decided = {
  readonly held: Held;
  readonly how: "taken" | "changed" | "aside";
  readonly more: ProposedRead["more"];
};
export type ProposedRead = Bundle<Page<Held>, Readonly<Record<string, Beside>>>;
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

/** The acts that stand in a form, for a guide that looks for one. */
const ACTS: Partial<Readonly<Record<FormName, readonly { readonly name: string }[]>>> = {
  work: [OPS.createCalculation],
  draw: [OPS.recordDraw],
  table: [OPS.declareTable],
};
/** Opens a form; `leads` are the acts that stand in none here and that this form is the first step to. */
export const opens = (
  view: CalculationView,
  name: FormName,
  label: Parameters<typeof formButton>[3],
  primary = false,
  leads: readonly { readonly name: string }[] = [],
): View =>
  formButton(view.memory.form, (form) => view.remember({ ...cleared(view.memory), form }), name, label, primary, [
    ...(ACTS[name] ?? []),
    ...leads,
  ]);

/** What stands of a result, or of a table, that is for the team alone or can go into nothing: the first that holds. */
// canon:75fk2q — A figure over how a duty's occurrences stand stays inside the team
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
type Kept = { readonly states: boolean; readonly people: boolean; readonly ofActs: boolean };
export const teamLine = ({ states, people, ofActs }: Kept): ViewPart => {
  const word = states
    ? "screen.calculation.team-states"
    : people
      ? "screen.calculation.team-people"
      : ofActs
        ? "screen.calculation.team-acts"
        : null;
  return word === null ? null : layout("box", said(word));
};
/** The same of a calculation, as it is read. Where that can't be read it is kept in the team, as nothing says it may
 *  leave. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function teamOnly({ readings }: CalculationView): ViewPart {
  const tells = readings.tells as Reading<ToldBy> | undefined;
  if (tells === undefined || tells.is === "waiting") return loading;
  return tells.is === "read"
    ? teamLine({ ...tells.value, people: tells.value.people.length > 0 })
    : layout("box", said("screen.calculation.team-untold"));
}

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
type Parts = { readonly part: string; readonly whole: string };
/** The two that a step took a share or a ratio from, or `null` where it took none or one of them can't be told. */
export function partsOfStep(output: Calculation["results"]["trace"][number]["output"]): Parts | null {
  if (typeof output !== "object" || !("numerator" in output)) return null;
  const { numerator, denominator } = output;
  return "undetermined" in numerator || "undetermined" in denominator
    ? null
    : { part: figureText(numerator), whole: figureText(denominator) };
}
/** The same of the whole calculation, as its last such step tells them. */
export function partsOfShare({ results: { trace } }: Pick<Calculation, "results">): Parts | null {
  const last = trace.findLast(({ op }) => op === "share" || op === "ratio");
  return last === undefined ? null : partsOfStep(last.output);
}
export const partsSaid = ({ part, whole }: Parts): View =>
  said({ key: "screen.calculation.of", values: { part, whole } });
/** A result on one line: a share or a ratio never without what it was taken from. */
// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
export function resultSaid(given: Pick<Calculation, "results" | "kind">): View {
  const { value, denominator } = given.results;
  const parts = partsOfShare(given);
  const isShare = given.kind === "share" && "figure" in value && "value" in value.figure;
  return inLine(
    isShare && "value" in value.figure ? called(percent(value.figure.value)) : valueSaid(value),
    parts !== null
      ? partsSaid(parts)
      : denominator === null
        ? null
        : said({ key: "screen.calculation.out-of", values: { whole: figureText(denominator) } }),
  );
}

/** What an input is, leading to it. */
export function inputSaid({ ref }: Pick<Input, "ref">, names: Parameters<typeof passageNamed>[0]): View {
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
