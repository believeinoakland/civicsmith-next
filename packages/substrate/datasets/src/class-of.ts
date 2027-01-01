// The class of those whom acts were done to, as the member picked it for the table, and the lines held between them and
// whoever decided. Each value told rests on what states it; "not stated" and "none held" rest on nothing.
import { type DateTime, type Validity, validAt } from "@civicsmith/found-civil-time";
import { recognize } from "@civicsmith/found-id-spaces";
import type { Refused } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import {
  LINE_KINDS,
  type Line,
  lineSeenBy,
  linesConcerning,
  officeReadAs,
  officesReadAlike,
  sectorsFor,
} from "@civicsmith/substrate-organisations";
import { localitiesFor } from "@civicsmith/substrate-people";
import { dateGiven, type Event, eventOf, knownBy } from "@civicsmith/substrate-time";
import type { ClassBy, Column, TableKey } from "../contract.ts";
import { type Cell, joined, NONE_HELD, NOT_STATED } from "./acts-table.ts";
import { crossed, declarationsOf, type Place, placeOf, rowsOf, tableSeen, type Walks } from "./datasets.ts";
import { valueIn } from "./leaving.ts";
import { refuse } from "./outcome.ts";
import { about } from "./refusals.ts";
import { isObject, json, keysAre, shaKey, text } from "./shapes.ts";
import type { DatasetsState } from "./state.ts";
import type { Stated } from "./stated.ts";

const NOT_SETTLED = { why: "not_settled" } as const;

type ClassRefusal = Refused<"arguments_malformed" | "table_unknown" | "subject_class_refused", OffendingItems>;

/** A class as asked, from outside; `undefined` where it isn't written as one. */
export function classAsked(value: unknown): ClassBy | null | undefined {
  if (value === null) return null;
  if (!isObject(value)) return undefined;
  const { by } = value;
  if (by === "kind" || by === "sector" || by === "locality") return keysAre(value, ["by"]) ? { by } : undefined;
  const table = shaKey(value.table);
  if (by !== "table" || !keysAre(value, ["by", "table", "column", "ofPeople"]) || table === null) return undefined;
  if (typeof value.column !== "string" || typeof value.ofPeople !== "boolean") return undefined;
  return { by, table: table as TableKey, column: value.column, ofPeople: value.ofPeople };
}

/** What gives the class of an act's subjects. */
export type Classes = {
  readonly of: (event: Event, subjects: readonly EntityId[]) => Cell;
  /** Whether a member's "no" to `ofPeople` met a person. */
  readonly metPerson: () => boolean;
};

/** One subject's class: its value, `null` where nothing held states one, or not settled; with what tells it held. */
type OfOne = string | null | typeof NOT_SETTLED;

/** What the class is read from, judged as the call sees it now. A declared table made in a project says it only in a
 *  table frozen in that same project, whose sight then covers both. */
// canon:7cyfr6 — The group a person belongs to is taken from a cited document, never guessed
// canon:7xt021 — People of whom no group is stated are counted, as "not stated"
export function classesOf(
  state: DatasetsState,
  ctx: CallContext,
  by: ClassBy | null,
  focus: string | null,
  stated: Stated,
  places: Place[],
): Classes | ClassRefusal {
  if (by === null) return { of: () => ({ why: "not_looked_for" }), metPerson: () => false };
  const kinds = new Map<EntityId, string | null>();
  const kindOf = (subject: EntityId): string | null => {
    if (!kinds.has(subject)) {
      const read = entityOf(state.entities, ctx, subject);
      kinds.set(subject, read.ok ? read.value.kind : null);
    }
    return kinds.get(subject) ?? null;
  };
  let metPerson = false;
  const one =
    by.by === "table"
      ? fromTable(state, ctx, by, focus, stated, places)
      : fromRecord(state, ctx, by.by, kindOf, stated, places);
  if (typeof one !== "function") return one;
  return {
    metPerson: () => metPerson,
    of: (event, subjects) => {
      const each = subjects.map((subject) => {
        if (by.by === "table" && !by.ofPeople && kindOf(subject) === "person") metPerson = true;
        return one(subject, event);
      });
      if (each.some((value) => typeof value === "object" && value !== null)) return NOT_SETTLED;
      return each.length === 0 ? NOT_STATED : joined(each.map((value) => (value as string | null) ?? NOT_STATED));
    },
  };
}

function fromRecord(
  state: DatasetsState,
  ctx: CallContext,
  by: "kind" | "sector" | "locality",
  kindOf: (subject: EntityId) => string | null,
  stated: Stated,
  places: Place[],
): (subject: EntityId, event: Event) => OfOne {
  if (by === "kind") return kindOf;
  if (by === "sector")
    return (subject) => {
      // The latest set governs, and is answered first.
      const [governs] = sectorsFor(state.organisations, ctx, subject);
      if (governs === undefined) return null;
      const { basis, sector } = governs;
      if (basis !== null) {
        stated.by(basis.document);
        places.push({ document: basis.document, extent: basis.extent as unknown as Place["extent"] });
      }
      return sector;
    };
  return (subject, event) => {
    const [facts = []] = localitiesFor(state.people, ctx, [subject]);
    const { held, unsure } = onDay(state, facts, event);
    const told = held.length > 0 ? held : unsure;
    for (const value of new Set(told.map((fact) => fact.value)))
      stated.byAny(told.filter((fact) => fact.value === value).map(({ cites }) => [cites.document]));
    for (const { cites } of told)
      places.push({ document: cites.document, extent: cites.extent as unknown as Place["extent"] });
    // A town, a postal code and a neighborhood are facts apart, which their kind doesn't tell from each other: all are told.
    return held.length > 0 ? joined(held.map((fact) => fact.value)) : unsure.length > 0 ? NOT_SETTLED : null;
  };
}

/** Whether what holds for a time held on a day; a period stated without a zone is of the jurisdiction's. */
const standsAt = (state: DatasetsState, valid: Line["valid"], day: Event["when"]) =>
  validAt(valid as unknown as Validity, day as unknown as DateTime, { jurisdiction: state.jurisdiction() });

/** Of things that hold for a time, those that held as the act was done, and those of which that can't be told. */
function onDay<T extends { readonly valid: Line["valid"] }>(state: DatasetsState, all: readonly T[], event: Event) {
  const when = dateGiven(event);
  const held: T[] = [];
  const unsure: T[] = [];
  for (const one of all) {
    const stands = when === null ? null : standsAt(state, one.valid, when);
    if (stands === "in") held.push(one);
    else if (stands !== "out") unsure.push(one);
  }
  return { held, unsure };
}

/** The class that a column of a declared table gives each subject, by the row that names it in the one other column that
 *  resolves. */
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
function fromTable(
  state: DatasetsState,
  ctx: CallContext,
  by: Extract<ClassBy, { readonly by: "table" }>,
  focus: string | null,
  stated: Stated,
  places: Place[],
): ((subject: EntityId, event: Event) => OfOne) | ClassRefusal {
  /** The declarations of a table that whoever sees this one may be taken to see by their documents alone. */
  const shown = (key: string) =>
    declarationsOf(state, key).filter(
      (row) => row.document !== null && tableSeen(state, ctx, row) && (row.focus === null || row.focus === focus),
    );
  const seen = declarationsOf(state, by.table).filter((row) => tableSeen(state, ctx, row));
  if (seen.length === 0) return refuse("table_unknown");
  if (seen.every((row) => row.document === null)) return about("subject_class_refused", "class_frozen");
  const own = shown(by.table);
  const [first] = own;
  if (first === undefined) return about("subject_class_refused", "class_project");
  const columns = json<readonly Column[]>(first.columns);
  const at = columns.findIndex(({ name }) => name === by.column);
  if (at < 0) return about("subject_class_refused", "class_column");
  const naming = columns.flatMap((column, i) => (i !== at && column.resolves !== null ? [i] : []));
  const [names] = naming;
  if (names === undefined || naming.length > 1) return about("subject_class_refused", "class_names");
  const column = columns[names] as Column;
  // The table is named by what the frozen one was asked for, so whoever sees this one sees that one, whatever it told.
  const rests = [own];
  if (column.resolves !== null && "crosswalk" in column.resolves) {
    const walk = shown(column.resolves.crosswalk);
    if (walk.length === 0) return about("subject_class_refused", "class_project");
    rests.push(walk);
  }
  for (const rows of rests) {
    stated.byAny(rows.map((row) => [text(row.document)]));
    for (const row of rows) places.push({ document: text(row.document), extent: placeOf(row) });
  }
  const walks: Walks = new Map();
  const classes = new Map<string, Set<string | null>>();
  for (const { cells } of rowsOf(state, by.table)) {
    const cell = cells[names] ?? null;
    const through = cell === null ? null : crossed(state, column, cell, walks);
    if (through === null || through.space === null) continue;
    const known = recognize(state.jurisdiction(), through.space as never, through.value.trim());
    if (known === null) continue;
    const given = cells[at] ?? null;
    if (given === null || given.trim() === "") continue;
    const id = `${through.space} ${known.normal}`;
    classes.set(id, (classes.get(id) ?? new Set()).add(valueIn(given)?.trim() ?? null));
  }
  return (subject, event) => {
    const read = entityOf(state.entities, ctx, subject);
    if (!read.ok) return null;
    const when = dateGiven(event);
    const given = new Set<string | null>();
    for (const { space, value, valid } of read.value.identifiers) {
      const stands = valid === null || when === null ? "in" : standsAt(state, valid, when);
      if (stands === "out") continue;
      for (const found of classes.get(`${space} ${value}`) ?? []) given.add(stands === "in" ? found : null);
    }
    const [only = null] = given;
    return given.size === 0 ? null : given.size > 1 || only === null ? NOT_SETTLED : only;
  };
}

// ---- the relationship ----

const LINES_PAGE = 1_000;

/** What gives the kinds of line held, as an act was done, between its subjects and whoever decided it or the office. A
 *  member's declared tie is never among them (`linesConcerning`). An office that was corrected to another is that one,
 *  whichever of the two the line or the act names. */
// canon:b0fwqj — A relationship column that is empty reads "none held", never "none"
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export function relationships(state: DatasetsState, ctx: CallContext, stated: Stated) {
  const readAs = new Map<EntityId, EntityId>();
  const standing = (id: EntityId): EntityId => {
    const now = readAs.get(id) ?? officeReadAs(state.organisations, id);
    readAs.set(id, now);
    return now;
  };
  const known = new Map<EntityId, readonly Line[]>();
  const linesOf = (subject: EntityId): readonly Line[] => {
    const read = known.get(subject);
    if (read !== undefined) return read;
    const lines: Line[] = [];
    for (const one of officesReadAlike(state.organisations, subject))
      for (let after: string | null = null; ; ) {
        const page = linesConcerning(state.organisations, ctx, one, LINE_KINDS, "both", after, LINES_PAGE);
        if (!page.ok) throw new TypeError(`datasets: a subject's lines were not read (${page.code})`);
        lines.push(...page.value.lines);
        const last = page.value.lines.at(-1);
        if (!page.value.more || last === undefined) break;
        after = last.id;
      }
    known.set(subject, lines);
    return lines;
  };
  /** Each way to see a line, by the ids it takes: of an event that others were joined into, with the documents by which the
   *  call knew it as the line was recorded, since whoever sees the others alone is told nothing of the line. */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  const seenBy = (line: Line): readonly (readonly string[])[] => {
    const by = lineSeenBy(state.organisations, line.id);
    if (by === null) throw new TypeError("datasets: a line seen is not held");
    return by.events.reduce<readonly (readonly string[])[]>(
      (ways, id) => {
        const event = eventOf(state.time, ctx, id);
        if (event.ok && !event.value.aliases.some((one) => one.startsWith("EVT-"))) return ways;
        const known = knownBy(state.time, ctx, id, by.at);
        return ways.flatMap((way) => known.map((documents) => [...way, ...documents]));
      },
      [[...by.documents, ...by.events]],
    );
  };
  return (event: Event, subjects: readonly EntityId[], others: readonly EntityId[]): Cell => {
    const deciding = new Set(others.map(standing));
    const between = subjects.flatMap((subject) =>
      linesOf(subject).filter(({ from, to }) => {
        if (!("entity" in from)) return false;
        const [one, other] = [standing(from.entity), standing(to.entity)];
        return one !== other && deciding.has(one === standing(subject) ? other : one);
      }),
    );
    const { held, unsure } = onDay(state, between, event);
    const kinds = [...new Set(held.map(({ kind }) => kind))];
    for (const kind of kinds) stated.byAny(held.filter((line) => line.kind === kind).flatMap(seenBy));
    if (kinds.length > 0) return joined(kinds);
    stated.byAny(unsure.flatMap(seenBy));
    return unsure.length > 0 ? NOT_SETTLED : NONE_HELD;
  };
}
