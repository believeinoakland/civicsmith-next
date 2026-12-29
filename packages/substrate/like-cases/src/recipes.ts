// The recipes, by one table of the six kinds; what can be asked of the columns by which acts can be alike; and the way
// back from a recipe to what it measures. Pure.
import type { Condition, Recipe, Step } from "@civicsmith/found-calc";
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CalculationKind } from "@civicsmith/substrate-analysis";
import { OCCURRENCE_STATES, type OccurrenceState } from "@civicsmith/substrate-obligation-forms";
import { DECISIONS } from "@civicsmith/substrate-office-acts";
import type { Measure, MeasureKind, MeasureOf, MeasureRefusedWhy } from "../contract.ts";

/** The columns by which a measure may be asked, in the order that a recipe names them: those of `actsOfTable`, and the
 *  reason. */
export const COLUMNS: readonly string[] = [
  "act",
  "provision",
  "decider",
  "subject",
  "subject_class",
  "relationship",
  "month",
  "year",
  "reason",
];

/** Whether a state is one of how a duty's occurrence ended, or is counted apart by its own word. */
const IS_ENDING: Readonly<Record<OccurrenceState, boolean>> = {
  met: true,
  met_late: true,
  overdue: true,
  pending: false,
  discharged: false,
  undetermined: false,
};

/** The endings that are told, in the order of their own list. */
// canon:xp48ts — What an office decided in a case is never told as whether a rule was followed
const ENDINGS: Readonly<Record<"decision" | "state", readonly string[]>> = {
  decision: DECISIONS,
  state: OCCURRENCE_STATES.filter((one) => IS_ENDING[one]),
};

/** The endings that a measure tells apart: two acts decided `other` may mean two things by it, so they aren't alike. */
export const toldOf = ({ by, measures }: Measure): readonly string[] =>
  by === null ? [] : ENDINGS[by].filter((one) => measures.kind !== "consistency" || one !== "other");

/** The kinds, and whether each goes by how acts ended. */
const BY_ENDING: Readonly<Record<MeasureKind, boolean>> = {
  outcome_share: true,
  consistency: true,
  before_after: true,
  reasons_missing: false,
  reasons_repeated: false,
  waiver_share: false,
};
export const isMeasureKind = (kind: string): kind is MeasureKind => Object.hasOwn(BY_ENDING, kind);
export const isByEnding = (kind: MeasureKind): boolean => BY_ENDING[kind];

/** Why a measure can't be asked, with the column or the value. */
export type Fault = { readonly reason: MeasureRefusedWhy; readonly column?: string; readonly value?: string };

const inOrder = (list: readonly string[], given: readonly string[]): readonly string[] =>
  list.filter((one) => given.includes(one));

/** The first that stands twice. */
const twiceIn = (given: readonly string[]): string | undefined => given.find((one, i) => given.indexOf(one) !== i);

function endedJudged(ended: readonly string[], told: readonly string[]): readonly string[] | Fault {
  const other = ended.find((one) => !told.includes(one));
  if (other !== undefined) return { reason: "ending_unknown", value: other };
  if (ended.length === 0) return { reason: "none_ended" };
  const each = inOrder(told, ended);
  return each.length === told.length ? { reason: "all_ended" } : each;
}

const isFault = (value: object): value is Fault => "reason" in value;

/** What is measured with its parts in the one order, or why it can't be asked over the columns given. */
export function judged(asked: Measure, columns: readonly string[]): Measure | Fault {
  const { measures, by } = asked;
  const alike = measures.kind === "consistency" ? measures.alike : [];
  const named = [...alike, ...asked.within.map(({ column }) => column)];
  const unknown = named.find((column) => !columns.includes(column) || !COLUMNS.includes(column));
  if (unknown !== undefined) return { reason: "column_unknown", column: unknown };
  const twice = twiceIn(named);
  if (twice !== undefined) return { reason: "column_twice", column: twice };
  const within = COLUMNS.flatMap((column) => asked.within.filter((one) => one.column === column)).map(
    ({ column, value }) => ({ column, value }),
  );
  const made = (one: MeasureOf): Measure => ({ measures: one, within, by });
  switch (measures.kind) {
    case "consistency":
      return alike.length === 0
        ? { reason: "none_alike" }
        : made({ kind: "consistency", alike: inOrder(COLUMNS, alike) });
    case "outcome_share": {
      const ended = endedJudged(measures.ended, toldOf(asked));
      return isFault(ended) ? ended : made({ kind: "outcome_share", ended });
    }
    case "before_after": {
      const ended = endedJudged(measures.ended, toldOf(asked));
      if (isFault(ended)) return ended;
      const { day } = measures;
      return isCalendarDate(day) ? made({ kind: "before_after", ended, day }) : { reason: "day_malformed", value: day };
    }
    default:
      return made({ kind: measures.kind });
  }
}

// ---- the recipes ----

const eq = (field: string, value: string): Condition => ({ field, test: "eq", value });
const among = (field: string, value: readonly string[]): Condition => ({ field, test: "in", value });

/** What `counted` selects by, beside `covered` and `within`. */
function countedBy(measure: Measure): readonly Condition[] {
  switch (measure.by) {
    case "decision":
      return [eq("decision_said", "stated"), among("decision", toldOf(measure))];
    case "state":
      return [among("state", toldOf(measure))];
    default:
      switch (measure.measures.kind) {
        case "reasons_missing":
          return [among("reason_said", ["stated", "none_stated"])];
        case "reasons_repeated":
          return [eq("reason_said", "stated")];
        default:
          return [];
      }
  }
}

const select = (as: string, from: string, where: readonly Condition[]): Step => ({ as, op: "select", from, where });
const share = (as: string, part: string, whole: string): Step => ({ as, op: "share", part, whole });
const sum = (as: string, from: string, field: string): Step => ({ as, op: "sum", from, field });

/** The steps after `counted`, the last of which is `share`, the output. */
// canon:9pqt3j — What is measured over uses of powers: outcome shares, consistency, change after a norm changed, reasons missing or repeated, waivers
// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
function stepsOf(measures: MeasureOf, by: string): readonly Step[] {
  switch (measures.kind) {
    case "outcome_share":
      return [select("part", "counted", [among(by, measures.ended)]), share("share", "part", "counted")];
    case "before_after": {
      const ended = among(by, measures.ended);
      return [
        select("before", "counted", [{ field: "date", test: "lt", value: measures.day }]),
        select("before_part", "before", [ended]),
        share("before_share", "before_part", "before"),
        select("after", "counted", [{ field: "date", test: "ge", value: measures.day }]),
        select("after_part", "after", [ended]),
        share("share", "after_part", "after"),
      ];
    }
    // canon:5bxtm2 — How often like cases ended alike is counted among the acts that have a like
    case "consistency":
      return [
        { as: "endings", op: "group", from: "counted", by: [...measures.alike, by], measure: { op: "count" } },
        {
          as: "commonest",
          op: "group",
          from: "endings",
          by: measures.alike,
          measure: { op: "highest", field: "count" },
        },
        { as: "sizes", op: "group", from: "endings", by: measures.alike, measure: { op: "sum", field: "count" } },
        select("alone", "sizes", [{ field: "sum", test: "eq", value: 1 }]),
        { as: "alone_acts", op: "count", from: "alone" },
        sum("most_acts", "commonest", "highest"),
        { as: "as_most", op: "difference", a: "most_acts", b: "alone_acts" },
        select("with_like", "sizes", [{ field: "sum", test: "ge", value: 2 }]),
        sum("like_acts", "with_like", "sum"),
        { as: "share", op: "ratio", numerator: "as_most", denominator: "like_acts" },
      ];
    case "reasons_missing":
      return [select("part", "counted", [eq("reason_said", "none_stated")]), share("share", "part", "counted")];
    case "reasons_repeated":
      return [
        { as: "wordings", op: "group", from: "counted", by: ["reason"], measure: { op: "count" } },
        select("repeated", "wordings", [{ field: "count", test: "ge", value: 2 }]),
        sum("repeated_acts", "repeated", "count"),
        sum("stated_acts", "wordings", "count"),
        { as: "share", op: "ratio", numerator: "repeated_acts", denominator: "stated_acts" },
      ];
    case "waiver_share":
      return [select("part", "counted", [eq("act", "waiver")]), share("share", "part", "counted")];
  }
}

/** The recipe of a measure whose parts stand in the one order. */
export function made(measure: Measure): Recipe {
  const { measures, within, by } = measure;
  const counted = [
    eq("covered", "yes"),
    ...countedBy(measure),
    ...within.map(({ column, value }) => eq(column, value)),
  ];
  return {
    // Only the later version takes a highest.
    method: measures.kind === "consistency" ? "bio-calc/2" : "bio-calc/1",
    inputs: [{ name: "acts", kind: "table" }],
    steps: [select("counted", "acts", counted), ...stepsOf(measures, by ?? "")],
    output: "share",
  };
}

export function recipeOf(asked: Measure): Recipe | null {
  if (isByEnding(asked.measures.kind) !== (asked.by !== null)) return null;
  const measure = judged(asked, COLUMNS);
  return isFault(measure) ? null : made(measure);
}

// ---- back from a recipe ----

/** What a recipe asks where the one made here asks it, whether or not it is one; none for what isn't of its form. */
function readBack({ steps }: Recipe, kind: MeasureKind): Measure {
  const step = (as: string) => steps.find((one) => one.as === as);
  const where = (as: string): readonly Condition[] => {
    const one = step(as);
    return one?.op === "select" ? one.where : [];
  };
  const counted = where("counted");
  const by = !BY_ENDING[kind] ? null : counted.some(({ field }) => field === "state") ? "state" : "decision";
  const ended = (as: string): readonly string[] => {
    const value = where(as).find(({ field }) => field === by)?.value;
    return Array.isArray(value) ? value.map(String) : [];
  };
  const commonest = step("commonest");
  const within = counted
    .filter(({ field }) => COLUMNS.includes(field))
    .map(({ field, value }) => ({ column: field, value: String(value) }));
  const measures = (): MeasureOf => {
    switch (kind) {
      case "outcome_share":
        return { kind, ended: ended("part") };
      case "before_after":
        return {
          kind,
          ended: ended("after_part"),
          day: String(where("before").find(({ field }) => field === "date")?.value),
        };
      case "consistency":
        return { kind, alike: commonest?.op === "group" ? commonest.by : [] };
      default:
        return { kind };
    }
  };
  return { measures: measures(), within, by };
}

const written = (recipe: Recipe): string => canonicalJson(recipe as unknown as JsonValue);

// canon:2gfktb — The same recipe over the same inputs gives the same result
export function measureIn(recipe: Recipe, kind: CalculationKind): Measure | null {
  if (!isMeasureKind(kind)) return null;
  const measure = judged(readBack(recipe, kind), COLUMNS);
  return isFault(measure) || written(made(measure)) !== written(recipe) ? null : measure;
}
