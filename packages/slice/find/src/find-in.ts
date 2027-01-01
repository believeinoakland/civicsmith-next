// "Find in this": people, amounts, dates, requirements, events and a phrase, in the documents of a scope, each by a
// matcher that gives the same answer each time. Nothing is recorded of it.
import { parseFigure } from "@civicsmith/found-calc";
import { type Extent, extentCovers, extentsBeside } from "@civicsmith/found-passages";
import { type Matchers, matchersOf } from "@civicsmith/found-recognisers";
import { type CellShown, cellsIn, contentRead, type Named } from "@civicsmith/intake-interpretation";
import { keptFrom, type UnitShown, type UnitsPosition, unitsHeld, unitsNamed } from "@civicsmith/intake-text";
import { FIND_IDS_MAX, recordedAtIn } from "@civicsmith/kernel-dimension";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call as callOp } from "@civicsmith/kernel-ops";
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
import { Given } from "./given.ts";
import { keyOf, placeKey } from "./keys.ts";
import { accept, refuse } from "./outcome.ts";
import { EntityNames, isPerson } from "./people.ts";
import { type Made, opened, sealed } from "./positions.ts";
import { scopeOf } from "./scope.ts";
import { documentsTold, mostFor } from "./search.ts";
import {
  type ColumnHeld,
  cellAt,
  Gathered,
  headedBy,
  type KeptCells,
  keptWith,
  type PartOf,
  type Segment,
  segmentsOf,
  type Table,
  type TableAgain,
} from "./segments.ts";
import type { TextStands } from "./standing.ts";
import type { FindState } from "./state.ts";
import { excerptAround, type Span, spansOf, tokensOf } from "./tokens.ts";
import {
  DOCUMENTS_AT_ONCE,
  EXCERPT_MAX,
  FIND_DOCUMENTS_MAX,
  headOf,
  inGroups,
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

/** Where a find is: the documents looked in whole; where it is in the one begun; and, over every page so far, the kinds
 *  of which something was found, and those of which some document was not read whole. */
type Place = {
  readonly done: string;
  readonly begun: Begun | null;
  readonly found: readonly FindKind[];
  readonly unread: readonly FindKind[];
};
/** Where a find is in one document: the batch of units it is at, by the position that is read after, and how many
 *  matches of it were given, with the key of the last, by which it is told that a text kept from the call since was
 *  among them; what the readings placed among the units before it; and the tables that go on into it, with where their
 *  cells are read ahead from, `null` where that is done. Of a document that holds a text kept from the call it has
 *  `again` in place of the tables: what stands in them is read again for each page. */
type Begun = {
  readonly document: string;
  readonly units: string | null;
  readonly given: number;
  readonly last?: string;
  readonly placed: string;
  readonly tables: readonly Table[];
  readonly ahead: string | null;
  readonly again?: { readonly tables: readonly TableAgain[]; readonly before: KeptCells | null };
};
/** In the place of a batch: every unit is gone through, and what the readings placed at none of them is being given. */
const AFTER_UNITS = "after";
const START: Place = { done: "", begun: null, found: [], unread: [] };

/** A match before what is recorded of it is known, with the range of a sheet its rows were read in, `null` for none, and
 *  the text it stands in. */
type Match = Omit<FoundHere, "recorded" | "recordedMore" | "around"> & {
  readonly range: string | null;
  readonly within: InText | null;
};
/** Where a match stands in a text, `null` where that is all of it. */
type InText = { readonly text: string; readonly at: Span };

// ---- one document ----

/** Where a document's text stands, or that it could not be told. */
type Stands = TextStands["stands"] | "undetermined";

/** What of a document was not read for some kinds. */
type Unread = { readonly kinds: readonly FindKind[]; readonly why: NotReadFor; readonly membersOnly?: true };

/** What is looked for, and by what. */
type Finder = {
  readonly call: Call;
  readonly kinds: readonly FindKind[];
  readonly term: string | null;
  readonly matchers: Matchers | null;
  readonly people: EntityNames | null;
};

/** Something found at a place: by the document's own readings, or by the words of a text, and then where in it. */
type Placed = {
  readonly place: Extent;
  readonly words: string;
  readonly read: FoundAs;
  readonly machineRead: boolean;
  readonly within?: InText;
};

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
  /** What the readings placed at the units gone through. */
  readonly #consumed: Given;
  /** The tables whose cells stand in the batch gone through, by their names, and the position after which the cells of
   *  those not whole yet are read on. */
  #tables: ReadonlyMap<string, Gathered>;
  #ahead: string | null;
  /** Whether some of its text is kept from the call; then its tables as `TableAgain` has them, and the kept cells that
   *  stand right before each batch read, by the position it is read after. */
  readonly isInPart: boolean;
  #again: ReadonlyMap<string, TableAgain>;
  readonly #before = new Map<string | null, KeptCells | null>();

  constructor(finder: Finder, document: Id<string>, begun: Begun | null) {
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
        const { events, why } = this.#events(stands);
        placed.push(...events);
        if (why !== null) unread.push({ kinds: ["events"], why });
      }
    }
    // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
    const isKept = this.hasText ? finder.call.keptIn(document) : null;
    if (isKept !== null) unread.push({ kinds, why: "part", membersOnly: true });
    this.unread = unread;
    this.isInPart = isKept !== null;
    const again = begun?.again;
    this.#again = new Map(again?.tables.map((one) => [one.table, one]));
    for (const { from, before } of again?.tables ?? []) this.#before.set(from, before);
    if (again !== undefined) this.#before.set(begun?.units ?? null, again.before);
    this.#placed = isKept === null ? placed : placed.filter(({ place }) => !isKept(place));
    this.#consumed = new Given(begun?.placed);
    this.#waiting = new Set(this.#placed.filter((one) => !this.#consumed.has(placedKey(one))));
    this.#beside = extentsBeside(this.#placed.map(({ place }) => place));
    this.#tables = new Map(
      (matchers === null ? [] : (begun?.tables ?? [])).map((one) => [one.table, this.#gathered(one)]),
    );
    this.#ahead = begun?.ahead ?? null;
  }

  /** The people and offices its references resolve to. */
  #references(): readonly Placed[] {
    const { call, people } = this.#finder;
    const found = new Map<string, Placed>();
    for (const one of call.facts.references(this.#document).given) {
      if (!("entity" in one) || one.stale !== undefined || people?.has(one.entity) !== true) continue;
      const place = one.reference.passage.extent as unknown as Extent;
      const read: FoundAs = { as: "people", entity: one.entity, name: one.matched, by: "reference" };
      const key = `${one.entity} ${placeKey(place)}`;
      if (!found.has(key)) found.set(key, { place, words: one.reference.text, read, machineRead: false });
    }
    return [...found.values()];
  }

  /** The items its reader read of an agenda or minutes, and why there may be more of them, or none are told. */
  // canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
  #events(stands: Stands): { readonly events: readonly Placed[]; readonly why: NotReadFor | null } {
    const { call } = this.#finder;
    const events: Placed[] = [];
    let after: string | null = null;
    do {
      const page = contentRead(call.state.given.interpreting, call.ctx, {
        document: this.#document,
        after,
        limit: UNITS_AT_ONCE,
      });
      if (!page.ok) return { events, why: whyUntold(page.code, stands) };
      const { type, why, ofPart, items, next } = page.value;
      if (type === null) return { events, why: "kind_untold" };
      if (!EVENT_TYPES.includes(type)) return { events, why: "not_minutes" };
      if (why !== null) return { events, why: why === "no_text" ? null : why };
      events.push(...items.map(eventOf));
      after = next;
      if (after === null && ofPart) return { events, why: "part" };
    } while (after !== null);
    // Its reader takes only what stands under a file number of its own, and passes by a vote or a motion under none.
    return { events, why: "numbered_only" };
  }

  // ---- its units ----

  /** The units after a position, and the position after them, `null` at the end; or `null` for a position that is good
   *  no more, since the document was read again. */
  batch(after: string | null): Batch | null {
    const { text } = this.#finder.call.state.given;
    const held = unitsHeld(text, this.#document, after as UnitsPosition | null, UNITS_AT_ONCE);
    if (!held.ok) return null;
    const named = held.value.units.map(({ unit }) => ({ document: this.#document, unit }));
    const units = [...inGroups(named, UNITS_AT_ONCE)].flatMap((group) =>
      unitsNamed(text, this.#finder.call.ctx, group),
    );
    const { next } = held.value;
    const kept = new Map<UnitShown, KeptCells | null>();
    if (this.isInPart) {
      let before = this.#before.get(after) ?? null;
      for (const [n, unit] of held.value.units.entries()) {
        const told = units[n] ?? null;
        if (told !== null) kept.set(told, before);
        if (told === null) before = keptWith(before, unit);
        else if (told.kind !== "picture-words") before = null;
      }
      if (next !== null) this.#before.set(next, before);
    }
    return { units: units.filter((unit) => unit !== null), kept, next };
  }

  /** Where it stands, at the start of a batch of its units. */
  standing(units: string | null): Omit<Begun, "given" | "last"> {
    const here = { document: this.#document, units, placed: this.#consumed.kept() };
    const tables = [...this.#tables.values()].map((one) => one.kept());
    if (!this.isInPart) return { ...here, tables, ahead: this.#ahead };
    const told = new Map(tables.map((one) => [one.table, one.told]));
    const again = [...this.#again.values()].map((one) => ({ ...one, told: told.get(one.table) ?? one.told }));
    return {
      ...here,
      tables: [],
      ahead: null,
      again: { tables: again, before: this.#before.get(units) ?? null },
    };
  }

  // ---- its tables ----

  #gathered(from: ConstructorParameters<typeof Gathered>[2]): Gathered {
    const { call, matchers } = this.#finder;
    if (matchers === null) throw new TypeError("find: a table is gone through with no words of a language");
    return new Gathered(matchers, call.state.given.view(), from);
  }
  /** Whether a column of a table may be a match. */
  #hasColumns: boolean | null = null;
  #mayHaveColumns(): boolean {
    const { call, kinds, matchers } = this.#finder;
    const isAsked = matchers !== null && (kinds.includes("money") || kinds.includes("dates"));
    this.#hasColumns ??= isAsked && call.facts.hasTables(this.#document);
    return this.#hasColumns;
  }

  /** Has the tables of a batch gone through to their ends, which may lie batches ahead, since a column is told by all
   *  its cells. A table ends where a batch holds none of it. Answers how much text was read, and whether they all ended
   *  before that was more than is given. */
  gather(after: string | null, batch: Batch, most: number): { readonly characters: number; readonly isDone: boolean } {
    if (!this.#mayHaveColumns()) return { characters: 0, isDone: true };
    if (this.isInPart) return { characters: this.#gatherAgain(after, batch), isDone: true };
    const { units, next } = batch;
    if (this.#ahead === null) {
      const here = cellsAmong(units);
      this.#tables = new Map([...this.#tables].filter(([table]) => here.has(table)));
      const begun = [...here].filter(([table]) => !this.#tables.has(table));
      if (begun.length === 0) return { characters: 0, isDone: true };
      const tables = new Map(this.#tables);
      for (const [table, cells] of begun) {
        const one = this.#gathered({ table, top: cells[0]?.cell?.row ?? 1, isDoubted: false, told: [] });
        for (const cell of cells) one.add(cell);
        tables.set(table, one);
      }
      this.#tables = tables;
      this.#ahead = next;
    }
    let characters = 0;
    const going = () => [...this.#tables.values()].some(({ isWhole }) => !isWhole);
    while (this.#ahead !== null && going()) {
      if (characters > most) return { characters, isDone: false };
      const batch = this.batch(this.#ahead);
      if (batch === null) break;
      characters += lengthOf(batch.units);
      const there = cellsAmong(batch.units);
      for (const [table, one] of this.#tables) {
        if (one.isWhole) continue;
        const cells = there.get(table);
        if (cells === undefined) one.isWhole = true;
        else for (const cell of cells) one.add(cell);
      }
      this.#ahead = batch.next;
    }
    for (const one of this.#tables.values()) one.isWhole = true;
    this.#ahead = null;
    return { characters, isDone: true };
  }

  /** The same where a text of the document is kept from the call: each table of the batch after a position is gone through
   *  from its first cells to its end, before that batch and after it, for more of it may be kept than was on the page
   *  before. One of more text than one call reads is not, and gives no columns: it is counted from its first batch, so
   *  that every page finds it alike. Answers how much text was read beside the batch. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  #gatherAgain(after: string | null, batch: Batch): number {
    const again = new Map<string, TableAgain>();
    const tables = new Map<string, Gathered>();
    /** Those to be gone through, by the position each begins after. */
    const begun = new Map<string | null, Set<string>>();
    for (const table of cellsAmong(batch.units).keys()) {
      const before = this.#before.get(after) ?? null;
      const one = this.#again.get(table) ?? { table, from: after, before, told: [], isLong: false };
      again.set(table, one);
      const held = this.#tables.get(table);
      if (held !== undefined) tables.set(table, held);
      else if (!one.isLong) begun.set(one.from, (begun.get(one.from) ?? new Set()).add(table));
    }
    let characters = 0;
    for (const [from, going] of begun) {
      const first = from === after ? batch : this.batch(from);
      if (first === batch) characters -= lengthOf(batch.units);
      let read = 0;
      for (let at = first; at !== null && going.size > 0; at = at.next === null ? null : this.batch(at.next)) {
        if (read > this.#finder.call.state.findChars) {
          for (const table of going) {
            tables.delete(table);
            again.set(table, { ...(again.get(table) as TableAgain), isLong: true });
          }
          break;
        }
        read += lengthOf(at.units);
        const there = cellsAmong(at.units);
        for (const table of going) {
          const cells = there.get(table) ?? [];
          const [top] = cells;
          // Its first cells may be kept from the call since the page that found it.
          if (top?.cell == null) {
            if (tables.has(table)) going.delete(table);
            continue;
          }
          const headed = headedBy(top.cell, at.kept.get(top.unit) ?? null);
          const one = tables.get(table) ?? this.#gathered({ table, ...headed, told: again.get(table)?.told ?? [] });
          for (const cell of cells) one.add(cell);
          tables.set(table, one);
        }
      }
      characters += read;
    }
    this.#again = again;
    this.#tables = tables;
    return characters;
  }

  /** The column a text is a cell of, where that is one match and of a kind asked. */
  #columnOf({ cell }: Segment): ColumnHeld | null {
    const column = cell === null ? null : (this.#tables.get(cell.table)?.held(cell.column) ?? null);
    return column !== null && this.#finder.kinds.includes(column.holds) ? column : null;
  }

  // ---- its matches ----

  /** Makes the keys of matches given together, each its own though two of them read alike at one place. */
  #keys(): (kind: FindKind, one: Placed) => Match["key"] {
    const alike = new Map<string, number>();
    return (kind, one) => {
      const what = [this.#document, placeKey(one.place), kind, whatOf(one)].join("\n");
      const nth = alike.get(what) ?? 0;
      alike.set(what, nth + 1);
      return keyOf(what, String(nth));
    };
  }

  /** The matches in some of its units, in their order. */
  matchesIn(units: readonly UnitShown[]): readonly Match[] {
    const keyed = this.#keys();
    const made = (kind: FindKind, unit: PartOf & Partial<Pick<UnitShown, "place">>, one: Placed): Match => {
      return {
        key: keyed(kind, one),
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
        within: one.within ?? null,
        range: unit.kind === "sheet-rows" && unit.place?.kind === "sheet-range" ? unit.place.range : null,
      };
    };
    return units.flatMap((unit) => {
      const placed = this.#placedIn(unit);
      const matches = placed.map((one) => made(one.read.as === "event" ? "events" : "people", unit, one));
      const met = new Set(placed.flatMap(({ read }) => (read.as === "people" ? [read.entity as string] : [])));
      for (const segment of segmentsOf(unit)) {
        const column = this.#columnOf(segment);
        if (column !== null && this.#tables.get(column.table)?.isNews(column.column) === true)
          matches.push(made(column.holds, column.part, columnFound(column)));
        for (const [kind, one] of this.#inText(segment, column, met)) matches.push(made(kind, unit, one));
      }
      return matches;
    });
  }

  /** What the readings give at places no unit holds, once every unit is gone through. */
  left(): readonly Match[] {
    const waiting = [...this.#waiting];
    this.#waiting.clear();
    const keyed = this.#keys();
    return waiting.map((one) => {
      const kind: FindKind = one.read.as === "event" ? "events" : "people";
      return {
        key: keyed(kind, one),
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
        within: null,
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
    for (const one of here) {
      this.#waiting.delete(one);
      this.#consumed.add(placedKey(one));
    }
    return here;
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
      ...(to - from < text.trim().length && { within: { text, at: { from, to } } }),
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

/** Some units that the call is given, and the kept cells right before each, where a text of the document is kept. */
type Batch = {
  readonly units: readonly UnitShown[];
  readonly kept: ReadonlyMap<UnitShown, KeptCells | null>;
  readonly next: string | null;
};
const lengthOf = (units: readonly UnitShown[]): number => units.reduce((sum, { text }) => sum + text.length, 0);

/** The cells of tables among some units, by the table each is of. */
function cellsAmong(units: readonly UnitShown[]): ReadonlyMap<string, readonly Segment[]> {
  const cells = new Map<string, Segment[]>();
  for (const unit of units)
    for (const one of unit.kind === "sheet-rows" || unit.cell !== null ? segmentsOf(unit) : []) {
      if (one.cell === null) continue;
      const held = cells.get(one.cell.table);
      if (held === undefined) cells.set(one.cell.table, [one]);
      else held.push(one);
    }
  return cells;
}

/** Whether a thing read at one place stands in a unit at another. */
const isAt = (unit: Extent, place: Extent): boolean => extentCovers(unit, place) || extentCovers(place, unit);

/** Why a document whose text stands so has no items to tell, by the code its reading was refused with. */
function whyUntold(code: string, stands: Stands): NotReadFor | null {
  // Its reader runs once its first reading has ended, which `underway` says already of every kind.
  if (code === "text_waiting") return stands === "underway" ? null : "not_yet";
  // A register's file, whose rows are kept elsewhere.
  return code === "text_not_read" ? "none" : "kind_untold";
}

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

const placedKey = (one: Placed): string => `${one.read.as} ${whatOf(one)} ${placeKey(one.place)}`;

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
    people: kinds.includes("people") ? new EntityNames(call, isPerson) : null,
  };
  const documents = named?.documents ?? [];
  const limit = limitOf(given, mostFor(ctx));
  const page = through(finder, documents, from, limit);
  const recorded = recordedAt(call, page.matches);
  const isEnd = page.next === null;
  const cameOut = (kind: FindKind): KindCameOut => {
    if (page.found.has(kind)) return "found";
    if (documents.length === 0) return "no_documents";
    return isEnd && !page.unread.has(kind) ? "nothing" : "none_so_far";
  };
  const ranges = new Map(page.matches.flatMap(({ key, range }) => (range === null ? [] : [[key as string, range]])));
  return accept({
    ranges,
    found: plain({
      matches: page.matches.map(({ range: _, within, ...one }) => ({
        ...one,
        // Of one longer than an excerpt the words it has are an excerpt already.
        ...(within !== null && one.words.length < EXCERPT_MAX && { around: excerptAround(within.text, within.at) }),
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

/** Goes through the documents not looked in yet, the one begun first, until the page is full, as many were looked in as
 *  one call may, or so much text was read. */
function through(finder: Finder, documents: readonly Id<string>[], from: Place, limit: number): Page {
  const matches: Match[] = [];
  const [found, unread] = [new Set(from.found), new Set(from.unread)];
  const notRead: (Unread & { readonly document: Id<string> })[] = [];
  const done = new Given(from.done);
  // The scope may have lost documents and won others since the last page.
  const left = documents.filter((id) => !done.has(id));
  const isBegun = (id: string): boolean => id === from.begun?.document;
  const wanted = [...left.filter(isBegun), ...left.filter((id) => !isBegun(id))];
  finder.call.facts.textsReady(wanted.slice(0, FIND_DOCUMENTS_MAX));
  let characters = 0;
  /** Looks in one document, answering where it is where the page ended first. */
  const lookedIn = (document: Id<string>, begun: Begun | null): Begun | null => {
    const reading = new Reading(finder, document, begun);
    // What a position keeps of a document none of whose text was kept from the call isn't good once some is, nor the
    // other way round: it is gone through again from its start.
    // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
    if (begun !== null && reading.hasText && reading.isInPart !== (begun.again !== undefined))
      return lookedIn(document, null);
    const isOver = begun?.units === AFTER_UNITS;
    const first = !reading.hasText || isOver ? null : reading.batch(begun?.units ?? null);
    // One read again since the last page is gone through again from its start.
    // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
    if (first === null && begun !== null && reading.hasText && !isOver) return lookedIn(document, null);
    const untold: readonly Unread[] =
      first === null && reading.hasText && !isOver ? [{ kinds: finder.kinds, why: "undetermined" }] : [];
    if (begun === null || !reading.hasText)
      for (const one of [...reading.unread, ...untold]) {
        notRead.push({ ...one, document });
        for (const kind of one.kinds) unread.add(kind);
      }
    if (!reading.hasText) return null;
    let passed = begun?.given ?? 0;
    const last = begun?.last === undefined ? {} : { last: begun.last };
    /** Whether what was given of some matches isn't what stands there now, as where more was kept from the call since:
     *  then too the document is gone through again from its start. */
    // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
    const isMoved = (some: readonly Match[]): boolean =>
      reading.isInPart && passed > 0 && some[passed - 1]?.key !== begun?.last;
    /** Takes what of some matches the page has room for; answers how many of them it took where that is not all. */
    const take = (some: readonly Match[]): Pick<Begun, "given" | "last"> | null => {
      const rest = some.slice(passed);
      const taken = rest.slice(0, limit - matches.length);
      for (const { kind } of taken) found.add(kind);
      matches.push(...taken);
      const given = passed + taken.length;
      passed = 0;
      if (given === some.length) return null;
      const key = some[given - 1]?.key;
      return { given, ...(key === undefined ? {} : { last: key }) };
    };
    let units = begun?.units ?? null;
    for (let batch = first; batch !== null; ) {
      if (characters > finder.call.state.findChars) return { ...reading.standing(units), given: passed, ...last };
      characters += lengthOf(batch.units);
      const gathered = reading.gather(units, batch, finder.call.state.findChars - characters);
      characters += gathered.characters;
      const standing = reading.standing(units);
      if (!gathered.isDone) return { ...standing, given: passed, ...last };
      const some = reading.matchesIn(batch.units);
      if (isMoved(some)) return lookedIn(document, null);
      const given = take(some);
      if (given !== null) return { ...standing, ...given };
      units = batch.next;
      batch = units === null ? null : reading.batch(units);
    }
    const standing = reading.standing(AFTER_UNITS);
    const some = reading.left();
    if (isMoved(some)) return lookedIn(document, null);
    const given = take(some);
    return given === null ? null : { ...standing, ...given };
  };
  const ended = (begun: Begun | null, isEnd: boolean, looked: number): Page => ({
    matches,
    next: isEnd ? null : { done: done.kept(), begun, found: [...found], unread: [...unread] },
    found,
    unread,
    notRead,
    lookedIn: documents.length - left.length + looked,
  });
  for (const [n, document] of wanted.entries()) {
    if (n === FIND_DOCUMENTS_MAX) return ended(null, false, n);
    const begun = lookedIn(document, isBegun(document) ? from.begun : null);
    if (begun !== null) return ended(begun, false, n + 1);
    done.add(document);
  }
  return ended(null, true, wanted.length);
}

// ---- the row of a match in a sheet ----

/** What `foundIn` answers, each match in a sheet given the cells of its row where they can be read: those of a part
 *  somebody opened, cited or asked for. */
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
// canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export async function foundWithRows(
  state: FindState,
  ctx: CallContext,
  asked: Asked,
): Promise<Outcome<FoundInThis, FindRefused>> {
  const read = located(state, ctx, asked);
  if (!read.ok) return read;
  const { found, ranges } = read.value;
  const keptIn = keptFrom(state.given.text, ctx);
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
    if (!rows.has(key)) {
      const part: Extent = { kind: "sheet-range", sheet: place.sheet, range: of, ref: `${place.sheet}!${of}` };
      const isKept = keptIn(one.document)?.(part) === true;
      rows.set(key, isKept ? null : await cellsOf(state, ctx, one.document, part));
    }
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
  part: Extent,
): Promise<readonly CellShown[] | null> {
  const read = await callOp(state.given.ops, ctx, cellsIn, { document, part: part as never, fromRow: null });
  return read.ok ? (read.value as { readonly cells: readonly CellShown[] }).cells : null;
}
