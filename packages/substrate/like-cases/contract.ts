// The contract of `substrate/like-cases`: the measures over what offices did, as recipes. It holds nothing: no row, no
// number and no reading. From what a member asks of a frozen table of acts (`substrate/datasets`) it makes a recipe in
// the one closed grammar (`found/calc`); `createCalculation` of `substrate/analysis` runs it, stores what comes of it
// and lets a member accept it; and here the groups behind that result are read again out of the same table, by the same
// evaluator. It freezes no table and creates no calculation, so nobody measures by it but the member who does.
//
// It is about acts and says nothing of a person or an organization: a measure is told of the acts, is stored on nobody,
// and orders no deciders. It never says why acts differ, nor that any was wrong.
// canon:fwyep3 — No second analytic engine and no separate store of discretion; checks over tables are recipes
// canon:9pqt3j — What is measured over uses of powers: outcome shares, consistency, change after a norm changed, reasons missing or repeated, waivers
// canon:0wghqb — A pattern's result attaches to a pattern or a transaction, never stored on a person or an organization
// canon:y0yphv — A signal attaches to a pattern or a transaction, never to a person
// canon:y30j5f — Repeated reasons are a measured quantity, never called boilerplate, and no result says why a pattern exists
// canon:xw0xb7 — Groups in a measure of what offices did stand in no order of merit
//
// Rule: how an act ended. Of a table of uses it is what the office decided, the column `decision`; of a table of a
// duty's acts, how the occurrence stands, the column `state`. They are never put together. A `state` is no word on
// whether a rule was followed, since a match is a member's: that is counted by `slice/use-counts` alone, from what the
// evidence shows of each act. So a measure over states is for the team's own eyes, by which it sees where to look, and
// no case, letter or filing gives one (`whatItTells`).
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:xp48ts — What an office decided in a case is never told as whether a rule was followed
// canon:af60xm — A table of a duty's occurrences gives their states, and never says whether the duty was followed
// canon:75fk2q — A figure over how a duty's occurrences stand stays inside the team
//
// Rule: which acts are counted, and which apart. Each act of the table that has the values asked for (`within`) stands
// in one line, the first that holds, and the numbers add up to all of them. An act in which it can't be told whether it
// has such a value, or of which something else asked for can't be told, is never counted as if it had not.
//
// | The act | It is | For which measures |
// |---|---|---|
// | a value asked for in `within` can't be told | `value_not_told` | all |
// | the provision wasn't in force on its day (`covered` is `no`), so that an act under a duty has no state | `not_covered` | all |
// | the duty's source ended before the act was due (`covered` is `ended`), so that nothing was owed any more | `source_ended` | all, over a duty's acts |
// | whether it was, or whether the duty takes the act in, can't be told | `covered_not_told` | all |
// | the decision can't be told: nobody looked, none is stated or found in its document's text, or two differ | `ending_not_told` | shares of an ending, before and after, consistency, over uses |
// | only a document that isn't the office's own tells the decision (`decision_said` is `reported`) | `decision_reported` | the same |
// | the decision is `other`, which two acts may share and mean two things by | `ending_not_told` | consistency, over uses |
// | the occurrence is `pending`, `discharged` or `undetermined` | each by that word | the same, over a duty's acts |
// | nobody looked for the office's reason | `reason_not_looked_for` | both of reasons |
// | of two offices whose powers it used one stated a reason and the other none, or not in a paper of its own | `reason_not_told` | both of reasons |
// | a reason was entered whose words its document's text wasn't found to have, or of which that can't be told (`reason_said` is `not_found` or `not_checked`) | `reason_not_told` | both of reasons |
// | only a document that isn't the office's own tells its reason (`reason_said` is `reported`) | `reason_reported` | both of reasons |
// | the document states none | `reason_none_stated` | reasons repeated |
// | a reason is stated and can't be told, as where two offices stated two | `reason_not_told` | reasons repeated |
// | its day can't be told to be before the change or not | `day_not_told` | before and after |
// | a value by which cases are alike can't be told | `value_not_told` | consistency |
// | no other act is like it | `no_like` | consistency |
// | any other | counted | all |
//
// A line that stands twice is one number, at its first place. So `discharged` is of acts that an exception freed, never of
// one whose source ended, and a canceled event is no row; and what an office said in a paper of its own is never one number
// with what somebody else reports that it said. An act that a later one took back still counts as it was decided, since
// both are acts, and how many of those counted were taken back is told beside them (`ActsCounted.beside`).
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:0qkhff — That an office stated no reason is a member's word on a document they read
// canon:xpbt1b — What would fall due after its source ended is no longer owed
//
// Rule: the recipes. Each has one input, the table, named `acts`; its first step, `counted`, selects what is counted,
// by every condition at once, so that an act which can't be told is set aside once; and its output is a share or a
// ratio, so that it carries out of how many. K is the endings that are told: of uses every code of
// `substrate/office-acts`' `DECISIONS`, but `other` for `consistency`; of a duty's acts `met`, `met_late` and
// `overdue`. E in K is, of uses, that `decision_said` is `stated` too. E is the column of the ending, and V the endings
// asked for.
//
// | Measure | `counted` selects, beside `covered` = `yes` and `within` | Then | It gives |
// |---|---|---|---|
// | `outcome_share` | E in K | `part`: select from `counted` where E in V | share of `part` in `counted` |
// | `before_after` | E in K | `before`: select where `date` is before the day, `after`: where it isn't; of each a `part` where E in V, and its share: `before_share` and `share` | the share after; the share before stands in the trace, with its own total |
// | `consistency` | E in K | `endings`: group by A and E, count. `commonest`: group `endings` by A, highest `count`. `sizes`: group `endings` by A, sum of `count`. `alone`: select from `sizes` where `sum` = 1. `with_like`: where `sum` ≥ 2. `most_acts`: sum of `highest`. `alone_acts`: count of `alone`. `as_most`: `most_acts` less `alone_acts`. `like_acts`: sum of `sum` over `with_like` | ratio of `as_most` to `like_acts` |
// | `reasons_missing` | `reason_said` is `stated` or `none_stated` | `part`: select where it is `none_stated` | share of `part` in `counted` |
// | `reasons_repeated` | `reason_said` is `stated` | `wordings`: group by `reason`, count. `repeated`: select where `count` ≥ 2. `repeated_acts`: sum of its `count`. `stated_acts`: sum of `count` over `wordings` | ratio of `repeated_acts` to `stated_acts` |
// | `waiver_share` | nothing more | `part`: select where `act` is `waiver` | share of `part` in `counted` |
//
// `consistency` is in `bio-calc/2`, which alone takes a highest; the others in `bio-calc/1`. A group of one counts once
// in `most_acts` and once in `alone_acts`, so it leaves the ratio on both sides. `stated_acts` is no count of `counted`:
// that has the acts too whose reason is stated and can't be told, which no wording has. Where no two acts are alike, or
// nothing is counted, the result is undetermined (`division_by_zero`), never 0 or 100%.
// canon:0fw818 — The grammar is closed, and any other step is refused by name
// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
// canon:k1agqy — Every measure over uses of powers states its denominator, its population and its derivation
//
// Rule: what the share of `consistency` doesn't say. Two alike cases that ended in two ways give one half, though
// neither was treated as the other: no group of two or more can give nothing. So whoever shows it shows before it how
// many groups have no commonest ending and how many acts these hold (`tied`), and calls it the share that ended in the
// commonest way of its like cases, never how evenly or how fairly an office acts, nor that the commonest way is the
// right one.
// canon:5bxtm2 — How often like cases ended alike is counted among the acts that have a like
// canon:k1agqy — Every measure over uses of powers states its denominator, its population and its derivation
//
// Rule: what a table's acts are. Of a duty they are all that the member who froze it saw in those days; of uses, those
// that a member linked. So a measure over uses is shown with how many such acts nobody linked (`ActsCounted.beside`),
// and none is said to be of all that an office did.
//
// Rule: before and after. The day is any that the member gives. Nothing here says that a norm changed on it: whoever
// shows the two shares names the day, shows both with their totals, and says that a norm changed only by that norm's
// own days, cited.
// canon:9pqt3j — What is measured over uses of powers: outcome shares, consistency, change after a norm changed, reasons missing or repeated, waivers
//
// Rule: those that ended otherwise. Of one group of like cases at a time: `consistency` tells each group's endings,
// and an `outcome_share` `within` that group, over every ending but its commonest and `other`, tells those that ended
// otherwise, by any column, each beside all acts of the group that have the value. Where two endings are equally
// common no act ended otherwise than its like, and none is told so. An act decided `other` is in no group of like
// cases, yet is counted in such a share, and isn't told there as ended otherwise: whoever shows both says why the
// share is out of more acts. Over all groups at once the grammar can't say it: no step sets beside an act what its
// group mostly came to. So nothing here adds such groups up.
//
// Rule: people by race, ethnicity, sex, age or the like. Every number here is whole, for the team; `ofPeople` marks a
// column that gives one of these, or whose words may, as a reason's do; and `whatItTells` names each that a calculation
// goes by. Outside the team such numbers are told as `slice/use-counts` has it alone (`groupsOutside`, `besideEarlier`),
// which whoever prints a case puts them through; this package gives the acts behind them, each with its person
// (`actsBehind`), and says nothing of how they are told. What it can't give so doesn't leave the team:
//
// | A measure that goes by a column of people | Outside |
// |---|---|
// | a share told by that column | as `slice/use-counts` has it |
// | a share `within` one value of it | only where that value is told by itself, and every act that has it is of a person who is known: the calculation counts the others too, as of two applicants alike, and `slice/use-counts` tells them apart, so that the one number less the other would tell their value; and what is counted apart (`ActsCounted`) only as of the same measure without that condition, and the calculation's own steps, which name rows, not at all, since those tell of that value what nobody judged |
// | `consistency` with that column among those that make cases alike, or `within` a value of it | not at all, its share neither: the case names the acts and what came of each, so by the share alone somebody's value could be worked out |
// | `reasons_repeated` | its share only where the acts whose reason is another's too, and the rest, each are none or of ten different people or more (`actsBehind` by `reason`), since of a few it tells whose reason is another's; and where another such share of any of these acts or people is told already, in this edition or a public one, only the very same share of the very same acts, since by two the reason of an act that was added could be told; a wording only where `slice/use-counts` tells it by itself, and of those joined their numbers and never their words, which may say whose they are |
// | by two such columns, or `within` a value of the one and told by any other column | not at all: a group of the one within a group of the other could be worked out |
// | a member's own recipe | not at all, since its acts can't be told |
//
// canon:1q03pn — People may be compared by race, ethnicity, sex, age or the like, inside the team
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"

import type { Recipe } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { NotASession } from "@civicsmith/kernel-authority";
import type { DimensionsReader } from "@civicsmith/kernel-dimension";
import type { Branded, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { MeaningScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type { Analysis, CalculationId, CalculationKind, CalculationUnknown } from "@civicsmith/substrate-analysis";
import type { Datasets, TableKey, TableUnknown } from "@civicsmith/substrate-datasets";
import type { AsJson, Entities, JurisdictionReader } from "@civicsmith/substrate-entities";
import type { EventId, Time } from "@civicsmith/substrate-time";
import { actsBehind as actsBehindImpl } from "./src/acts-behind.ts";
import {
  composeMeasure as composeMeasureImpl,
  LIKE_CASES_PACKAGE as LIKE_CASES_PACKAGEImpl,
  measureColumns as measureColumnsImpl,
  readMeasure as readMeasureImpl,
  whatCalculationTells as whatCalculationTellsImpl,
} from "./src/declare.ts";
import { measureFor as measureForImpl } from "./src/reads.ts";
import { measureIn as measureInImpl, recipeOf as recipeOfImpl } from "./src/recipes.ts";
import { startLikeCases as startLikeCasesImpl } from "./src/start.ts";
import { whatItTells as whatItTellsImpl } from "./src/what-it-tells.ts";

// ---- binding ----

/** What like-cases declares to the store and to ops: its name, the meaning scope, no table and no id kind, and its
 *  dependencies. */
export const LIKE_CASES_PACKAGE: PackageDeclaration<MeaningScope> = LIKE_CASES_PACKAGEImpl;
/** What like-cases is given at startup: its hold on ops, and the handles of what it reads; `dimensions` for which act took
 *  another back, which `substrate/time` answers there (`eventKinds`); and the jurisdiction, in whose zone a table's days
 *  are given to a calculation as its period. */
export type LikeCasesStart = {
  readonly ops: PackageOps;
  readonly datasets: Datasets;
  readonly analysis: Analysis;
  readonly entities: Entities;
  readonly time: Time;
  readonly dimensions: DimensionsReader;
  readonly jurisdiction: JurisdictionReader;
};
/** Like-cases' handle, for the slices that print a measure. */
export type LikeCases = Branded<object, "LikeCases">;
/** Takes what like-cases is given, provides the four ops below, and returns the handle, or refuses. Called once, at
 *  startup, after `startAnalysis`. Each op looks, for a member and for the assistant, which may propose a recipe made
 *  here as any other (`proposeToAnalysis`). */
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
export const startLikeCases: (start: LikeCasesStart) => Outcome<LikeCases, OpNotOwned | OpNameTaken | DryRunMismatch> =
  startLikeCasesImpl;

// ---- what is asked ----

/** The kinds of calculation that are made here. */
// canon:9pqt3j — What is measured over uses of powers: outcome shares, consistency, change after a norm changed, reasons missing or repeated, waivers
export type MeasureKind = Extract<
  CalculationKind,
  "outcome_share" | "consistency" | "before_after" | "reasons_missing" | "reasons_repeated" | "waiver_share"
>;

/** What is measured (rule: the recipes): how often acts ended in one of `ended`; how often like cases ended alike,
 *  those being alike that have the same values in all of `alike`; how often acts ended in one of `ended` from a day on,
 *  beside before it, the day being any that the member gives (rule: before and after); how often a document that states
 *  the act has no reason of the office's, of the acts in whose documents somebody looked and found one of the office's own
 *  or none, which says nothing of other documents; how often all that is stated as an act's
 *  reason is another act's too, word for word as copied, whether one document says it or several, as one decision on
 *  forty permits; or how many of all acts are waivers, which only a table of uses can tell. */
export type MeasureOf =
  | { readonly kind: "outcome_share"; readonly ended: readonly string[] }
  | { readonly kind: "consistency"; readonly alike: readonly string[] }
  | { readonly kind: "before_after"; readonly ended: readonly string[]; readonly day: string }
  | { readonly kind: "reasons_missing" | "reasons_repeated" | "waiver_share" };

/** A measure of one table: what is measured, and the values that an act must have to be among those asked for, each in
 *  a column of its own, none for every act. A cell of several values is one value. A column is one that `actsOfTable`
 *  of `substrate/datasets` names, or `reason` (`measureColumns`). */
export type MeasureAsked = {
  readonly table: TableKey;
  readonly measures: MeasureOf;
  readonly within: readonly { readonly column: string; readonly value: string }[];
};

/** A measure as its recipe says it: what was asked, but the table; and
 *  by what its acts ended, `null` where that isn't asked (rule: how an act ended). */
export type Measure = Omit<MeasureAsked, "table"> & { readonly by: "decision" | "state" | null };

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** Why something can't be measured, or its acts not given by a column, a closed list: it is no frozen table of acts
 *  (`not_acts`); it has no such column, or none by which acts can be alike (`column_unknown`), or one is named twice
 *  (`column_twice`); no column is named for like cases (`none_alike`); an ending is none that is told
 *  (`ending_unknown`), or none is given (`none_ended`), or all of them are (`all_ended`); the day is none of the
 *  calendar (`day_malformed`); waivers are asked of a duty's acts (`waivers_of_duty`); or the measure tells its own
 *  groups or wordings, and by no other column (`tells_its_own`). Of `actsBehind` alone: whether an act counts hangs on
 *  the others (`no_part_of_its_own`), the column is none of people (`not_of_people`), or a second one would be told with
 *  it (`two_of_people`). */
export type MeasureRefusedWhy =
  | "not_acts"
  | "column_unknown"
  | "column_twice"
  | "none_alike"
  | "ending_unknown"
  | "none_ended"
  | "all_ended"
  | "day_malformed"
  | "waivers_of_duty"
  | "tells_its_own"
  | "no_part_of_its_own"
  | "not_of_people"
  | "two_of_people";
/** What is asked can't be measured over that table; the detail says why (`reason`, one of `MeasureRefusedWhy`), with the
 *  `column` or the `value`. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export type MeasureRefused = "measure_refused";

/** Takes what is measured, by what the table's acts ended, and `within`, and returns the one recipe for it, or `null`
 *  where that can't be asked. The same measure gives the same recipe, whatever the order its columns, values and
 *  endings were given in. Pure. */
// canon:2gfktb — The same recipe over the same inputs gives the same result
// canon:fynbp4 — A recipe is data only: no code is evaluated and there is no general expression language
export const recipeOf: (asked: Measure) => Recipe | null = recipeOfImpl;
/** Takes a recipe and the kind its calculation names, and returns the measure it is, or `null` where it isn't, to the
 *  letter, one that `recipeOf` gives for that kind: a member may give `createCalculation` a recipe of their own under
 *  the same kind, and nothing is told of that here. Pure. */
export const measureIn: (recipe: Recipe, kind: CalculationKind) => Measure | null = measureInImpl;

/** What `createCalculation` of `substrate/analysis` is to be given for a measure, beside a question, the terms and a
 *  project: the kind, the one input, the recipe, and the days that the table was frozen for, as its period; where an
 *  end was left open, the first or the last day that a row of the table has stands there, and for want of one the day
 *  it was frozen. The terms say in words the population and what the measure is, and are the member's, whom the
 *  interface helps with words for each kind. What a measure is, is therefore told outside by the recipe (`measureIn`),
 *  and never by the terms alone. */
// canon:3m3nmn — A measure of what an office does shows what it counted and out of how many
export type MeasureGiven = {
  readonly kind: MeasureKind;
  readonly inputs: readonly [{ readonly name: "acts"; readonly ref: { readonly table: TableKey } }];
  readonly recipe: AsJson<Recipe>;
  readonly period: AsJson<DateTime>;
};
/** Takes a measure, unchecked, and answers what to give `createCalculation`, or `trialEvaluation`, for it, writing
 *  nothing. Of a table whose words are kept from the call it is refused as `not_a_session`, since the period may tell the
 *  day of an act, and why a measure can't be asked tells the table's columns. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const composeMeasure: Op<
  { readonly asked: unknown },
  { readonly measure: Measure; readonly give: MeasureGiven },
  ArgumentsMalformed | TableUnknown | MeasureRefused | NotASession,
  "look"
> = composeMeasureImpl;

// ---- what is behind a measure ----

/** Why an act is counted apart (rule: which acts are counted, and which apart). */
// canon:8ghvb1 — Undetermined is a first-class answer
export type ApartWhy =
  | "value_not_told"
  | "not_covered"
  | "source_ended"
  | "covered_not_told"
  | "ending_not_told"
  | "decision_reported"
  | "pending"
  | "discharged"
  | "undetermined"
  | "reason_not_looked_for"
  | "reason_not_told"
  | "reason_reported"
  | "reason_none_stated"
  | "day_not_told"
  | "no_like";

/** The acts of a measure: how many the table has with the values asked for or that may have them; how many are counted;
 *  and each number apart but none, in the order of the rule's table. `counted` and these add up to `all`. Beside them,
 *  what the table itself leaves out, as `FrozenOf` of `substrate/datasets` has it: how many have no known day, or were
 *  canceled; and how many lie outside the duty's condition, `null` for uses, or were linked to no power, `null` for a
 *  duty; and, of the acts counted, how many another act took back (`takenBack`: an event that wasn't canceled `reverses`
 *  them), as the call sees it today, so that one it can't see is in no number, `null` for a duty. This is shown before any result.
 *  The number that a calculation tells as undetermined is of its steps, and has an act twice whose day isn't told. */
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
// canon:5bxtm2 — How often like cases ended alike is counted among the acts that have a like
// canon:s45pxs — Discretion is followed through the powers an office holds and the events that use them, and patterns across those events are calculations
export type ActsCounted = {
  readonly all: number;
  readonly counted: number;
  readonly apart: readonly { readonly why: ApartWhy; readonly acts: number }[];
  readonly beside: {
    readonly undated: number;
    readonly canceled: number;
    readonly outside: number | null;
    readonly unlinked: number | null;
    readonly takenBack: number | null;
  };
};

/** A group of like cases: its values, in the order of the columns; how many acts it has, always two or more; how many
 *  ended in each way, by the order of the endings' own list; and the commonest ending, `null` where two are equally
 *  common. */
// canon:5bxtm2 — How often like cases ended alike is counted among the acts that have a like
export type LikeGroup = {
  readonly values: readonly string[];
  readonly acts: number;
  readonly endings: readonly { readonly ended: string; readonly acts: number }[];
  readonly commonest: string | null;
};
/** One value of a column: how many acts with it are in the part measured, out of how many counted that have it. No
 *  share is given: whoever wants one asks for it `within` that value. */
// canon:3m3nmn — A measure of what an office does shows what it counted and out of how many
export type ValueCounted = { readonly value: string; readonly part: number; readonly of: number };

/** What is behind a measure, one of these:
 *  - `like`: the groups of like cases, of `consistency`, and of them all, how many have no commonest ending, with how
 *    many acts (`tied`);
 *  - `wordings`: each reason that several acts state, with how many, of `reasons_repeated`;
 *  - `by`: each value of the column asked for that a counted act has, `NOT_STATED` and `NONE_HELD` of
 *    `substrate/datasets` among them, of any other; how many counted acts have no value there that can be told
 *    (`untold`); and `ofPeople`, as `actsOfTable` has it. Of `before_after` it is of the acts since the day, and
 *    `before` the same of those before it, so that a value that only the ones or the others have stands in one list
 *    alone, `null` for the others; `untold` is of both together;
 *  - `null` where no column was asked for.
 *  Every list stands in the order of the values' text, so that no order says which matters, and has the first 500, with
 *  how many `more`. */
// canon:xw0xb7 — Groups in a measure of what offices did stand in no order of merit
export type Behind =
  | {
      readonly like: readonly LikeGroup[];
      readonly tied: { readonly groups: number; readonly acts: number };
      readonly more: number;
    }
  | { readonly wordings: readonly { readonly reason: string; readonly acts: number }[]; readonly more: number }
  | {
      readonly by: readonly ValueCounted[];
      readonly before: readonly ValueCounted[] | null;
      readonly untold: number;
      readonly ofPeople: boolean;
      readonly more: number;
    }
  | null;

/** A measure with what is behind it. */
export type MeasureRead = { readonly measure: Measure; readonly acts: ActsCounted; readonly behind: Behind };

/** What is read: a measure asked for, before any calculation is made of it, or a calculation made of one. */
export type MeasureNamed = { readonly asked: unknown } | { readonly calculation: string };
/** The calculation isn't, to the letter, one of the recipes made here (`measureIn`), or not over a frozen table of acts of
 *  which it can be asked. */
export type NotAMeasure = "not_a_measure";
/** Takes a measure and the column to tell it by (`null` for none, and for `consistency` and `reasons_repeated`, which
 *  tell their own; a column given for these is `measure_refused`), and answers what is behind it. Everything is counted
 *  by the evaluator over the table, whose rows never change, by recipes that begin with the measure's own `counted`: so
 *  it adds up to the calculation's result, whenever it is read, and nothing of it is kept. A table whose words are kept
 *  from the call is refused as `not_a_session`. */
// canon:ryy53v — Only the evaluator computes, and no stored number comes from a caller or a model
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const readMeasure: Op<
  { readonly of: MeasureNamed; readonly by: string | null },
  MeasureRead,
  ArgumentsMalformed | TableUnknown | CalculationUnknown | NotAMeasure | MeasureRefused | NotASession,
  "look"
> = readMeasureImpl;

/** Takes the handle, the call's context, a calculation and a column or `null`, and returns the same for a package that
 *  prints one. It gives everything whatever the call: whoever answers a call with values or words from it asks first
 *  what is kept from that (`TableWhole.membersOnly` of `substrate/datasets`). */
export const measureFor: (
  likeCases: LikeCases,
  ctx: CallContext,
  calculation: CalculationId,
  by: string | null,
) => Outcome<MeasureRead, CalculationUnknown | NotAMeasure | MeasureRefused> = measureForImpl;

/** One act that a measure counts, for whoever tells its numbers by a column of people outside the team, as `ActsOfNumbers`
 *  of `slice/use-counts` has it: the event, as its owner reads it today, by which the same act is known in any count and any
 *  edition; the place of the number it counts in; what the column says of it, or that none states it (`not_stated`), of a
 *  reason that a member read a document which has none, or that it can't be told (`not_told`); and the person that this is of, by the id read in their place today: `null` where the act
 *  names no subject or more than one, since of several nobody can say here whose value is whose. It is told to nobody. */
// canon:7xt021 — People of whom no group is stated are counted, as "not stated"
export type ActBehind = {
  readonly act: EventId;
  readonly counts: number;
  readonly is: { readonly value: string } | { readonly none: "not_stated" | "not_told" };
  readonly person: string | null;
};
/** An event of the table was merged with another of it since, or isn't held any more, so its acts can't be told one by one;
 *  the table is frozen anew. */
export type ActsMoved = "acts_moved";
/** Takes the handle, the call's context, a calculation of a measure and a column of people, and returns the acts that it
 *  counts, each once, and how many `numbers` each value has: two, the part measured and the rest; or, of `before_after`,
 *  four, these of the acts before the day and then of those since. Where the measure is `within` a value of that very
 *  column, the acts are those that it would count without that, by which it is judged whether that value may be told by
 *  itself. Of `reasons_repeated` the column is `reason`, and the part is what several acts state. Refused as
 *  `measure_refused` for every `consistency`, whose acts have no part of their own; for a second column of people, or a
 *  value of one; and for a column that is none of people. */
// canon:8g2s0y — Other numbers by race, ethnicity, sex, age or the like over the same acts are published only where they differ by ten people or more
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
export const actsBehind: (
  likeCases: LikeCases,
  ctx: CallContext,
  calculation: CalculationId,
  by: string,
) => Outcome<
  { readonly acts: readonly ActBehind[]; readonly numbers: 2 | 4 },
  CalculationUnknown | NotAMeasure | MeasureRefused | ActsMoved
> = actsBehindImpl;

/** What a calculation goes by that bears on whether, and how, it may leave the team: `states`, whether how a duty's
 *  occurrences stand; `people`, each column that it reads of a table of acts which says of people their race, ethnicity,
 *  sex, age or the like, or whose words may, by its table and name; `declared`, each column that it reads of a table that a
 *  member declared, by the table and the name it has there; `measured`, whether it is one of the measures made
 *  here, by which alone the acts behind its numbers can be told; and `ofActs`, whether it, or a calculation it takes in,
 *  has a frozen table of acts among its inputs or what a workbook's cells are tied to, whichever columns it reads, or a
 *  frozen set that holds an event or a part taken in one, which a member picked, or a random draw from either, whose
 *  visits are members' own yes or no on what an office did. A table, a set or a draw that can't be read counts as one.
 *  A set of anything else, as of documents, money facts or duties, doesn't. */
// canon:g8fs3a — No member picks the acts by which the use of a policy is counted, and what a count leaves out is said with it
export type ToldBy = {
  readonly states: boolean;
  readonly people: readonly { readonly table: TableKey; readonly column: string }[];
  readonly declared: readonly { readonly table: TableKey; readonly column: string }[];
  readonly measured: boolean;
  readonly ofActs: boolean;
};
/** Takes the handle, the call's context and a calculation, and returns what it goes by: any of its steps, or of those
 *  of a calculation it takes in, reads the column `state` of a frozen table of a duty's acts, or a column of one that
 *  is `ofPeople`, by a recipe made here or a member's own, or a cell of a workbook is tied to such a column. Of a
 *  declared table nothing marks a column of people: each column read of one is told in `declared`, by whatever name a
 *  join or a grouping gave it since, and whoever asks judges its heading (`personHeading` of `found/jurisdictions`). One
 *  that no step reads, though a table it answers has it still, isn't told. It is
 *  the one test by which whoever puts a figure into a case, a letter, a filing or a review copy leaves out one of
 *  states, saying so to the member (rule: how an act ended), and gives one of people only as the rule on them has it. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
// canon:75fk2q — A figure over how a duty's occurrences stand stays inside the team
export const whatItTells: (
  likeCases: LikeCases,
  ctx: CallContext,
  calculation: CalculationId,
) => Outcome<ToldBy, CalculationUnknown> = whatItTellsImpl;

/** Takes a calculation's id, and answers the same to whoever looks at it. One over a table whose words are kept from the
 *  call, its own or of a calculation it takes in, is refused as `not_a_session`. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const whatCalculationTells: Op<
  { readonly calculation: string },
  ToldBy,
  ArgumentsMalformed | CalculationUnknown | NotASession,
  "look"
> = whatCalculationTellsImpl;

/** A column by which a measure may be asked: its name; the heading that a class has in the declared table it was read
 *  from, `null` for any other; and whether it gives people's race, ethnicity, sex, age or the like. */
export type MeasureColumn = { readonly column: string; readonly called: string | null; readonly ofPeople: boolean };
/** Takes a frozen table of acts, and answers by what its acts ended, and the columns by which a measure of it may be
 *  asked: those of `actsOfTable`, and `reason`. */
export const measureColumns: Op<
  { readonly table: string },
  { readonly by: "decision" | "state"; readonly columns: readonly MeasureColumn[] },
  ArgumentsMalformed | TableUnknown | MeasureRefused | NotASession,
  "look"
> = measureColumnsImpl;
