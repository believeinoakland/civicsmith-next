// "Find in this": people, amounts, dates, requirements, events and a phrase, in the documents of a scope, each by a
// matcher that gives the same answer each time. Nothing is recorded of it.
import { parseFigure } from "@civicsmith/found-calc";
import { type Extent, extentCovers, extentsBeside } from "@civicsmith/found-passages";
import { type Matchers, matchersOf } from "@civicsmith/found-recognisers";
import {
  type CellShown,
  cellsIn,
  contentRead,
  type Named,
  type UnitNumber,
  type UnitShown,
  type UnitsPosition,
  unitsHeld,
  unitsNamed,
} from "@civicsmith/intake-acquisition";
import { FIND_IDS_MAX, recordedAtIn } from "@civicsmith/kernel-dimension";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call as callOp } from "@civicsmith/kernel-ops";
import { referencesIn } from "@civicsmith/substrate-entities";
import type {
  DimensionLane,
  FindAsk,
  FindKind,
  FindRefused,
  FoundAs,
  FoundHere,
  FoundInThis,
  KindCameOut,
  NoAnswer,
  NotReadFor,
  RecordedTold,
} from "../contract.ts";
import { namesFit } from "./asking.ts";
import { Call } from "./call.ts";
import { keyOf, placeKey } from "./keys.ts";
import { accept, refuse } from "./outcome.ts";
import { PeopleNames } from "./people.ts";
import { type Made, opened, sealed } from "./positions.ts";
import { scopeOf } from "./scope.ts";
import { documentsTold, mostFor } from "./search.ts";
import { type ColumnHeld, Columns, cellAt, columnKey, type Segment, segmentsOf } from "./segments.ts";
import type { FindState } from "./state.ts";
import { spansOf, tokensOf } from "./tokens.ts";
import {
  DOCUMENTS_AT_ONCE,
  EXCERPT_MAX,
  FIND_DOCUMENTS_MAX,
  headOf,
  inGroups,
  LOOK_CHARS,
  limitOf,
  plain,
  TERM_MAX,
} from "./values.ts";

type Asked = { readonly ask: FindAsk; readonly after: string | null; readonly limit: number };

const KINDS: readonly FindKind[] = ["people", "money", "dates", "requirements", "events", "term"];
/** The kinds read by the words of a language. */
const WORDED: readonly FindKind[] = ["money", "dates", "requirements"];
const isKind = (value: string): value is FindKind => KINDS.some((kind) => kind === value);
const EVENT_TYPES = ["meeting_agenda", "meeting_minutes"];

const UNITS_AT_ONCE = 200;

/** Where a find is: how many documents were looked in whole; the batch of units in the next, and how many matches of
 *  that batch were given; and, over every page so far, the kinds of which something was found, and those of which some
 *  document was not read whole. */
type Place = {
  readonly documents: number;
  readonly units: string | null;
  readonly given: number;
  readonly found: readonly FindKind[];
  readonly unread: readonly FindKind[];
};
/** In the place of a batch: every unit is gone through, and what the readings placed at none of them is being given. */
const AFTER_UNITS = "after";
const START: Place = { documents: 0, units: null, given: 0, found: [], unread: [] };

/** A match before what is recorded of it is known, with the range of a sheet its rows were read in, `null` for none. */
type Match = Omit<FoundHere, "recorded" | "recordedMore"> & { readonly range: string | null };

// ---- one document ----

/** What of a document was not read for some kinds. */
type Unread = { readonly kinds: readonly FindKind[]; readonly why: NotReadFor };

/** What is looked for, and by what. */
type Finder = {
  readonly call: Call;
  readonly kinds: readonly FindKind[];
  readonly term: string | null;
  readonly matchers: Matchers | null;
  readonly people: PeopleNames | null;
};

/** Things found at a place by the document's own readings, and not by its words. */
type Placed = { readonly place: Extent; readonly words: string; readonly read: FoundAs; readonly machineRead: boolean };

/** One document as it is gone through. */
class Reading {
  readonly #finder: Finder;
  readonly #document: Id<string>;
  readonly unread: readonly Unread[];
  readonly hasText: boolean;
  /** What the readings give, waiting for the unit each stands in. */
  readonly #waiting: Set<Placed>;
  readonly #beside: (extent: Extent) => readonly number[];
  readonly #placed: readonly Placed[];
  readonly #columns: ReadonlyMap<string, ColumnHeld>;
  readonly #told = new Set<string>();

  constructor(finder: Finder, document: Id<string>) {
    this.#finder = finder;
    this.#document = document;
    const { kinds, matchers } = finder;
    const text = finder.call.facts.textOf(document);
    const stands = text?.stands ?? "undetermined";
    this.hasText = stands === "whole" || stands === "part" || stands === "underway";
    const unread: Unread[] = stands === "whole" ? [] : [{ kinds, why: stands }];
    const placed: Placed[] = [];
    if (this.hasText) {
      const worded = kinds.filter((kind) => WORDED.includes(kind));
      if (matchers === null && worded.length > 0) unread.push({ kinds: worded, why: "language_unheld" });
      if (kinds.includes("people")) placed.push(...this.#references());
      if (kinds.includes("events")) {
        const { events, why } = this.#events();
        placed.push(...events);
        if (why !== null) unread.push({ kinds: ["events"], why });
      }
    }
    this.unread = unread;
    this.#placed = placed;
    this.#waiting = new Set(placed);
    this.#beside = extentsBeside(placed.map(({ place }) => place));
    this.#columns = this.hasText ? this.#columnsHeld() : new Map();
  }

  /** The people and offices its references resolve to. */
  #references(): readonly Placed[] {
    const { call, people } = this.#finder;
    const found = new Map<string, Placed>();
    for (const one of referencesIn(call.state.given.entities, call.ctx, this.#document)) {
      if (!("entity" in one) || one.stale !== undefined || people?.has(one.entity) !== true) continue;
      const place = one.reference.passage.extent as unknown as Extent;
      const read: FoundAs = { as: "people", entity: one.entity, name: one.matched, by: "reference" };
      const key = `${one.entity} ${placeKey(place)}`;
      if (!found.has(key)) found.set(key, { place, words: one.reference.text, read, machineRead: false });
    }
    return [...found.values()];
  }

  /** The items its reader read of an agenda or minutes, or why there are none to tell. */
  // canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
  #events(): { readonly events: readonly Placed[]; readonly why: NotReadFor | null } {
    const { call } = this.#finder;
    const events: Placed[] = [];
    let after: string | null = null;
    do {
      const page = contentRead(call.state.given.acquiring, call.ctx, {
        document: this.#document,
        after,
        limit: UNITS_AT_ONCE,
      });
      // Its reader has not run while its first reading goes on, which `underway` says of it.
      if (!page.ok) return { events, why: page.code === "text_waiting" ? null : "kind_untold" };
      const { type, why, ofPart, items, next } = page.value;
      if (type === null) return { events, why: "kind_untold" };
      if (!EVENT_TYPES.includes(type)) return { events, why: "not_minutes" };
      if (why !== null) return { events, why: why === "no_text" ? null : why };
      events.push(...items.map(eventOf));
      after = next;
      if (after === null && ofPart) return { events, why: "part" };
    } while (after !== null);
    return { events, why: null };
  }

  /** The columns of its tables that hold amounts or dates from end to end. */
  #columnsHeld(): ReadonlyMap<string, ColumnHeld> {
    const { call, kinds, matchers } = this.#finder;
    if (matchers === null || !(kinds.includes("money") || kinds.includes("dates"))) return new Map();
    const columns = new Columns(matchers, call.state.given.view());
    for (const { units } of this.batches(null))
      for (const unit of units)
        if (unit.kind === "sheet-rows" || unit.cell !== null) for (const one of segmentsOf(unit)) columns.add(one);
    return new Map(
      [...columns.held()].filter(([, { holds }]) => kinds.includes(holds === "money" ? "money" : "dates")),
    );
  }

  /** Its units, a batch after another from a position, each with the position it was read after. */
  *batches(from: string | null): Generator<{ readonly after: string | null; readonly units: readonly UnitShown[] }> {
    const { call } = this.#finder;
    const { acquiring } = call.state.given;
    let after = from as UnitsPosition | null;
    for (;;) {
      const held = unitsHeld(acquiring, this.#document, after, UNITS_AT_ONCE);
      // Read again meanwhile, or put out of use: what was gone through stands, and the rest is read by the next find.
      if (!held.ok) return;
      const named = held.value.units.map(({ unit }) => ({ document: this.#document, unit: unit as UnitNumber }));
      const units = [...inGroups(named, UNITS_AT_ONCE)].flatMap((group) => unitsNamed(acquiring, call.ctx, group));
      yield { after, units: units.filter((unit) => unit !== null) };
      if (held.value.next === null) return;
      after = held.value.next;
    }
  }

  /** The matches in some of its units, in their order. */
  matchesIn(units: readonly UnitShown[]): readonly Match[] {
    const alike = new Map<string, number>();
    const made = (kind: FindKind, unit: UnitShown, one: Placed): Match => {
      const what = [this.#document, placeKey(one.place), kind, whatOf(one)].join("\n");
      const nth = alike.get(what) ?? 0;
      alike.set(what, nth + 1);
      return {
        key: keyOf(what, String(nth)),
        kind,
        document: this.#document as Id<"INFO">,
        place: one.place as Match["place"],
        words: headOf(one.words, EXCERPT_MAX),
        part: unit.kind,
        says: unit.says,
        hidden: unit.hidden,
        machineRead: one.machineRead || unit.machineRead,
        read: one.read,
        row: null,
        range: unit.kind === "sheet-rows" && unit.place.kind === "sheet-range" ? unit.place.range : null,
      };
    };
    return units.flatMap((unit) => {
      const placed = this.#placedIn(unit);
      const matches = placed.map((one) => made(one.read.as === "event" ? "events" : "people", unit, one));
      const met = new Set(placed.flatMap(({ read }) => (read.as === "people" ? [read.entity as string] : [])));
      for (const segment of segmentsOf(unit)) {
        const column = this.#columnOf(segment);
        if (column !== null && !this.#told.has(columnKey(column.table, column.column))) {
          this.#told.add(columnKey(column.table, column.column));
          matches.push(made(column.holds === "money" ? "money" : "dates", column.unit, columnFound(column)));
        }
        for (const [kind, one] of this.#inText(segment, column, met)) matches.push(made(kind, unit, one));
      }
      return matches;
    });
  }

  /** What the readings give at places no unit holds, once every unit is gone through. */
  left(): readonly Match[] {
    const waiting = [...this.#waiting];
    this.#waiting.clear();
    return waiting.map((one) => {
      const kind: FindKind = one.read.as === "event" ? "events" : "people";
      const what = [this.#document, placeKey(one.place), kind, whatOf(one)].join("\n");
      return {
        key: keyOf(what, "0"),
        kind,
        document: this.#document as Id<"INFO">,
        place: one.place as Match["place"],
        words: headOf(one.words, EXCERPT_MAX),
        part: "body",
        says: "document",
        hidden: false,
        machineRead: one.machineRead,
        read: one.read,
        row: null,
        range: null,
      };
    });
  }

  #placedIn(unit: UnitShown): readonly Placed[] {
    if (this.#waiting.size === 0) return [];
    const place = unit.place as Extent;
    const here = this.#beside(place).flatMap((n) => {
      const one = this.#placed[n];
      return one !== undefined && this.#waiting.has(one) && isAt(place, one.place) ? [one] : [];
    });
    for (const one of here) this.#waiting.delete(one);
    return here;
  }

  #columnOf({ cell }: Segment): ColumnHeld | null {
    return cell === null ? null : (this.#columns.get(columnKey(cell.table, cell.column)) ?? null);
  }

  /** What the words of one text give. */
  *#inText(
    { text, place }: Segment,
    column: ColumnHeld | null,
    met: ReadonlySet<string>,
  ): Generator<readonly [FindKind, Placed]> {
    const { kinds, matchers, people, term } = this.#finder;
    const at = (from: number, to: number, read: FoundAs): Placed => ({
      place,
      words: text.slice(from, to),
      read,
      machineRead: false,
    });
    if (matchers !== null) {
      if (kinds.includes("money") && column?.holds !== "money")
        for (const { start, end, figure } of matchers.amounts(text)) yield ["money", at(start, end, amountOf(figure))];
      if (kinds.includes("dates") && column?.holds !== "dates") {
        const dates = matchers.dates(text).map((one) => ({ ...one, read: { as: "date", date: one.date } as const }));
        const periods = matchers
          .periods(text)
          .map((one) => ({ ...one, read: { as: "period", amount: one.amount, unit: one.unit } as const }));
        for (const { start, end, read } of [...dates, ...periods].sort((a, b) => a.start - b.start))
          yield ["dates", at(start, end, read)];
      }
      if (kinds.includes("requirements"))
        for (const { start, end } of matchers.requirements(text))
          yield ["requirements", at(start, end, { as: "requirement" })];
    }
    const tokens = people !== null || term !== null ? tokensOf(text) : [];
    if (people !== null && kinds.includes("people"))
      for (const { entity, name, at: span } of people.in(tokens))
        if (!met.has(entity)) yield ["people", at(span.from, span.to, { as: "people", entity, name, by: "words" })];
    if (term !== null)
      for (const span of spansOf({ op: "term", text: term, prefix: false }, tokens))
        yield ["term", at(span.from, span.to, { as: "term" })];
  }
}

/** Whether a thing read at one place stands in a unit at another. */
const isAt = (unit: Extent, place: Extent): boolean => extentCovers(unit, place) || extentCovers(place, unit);

const eventOf = (item: Named): Placed => ({
  place: (item.places[0] as Extent | undefined) ?? { kind: "document", ref: "the document" },
  words: item.label ?? "",
  read: { as: "event", item },
  machineRead: item.machineRead,
});
function amountOf(written: string): FoundAs {
  const read = parseFigure(written);
  if (!read.ok) return { as: "money", figure: null, fault: read.fault };
  const { ok: _, ...figure } = read;
  return { as: "money", figure: figure as never, fault: null };
}
const columnFound = ({ holds, header, column, rows, place }: ColumnHeld): Placed => ({
  place,
  words: header ?? "",
  read: { as: "column", holds, header, column, rows },
  machineRead: false,
});

/** What a match says was read there, for its key: the entity, the amount, the date or the words. */
function whatOf({ read, words }: Placed): string {
  switch (read.as) {
    case "people":
      return read.entity;
    case "money":
      return read.figure === null ? words : JSON.stringify(read.figure);
    case "date":
      return read.date ?? words;
    case "period":
      return `${read.amount ?? words} ${read.unit}`;
    case "event":
      return read.item.key ?? words;
    case "column":
      return `column ${read.column}`;
    default:
      return words;
  }
}

// ---- what is recorded there ----

type Recorded = Pick<FoundHere, "recorded" | "recordedMore">;

/** The records that already cite each match's passage or a part of it, with the lanes that could not say. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
function recordedAt(
  call: Call,
  matches: readonly Match[],
): { readonly of: ReadonlyMap<string, Recorded>; readonly unread: readonly DimensionLane[] } {
  const of = new Map<string, { recorded: RecordedTold[]; recordedMore: boolean }>(
    matches.map(({ key }) => [key, { recorded: [], recordedMore: false }]),
  );
  const unread = new Set<DimensionLane>();
  const byDocument = new Map<Id<string>, Match[]>();
  for (const one of matches) byDocument.set(one.document, [...(byDocument.get(one.document) ?? []), one]);
  for (const { lane, owner, find } of call.words.dimensions.values()) {
    if (!find.recordedAt) continue;
    for (const [document, some] of byDocument)
      for (const group of inGroups(some, FIND_IDS_MAX)) {
        if (unread.has(lane)) break;
        const extents = [...new Map(group.map(({ place }) => [placeKey(place), place as Extent])).values()];
        const read = recordedAtIn(call.state.given.dimensions, call.ctx, owner, {
          document,
          extents,
          limit: DOCUMENTS_AT_ONCE,
        });
        if (!read.ok) {
          unread.add(lane);
          continue;
        }
        for (const { key, place } of group) {
          const held = of.get(key);
          if (held === undefined) continue;
          held.recordedMore ||= read.value.bounded;
          for (const { record, type, extent, recordedBy } of read.value.items)
            if (extentCovers(place as Extent, extent as unknown as Extent))
              held.recorded.push({ lane, record, type, by: recordedBy });
        }
      }
  }
  return { of, unread: [...unread] };
}

/** The packages that say of no passage what is recorded there. */
const untold = (call: Call): readonly NoAnswer[] => [
  ...call.words.notSearched,
  ...[...call.words.dimensions.values()].flatMap(({ owner, recordTypes, find }) =>
    find.recordedAt ? [] : [{ owner, types: recordTypes }],
  ),
];

// ---- the find ----

// canon:r36beb — "Find in this", and browse
// canon:bxj6ma — Nothing is recorded by finding across a scope; a result becomes a fact only through its own act
// canon:4305q6 — "Found by search" is neutral: nothing is recorded until a member records it
export function foundIn(state: FindState, ctx: CallContext, asked: Asked): Outcome<FoundInThis, FindRefused> {
  const read = located(state, ctx, asked);
  return read.ok ? accept(read.value.found) : read;
}

/** What is found, with the range of a sheet each match's rows were read in, by its key. */
type Located = { readonly found: FoundInThis; readonly ranges: ReadonlyMap<string, string> };

function located(
  state: FindState,
  ctx: CallContext,
  { ask, after, limit: given }: Asked,
): Outcome<Located, FindRefused> {
  const kinds = KINDS.filter((kind) => ask.kinds.includes(kind));
  if (ask.kinds.length === 0 || !namesFit(ask.within)) return refuse("arguments_malformed");
  if (!ask.kinds.every(isKind)) return refuse("kind_unknown");
  if (kinds.includes("term") ? !isTerm(ask.term) : ask.term !== null) return refuse("term_malformed");
  const call = new Call(state, ctx);
  const looked = scopeOf(call, ask.within, null);
  if (!looked.ok) return looked as Outcome<never, FindRefused>;
  const { told, named } = looked.value;
  const made: Made = { read: "find_in_this", caller: ctx.caller, ask: ask as unknown as JsonValue };
  const from = after === null ? START : opened<Place>(state.secret(), made, after);
  if (from === null) return refuse("position_malformed");

  const matchers = matchersOf(state.given.view());
  const finder: Finder = {
    call,
    kinds,
    term: ask.term,
    matchers: matchers.ok ? matchers.matchers : null,
    people: kinds.includes("people") ? new PeopleNames(call) : null,
  };
  const documents = named?.documents ?? [];
  const limit = limitOf(given, mostFor(ctx));
  const page = through(finder, documents, from, limit);
  const recorded = recordedAt(call, page.matches);
  const isEnd = page.next === null;
  const cameOut = (kind: FindKind): KindCameOut =>
    page.found.has(kind) ? "found" : isEnd && !page.unread.has(kind) ? "nothing" : "none_so_far";
  const ranges = new Map(page.matches.flatMap(({ key, range }) => (range === null ? [] : [[key as string, range]])));
  return accept({
    ranges,
    found: plain({
      matches: page.matches.map(({ range: _, ...one }) => ({
        ...one,
        ...(recorded.of.get(one.key) ?? { recorded: [], recordedMore: false }),
      })),
      next: page.next === null ? null : sealed(state.secret(), made, page.next as unknown as JsonValue),
      limit,
      kinds: kinds.map((kind) => ({ kind, cameOut: cameOut(kind) })),
      readIn: matchers.ok ? matchers.matchers.language : null,
      notRead: page.notRead as FoundInThis["notRead"],
      inScope: documents.length,
      lookedIn: page.lookedIn,
      recordedUnread: recorded.unread,
      recordedUntold: untold(call),
      documents: documentsTold(call, [...new Set(page.matches.map(({ document }) => document))]),
      within: told,
      at: call.at,
    }),
  });
}

const isTerm = (term: string | null): boolean => term !== null && term.length <= TERM_MAX && tokensOf(term).length > 0;

type Page = {
  readonly matches: readonly Match[];
  readonly next: Place | null;
  readonly found: ReadonlySet<FindKind>;
  readonly unread: ReadonlySet<FindKind>;
  readonly notRead: readonly (Unread & { readonly document: Id<string> })[];
  readonly lookedIn: number;
};

/** Goes through the documents from a place until the page is full, as many documents were looked in as one call may, or
 *  so much text was read. */
function through(finder: Finder, documents: readonly Id<string>[], from: Place, limit: number): Page {
  const matches: Match[] = [];
  const [found, unread] = [new Set(from.found), new Set(from.unread)];
  const notRead: (Unread & { readonly document: Id<string> })[] = [];
  let characters = 0;
  const at = (n: number, units: string | null, given: number): Place => ({
    documents: n,
    units,
    given,
    found: [...found],
    unread: [...unread],
  });
  const ended = (next: Place | null, lookedIn: number): Page => ({ matches, next, found, unread, notRead, lookedIn });
  finder.call.facts.texts.ready(documents.slice(from.documents, from.documents + FIND_DOCUMENTS_MAX));
  for (let n = from.documents; n < documents.length; n++) {
    if (n === from.documents + FIND_DOCUMENTS_MAX) return ended(at(n, null, 0), n);
    const document = documents[n] as Id<string>;
    const isResumed = n === from.documents && (from.units !== null || from.given > 0);
    const reading = new Reading(finder, document);
    if (!isResumed)
      for (const one of reading.unread) {
        notRead.push({ ...one, document });
        for (const kind of one.kinds) unread.add(kind);
      }
    if (!reading.hasText) continue;
    let passed = isResumed ? from.given : 0;
    /** Takes what of some matches the page has room for; answers how many of them it took where that is not all. */
    const take = (some: readonly Match[]): number | null => {
      const rest = some.slice(passed);
      const taken = rest.slice(0, limit - matches.length);
      for (const { kind } of taken) found.add(kind);
      matches.push(...taken);
      const given = passed + taken.length;
      passed = 0;
      return given < some.length ? given : null;
    };
    const isLeft = isResumed && from.units === AFTER_UNITS;
    // What the readings placed among the units gone through on earlier pages was given on those.
    if (isResumed && from.units !== null)
      for (const { after, units } of reading.batches(null)) {
        if (after === from.units) break;
        reading.matchesIn(units);
      }
    for (const { after, units } of isLeft ? [] : reading.batches(isResumed ? from.units : null)) {
      if (characters > LOOK_CHARS) return ended(at(n, after, 0), n + 1);
      characters += units.reduce((sum, { text }) => sum + text.length, 0);
      const given = take(reading.matchesIn(units));
      if (given !== null) return ended(at(n, after, given), n + 1);
    }
    const given = take(reading.left());
    if (given !== null) return ended(at(n, AFTER_UNITS, given), n + 1);
  }
  return ended(null, documents.length);
}

// ---- the row of a match in a sheet ----

/** What `foundIn` answers, each match in a sheet given the cells of its row where they can be read: those of a part
 *  somebody opened, cited or asked for. */
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
// canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
export async function foundWithRows(
  state: FindState,
  ctx: CallContext,
  asked: Asked,
): Promise<Outcome<FoundInThis, FindRefused>> {
  const read = located(state, ctx, asked);
  if (!read.ok) return read;
  const { found, ranges } = read.value;
  const rows = new Map<string, readonly CellShown[] | null>();
  const matches: FoundHere[] = [];
  for (const one of found.matches) {
    const place = one.place as Extent;
    const range = ranges.get(one.key);
    const at = place.kind === "sheet-cell" ? cellAt(place.cell) : null;
    if (range === undefined || at === null || place.kind !== "sheet-cell") {
      matches.push(one);
      continue;
    }
    const of = rowIn(range, at.row);
    const key = `${one.document}\n${place.sheet}\n${of}`;
    if (!rows.has(key)) rows.set(key, await cellsOf(state, ctx, one.document, place.sheet, of));
    matches.push({ ...one, row: rows.get(key) ?? null });
  }
  return accept(plain({ ...found, matches }));
}

/** One row of a range of a sheet, from its first column to its last. */
function rowIn(range: string, row: number): string {
  const [first = "", last = first] = range.split(":");
  const letters = (cell: string): string => cell.replace(/[^A-Za-z]/g, "");
  return `${letters(first)}${row}:${letters(last)}${row}`;
}

async function cellsOf(
  state: FindState,
  ctx: CallContext,
  document: Id<string>,
  sheet: string,
  range: string,
): Promise<readonly CellShown[] | null> {
  const part = { kind: "sheet-range", sheet, range, ref: `${sheet}!${range}` };
  const read = await callOp(state.given.ops, ctx, cellsIn, { document, part, fromRow: null });
  return read.ok ? (read.value as { readonly cells: readonly CellShown[] }).cells : null;
}
