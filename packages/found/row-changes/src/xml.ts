// The rows of an XML text. A first reading counts the elements at every place; a second gives those of the place that
// holds the rows.

import type { JsonValue } from "@civicsmith/found-jurisdictions";
import type { RowOver, SourceRow } from "../contract.ts";
import { DEPTH_MAX, PLACES_MAX, ROW_CHARS_MAX } from "./limits.ts";
import { attributesOf, Markup, type MarkupMeets } from "./markup.ts";
import { type Field, held, keyOf, rowOf } from "./values.ts";
import { rowOver, type Walk } from "./walk.ts";

/** A place in the text: elements of one name under those of another. */
type Place = {
  readonly up: Place | null;
  readonly members: Map<string, Place>;
  elements: number;
  /** How many of them hold fields, attributes or elements, and how many of these have the key. */
  records: number;
  keyed: number;
  /** Whether any holds a field that is a bare value. */
  hasBareField: boolean;
  /** The most of them that stand in one element. */
  most: number;
};

const placeUnder = (up: Place | null): Place => ({
  up,
  members: new Map(),
  elements: 0,
  records: 0,
  keyed: 0,
  hasBareField: false,
  most: 0,
});

type Frame = {
  readonly name: string;
  readonly place: Place;
  /** How many elements of each name it holds. */
  readonly holds: Map<string, number>;
  readonly hasAttributes: boolean;
  hasText: boolean;
  keyed: boolean;
};

/** The first reading. */
export class XmlProbe implements MarkupMeets {
  readonly #key: string | null;
  readonly #markup = new Markup("xml", this);
  readonly #frames: Frame[] = [];
  /** Every place, in the order they were first met; the first is the root's. */
  readonly #places: Place[] = [];
  #isXml = true;
  #hasText = false;
  #isMapOfMaps = false;

  constructor(key: string | null) {
    this.#key = key;
  }

  push(slice: string): void {
    if (this.#isXml && !this.#isMapOfMaps) this.#markup.push(slice);
  }

  /** Ends the reading, and says whether the text is XML: every element closed, and one that holds them all. */
  end(): boolean {
    if (this.#isMapOfMaps) return this.#isXml;
    this.#markup.end();
    return this.#isXml && !this.#markup.broken && this.#frames.length === 0 && this.#places.length > 0;
  }

  opened(name: string, written: string): void {
    const parent = this.#frames.at(-1);
    if ((parent === undefined && this.#places.length > 0) || this.#frames.length >= DEPTH_MAX) this.#isXml = false;
    let place = parent?.place.members.get(name);
    if (place === undefined) {
      place = placeUnder(parent?.place ?? null);
      parent?.place.members.set(name, place);
      if (this.#places.push(place) > PLACES_MAX) this.#isMapOfMaps = true;
    }
    const attributes = attributesOf(written, "xml");
    place.elements++;
    if (attributes.length > 0) place.hasBareField = true;
    const beside = (parent?.holds.get(name) ?? 0) + 1;
    parent?.holds.set(name, beside);
    place.most = Math.max(place.most, beside);
    this.#frames.push({
      name,
      place,
      holds: new Map(),
      hasAttributes: attributes.length > 0,
      hasText: false,
      keyed: attributes.some(([field, value]) => field === this.#key && keyOf(value) !== null),
    });
  }

  closed(name: string): void {
    const frame = this.#frames.pop();
    if (frame?.name !== name) {
      this.#isXml = false;
      return;
    }
    const isRecord = frame.hasAttributes || frame.holds.size > 0;
    if (isRecord) frame.place.records++;
    if (frame.keyed) frame.place.keyed++;
    const parent = this.#frames.at(-1);
    if (parent === undefined) return;
    if (!isRecord) parent.place.hasBareField = true;
    if (name === this.#key && (isRecord || frame.hasText)) parent.keyed = true;
  }

  text(text: string): void {
    if (text.trim() === "") return;
    this.#hasText = true;
    const frame = this.#frames.at(-1);
    if (frame === undefined) this.#isXml = false;
    else frame.hasText = true;
  }

  /** The walk over the rows, or `null` where the text holds none.
   *
   *  Records that have the key come first, those that stand several together before one alone; then the root, where it is
   *  the one record that has it; then records that repeat; bare values that repeat; a record alone; nothing at all; and
   *  the root as the one record. What stands within the records of a place is part of them. */
  // canon:f3zmz5 — Vintage, of a table
  chosen(): (() => Walk) | null {
    const [root, ...places] = this.#places;
    if (root === undefined || this.#isMapOfMaps) return null;
    const repeated = places.filter((place) => place.most > 1);
    const keyed = (place: Place): number => place.keyed;
    const records = (place: Place): number => place.records;
    const isRootRecord = root.records > 0 && root.members.size > 0;
    const best =
      mostOf(repeated, keyed) ??
      mostOf(places, keyed) ??
      (isRootRecord && root.keyed > 0 ? root : null) ??
      mostOf(repeated, records) ??
      mostOf(repeated, (place) => place.elements) ??
      mostOf(places, (place) => (place.hasBareField ? place.records : 0));
    if (best !== null) return () => new XmlRows(best, root, this.#key);
    if (!this.#hasText) return () => new XmlRows(null, root, this.#key);
    return isRootRecord ? () => new XmlRows(root, root, this.#key) : null;
  }
}

/** The place that has the most of something, among those that have any and stand within no other that has; the first of
 *  several. */
function mostOf(places: readonly Place[], count: (place: Place) => number): Place | null {
  const having = new Set(places.filter((place) => count(place) > 0));
  let best: Place | null = null;
  for (const place of having) {
    let up = place.up;
    while (up !== null && !having.has(up)) up = up.up;
    if (up === null && (best === null || count(place) > count(best))) best = place;
  }
  return best;
}

type Part = {
  readonly name: string;
  readonly attributes: readonly (readonly [string, string])[];
  readonly holds: { readonly field: string; readonly value: JsonValue }[];
  readonly text: string[];
};

/** The second reading: the elements of the chosen place as rows; of `null` none, where the text lists nothing. */
class XmlRows implements Walk, MarkupMeets {
  readonly out: (SourceRow | RowOver)[] = [];
  readonly #rows: Place | null;
  readonly #root: Place;
  readonly #key: string | null;
  readonly #markup = new Markup("xml", this);
  readonly #path: Place[] = [];
  /** The row being made, from the outermost in; `null` for one that is over the bound. */
  #parts: Part[] | null = null;
  #depth = 0;
  #from = 0;
  /** The characters of text and attributes kept of the row. */
  #kept = 0;

  constructor(rows: Place | null, root: Place, key: string | null) {
    this.#rows = rows;
    this.#root = root;
    this.#key = key;
  }

  push(slice: string): void {
    this.#markup.push(slice);
  }

  end(): void {
    this.#markup.end();
  }

  opened(name: string, written: string, at: number): void {
    if (this.#depth === 0) {
      const up = this.#path.at(-1);
      const place = up === undefined ? this.#root : up.members.get(name);
      if (place === undefined) throw new Error("the text reads otherwise than when it was opened");
      if (place !== this.#rows) {
        this.#path.push(place);
        return;
      }
      this.#parts = [];
      this.#from = at;
      this.#kept = 0;
    }
    this.#depth++;
    if (at - this.#from > ROW_CHARS_MAX) this.#parts = null;
    this.#parts?.push({ name, attributes: attributesOf(written, "xml"), holds: [], text: [] });
  }

  text(text: string): void {
    if (this.#depth === 0) return;
    this.#kept += text.length;
    if (this.#kept > ROW_CHARS_MAX) this.#parts = null;
    this.#parts?.at(-1)?.text.push(text);
  }

  closed(_name: string, at: number): void {
    if (this.#depth === 0) {
      this.#path.pop();
      return;
    }
    this.#depth--;
    const part = this.#parts?.pop();
    if (this.#depth > 0) {
      if (part !== undefined) this.#parts?.at(-1)?.holds.push({ field: part.name, value: valueOf(part) });
      return;
    }
    this.#parts = null;
    const size = at - this.#from;
    if (size > ROW_CHARS_MAX) this.out.push(rowOver(size));
    else if (part === undefined) throw new Error("a row within the bound was not kept");
    else this.out.push(rowOf(fieldsOf(part), this.#key));
  }
}

/** An element's attributes, then the elements it holds, then its own words under no name. */
function fieldsOf({ attributes, holds, text }: Part): readonly Field[] {
  const own = held(text.join("").trim());
  const fields: Field[] = [...attributes.map(([field, value]) => ({ field, value: held(value) })), ...holds];
  return own === null && fields.length > 0 ? fields : [...fields, { field: "", value: own }];
}

/** What an element within a row says: its words where it holds nothing else, and else its fields, those of one name as
 *  a list. */
function valueOf(part: Part): JsonValue {
  const fields = fieldsOf(part);
  if (part.attributes.length === 0 && part.holds.length === 0) return fields[0]?.value ?? null;
  const members = new Map<string, JsonValue[]>();
  for (const { field, value } of fields) {
    const known = members.get(field);
    if (known === undefined) members.set(field, [value]);
    else known.push(value);
  }
  return Object.fromEntries(
    [...members].map(([name, values]) => [name, values.length > 1 ? values : (values[0] ?? null)]),
  );
}
