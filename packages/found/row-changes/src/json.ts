// The rows of a JSON text, a value to a line included. A first reading finds every list the text holds, wherever it
// stands, and says which of them is the rows; a second gives that list's elements.

import type { JsonValue } from "@civicsmith/found-jurisdictions";
import type { RowOver, SourceRow } from "../contract.ts";
import { type JsonMeets, JsonTokens } from "./json-tokens.ts";
import { LISTS_MAX, NAMES_MAX, PLACES_MAX, ROW_CHARS_MAX } from "./limits.ts";
import { keyOf, rowOf, rowUnder } from "./values.ts";
import { rowOver, type Walk } from "./walk.ts";

/** A place in the text: what the same names lead to, through any element of the lists on the way. */
type Place = {
  readonly up: Place | null;
  items: Place | null;
  readonly members: Map<string, Place>;
  list: List | null;
};

/** What is known of the list at a place, over every time it stands there. */
type List = {
  readonly place: Place;
  elements: number;
  records: number;
  grids: number;
  /** How many of its records have the key. */
  keyed: number;
  /** The names of its records' fields. */
  readonly names: Set<string>;
  /** What each record calls the thing it is of, `null` once one says none: a list that describes columns is known by
   *  it. */
  labels: string[] | null;
  /** The first element's own elements, where it is a list of texts alone, and how many it has. */
  header: readonly string[] | null;
  width: number;
};

const newPlace = (up: Place | null): Place => ({ up, items: null, members: new Map(), list: null });
const newList = (place: Place): List => ({
  place,
  elements: 0,
  records: 0,
  grids: 0,
  keyed: 0,
  names: new Set(),
  labels: [],
  header: null,
  width: 0,
});

/** What names a column where a list describes the columns of another, the likeliest first. */
const LABELS = ["fieldName", "id", "name"];

/** The most characters of one text that the first reading keeps. */
const PROBE_KEEPS = 1000;

type Frame = {
  readonly place: Place;
  readonly isList: boolean;
  /** The list it is an element of. */
  readonly of: List | null;
  name: string;
  keyed: boolean;
  label: string | null;
  rank: number;
  count: number;
  /** Its texts, where it is the first element of a list and a list itself; `null` once one is no text. */
  texts: string[] | null;
};

/** Which list the rows are, and how its elements are read: `names`, for elements that are lists of values, `null` where
 *  nothing names them; and whether its first element is those names and no row. */
type Chosen = { readonly list: List; readonly names: readonly string[] | null; readonly headed: boolean };

/** The first reading. */
export class JsonProbe implements JsonMeets {
  readonly #key: string | null;
  readonly #tokens: JsonTokens;
  readonly #frames: Frame[] = [];
  /** The text itself, as the list of the values that stand in it one after another. */
  readonly #all: List;
  readonly #lists: List[];
  #places = 0;
  #isMapOfMaps = false;
  #rootFields = 0;

  constructor(key: string | null) {
    this.#key = key;
    this.#all = newList(newPlace(null));
    this.#lists = [this.#all];
    this.#tokens = new JsonTokens(this, PROBE_KEEPS);
  }

  push(slice: string): void {
    if (!this.#isMapOfMaps) this.#tokens.push(slice);
  }

  /** Ends the reading, and says whether the text is JSON. */
  end(): boolean {
    if (this.#isMapOfMaps) return true;
    this.#tokens.end();
    return !this.#tokens.broken && this.#all.elements > 0;
  }

  opened(isList: boolean): void {
    const parent = this.#frames.at(-1);
    const of = parent === undefined ? this.#all : parent.isList ? parent.place.list : null;
    const place = this.#under(parent);
    if (isList && place.list === null) {
      place.list = newList(place);
      if (this.#lists.push(place.list) > LISTS_MAX) this.#isMapOfMaps = true;
    }
    if (of !== null) {
      of.elements++;
      if (isList) of.grids++;
      else of.records++;
    }
    if (parent !== undefined) this.#noted(parent, "[]");
    this.#frames.push({
      place,
      isList,
      of,
      name: "",
      keyed: false,
      label: null,
      rank: LABELS.length,
      count: 0,
      texts: isList && of?.elements === 1 ? [] : null,
    });
  }

  #under(parent: Frame | undefined): Place {
    const up = parent?.place ?? this.#all.place;
    if (parent === undefined || parent.isList) {
      up.items ??= this.#newPlace(up);
      return up.items;
    }
    const known = up.members.get(parent.name);
    if (known !== undefined) return known;
    const made = this.#newPlace(up);
    up.members.set(parent.name, made);
    return made;
  }

  #newPlace(up: Place): Place {
    if (++this.#places > PLACES_MAX) this.#isMapOfMaps = true;
    return newPlace(up);
  }

  named(name: string): void {
    const frame = this.#frames.at(-1);
    if (frame !== undefined) frame.name = name;
  }

  valued(value: JsonValue): void {
    const frame = this.#frames.at(-1);
    if (frame === undefined) this.#all.elements++;
    else {
      if (frame.isList && frame.place.list !== null) frame.place.list.elements++;
      this.#noted(frame, value);
    }
  }

  /** Notes one value met in a list or a record. */
  #noted(frame: Frame, value: JsonValue): void {
    frame.count++;
    if (frame.isList) {
      if (typeof value === "string" && value !== "[]" && (frame.texts?.length ?? 0) < NAMES_MAX)
        frame.texts?.push(value);
      else frame.texts = null;
      return;
    }
    if (this.#frames.length === 1) this.#rootFields++;
    const { of, name } = frame;
    if (of === null) return;
    if (of.names.size < NAMES_MAX) of.names.add(name);
    if (name === this.#key && keyOf(value) !== null) frame.keyed = true;
    const rank = LABELS.indexOf(name);
    if (rank >= 0 && rank < frame.rank && typeof value === "string") {
      frame.rank = rank;
      frame.label = value;
    }
  }

  closed(): void {
    const frame = this.#frames.pop();
    if (frame === undefined || frame.of === null) return;
    const { of } = frame;
    if (frame.isList) {
      if (of.elements === 1) {
        of.header = frame.texts;
        of.width = frame.count;
      }
      return;
    }
    if (frame.keyed) of.keyed++;
    if (frame.label === null || (of.labels?.length ?? 0) >= NAMES_MAX) of.labels = null;
    else of.labels?.push(frame.label);
  }

  /** The walk over the rows, or `null` where the text holds none.
   *
   *  A list whose records have the key comes first; then a single record that has it; then the list of the most records;
   *  an empty list; a single record; and a list of bare values. A list within the records of another is part of them,
   *  and one that describes the columns of another is no list of rows. */
  // canon:f3zmz5 — Vintage, of a table
  chosen(): (() => Walk) | null {
    if (this.#isMapOfMaps) return null;
    const single = this.#all.elements === 1;
    const lists = this.#lists.filter((list) => !(single && list === this.#all) && !this.#describes(list));
    const named = new Map(lists.filter((list) => list.grids > 0).map((list) => [list, this.#namesOf(list)] as const));
    const keyed = (list: List): number => {
      const names = named.get(list)?.names;
      const inGrid = this.#key !== null && names?.includes(this.#key) === true ? list.grids : 0;
      return list.keyed + inGrid;
    };
    const best =
      mostOf(lists, keyed) ??
      (single && this.#all.keyed > 0 ? this.#all : null) ??
      mostOf(lists, (list) => list.records + list.grids) ??
      lists.find((list) => list.elements === 0) ??
      (single && this.#rootFields > 0 ? this.#all : null) ??
      mostOf(lists, (list) => list.elements);
    if (best === null) return null;
    const how: Chosen = { list: best, ...(named.get(best) ?? { names: null, headed: false }) };
    return () => new JsonRows(this.#all.place, how, this.#key);
  }

  /** The names of the columns of a list of lists: those that another list describes, or its first element's. */
  #namesOf(list: List): { readonly names: readonly string[] | null; readonly headed: boolean } {
    const described = this.#lists.find((other) => other !== list && isColumnsOf(other, list));
    if (described !== undefined) return { names: described.labels, headed: false };
    const headed = list.header !== null && list.header.length > 0;
    return { names: headed ? list.header : null, headed };
  }

  #describes(list: List): boolean {
    return this.#lists.some((other) => other !== list && !isWithin(list, other) && isColumnsOf(list, other));
  }
}

/** Whether what a list's records are called are the columns of another: as many as its elements are wide, or the names
 *  of its records' fields. */
function isColumnsOf(columns: List, of: List): boolean {
  const { labels } = columns;
  if (labels === null || labels.length === 0 || new Set(labels).size < labels.length) return false;
  if (of.grids > 0 && of.records === 0) return labels.length === of.width;
  return of.records > 0 && labels.every((label) => of.names.has(label));
}

/** Whether a list stands within the elements of another. */
function isWithin(list: List, other: List): boolean {
  for (let place = list.place.up; place !== null; place = place.up) if (place === other.place) return true;
  return false;
}

/** The list that has the most of something, among those that have any and stand within no other that has; the first of
 *  several. */
function mostOf(lists: readonly List[], count: (list: List) => number): List | null {
  const having = new Set(lists.filter((list) => count(list) > 0));
  const places = new Set([...having].map((list) => list.place));
  let best: List | null = null;
  for (const list of having) {
    let up = list.place.up;
    while (up !== null && !places.has(up)) up = up.up;
    if (up === null && (best === null || count(list) > count(best))) best = list;
  }
  return best;
}

type Part =
  | { readonly isList: true; readonly items: JsonValue[] }
  | { readonly isList: false; name: string; readonly entries: [string, JsonValue][] };

/** The second reading: the chosen list's elements as rows. */
class JsonRows implements Walk, JsonMeets {
  readonly out: (SourceRow | RowOver)[] = [];
  readonly #root: Place;
  readonly #how: Chosen;
  readonly #key: string | null;
  readonly #tokens = new JsonTokens(this, ROW_CHARS_MAX);
  /** Where the reader stands outside a row. */
  readonly #path: { readonly place: Place; readonly isList: boolean; name: string }[] = [];
  /** The row being made, from the outermost in, and where it began. `null` between rows. */
  #parts: Part[] | null = null;
  #depth = 0;
  #from = 0;
  #first = true;

  constructor(root: Place, how: Chosen, key: string | null) {
    this.#root = root;
    this.#how = how;
    this.#key = key;
  }

  push(slice: string): void {
    this.#tokens.push(slice);
  }

  end(): void {
    this.#tokens.end();
  }

  #standsInList(): boolean {
    const at = this.#path.at(-1);
    return at === undefined ? this.#root === this.#how.list.place : at.isList && at.place === this.#how.list.place;
  }

  opened(isList: boolean, at: number): void {
    if (this.#depth > 0 || this.#standsInList()) {
      if (this.#depth === 0) {
        this.#parts = [];
        this.#from = at;
      }
      this.#depth++;
      if (at - this.#from > ROW_CHARS_MAX) this.#parts = null;
      this.#parts?.push(isList ? { isList, items: [] } : { isList, name: "", entries: [] });
      return;
    }
    const parent = this.#path.at(-1);
    const up = parent?.place ?? this.#root;
    const place = parent === undefined || parent.isList ? up.items : (up.members.get(parent.name) ?? null);
    if (place === null) throw new Error("the text reads otherwise than when it was opened");
    this.#path.push({ place, isList, name: "" });
  }

  named(name: string): void {
    const part = this.#depth > 0 ? this.#parts?.at(-1) : this.#path.at(-1);
    if (part !== undefined && !part.isList) part.name = name;
  }

  valued(value: JsonValue, from: number, to: number): void {
    if (this.#depth === 0) {
      if (this.#standsInList()) this.#give(to - from, () => rowOf([{ field: "", value }], null));
      return;
    }
    if (from - this.#from > ROW_CHARS_MAX) this.#parts = null;
    this.#add(value);
  }

  #add(value: JsonValue): void {
    const part = this.#parts?.at(-1);
    if (part === undefined) return;
    if (part.isList) part.items.push(value);
    else part.entries.push([part.name, value]);
  }

  closed(at: number): void {
    if (this.#depth === 0) {
      this.#path.pop();
      return;
    }
    this.#depth--;
    const part = this.#parts?.pop();
    if (this.#depth > 0) {
      if (part !== undefined) this.#add(part.isList ? part.items : Object.fromEntries(part.entries));
      return;
    }
    this.#parts = null;
    this.#give(at - this.#from, () => {
      if (part === undefined) throw new Error("a row within the bound was not kept");
      if (part.isList) return rowUnder(this.#how.names ?? [], part.items, this.#key);
      return rowOf(
        part.entries.map(([field, value]) => ({ field, value })),
        this.#key,
      );
    });
  }

  #give(size: number, row: () => SourceRow): void {
    const isHeader = this.#first && this.#how.headed;
    this.#first = false;
    if (size > ROW_CHARS_MAX) this.out.push(rowOver(size));
    else if (!isHeader) this.out.push(row());
  }
}
