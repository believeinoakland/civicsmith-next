// What is behind a measure: which acts are counted and which apart, and the groups, wordings or values. Everything is
// counted by the evaluator over the table, by the measure's own recipe or by selects that each part it into the acts of
// which a condition holds, doesn't, or can't be told.
import { type Condition, evaluate, type Figure, type Recipe, type Step, type TableInput } from "@civicsmith/found-calc";
import { NEIGHBOURS_PAGE_MAX, neighbours } from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { TableWhole } from "@civicsmith/substrate-datasets";
import { DECISIONS } from "@civicsmith/substrate-office-acts";
import { type EventId, eventKinds, eventOf, TIME_PACKAGE } from "@civicsmith/substrate-time";
import type { ActsCounted, ApartWhy, Behind, LikeGroup, Measure, MeasureRead, MeasureRefused } from "../contract.ts";
import { columnsAt, isOfPeople, type Over } from "./asked.ts";
import { accept } from "./outcome.ts";
import { made, toldOf } from "./recipes.ts";
import { measureRefused } from "./refusals.ts";
import type { LikeCasesState } from "./state.ts";

/** The most of each list that is told. */
const LISTED = 500;
/** What an evaluation may read and make, as `substrate/analysis` bounds it. */
const CELLS = 2 ** 28;

// ---- counting by the evaluator ----

/** A row as the evaluator takes and gives it: an act by its columns, or a group. */
export type Row = { readonly [field: string]: unknown };
/** A table's acts as the evaluator takes them. */
export type Acts = { readonly fields: TableInput["fields"]; readonly rows: readonly Row[] };

export const actsIn = ({ table, rows }: TableWhole): Acts => ({
  // No column of such a table has a unit, a locale or a role.
  fields: table.columns.map(({ name, type }) => ({ name, type })),
  rows: rows().map(({ cells }) => Object.fromEntries(table.columns.map(({ name }, k) => [name, cells[k] ?? ""]))),
});

/** The rows that a step of a recipe gives, and the places in its input of those it set aside. */
// canon:ryy53v — Only the evaluator computes, and no stored number comes from a caller or a model
function answered(acts: Acts, recipe: Recipe) {
  const read = evaluate(recipe, { acts: acts as TableInput }, { cells: CELLS });
  if (!read.ok) throw new TypeError(`like-cases: a recipe made here was refused (${read.code})`);
  const { result, trace } = read;
  if (typeof result !== "object" || !("rows" in result) || typeof result.rows === "function")
    throw new TypeError("like-cases: a step answered no rows");
  const setAside = trace.find(({ step }) => step === recipe.output)?.setAside ?? [];
  return { rows: result.rows as readonly Row[], setAside: setAside.map(({ row }) => row) };
}

/** What one step of the measure's own recipe gives, or one added to it. */
export const stepOf = (measure: Measure, acts: Acts, step: string | Step) => {
  const recipe = made(measure);
  return typeof step === "string"
    ? answered(acts, { ...recipe, output: step })
    : answered(acts, { ...recipe, steps: [...recipe.steps, step], output: step.as });
};

/** A number that the evaluator gives in a cell: how many, always whole. */
const numberOf = (cell: unknown): number =>
  Number(typeof cell === "object" && cell !== null ? (cell as Extract<Figure, { value: string }>).value : cell);

const eventIn = (row: Row): string => String(row.event);
const without = (rows: readonly Row[], out: readonly Row[]): readonly Row[] => {
  const gone = new Set(out.map(eventIn));
  return rows.filter((row) => !gone.has(eventIn(row)));
};

/** How a condition stands of an act. */
type Stands = "holds" | "fails" | "untold";

/** Parts acts by conditions: those of which all hold, those of which one fails, and those of which one can't be told and
 *  none fails. */
function parted({ fields }: Acts, rows: readonly Row[], where: readonly Condition[]): Record<Stands, readonly Row[]> {
  const { rows: holds, setAside } = answered(
    { fields, rows },
    {
      method: "bio-calc/1",
      inputs: [{ name: "acts", kind: "table" }],
      steps: [{ as: "line", op: "select", from: "acts", where }],
      output: "line",
    },
  );
  const untold = setAside.flatMap((at) => {
    const row = rows[at];
    return row === undefined ? [] : [row];
  });
  return { holds, untold, fails: without(rows, [...holds, ...untold]) };
}

// ---- the lines ----

/** The lines in the order they are told. */
const APART: readonly ApartWhy[] = [
  "value_not_told",
  "not_covered",
  "source_ended",
  "covered_not_told",
  "ending_not_told",
  "decision_reported",
  "pending",
  "discharged",
  "undetermined",
  "reason_not_looked_for",
  "reason_not_told",
  "reason_reported",
  "reason_none_stated",
  "day_not_told",
  "no_like",
];

/** A line: the acts of which the condition stands so are counted apart, for that. */
type Line = readonly [why: ApartWhy, where: Condition, are: readonly Stands[]];

const is = (field: string, value: string): Condition => ({ field, test: "eq", value });
const among = (field: string, value: readonly string[]): Condition => ({ field, test: "in", value });
/** The acts whose cell can't be told, whatever it is compared with. */
const untold = (why: ApartWhy, field: string): Line => [why, is(field, "-"), ["untold"]];
const HOLDS = ["holds"] as const;
const REST = ["fails", "untold"] as const;

/** The lines of a measure after `within`, each of what those before it left, but for whether an act has a like. */
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:0qkhff — That an office stated no reason is a member's word on a document they read
// canon:xpbt1b — What would fall due after its source ended is no longer owed
function linesOf(measure: Measure): readonly Line[] {
  const { measures, by } = measure;
  const { kind } = measures;
  const covered: readonly Line[] = [
    ["not_covered", is("covered", "no"), HOLDS],
    ["source_ended", is("covered", "ended"), HOLDS],
    ["covered_not_told", is("covered", "yes"), REST],
  ];
  const endings: readonly Line[] =
    by === "decision"
      ? [
          ["ending_not_told", among("decision", DECISIONS), REST],
          ["decision_reported", is("decision_said", "stated"), REST],
          ["ending_not_told", among("decision", toldOf(measure)), REST],
        ]
      : by === "state"
        ? [
            ["pending", is("state", "pending"), HOLDS],
            ["discharged", is("state", "discharged"), HOLDS],
            ["undetermined", among("state", toldOf(measure)), REST],
          ]
        : [];
  const reasons: readonly Line[] = [
    ["reason_not_looked_for", is("reason_said", "not_looked_for"), HOLDS],
    ["reason_not_told", among("reason_said", ["stated", "none_stated", "reported"]), REST],
    ["reason_reported", is("reason_said", "reported"), HOLDS],
  ];
  const own = (): readonly Line[] => {
    switch (kind) {
      case "outcome_share":
        return endings;
      case "before_after":
        return [...endings, ["day_not_told", { field: "date", test: "lt", value: measures.day }, ["untold"]]];
      case "consistency":
        return [...endings, ...measures.alike.map((column) => untold("value_not_told", column))];
      case "reasons_missing":
        return reasons;
      case "reasons_repeated":
        return [
          ...reasons,
          ["reason_none_stated", is("reason_said", "none_stated"), HOLDS],
          untold("reason_not_told", "reason"),
        ];
      case "waiver_share":
        return [];
    }
  };
  return [...covered, ...own()];
}

const likeKey = (alike: readonly string[], row: Row): string => JSON.stringify(alike.map((column) => row[column]));

/** The acts that a measure counts, how many it has with those apart, and each number apart. */
// canon:5bxtm2 — How often like cases ended alike is counted among the acts that have a like
export function countedIn(measure: Measure, acts: Acts) {
  const numbers = new Map<ApartWhy, number>();
  const apart = (why: ApartWhy, rows: readonly Row[]) => {
    if (rows.length > 0) numbers.set(why, (numbers.get(why) ?? 0) + rows.length);
  };
  const { measures, within } = measure;
  const asked =
    within.length === 0
      ? { holds: acts.rows, untold: [] }
      : parted(
          acts,
          acts.rows,
          within.map(({ column, value }) => is(column, value)),
        );
  apart("value_not_told", asked.untold);
  let left = asked.holds;
  for (const [why, where, are] of linesOf(measure)) {
    const stand = parted(acts, left, [where]);
    const out = are.flatMap((one) => stand[one]);
    apart(why, out);
    left = without(left, out);
  }
  if (measures.kind === "consistency") {
    const { alike } = measures;
    const alone = new Set(stepOf(measure, acts, "alone").rows.map((row) => likeKey(alike, row)));
    const out = left.filter((row) => alone.has(likeKey(alike, row)));
    apart("no_like", out);
    left = without(left, out);
  }
  return {
    all: asked.holds.length + asked.untold.length,
    counted: left,
    apart: APART.flatMap((why) => {
      const number = numbers.get(why);
      return number === undefined ? [] : [{ why, acts: number }];
    }),
  };
}

/** How many of the acts given were taken back by a later one, as the call sees it today. */
function takenBack(state: LikeCasesState, ctx: CallContext, rows: readonly Row[]): number {
  const { time, dimensions } = state.given;
  const kinds = [eventKinds(time).relations.reverses];
  const held = new Map<string, boolean>();
  const isReversed = (event: EventId): boolean => {
    const ask = { node: event, kinds, at: null, after: null, limit: NEIGHBOURS_PAGE_MAX };
    const read = neighbours(dimensions, ctx, TIME_PACKAGE.name, ask);
    if (!read.ok) throw new TypeError(`like-cases: what reverses an event was refused (${read.code})`);
    return read.value.items.some(({ from, to }) => {
      if (to !== event) return false;
      const by = eventOf(time, ctx, from);
      // An act that the call can't see is told by no number either.
      // canon:m3nb22 — A count is a disclosure
      return by.ok && by.value.status !== "canceled";
    });
  };
  return rows.filter((row) => {
    const today = eventOf(time, ctx, eventIn(row));
    if (!today.ok) return false;
    const { id } = today.value;
    const is = held.get(id) ?? isReversed(id);
    held.set(id, is);
    return is;
  }).length;
}

// ---- the groups ----

const byText = (one: string, other: string): number => (one < other ? -1 : one > other ? 1 : 0);
function byTexts(one: readonly string[], other: readonly string[]): number {
  for (const [i, text] of one.entries()) {
    const order = byText(text, other[i] ?? "");
    if (order !== 0) return order;
  }
  return 0;
}

/** The first of a list, and how many more. */
const listed = <T>(all: readonly T[]) => ({ first: all.slice(0, LISTED), more: Math.max(0, all.length - LISTED) });

function likeIn(measure: Measure, alike: readonly string[], acts: Acts): Behind {
  const by = measure.by ?? "";
  const ended = new Map<string, Map<string, number>>();
  for (const row of stepOf(measure, acts, "endings").rows) {
    const key = likeKey(alike, row);
    ended.set(key, (ended.get(key) ?? new Map<string, number>()).set(String(row[by]), numberOf(row.count)));
  }
  const highest = new Map(
    stepOf(measure, acts, "commonest").rows.map((row) => [likeKey(alike, row), numberOf(row.highest)]),
  );
  const groups = stepOf(measure, acts, "with_like").rows.map((row): LikeGroup => {
    const key = likeKey(alike, row);
    const each = ended.get(key);
    const endings = toldOf(measure).flatMap((one) => {
      const number = each?.get(one);
      return number === undefined ? [] : [{ ended: one, acts: number }];
    });
    const [most, ...others] = endings.filter((one) => one.acts === highest.get(key));
    const commonest = most === undefined || others.length > 0 ? null : most.ended;
    return { values: alike.map((column) => String(row[column])), acts: numberOf(row.sum), endings, commonest };
  });
  const tied = groups.filter(({ commonest }) => commonest === null);
  const { first, more } = listed(groups.sort((one, other) => byTexts(one.values, other.values)));
  return { like: first, tied: { groups: tied.length, acts: tied.reduce((sum, one) => sum + one.acts, 0) }, more };
}

/** Each value of a column that the acts of a step have: how many of them, and how many of those in the part measured. */
function valuesIn(measure: Measure, acts: Acts, [whole, part]: readonly [string, string], column: string) {
  const counted = (as: string, from: string) =>
    stepOf(measure, acts, { as, op: "group", from, by: [column], measure: { op: "count" } });
  const parts = new Map(
    counted("part_by", part).rows.map((row) => [String(row[column]), numberOf(row.count)] as const),
  );
  const all = counted("all_by", whole);
  const values = all.rows
    .map((row) => ({ value: String(row[column]), part: parts.get(String(row[column])) ?? 0, of: numberOf(row.count) }))
    .sort((one, other) => byText(one.value, other.value));
  return { ...listed(values), untold: all.setAside.length };
}

/** The steps that a measure's shares are of, each whole with the part measured; the last is what it gives. */
export const partsOf = ({ measures }: Measure): readonly (readonly [whole: string, part: string])[] =>
  measures.kind === "before_after"
    ? [
        ["before", "before_part"],
        ["after", "after_part"],
      ]
    : [["counted", "part"]];

// canon:xw0xb7 — Groups in a measure of what offices did stand in no order of merit
function behindOf(over: Over, acts: Acts, by: string | null): Behind {
  const { measure } = over;
  const { measures } = measure;
  if (measures.kind === "consistency") return likeIn(measure, measures.alike, acts);
  if (measures.kind === "reasons_repeated") {
    const { first, more } = listed(
      stepOf(measure, acts, "repeated")
        .rows.map((row) => ({ reason: String(row.reason), acts: numberOf(row.count) }))
        .sort((one, other) => byText(one.reason, other.reason)),
    );
    return { wordings: first, more };
  }
  if (by === null) return null;
  const read = partsOf(measure).map((of) => valuesIn(measure, acts, of, by));
  const [earlier, since] = read.length === 2 ? read : [null, read[0]];
  if (since === undefined) throw new TypeError("like-cases: a share has no whole");
  return {
    by: since.first,
    before: earlier?.first ?? null,
    untold: read.reduce((sum, one) => sum + one.untold, 0),
    ofPeople: isOfPeople(over, by),
    more: read.reduce((sum, one) => sum + one.more, 0),
  };
}

/** Reads a measure over its table: which acts it counts, which are apart, and what is behind it. */
export function readOver(
  state: LikeCasesState,
  ctx: CallContext,
  over: Over,
  by: string | null,
): Outcome<MeasureRead, MeasureRefused, OffendingItems> {
  const { measure, whole, frozen } = over;
  const { kind } = measure.measures;
  if (by !== null) {
    if (kind === "consistency" || kind === "reasons_repeated")
      return measureRefused({ reason: "tells_its_own", column: by });
    if (!columnsAt(over).some(({ column }) => column === by))
      return measureRefused({ reason: "column_unknown", column: by });
  }
  const acts = actsIn(whole);
  const { all, counted, apart } = countedIn(measure, acts);
  const beside: ActsCounted["beside"] = {
    undated: frozen.undated,
    canceled: frozen.canceled,
    outside: frozen.of === "uses" ? null : frozen.outside,
    unlinked: frozen.of === "uses" ? frozen.unlinked : null,
    takenBack: frozen.of === "uses" ? takenBack(state, ctx, counted) : null,
  };
  return accept({ measure, acts: { all, counted: counted.length, apart, beside }, behind: behindOf(over, acts, by) });
}
