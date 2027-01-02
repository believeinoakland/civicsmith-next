// What a calculation goes by: whether any step, its own or of a calculation it takes in, reads how a duty's occurrences
// stand, or a column of people, whatever name the step before it gave that column; which columns of declared tables it
// reads, of which nothing here says what they tell; and whether it rests on a frozen
// table of acts at all, or on events that a member picked, by a random draw from either too.
import type { Recipe, Step } from "@civicsmith/found-calc";
import { type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CalculationForCase, CalculationId } from "@civicsmith/substrate-analysis";
import {
  type DrawKey,
  drawWhole,
  type SetKey,
  setWhole,
  type TableKey,
  type TableWhole,
} from "@civicsmith/substrate-datasets";
import { TIME_PACKAGE } from "@civicsmith/substrate-time";
import type { LikeCases, ToldBy } from "../contract.ts";
import { type ActsTable, calculationAt, columnsAt, measureOf, tableAt } from "./asked.ts";
import { accept, refuse } from "./outcome.ts";
import { LikeCasesState } from "./state.ts";

/** A column of a table, by the place it was read from. */
type Source = { readonly table: TableKey; readonly column: string };
/** The fields of a table a step may read, each by the columns it is made of. */
type Fields = ReadonlyMap<string, readonly Source[]>;

const NONE: Fields = new Map();

/** What a step reads of the tables before it, and the fields of what it gives. */
function readBy(
  step: Step,
  given: (name: string) => Fields,
): { readonly reads: readonly Source[]; readonly gives: Fields } {
  const of = (from: string, fields: readonly string[]) => fields.flatMap((one) => given(from).get(one) ?? []);
  switch (step.op) {
    case "select":
      return {
        reads: of(
          step.from,
          step.where.map(({ field }) => field),
        ),
        gives: given(step.from),
      };
    case "sort":
      return { reads: of(step.from, [step.by]), gives: given(step.from) };
    case "sum":
      return { reads: of(step.from, [step.field]), gives: NONE };
    case "share": {
      const { field } = step;
      return { reads: field === undefined ? [] : [...of(step.part, [field]), ...of(step.whole, [field])], gives: NONE };
    }
    case "span": {
      const reads = of(step.from, [step.start, step.end]);
      return { reads, gives: new Map([...given(step.from), [step.into ?? step.as, reads]]) };
    }
    case "group": {
      const { measure } = step;
      const measured = "field" in measure ? of(step.from, [measure.field]) : [];
      const gives = new Map(step.by.map((one) => [one, of(step.from, [one])] as const));
      return { reads: [...of(step.from, step.by), ...measured], gives: gives.set(measure.op, measured) };
    }
    case "join": {
      const { crosswalk } = step;
      const reads = [
        ...of(step.left, [step.on.left]),
        ...of(step.right, [step.on.right]),
        ...(crosswalk === undefined ? [] : of(crosswalk.input, [crosswalk.left, crosswalk.right])),
      ];
      const right = [...given(step.right)].map(([name, sources]) => [`${step.right}.${name}`, sources] as const);
      return { reads, gives: new Map([...given(step.left), ...right]) };
    }
    default:
      return { reads: [], gives: NONE };
  }
}

/** Every column that the steps of a recipe read, by the tables its inputs are. */
function readIn({ steps }: Pick<Recipe, "steps">, tables: ReadonlyMap<string, Fields>): readonly Source[] {
  const held = new Map(tables);
  return steps.flatMap((step) => {
    const { reads, gives } = readBy(step, (name) => held.get(name) ?? NONE);
    held.set(step.as, gives);
    return reads;
  });
}

/** The place of a column of a sheet by its letters, from 1. */
const placeOf = (letters: string): number =>
  [...letters.toUpperCase()].reduce((sum, one) => sum * 26 + one.charCodeAt(0) - 64, 0);

/** The columns that a range of a table's sheet takes in: all, where it can't be read. */
function columnsUnder(range: string | null, header: readonly string[]): readonly string[] {
  const read = /^\$?([A-Z]{1,3})\$?\d+(?::\$?([A-Z]{1,3})\$?\d+)?$/i.exec((range ?? "").trim());
  if (read === null) return header;
  const [first, last] = [placeOf(read[1] as string), placeOf(read[2] ?? (read[1] as string))];
  return header.slice(Math.min(first, last) - 1, Math.max(first, last));
}

const columnsOf = ({ table }: TableWhole): readonly string[] => table.columns.map(({ name }) => name);

/** The columns that a calculation reads by its own steps or cells of the tables among its inputs, as far as these can be
 *  read. */
function sourcesOf({ calculation, workbook }: CalculationForCase, tableOf: (key: string) => TableWhole | null) {
  if (workbook !== null)
    return workbook.bindings.flatMap(({ source: { input, range } }): readonly Source[] => {
      const table = tableOf(input);
      if (table === null) return [];
      const { key } = table.table;
      return columnsUnder(range, columnsOf(table)).map((column) => ({ table: key, column }));
    });
  const tables = new Map(
    calculation.inputs.flatMap(({ name, ref }) => {
      const table = "table" in ref ? tableOf(ref.table) : null;
      if (table === null) return [];
      const { key } = table.table;
      return [[name, new Map(columnsOf(table).map((column) => [column, [{ table: key, column }]]))] as const];
    }),
  );
  return calculation.recipe === null ? [] : readIn(calculation.recipe as unknown as Recipe, tables);
}

/** Whether an id is an event's, or a part's that somebody took in one: by its form alone, so that one merged, withdrawn
 *  or kept from the call since is still told. */
const isOfEvents = (id: string): boolean => TIME_PACKAGE.idKinds.some((kind) => parseId(kind, id).ok);
/** Nothing for a frozen set that holds no event. One that holds any is given itself, which no table is read by, so that
 *  it counts as one of acts: a member picked them, and what a question asks of each is words that nothing here judges.
 *  So is what is no set, or can't be read. */
// canon:g8fs3a — No member picks the acts by which the use of a policy is counted, and what a count leaves out is said with it
function pickedIn({ given: { datasets } }: LikeCasesState, ctx: CallContext, key: string): readonly string[] {
  const read = setWhole(datasets, ctx, key as SetKey);
  return read.ok && !read.value.ids.some(isOfEvents) ? [] : [key];
}
/** The table that a draw is from, or what `pickedIn` gives of the set it is from. A draw that can't be read is given
 *  itself, and so counts as one of acts too. */
function drawnFrom(state: LikeCasesState, ctx: CallContext, key: DrawKey): readonly string[] {
  const read = drawWhole(state.given.datasets, ctx, key);
  return read.ok ? pickedIn(state, ctx, read.value.draw.set) : [key];
}
/** The tables that a calculation takes itself, as inputs, as what a draw among them is from, or as what a workbook's
 *  cells are tied to; and each set of events among its inputs or drawn from. */
const tablesOf = (
  state: LikeCasesState,
  ctx: CallContext,
  { calculation, workbook }: CalculationForCase,
): readonly string[] => [
  ...calculation.inputs.flatMap(({ ref }) =>
    "table" in ref
      ? [ref.table]
      : "set" in ref
        ? pickedIn(state, ctx, ref.set)
        : "draw" in ref
          ? drawnFrom(state, ctx, ref.draw)
          : [],
  ),
  // A tie to a figure names no range, and no table.
  ...(workbook?.bindings ?? []).flatMap(({ source: { input, range } }) => (range === null ? [] : [input])),
];

/** What a calculation goes by, and whether the words of any table beneath it are kept from the call. */
// canon:75fk2q — A figure over how a duty's occurrences stand stays inside the team
export function toldBy(
  state: LikeCasesState,
  ctx: CallContext,
  calculation: string,
): Outcome<{ readonly told: ToldBy; readonly kept: boolean }, "calculation_unknown"> {
  type Read = {
    readonly whole: TableWhole | null;
    readonly of: ActsTable | null;
    readonly isFrozen: boolean;
    readonly kept: boolean;
  };
  const tables = new Map<string, Read>();
  const readOf = (key: string): Read => {
    const known = tables.get(key);
    if (known !== undefined) return known;
    const at = tableAt(state, ctx, key);
    // One that can't be read may be a table of acts, so it counts as one.
    const read = at.ok
      ? {
          ...at.value,
          isFrozen: at.value.whole.table.frozen !== null,
          kept: at.value.whole.membersOnly === true,
        }
      : { whole: null, of: null, isFrozen: true, kept: false };
    tables.set(key, read);
    return read;
  };
  const people = new Map<string, Source>();
  const declared = new Map<string, Source>();
  let states = false;
  let measured = false;
  let [ofActs, kept] = [false, false];
  const seen = new Set<string>([calculation]);
  // Every calculation it takes in is added as it is found, each once.
  for (const id of seen) {
    const read = calculationAt(state, ctx, id);
    if (!read.ok) return refuse("calculation_unknown");
    if (id === calculation) measured = measureOf(state, ctx, read.value) !== null;
    for (const table of tablesOf(state, ctx, read.value).map(readOf)) {
      ofActs ||= table.isFrozen;
      kept ||= table.kept;
    }
    for (const source of sourcesOf(read.value, (key) => readOf(key).whole)) {
      const { of: table, isFrozen } = readOf(source.table);
      if (!isFrozen) declared.set(`${source.table} ${source.column}`, source);
      if (table === null) continue;
      states ||= table.acts.of === "occurrences" && source.column === "state";
      if (columnsAt(table).some(({ column, ofPeople }) => column === source.column && ofPeople))
        people.set(`${source.table} ${source.column}`, source);
    }
    for (const { ref } of read.value.calculation.inputs) if ("calculation" in ref) seen.add(ref.calculation);
  }
  return accept({
    told: { states, people: [...people.values()], declared: [...declared.values()], measured, ofActs },
    kept,
  });
}

export function whatItTells(
  likeCases: LikeCases,
  ctx: CallContext,
  calculation: CalculationId,
): Outcome<ToldBy, "calculation_unknown"> {
  const read = toldBy(LikeCasesState.of(likeCases), ctx, calculation);
  return read.ok ? accept(read.value.told) : read;
}
