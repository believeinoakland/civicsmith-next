// The contract of `found/calc`: the pure engine of calculations. Figures read exactly as printed and worked on as
// exact decimals, never floating point; recipes written as data in one closed grammar, checked before anything runs
// and evaluated over their bound inputs with a trace of every step; the key a result is kept under; and recorded
// random draws with their exact interval. It reads nothing but its arguments: the one hash and the canonical JSON it
// keys and draws with are the caller's, given as a `Hashing`.

import type { CivilPeriodUnit, Jurisdiction, Office } from "@civicsmith/found-civil-time";
import type { JsonValue } from "@civicsmith/found-jurisdictions";
import { sameCell as sameCellImpl, sameStated as sameStatedImpl } from "./src/cells.ts";
import {
  checkRecipe as checkRecipeImpl,
  methodVersion as methodVersionImpl,
  methodVersions as methodVersionsImpl,
} from "./src/check.ts";
import {
  addDecimals as addDecimalsImpl,
  compareDecimals as compareDecimalsImpl,
  decimalText as decimalTextImpl,
  parseDecimal as parseDecimalImpl,
} from "./src/decimal.ts";
import { draw as drawImpl, interval as intervalImpl, resultKey as resultKeyImpl } from "./src/draw.ts";
import { evaluate as evaluateImpl, fieldTypes as fieldTypesImpl, sumRule as sumRuleImpl } from "./src/evaluate.ts";
import {
  add as addImpl,
  divide as divideImpl,
  figureReading as figureReadingImpl,
  multiply as multiplyImpl,
  ratioDefault as ratioDefaultImpl,
  relate as relateImpl,
  subtract as subtractImpl,
} from "./src/figures.ts";
import { parseFigure as parseFigureImpl } from "./src/parse.ts";
import {
  combinings as combiningsImpl,
  figureStandings as figureStandingsImpl,
  resolutionOrigins as resolutionOriginsImpl,
  stateChoices as stateChoicesImpl,
  statesCounted as statesCountedImpl,
} from "./src/states.ts";

// ---- exact decimals ----

declare const decimalBrand: unique symbol;

/** An exact decimal: a whole number scaled by a power of ten. Made only by `parseDecimal` and this package's
 *  arithmetic. */
export type Decimal = { readonly n: bigint; readonly s: number } & { readonly [decimalBrand]: true };

/** Takes a signed decimal string (digits, at most one point, no exponent) and returns it as a decimal, or `null`. */
export const parseDecimal: (text: string) => Decimal | null = parseDecimalImpl;

/** Takes a decimal and returns its signed decimal string, written to its own number of places. */
export const decimalText: (d: Decimal) => string = decimalTextImpl;

/** Takes two decimals and returns their exact sum. */
export const addDecimals: (a: Decimal, b: Decimal) => Decimal = addDecimalsImpl;

/** Takes two decimals and returns -1, 0 or 1 as the first is less than, equal to or greater than the second. */
export const compareDecimals: (a: Decimal, b: Decimal) => -1 | 0 | 1 = compareDecimalsImpl;

// ---- figures ----

/** How exactly a figure is known: as printed, rounded in print ("4.2 million"), approximate ("about 40"), or a range. */
export type Precision = "exact" | "rounded" | "approximate" | "range";

/** A single figure: its value as unsigned decimal digits, its sign, its unit (`percent`, say) and its ISO currency
 *  code when it has them, its precision, and the text it was read from. */
export interface SingleFigure {
  readonly value: string;
  readonly sign: "+" | "-";
  readonly precision: "exact" | "rounded" | "approximate";
  readonly unit?: string;
  readonly currency?: string;
  readonly asRead?: string;
}

/** A range: its low and high bounds as signed decimal strings, the sign of its low bound, each bound's own precision
 *  when it is rounded in print (`$2-3 million` is 2,000,000 to 3,000,000, each bound rounded; exact when not stated),
 *  whether it was qualified as approximate, its unit and currency, and the text it was read from. */
// canon:tgmwsy — A figure is kept as read, with an explicit sign, its unit, its currency and its precision
export interface RangeFigure {
  readonly low: string;
  readonly high: string;
  readonly sign: "+" | "-";
  readonly precision: "range";
  readonly lowPrecision?: "exact" | "rounded";
  readonly highPrecision?: "exact" | "rounded";
  readonly approximate?: boolean;
  readonly unit?: string;
  readonly currency?: string;
  readonly asRead?: string;
}

/** A figure, held exactly as digits: `$4.2 million` is `4200000`, never a float of it. */
export type Figure = SingleFigure | RangeFigure;

/** Why a text or value is not a figure. */
export type FigureFault =
  /** No figure is stated. */
  | "empty"
  /** The text is not a figure this engine reads. */
  | "not_a_figure"
  /** A parenthesis is opened and not closed, or the reverse. */
  | "parenthesis_unbalanced"
  /** The figure carries two signs. */
  | "two_signs"
  /** A word after the digits is not a scale word. */
  | "scale_word_unknown"
  /** The figure carries two currency marks. */
  | "two_currencies"
  /** The figure is both a currency amount and a percentage. */
  | "currency_and_percent"
  /** A range's two figures name different currencies. */
  | "range_currencies_differ"
  /** A range mixes a percentage and an amount. */
  | "range_mixes_percent"
  /** A range's first figure is above its second. */
  | "range_inverted"
  /** A value given as a figure does not have a figure's fields. */
  | "fields_invalid";

/** The value is not a figure, with which fault. */
export interface FigureInvalid {
  readonly ok: false;
  readonly code: "figure_invalid";
  readonly fault: FigureFault;
}

/** Takes a figure as printed (digits with separators and a decimal point, a currency sign or code, a minus sign or
 *  parentheses, a percent sign, a scale word, a qualifier such as "about", or two figures joined as a range) and
 *  returns it, or refuses it. */
export const parseFigure: (text: string) => ({ readonly ok: true } & Figure) | FigureInvalid = parseFigureImpl;

/** The interval a figure may stand for: its bounds, its precision, whether it is approximate, its unit and currency.
 *  A rounded figure, and a range's rounded bound, stands for half its printed unit either side. */
export interface FigureReading {
  readonly lo: Decimal;
  readonly hi: Decimal;
  readonly precision: Precision;
  readonly approximate: boolean;
  readonly unit?: string;
  readonly currency?: string;
}

/** Takes a figure and returns the interval it may stand for, or refuses it when it is not a figure. */
export const figureReading: (figure: Figure) => ({ readonly ok: true } & FigureReading) | FigureInvalid =
  figureReadingImpl;

/** An operand's unit and currency, each absent when it has none. */
export interface UnitAndCurrency {
  readonly unit?: string;
  readonly currency?: string;
}

/** The operands differ in unit or currency where the operation needs them alike: the unit and currency of each, in
 *  the order the operands were given. */
// canon:cmyks7 — Operands of different currencies, or of different units where the step needs one, are refused, naming both
export interface UnitMismatch {
  readonly ok: false;
  readonly code: "unit_mismatch";
  readonly operands: readonly [UnitAndCurrency, UnitAndCurrency];
}

/** No number of places or no rounding mode is stated, or one stated is outside its list. */
export interface RoundingUnstated {
  readonly ok: false;
  readonly code: "rounding_unstated";
}

/** Why an answer is undetermined: a code a reader binds to words. */
export type UndeterminedCode =
  /** The divisor is zero. */
  | "division_by_zero"
  /** The divisor is a range that includes zero. */
  | "divisor_spans_zero"
  /** An approximate figure settles no comparison. */
  | "approximate_unsettled"
  /** The two figures' readings overlap. */
  | "readings_overlap"
  /** A cell is empty. */
  | "cell_empty"
  /** A cell does not read as its field's type; it is never coerced. Nor does one, whatever that type, from which a
   *  telephone number or a street address was left out (`hasLeftOut` of `found/jurisdictions`): two such cells look
   *  alike and needn't be. */
  | "cell_mistyped"
  /** A cell's number two locales would read differently, and its field states no locale. */
  | "locale_ambiguous"
  /** A condition cannot be decided for the row. */
  | "condition_undecided"
  /** A range cannot be placed in an ordering. */
  | "range_unordered"
  /** Civil time could not count or compare the row's dates. */
  | "time_undetermined"
  /** No resolver for the join's identifier space was given. */
  | "resolver_absent"
  /** The resolver does not recognize the identifier in its space. */
  | "identifier_unresolved"
  /** The crosswalk lists no partner for the value. */
  | "crosswalk_unmatched"
  /** A total over rows of which some are undetermined. */
  | "total_undetermined"
  /** An input of the step is undetermined. */
  | "input_undetermined";

/** An undetermined answer, with why. */
export interface Undetermined {
  readonly undetermined: true;
  readonly why: UndeterminedCode;
}

/** How a rounding is stated: whole places from 0 to 64, and the mode. */
export interface Rounding {
  readonly places: number;
  readonly mode: "half_even" | "half_up" | "down" | "up";
}

/** The rounding a ratio is taken to when the recipe states none: 12 places, half to even. */
export const ratioDefault: { readonly places: 12; readonly mode: "half_even" } = ratioDefaultImpl;

/** Takes two figures of one unit and currency and returns their exact sum, or refuses. A result bounds every reading
 *  of its operands: one a rounded operand leaves inexact is rounded only where half its unit either side still holds
 *  every reading, and is otherwise a range (so with `subtract`, `multiply` and `divide`). */
export const add: (a: Figure, b: Figure) => Figure | FigureInvalid | UnitMismatch = addImpl;

/** Takes two figures of one unit and currency and returns their exact difference, the first less the second. */
export const subtract: (a: Figure, b: Figure) => Figure | FigureInvalid | UnitMismatch = subtractImpl;

/** Takes two figures, of which at most one carries a unit or currency (which the product keeps), and returns their
 *  exact product. */
export const multiply: (a: Figure, b: Figure) => Figure | FigureInvalid | UnitMismatch = multiplyImpl;

/** Takes two figures and a stated rounding, and returns the quotient to those places under that mode; a range's
 *  bounds are rounded outward so the result still bounds every reading. A quotient the rounding left more than half a
 *  unit from the truth (rounded up or down) is the range of the values either side of it. Division by zero is
 *  undetermined. */
// canon:nc5nfq — Rounding states its mode, and rounding with no stated mode is refused
export const divide: (
  a: Figure,
  b: Figure,
  rounding: Rounding,
) => Figure | Undetermined | FigureInvalid | UnitMismatch | RoundingUnstated = divideImpl;

/** Takes two figures of one unit and currency and returns how the first stands to the second as a labeled computed
 *  fact: `equal` only for two exact figures of one value, a rounded figure standing for half a unit either side, an
 *  approximate one settling nothing. */
// canon:5jqvyt — A comparison gives a labeled computed fact: lower, equal, higher or undetermined
export const relate: (
  a: Figure,
  b: Figure,
) => "lower" | "equal" | "higher" | Undetermined | FigureInvalid | UnitMismatch = relateImpl;

/** The axes whose values must agree across a sum of money facts, each with the code a sum over disagreeing values is
 *  refused with: kind, phase and stage, basis, currency, and period. An evaluation finds each by the field of its name,
 *  but for the period of a recipe of `bio-calc/2`, which is the field said to hold it (`role` of `TableField`). */
export const sumRule: readonly (readonly [
  "kind" | "phase" | "stage" | "basis" | "currency" | "period",
  "sum_mixed_kind" | "sum_mixed_stage" | "sum_mixed_basis" | "sum_mixed_currency" | "sum_mixed_period",
])[] = sumRuleImpl;

// ---- which figures count, and how they are combined ----

/** What a figure's source says of how settled it is; `undetermined` where it says nothing, never `final`. That a figure
 *  is wrong is no standing: it is a member's judgment. The source's own words, and their passage, are kept by whoever
 *  holds the figure. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export type FigureStanding = "partial" | "preliminary" | "final" | "amended" | "undetermined";

/** The standings, in the order a figure mostly passes through them, `undetermined` last. The order ranks nothing: a
 *  final or a later figure is not by that the right one. */
export const figureStandings: readonly FigureStanding[] = figureStandingsImpl;

/** The period figures are combined over: a day, a week, a calendar month, quarter or year; a body's fiscal year, the
 *  body named as its jurisdiction's profile names it (`*` for every body's); or one named by its first and last day
 *  (`YYYY-MM-DD`), such as an election cycle. */
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
export type PeriodOver =
  | { readonly unit: Exclude<CivilPeriodUnit, "fiscal_year" | "named"> }
  | { readonly unit: "fiscal_year"; readonly body: string }
  | { readonly unit: "named"; readonly start: string; readonly end: string };

/** At which resolution figures are used: the natural one, each figure standing for its own period as its document has
 *  it, which holds until a member says otherwise; a period a member asked for; or one that was suggested and that a
 *  member accepted. A suggestion nobody accepted is no resolution. */
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
// canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
export type FigureResolution =
  { readonly by: "natural" } | { readonly by: "asked" | "accepted"; readonly over: PeriodOver };

/** How a resolution came to apply, in order. */
export const resolutionOrigins: readonly FigureResolution["by"][] = resolutionOriginsImpl;

/** The way figures of several periods are made one: added up, or the last, the first, the average, the highest or the
 *  lowest of them taken. */
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
export type Combining = "sum" | "last" | "first" | "average" | "highest" | "lowest";

/** The ways of combining, in order. */
export const combinings: readonly Combining[] = combiningsImpl;

/** One state of a figure, as `statesCounted` is given it: its id, the caller's; the figure; its standing; and its place
 *  in the order of the sources' own dates, a later one the higher number and two of one date the same, or `null` where
 *  it stands out of order. */
export interface StateGiven<Id extends string = string> {
  readonly id: Id;
  readonly figure: Figure;
  readonly standing: FigureStanding;
  readonly place: number | null;
}

/** Which state of a figure a member chose to count: the latest by the sources' own dates, that of a standing, or one
 *  state by itself. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export type StateChosen<Id extends string = string> =
  | { readonly by: "latest" }
  | { readonly by: "standing"; readonly standing: FigureStanding }
  | { readonly by: "state"; readonly state: Id };

/** The ways a state is chosen, in order. */
export const stateChoices: readonly StateChosen["by"][] = stateChoicesImpl;

/** Why a state is left out by a choice: never that it is wrong. */
export type StateLeftOutCode =
  /** The latest was chosen, and this one is earlier. */
  | "earlier_state"
  /** A standing was chosen, and this one's is another. */
  | "other_standing"
  /** Another state was chosen by itself. */
  | "other_state";

/** Why no state counts yet: a member has to choose, or to choose otherwise. */
export type StatesWaitCode =
  /** The states differ and nothing was chosen. */
  | "choice_needed"
  /** No state is what was chosen, and they differ. */
  | "choice_meets_none"
  /** More than one state is what was chosen, and they differ. */
  | "choice_meets_several"
  /** The latest was chosen, and which of these that is can't be told. */
  | "latest_untold";

/** The state that counts: its figure is counted once. `alike` are the others that were not left out: they state the
 *  same amount, and are not counted beside it. */
export interface StateCounted<Id extends string = string> {
  readonly ok: true;
  readonly counts: Id;
  readonly alike: readonly Id[];
  readonly leftOut: readonly { readonly state: Id; readonly why: StateLeftOutCode }[];
}

/** No state counts until a member has chosen: why, and the states to choose among, in the order given and none
 *  leading: all of them, or for `choice_meets_several` and `latest_untold` those that the choice leaves open. */
// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
export interface StatesWait<Id extends string = string> {
  readonly ok: false;
  readonly code: StatesWaitCode;
  readonly among: readonly Id[];
}

/** Takes the states of one figure, each of an id of its own, and what was chosen or `null`, and returns which one
 *  counts, or that a member must choose first. It judges no more than that: that the states are of one figure, and in
 *  what order they stand, is the caller's to say. What a choice leaves counts once where it states one amount, and
 *  else waits; states that all say one amount count once whatever was chosen, though none of them is that. The latest
 *  is told only where no other state may be as late and say another amount. Two figures state one amount where they
 *  read alike: the same bounds, precision, unit and currency (`1.50` and `1.5`, but not `1.5 million` and
 *  `1,500,000`). A caller that states no choice shows every state and never leads with one. Never throws. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
export const statesCounted: <Id extends string>(
  states: readonly [StateGiven<Id>, ...StateGiven<Id>[]],
  chosen: StateChosen<Id> | null,
) => StateCounted<Id> | StatesWait<Id> | FigureInvalid = statesCountedImpl;

// ---- recipes ----

/** The version of the grammar a recipe is written in, and checked and evaluated under. `bio-calc/2` has all that
 *  `bio-calc/1` has. Beside it a `group` may combine its rows over a period (`over`) and take the last, the first, the
 *  average, the highest or the lowest of a field; and a sum finds the rows' periods by the column's role (`role` of
 *  `TableField`), where the older one looks for a field named `period`. */
// canon:xhchyn — Method version
// canon:xkehs3 — A new kind of step is a change of method version
export type MethodVersion = "bio-calc/1" | "bio-calc/2";

/** The method versions this engine holds, the oldest first: a recipe of any of them is checked and evaluated by its own,
 *  so that a result kept under an older one is made again as it was. */
// canon:jfn9af — A result is keyed by recipe, inputs and method version together
export const methodVersions: readonly MethodVersion[] = methodVersionsImpl;

/** The method version a new recipe is written in where it needs nothing that only a later one has: one that does names
 *  that version itself. */
export const methodVersion: MethodVersion = methodVersionImpl;

/** The types a table's field is declared with. */
export type FieldType = "string" | "number" | "integer" | "date" | "datetime" | "boolean";

/** The types a table's field is declared with, in order. */
export const fieldTypes: readonly FieldType[] = fieldTypesImpl;

/** A table's field: its name and type; for a value composed from more than one quantity, whether it is a combined
 *  measure under the rule on combined measures; for figures, the unit or currency a cell that states neither is read
 *  in (a cell's own mark wins), and the locale (a BCP 47 tag) whose group and decimal marks a cell's number is read
 *  with (with none stated, a number two locales would read differently is undetermined); for date-times, the IANA
 *  zone they are read in (UTC when none is stated); and whether it is the column that holds each row's own period, which
 *  one field of a table at most may be (`role`). Such a cell is a date, a date-time or an EDTF string (`2024-06`,
 *  `2024-01-01/2024-03-31`), whatever the field's type, and a whole number is a year; `bio-calc/1` doesn't read the
 *  role. A recipe's literals are read in the grammar's own convention
 *  (comma groups, a point for decimals), never a field's locale. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
export interface TableField {
  readonly name: string;
  readonly type: FieldType;
  readonly composed?: "combined_measure" | "other";
  readonly unit?: string;
  readonly currency?: string;
  readonly locale?: string;
  readonly zone?: string;
  readonly role?: "period";
}

/** A condition on a row: a field, a test, and a literal (two for `between`, one or more for `in`). */
export interface Condition {
  readonly field: string;
  readonly test: "eq" | "ne" | "lt" | "le" | "gt" | "ge" | "in" | "between";
  readonly value: string | boolean | number | readonly (string | boolean | number)[];
}

/** What a `group` answers of the rows of each group: their count, or their figures of one field combined. An average
 *  states its rounding. All but `count` and `sum` are of `bio-calc/2` alone. */
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
// canon:nc5nfq — Rounding states its mode, and rounding with no stated mode is refused
export type GroupMeasure =
  | { readonly op: "count" }
  | { readonly op: Exclude<Combining, "average">; readonly field: string }
  | {
      readonly op: "average";
      readonly field: string;
      readonly places: number;
      readonly mode: Rounding["mode"];
    };

/** One step of a recipe, named by `as` for the steps after it, of one of the closed grammar's forms. `group` keeps the
 *  identifier the grammar has always had. A share's `part` names a `select` whose `from` is the share's `whole`: a
 *  part that is no selection of its whole is refused as `recipe_invalid`.
 *
 *  A `group` answers a row for each distinct set of values of the fields `by`, with its measure in a field named as
 *  the measure's op is. In `bio-calc/2` two columns of the answer of one name are refused as `recipe_invalid`: by
 *  `checkRecipe` where the recipe names both, and by `evaluate` where one is the period's column. There it may also
 *  group over a period (`over`), of whole days in the zone of the period's column, and `by` may then be empty: each
 *  row goes to the period asked for that holds its own, whatever zone its cell states, which stands in the answer as a
 *  date under the period column's name, with its role. A row that crosses the edge of the period asked for, or is of a
 *  coarser one, is never divided: it is left out and named in the trace (`leftOut`). One wholly outside a period named
 *  by its two days is no row of the answer. One whose period can't be told, or in which of the periods asked for it
 *  lies, is set aside, and the measure of every group it may belong to is undetermined (an empty cell).
 *
 *  A sum or an average adds rows of different periods only over a period asked for (`sum_mixed_period`), and never
 *  rows whose own periods overlap without being the same (`sum_periods_overlap`); where that can't be told, as of two
 *  rows each of an approximate month, the measure is undetermined and the trace names them. An average carries how
 *  many rows it is of, in a field `count`. The last and the first go by the rows' own periods, whatever the order of
 *  the rows: where more than one may be it and their figures differ, the measure is undetermined, and so is a highest
 *  or a lowest that the figures' readings don't settle; the trace names those rows.
 *
 *  Nor is an axis of `sumRule` lost between steps there: figures joined from the right table are of its own period, kind,
 *  basis and so on where it has the column, and are placed by that period; and figures that a `group` answered without
 *  the column of an axis are added only where all the rows it grouped agree on it. Counts are held to none. */
// canon:rwz6hm — A coarser figure is never turned into finer ones
// canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
export type Step = { readonly as: string } & (
  | { readonly op: "select"; readonly from: string; readonly where: readonly Condition[] }
  | { readonly op: "count"; readonly from: string }
  | { readonly op: "sum"; readonly from: string; readonly field: string }
  | { readonly op: "difference"; readonly a: string; readonly b: string }
  | {
      readonly op: "ratio";
      readonly numerator: string;
      readonly denominator: string;
      readonly places?: number;
      readonly mode?: Rounding["mode"];
    }
  | {
      readonly op: "share";
      readonly part: string;
      readonly whole: string;
      readonly field?: string;
      readonly places?: number;
      readonly mode?: Rounding["mode"];
    }
  | {
      readonly op: "group";
      readonly from: string;
      readonly by: readonly string[];
      readonly over?: PeriodOver;
      readonly measure: GroupMeasure;
    }
  | {
      readonly op: "span";
      readonly from: string;
      readonly start: string;
      readonly end: string;
      readonly unit: "days" | "business days" | "hours" | "months" | "years";
      readonly into?: string;
    }
  | { readonly op: "compare"; readonly a: string; readonly b: string }
  | { readonly op: "round"; readonly of: string; readonly places: number; readonly mode: Rounding["mode"] }
  | {
      readonly op: "join";
      readonly left: string;
      readonly right: string;
      readonly on: { readonly left: string; readonly right: string };
      readonly space?: string;
      readonly crosswalk?: { readonly input: string; readonly left: string; readonly right: string };
    }
  | { readonly op: "sort"; readonly from: string; readonly by: string; readonly order: "asc" | "desc" }
);

/** A recipe: the steps of a calculation, as data in the closed grammar. Its method version, its named inputs (tables
 *  or figures), its steps in order, and the step whose value is its output. Nothing in it is ever run as code. */
// canon:z55cag — Recipe
// canon:fynbp4 — A recipe is data only: no code is evaluated and there is no general expression language
export interface Recipe {
  readonly method: MethodVersion;
  readonly inputs: readonly { readonly name: string; readonly kind: "table" | "figure" }[];
  readonly steps: readonly Step[];
  readonly output: string;
}

/** Why a recipe is not in the grammar. */
export type RecipeFaultCode =
  /** A field or value is not of its form; any other step is refused naming the step. */
  | "recipe_invalid"
  /** The recipe names a method version that is not held. */
  | "method_unknown"
  /** A step names an input or step not defined before it. */
  | "name_undefined"
  /** A join names neither an identifier space nor a crosswalk. */
  | "join_unkeyed";

/** One fault of a recipe: its code, the step (by `as`, or index when it has none; `null` for the recipe itself) and
 *  the field it is in. */
export interface RecipeFault {
  readonly code: RecipeFaultCode;
  readonly step: string | number | null;
  readonly field: string | null;
}

/** Takes a value and returns whether it is a recipe in the closed grammar of the method version it names, with every
 *  fault found: what a later version brought is refused in a recipe of an older one, by its step and field. */
// canon:0fw818 — The grammar is closed, and any other step is refused by name
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
// canon:nc5nfq — Rounding states its mode, and rounding with no stated mode is refused
export const checkRecipe: (
  recipe: unknown,
) => { readonly ok: true; readonly recipe: Recipe } | { readonly ok: false; readonly errors: readonly RecipeFault[] } =
  checkRecipeImpl;

/** A table bound to an input: its fields, and its rows as row objects keyed by field name (a row's own properties), or
 *  as a function that returns a new iterator over arrays of cells in field order on each pass, so a large table is
 *  streamed. A streamed table an evaluation answers is read again from its source: a later pass over a source that
 *  then reads another table, or misbehaves, throws an error whose message is the code `input_invalid`. */
export interface TableInput {
  readonly fields: readonly TableField[];
  readonly rows: readonly { readonly [field: string]: JsonValue }[] | (() => Iterator<readonly JsonValue[]>);
}

/** What a recipe is evaluated over: each input's name bound to a table or a figure. */
export type Bindings = { readonly [input: string]: TableInput | Figure };

/** What the caller gives an evaluation besides its bindings: the normalizer of identifiers a join through a space
 *  reads (`found/id-spaces`' recognition, given by the caller); the jurisdiction and office business days are
 *  counted on, and whose facts say on which day a week begins and what a body's fiscal year is; the table inputs whose rows are people, which no composed value may order; and, for a recipe from
 *  outside, `cells`, the most cells it may read and make, all its steps together and the reading of its answer among
 *  them. With no `cells` nothing is counted. */
export interface EvaluateOptions {
  readonly resolveId?: (space: string, value: string) => string | null;
  readonly jurisdiction?: Jurisdiction;
  readonly office?: Office;
  readonly peopleInputs?: readonly string[];
  readonly cells?: number;
}

/** A row a step set aside as undetermined, and why: its index in its input, and for a join which input it is in. */
export interface SetAside {
  readonly row: number;
  readonly why: UndeterminedCode;
  readonly side?: "left" | "right";
}

/** Why a row was left out of a period asked for, though its own period is known. */
export type LeftOutCode =
  /** Its period begins or ends inside a period asked for and goes on past its edge. */
  | "period_crosses_edge"
  /** Its period holds a whole period asked for, and more. */
  | "period_coarser";

/** A row a step left out of the period asked for, and why: its index in its input. It is not undetermined. */
// canon:rwz6hm — A coarser figure is never turned into finer ones
export interface LeftOut {
  readonly row: number;
  readonly why: LeftOutCode;
}

/** A ratio or a share as a step answers it: its value under the stated rounding (undetermined for a denominator of
 *  zero), with the numerator and the denominator it was taken from. */
// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
export interface Ratio {
  readonly numerator: Figure | Undetermined;
  readonly denominator: Figure | Undetermined;
  readonly value: Figure | Undetermined;
}

/** One step of an evaluation's trace: the step, its op, its input row count (`null` for a value), its output (a
 *  value, a ratio with its parts, a table's row count, or undetermined), the rows it set aside, for a grouping over a
 *  period the rows it left out (`leftOut`, on no other step), and the method version, the recipe's own. */
// canon:z0mxf9 — Each evaluation yields a trace of every step, what it set aside and why, and the method version
export interface TraceStep {
  readonly step: string;
  readonly op: Step["op"];
  readonly inputRows: number | null;
  readonly output: Figure | Ratio | Undetermined | "lower" | "equal" | "higher" | { readonly rows: number };
  readonly setAside: readonly SetAside[];
  readonly leftOut?: readonly LeftOut[];
  readonly method: MethodVersion;
}

/** What an evaluation refuses. */
export type EvaluationRefusalCode =
  | RecipeFaultCode
  /** An input of the recipe is not bound. */
  | "input_unbound"
  /** A bound input is not a table or figure of its kind (a field naming a locale the package's table of marks does not hold, say), or a
   *  streamed table reads differently on a later pass. */
  | "input_invalid"
  /** A step's operands differ in unit or currency. */
  | "unit_mismatch"
  /** A sort names a text field, or a composed value that is not a combined measure, or one over people. */
  | "sort_not_quantity"
  /** A sum's rows disagree on a field of `sumRule`. */
  | "sum_mixed_kind"
  | "sum_mixed_stage"
  | "sum_mixed_basis"
  | "sum_mixed_currency"
  | "sum_mixed_period"
  /** Rows to be added over a period have periods of their own that overlap without being the same: one may already count
   *  the other. */
  | "sum_periods_overlap"
  /** The step needs each row's period, and no field of its table is said to hold it. */
  | "period_unstated"
  /** It reads or makes more than the `cells` its caller allows, or makes tables one from another past what a bounded
   *  evaluation follows. It says nothing of the recipe or its answer. */
  | "work_over_bound";

/** An evaluation refused: its code, the step it stopped at (or `null`), the recipe's faults when it was not in the
 *  grammar, for `unit_mismatch` and `sum_mixed_currency` the unit and currency of the two operands that differ (the
 *  first as the step met it first), and the trace up to the step that stopped it. */
// canon:cmyks7 — Operands of different currencies, or of different units where the step needs one, are refused, naming both
export interface EvaluationRefused {
  readonly ok: false;
  readonly code: EvaluationRefusalCode;
  readonly step: string | null;
  readonly errors?: readonly RecipeFault[];
  readonly operands?: readonly [UnitAndCurrency, UnitAndCurrency];
  readonly trace: readonly TraceStep[];
}

/** An evaluation: the output step's value (a ratio with its parts; a table answered as its source was bound), the
 *  count of rows set aside as undetermined, and the trace. */
export interface Evaluation {
  readonly ok: true;
  readonly result: Figure | Ratio | Undetermined | "lower" | "equal" | "higher" | TableInput;
  readonly undeterminedRows: number;
  readonly trace: readonly TraceStep[];
}

/** Takes a recipe, its bindings and the options, checks the recipe, and evaluates each step in order over the bound
 *  inputs, by the method version the recipe names. The same recipe over the same inputs gives the same result: nothing but the arguments is read. Every row
 *  it cannot decide is set aside and named, never coerced and never read as zero. A sort orders by one numeric or
 *  date field, ties kept in input order; a value that may stand either side of another no vaguer than it is set
 *  aside. A join whose right fields, named `<right>.<field>`, would clash with a left field is refused; the column
 *  of its rows' period is the left table's where both have one. Never throws for a refusal. */
// canon:2gfktb — The same recipe over the same inputs gives the same result
// canon:z0mxf9 — Each evaluation yields a trace of every step, what it set aside and why, and the method version
// canon:5jqvyt — A comparison gives a labeled computed fact: lower, equal, higher or undetermined
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
// canon:36ne80 — A sort orders by one numeric or date field, or by a combined measure only for things other than people
export const evaluate: (
  recipe: Recipe,
  bindings: Bindings,
  options: EvaluateOptions,
) => Evaluation | EvaluationRefused = evaluateImpl;

// ---- the one hash, given ----

/** The hash and canonical JSON the caller gives, so the engine keys and draws with the record's one hash
 *  (`kernel/grammar`'s, which a foundation cannot import): SHA-256 of a string's UTF-8 as 64 lower-case hexadecimal
 *  characters, a SHA-256 fed in chunks, and the canonical text of a JSON value. */
export interface Hashing {
  readonly sha256: (text: string) => string;
  readonly startSha256: () => { update(chunk: Uint8Array): unknown; digest(): string };
  readonly canonicalJson: (value: JsonValue) => string;
}

/** Takes a recipe, the hashes of its inputs by name, the method version (the recipe's own when not given) and the
 *  hashing, and returns the key its result is kept under: the hash of the canonical JSON of the recipe, the inputs
 *  and the method version together, so an old result stays reproducible under its own version. */
// canon:jfn9af — A result is keyed by recipe, inputs and method version together
export const resultKey: (
  recipe: Recipe,
  inputHashes: { readonly [input: string]: string },
  hashing: Hashing,
  method?: string,
) => string = resultKeyImpl;

// ---- recorded draws ----

/** A draw's frame is not a list of distinct strings. */
export interface FrameInvalid {
  readonly ok: false;
  readonly code: "frame_invalid";
}

/** A draw's seed is empty. */
export interface SeedInvalid {
  readonly ok: false;
  readonly code: "seed_invalid";
}

/** A draw asks for more keys than the frame holds, or fewer than none. */
export interface DrawTooLarge {
  readonly ok: false;
  readonly code: "draw_too_large";
  readonly n: number;
  readonly frameSize: number;
}

/** A draw: the keys drawn, in rank order; the hash of the frame's sorted keys; the seed; and the method's code,
 *  `bio-draw/1` (each key ranked by the SHA-256 of the seed, a newline and the key, lowest first, ties by key, and the
 *  first `n` taken), so anyone with the frame, the seed and any SHA-256 tool can reproduce it. */
export interface Draw {
  readonly ok: true;
  readonly sample: readonly string[];
  readonly frameHash: string;
  readonly seed: string;
  readonly method: string;
}

/** Takes a frame of distinct keys, how many to draw and the caller's recorded seed, and returns the `n` keys whose
 *  SHA-256 of the seed, a newline and the key ranks lowest (ties by key). It reads no clock and no randomness of its
 *  own. */
export const draw: (
  frame: readonly string[],
  n: number,
  seed: string,
  hashing: Hashing,
) => Draw | FrameInvalid | SeedInvalid | DrawTooLarge = drawImpl;

/** The counts given for an interval are not whole numbers with 0 ≤ successes ≤ sample ≤ frame and a sample of at
 *  least one and at most 2,000, or the confidence is not a decimal strictly between 0 and 1. */
export interface IntervalInvalid {
  readonly ok: false;
  readonly code: "interval_invalid";
}

/** Takes a frame's size, a sample's size, the successes found in the sample and a confidence (a decimal such as
 *  `0.95`), and returns the counts in the frame bounding the proportion at that confidence: the exact hypergeometric
 *  interval with equal tails, computed in whole numbers, with its method's code, `bio-interval/1`. */
export const interval: (
  frameSize: number,
  sampleSize: number,
  successes: number,
  confidence: string,
) => { readonly ok: true; readonly low: number; readonly high: number; readonly method: string } | IntervalInvalid =
  intervalImpl;

// ---- a spreadsheet's cells ----

/** What a spreadsheet's cell is tied to: a cell of a table, with its field, by whose type and locale it is read; a
 *  field's name, with `null`; or a figure, with `null`. */
export interface CellSource {
  readonly value: JsonValue | Figure;
  readonly field: TableField | null;
}

/** Whether a spreadsheet's cell holds what its source does. Text is compared exactly: a field's name, and every cell of
 *  a field that isn't of numbers, so that an account `007` isn't `7`. A figure, and a cell of a field of numbers, are
 *  compared by exact decimal value, a range by both its ends, and one that doesn't read as a number, or that two
 *  locales would read differently with none stated, only as the text it is; a figure's is the text it was read from
 *  (`asRead`), so that `$1,050` agrees with the figure read from `$1,050`.
 *
 *  A source is read with the marks of its field's locale, so that `1.050,00` of a German column is 1050. A cell of
 *  digits with at most a point, and perhaps an exponent (`1.5E-7`), is the number the file holds, read so whatever the
 *  locale: `1.050` beside that column's `1.050` is 1.05, and differs. Any other cell is text, read as its source is. A bare number is its source's by its
 *  value, since a spreadsheet keeps a number without its unit; a unit, a currency, or that it is rounded or
 *  approximate, where the cell states one, must be its source's.
 *
 *  A cell from which a telephone number or a street address was left out (`hasLeftOut` of `found/jurisdictions`), on
 *  either side, can't be told to hold what the other does, and is answered `false`, even where both are written alike. */
// canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
// canon:xt1he5 — A percentage is never an amount, and a currency mark in a cell wins over its column's
export const sameCell: (held: string, source: CellSource) => boolean = sameCellImpl;

/** Whether a cell holds what is stated of it, which was read from it: neither may say more than the other. */
export const sameStated: (held: string, stated: string) => boolean = sameStatedImpl;
