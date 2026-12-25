// The rows of a JSON text, a value to a line included. A first reading finds every list the text holds, wherever it
// stands, and says which of them is the rows; a second gives that list's elements.

import type { JsonValue } from "@civicsmith/found-jurisdictions";
import { partText, type RecordParted } from "@civicsmith/found-register-files";
import type { RowOver, SourceRow } from "../contract.ts";
import { type JsonMeets, JsonTokens } from "./json-tokens.ts";
import { ROW_CHARS_MAX } from "./limits.ts";
import { type Branch, mostOf, namesRows, Places, placeAt, placesOf, placeUnder, settled, wayTo } from "./places.ts";
import { keyOf, rowOf, rowUnder } from "./values.ts";
import { type Reading, rowOver, type Walk } from "./walk.ts";

/** A place in the text: what the same names lead to, through any element of the lists on the way. */
interface Place extends Branch<Place> {
  readonly name: string;
  list: List | null;
}

/** What is known of the list at a place, over every time it stands there. */
type List = {
  elements: number;
  records: number;
  grids: number;
  /** How many of its records have the key. */
  keyed: number;
  /** What tells whether it describes the columns of another list, or another its own: `null` for one that stands within
   *  the elements of a list, or that is too long for it. */
  told: Told | null;
  /** The first element, where it is a list: whether it holds texts alone, and the key among them; and how many. */
  isHeaded: boolean;
  headsKey: boolean;
  width: number;
};

type Told = {
  /** The names of its records' fields. */
  readonly names: Set<string>;
  /** What each record calls the thing it is of, `null` once one says none, and whether each says it by the likeliest of
   *  `LABELS`: a list that describes columns is known by it. */
  labels: Set<string> | null;
  isSurely: boolean;
  /** The characters of both. */
  size: number;
};

const newPlace = (up: Place | null, name: string): Place => ({
  up,
  name,
  items: null,
  members: new Map(),
  others: null,
  list: null,
});
const newList = (isTold: boolean): List => ({
  elements: 0,
  records: 0,
  grids: 0,
  keyed: 0,
  told: isTold ? { names: new Set(), labels: new Set(), isSurely: true, size: 0 } : null,
  isHeaded: false,
  headsKey: false,
  width: 0,
});

/** What names a column where a list describes the columns of another, the likeliest first. */
const LABELS = ["fieldName", "id", "name"];

/** The most characters of names that are kept of one list, and of all. A list of columns has far fewer. */
const TOLD_MAX = 1_000_000;
const TOLD_MAX_OF_ALL = 8_000_000;
/** How many lists are set against each other to tell which describes which. */
const DESCRIBED_MAX = 2000;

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
  /** Whether it holds texts alone. */
  isTexts: boolean;
};

/** Which list the rows are, by its place, and how its elements are read: `names`, for elements that are lists of values,
 *  `null` where no other list gives them; and whether its first element is those names and no row. */
type Chosen = { readonly place: Place; readonly names: readonly string[] | null; readonly headed: boolean };

/** The first reading. */
export class JsonProbe implements JsonMeets {
  readonly #key: string | null;
  // A text is met whole and held no longer than it is looked at.
  readonly #tokens = new JsonTokens(this, ROW_CHARS_MAX);
  readonly #places = new Places<Place>(newPlace);
  readonly #frames: Frame[] = [];
  /** The text itself, as the list of the values that stand in it one after another. */
  readonly #root = newPlace(null, "");
  readonly #all = newList(false);
  #told = 0;
  #rootFields = 0;

  constructor(key: string | null) {
    this.#key = key;
    this.#root.list = this.#all;
  }

  push(slice: string): void {
    this.#tokens.push(slice);
  }

  /** Ends the reading, and says whether the text is JSON. */
  end(): boolean {
    this.#tokens.end();
    return !this.#tokens.broken && this.#all.elements > 0;
  }

  opened(isList: boolean): void {
    const parent = this.#frames.at(-1);
    const of = parent === undefined ? this.#all : parent.isList ? parent.place.list : null;
    const up = parent?.place ?? this.#root;
    const place = parent === undefined || parent.isList ? this.#places.items(up) : this.#places.under(up, parent.name);
    if (isList) place.list ??= newList(!this.#frames.some((frame) => frame.isList));
    if (of !== null) {
      of.elements++;
      if (isList) of.grids++;
      else of.records++;
    }
    if (parent !== undefined) this.#noted(parent, "[]", false);
    this.#frames.push({
      place,
      isList,
      of,
      name: "",
      keyed: false,
      label: null,
      rank: LABELS.length,
      count: 0,
      isTexts: true,
    });
  }

  named(name: string): void {
    const frame = this.#frames.at(-1);
    if (frame !== undefined) frame.name = name;
  }

  valued(value: JsonValue, from: number, to: number): void {
    const frame = this.#frames.at(-1);
    if (frame === undefined) this.#all.elements++;
    else {
      if (frame.isList && frame.place.list !== null) frame.place.list.elements++;
      // A number that is held as the text of its digits has no quotes about it.
      this.#noted(frame, value, typeof value === "string" && to - from > value.length);
    }
  }

  /** Notes one value met in a list or a record. */
  #noted(frame: Frame, value: JsonValue, isText: boolean): void {
    frame.count++;
    if (frame.isList) {
      if (!isText) frame.isTexts = false;
      else if (value === this.#key) frame.keyed = true;
      return;
    }
    if (this.#frames.length === 1) this.#rootFields++;
    const { of, name } = frame;
    if (of === null) return;
    if (of.told !== null && !of.told.names.has(name) && this.#mayTell(of, name)) of.told.names.add(name);
    if (name === this.#key && keyOf(value) !== null) frame.keyed = true;
    const rank = LABELS.indexOf(name);
    if (rank >= 0 && rank < frame.rank && typeof value === "string" && isText) {
      frame.rank = rank;
      frame.label = value;
    }
  }

  /** Takes room for one more name of a list. One that passes it is no list of columns, nor one that has any such. */
  #mayTell(of: List, name: string): boolean {
    if (of.told === null) return false;
    of.told.size += name.length + 1;
    this.#told += name.length + 1;
    if (of.told.size <= TOLD_MAX && this.#told <= TOLD_MAX_OF_ALL) return true;
    this.#told -= of.told.size;
    of.told = null;
    return false;
  }

  closed(): void {
    const frame = this.#frames.pop();
    if (frame === undefined || frame.of === null) return;
    const { of, label } = frame;
    if (frame.isList) {
      if (of.elements === 1) {
        of.isHeaded = frame.isTexts && frame.count > 0;
        of.headsKey = frame.keyed;
        of.width = frame.count;
      }
      return;
    }
    if (frame.keyed) of.keyed++;
    if (of.told === null || of.told.labels === null) return;
    if (label === null || of.told.labels.has(label)) of.told.labels = null;
    else if (this.#mayTell(of, label)) {
      of.told.labels.add(label);
      if (frame.rank > 0) of.told.isSurely = false;
    }
  }

  /** The walk over the rows and where they stand, or `null` where the text holds none.
   *
   *  A list whose records have the key comes first; then a single record that has it, but where it holds an empty list
   *  that is named as the rows are; then the list of the most records; an empty list; a single record; and a list of bare
   *  values. A list within the records of another is part of them, and one that describes the columns of another is no
   *  list of rows. */
  chosen(): Reading | null {
    settled(this.#root, listsJoined);
    const all = placesOf(this.#root).filter(({ list }) => list !== null);
    const tops = all.filter(({ list }) => list?.told).slice(0, DESCRIBED_MAX);
    const isDescribing = (place: Place): boolean => tops.some((of) => this.#describes(place, of));
    const single = this.#all.elements === 1;
    const lists = all.filter((place) => !(single && place === this.#root) && !isDescribing(place));
    const named = new Map(
      lists.filter(({ list }) => list !== null && list.grids > 0).map((place) => [place, this.#namesOf(place, tops)]),
    );
    const of = (count: (list: List) => number) => (place: Place) => (place.list === null ? 0 : count(place.list));
    const keyed = (place: Place): number => {
      const hasKey = named.get(place)?.hasKey === true;
      return of((list) => list.keyed + (hasKey ? list.grids : 0))(place);
    };
    const empty = lists.filter(({ list }) => list?.elements === 0);
    const keyedRoot = single && this.#all.keyed > 0 ? this.#root : null;
    const best =
      mostOf(lists, keyed) ??
      (keyedRoot === null ? null : (empty.find(({ name, list }) => list?.told && namesRows(name)) ?? keyedRoot)) ??
      mostOf(
        lists,
        of((list) => list.records + list.grids),
      ) ??
      empty[0] ??
      (single && this.#rootFields > 0 ? this.#root : null) ??
      mostOf(
        lists,
        of((list) => list.elements),
      );
    if (best === null) return null;
    const how: Chosen = { place: best, names: null, headed: false, ...named.get(best) };
    return {
      walk: () => new JsonRows(this.#root, how, this.#key),
      stand: {
        way: [...wayTo(best), null],
        isAlone: single && best === this.#root,
        passesBy: (way) => {
          const list = placeAt(this.#root, way.slice(0, -1));
          return list !== null && list !== best;
        },
      },
    };
  }

  /** What names the columns of a list of lists: another list that describes them, or its first element. */
  #namesOf(place: Place, tops: readonly Place[]): Omit<Chosen, "place"> & { readonly hasKey: boolean } {
    const names = tops.find((other) => this.#describes(other, place))?.list?.told?.labels;
    if (names) return { names: [...names], headed: false, hasKey: this.#key !== null && names.has(this.#key) };
    const headed = place.list?.isHeaded === true;
    return { names: null, headed, hasKey: headed && place.list?.headsKey === true };
  }

  /** Whether what a list's records are called are the columns of another: as many as its elements are wide, or the names
   *  of its records' fields. Records that have the key are rows, unless the key is one of the columns they are called by,
   *  or they surely describe the other. */
  #describes(columns: Place, of: Place): boolean {
    const labels = columns.list?.told?.labels;
    if (columns === of || !labels || labels.size === 0 || !of.list?.told) return false;
    const mayBeRows = (columns.list?.keyed ?? 0) > 0 && !(this.#key !== null && labels.has(this.#key));
    const { names } = of.list.told;
    if (of.list.grids > 0 && of.list.records === 0)
      return labels.size === of.list.width && (!mayBeRows || columns.list?.told?.isSurely === true);
    if (of.list.records === 0 || labels.size > names.size) return false;
    if (mayBeRows && (labels.size < names.size || labels.size === 1)) return false;
    for (const label of labels) if (!names.has(label)) return false;
    return true;
  }
}

/** Adds what is known of the list at a place to what is known of one at another, which is one place with it. */
function listsJoined(into: Place, from: Place): void {
  const { list } = from;
  from.list = null;
  if (list === null) return;
  // What stands under the names of a map describes nothing, and no first element of one names the columns of all.
  list.told = null;
  list.isHeaded = false;
  if (into.list === null) into.list = list;
  else {
    into.list.elements += list.elements;
    into.list.records += list.records;
    into.list.grids += list.grids;
    into.list.keyed += list.keyed;
    into.list.told = null;
    into.list.isHeaded = false;
  }
}

/** The second reading: the chosen list's elements as rows. The tokens say where an element stands; its fields, and its
 *  size, are what `found/register-files` finds in its text. */
class JsonRows implements Walk, JsonMeets {
  readonly out: (SourceRow | RowOver)[] = [];
  readonly #root: Place;
  readonly #how: Chosen;
  readonly #key: string | null;
  readonly #tokens = new JsonTokens(this, ROW_CHARS_MAX);
  #names: readonly string[];
  /** Where the reader stands outside a row. */
  readonly #path: { readonly place: Place; readonly isList: boolean; name: string }[] = [];
  /** Takes the elements as values that stand one after another. An object put before them says that those are the
   *  records, whatever they hold. */
  readonly #records = partText({ as: "json", having: null }, null);
  #isFirstGiven = false;
  /** The slice at hand, where it begins, and from where on it is of the row that is open, `null` between rows. */
  #slice = "";
  #base = 0;
  #from: number | null = null;
  #depth = 0;
  #first = true;

  constructor(root: Place, how: Chosen, key: string | null) {
    this.#root = root;
    this.#how = how;
    this.#names = how.names ?? [];
    this.#key = key;
    this.#records.take("{}\n");
  }

  push(slice: string): void {
    this.#slice = slice;
    this.#tokens.push(slice);
    if (this.#from !== null) this.#take(slice.slice(this.#from - this.#base), false);
    this.#base += slice.length;
    if (this.#from !== null) this.#from = this.#base;
  }

  end(): void {
    this.#slice = "";
    this.#tokens.end();
  }

  #standsInList(): boolean {
    const at = this.#path.at(-1);
    return at === undefined ? this.#root === this.#how.place : at.isList && at.place === this.#how.place;
  }

  begun(at: number): void {
    if (this.#depth === 0 && this.#standsInList()) this.#from = at;
  }

  opened(isList: boolean): void {
    if (this.#from !== null) {
      this.#depth++;
      return;
    }
    const parent = this.#path.at(-1);
    const up = parent?.place ?? this.#root;
    const place = parent === undefined || parent.isList ? up.items : placeUnder(up, parent.name);
    if (place === null) throw new Error("the text reads otherwise than when it was opened");
    this.#path.push({ place, isList, name: "" });
  }

  named(name: string): void {
    const at = this.#path.at(-1);
    if (this.#from === null && at !== undefined) at.name = name;
  }

  valued(_value: JsonValue, _from: number, to: number): void {
    if (this.#depth === 0 && this.#from !== null) this.#ended(to, "value");
  }

  closed(at: number, isList: boolean): void {
    if (this.#from === null) {
      this.#path.pop();
      return;
    }
    this.#depth--;
    if (this.#depth === 0) this.#ended(at, isList ? "list" : "object");
  }

  #ended(at: number, is: "list" | "object" | "value"): void {
    const from = this.#from ?? at;
    this.#from = null;
    this.#take(`${this.#slice.slice(from - this.#base, at - this.#base)}\n`, true, is);
  }

  #take(text: string, isWhole: boolean, is?: "list" | "object" | "value"): void {
    for (const record of this.#records.take(text)) {
      if (!this.#isFirstGiven) this.#isFirstGiven = true;
      else if (isWhole) this.#give(record, is);
    }
  }

  #give(record: RecordParted, is: "list" | "object" | "value" | undefined): void {
    const isHeader = this.#first && this.#how.headed;
    this.#first = false;
    if ("over" in record) {
      this.out.push(rowOver(record.over));
      return;
    }
    if (is === "object") {
      this.out.push(
        rowOf(
          record.fields.map(({ field, value }) => ({ field: field ?? "", value })),
          this.#key,
        ),
      );
      return;
    }
    const values = record.fields.map(({ value }) => value);
    // The first element is met whole here, so what it names is taken here, however many columns there are.
    if (isHeader) this.#names = values.map(String);
    else if (is === "list") this.out.push(rowUnder(this.#names, values, this.#key));
    else this.out.push(rowOf([{ field: "", value: values[0] ?? null }], null));
  }
}
