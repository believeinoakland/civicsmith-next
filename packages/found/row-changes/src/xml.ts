// The rows of an XML text. A first reading counts the elements at every place; a second gives those of the place that
// holds the rows.

import type { JsonValue } from "@civicsmith/found-jurisdictions";
import type { RowOver, SourceRow } from "../contract.ts";
import { DEPTH_MAX, ROW_CHARS_MAX } from "./limits.ts";
import { attributesOf, Markup, type MarkupMeets } from "./markup.ts";
import { type Branch, mostOf, namesRows, Places, placeAt, placesOf, placeUnder, settled, wayTo } from "./places.ts";
import { type Field, held, keyOf, rowOf } from "./values.ts";
import { type Reading, rowOver, type Walk } from "./walk.ts";

/** A place in the text: elements of one name under those of another. */
interface Place extends Branch<Place> {
  readonly name: string;
  elements: number;
  /** How many of them hold fields, attributes or elements, and how many of these have the key. */
  records: number;
  keyed: number;
  /** Whether any holds a field that is a bare value, and whether any holds words. */
  hasBareField: boolean;
  hasText: boolean;
  /** The most of them that stand in one element. */
  most: number;
}

const newPlace = (up: Place | null, name: string): Place => ({
  up,
  name,
  items: null,
  members: new Map(),
  others: null,
  elements: 0,
  records: 0,
  keyed: 0,
  hasBareField: false,
  hasText: false,
  most: 0,
});

/** Adds what is known of one place to what is known of another, which is one with it. */
function placesJoined(into: Place, from: Place): void {
  into.elements += from.elements;
  into.records += from.records;
  into.keyed += from.keyed;
  into.hasBareField ||= from.hasBareField;
  into.hasText ||= from.hasText;
  into.most = Math.max(into.most, from.most);
}

type Frame = {
  readonly name: string;
  readonly place: Place;
  /** How many elements of each place it holds. */
  readonly holds: Map<Place, number>;
  readonly hasAttributes: boolean;
  hasText: boolean;
  keyed: boolean;
};

/** The first reading. */
export class XmlProbe implements MarkupMeets {
  readonly #key: string | null;
  readonly #markup = new Markup("xml", this);
  readonly #frames: Frame[] = [];
  readonly #places = new Places<Place>(newPlace);
  #root: Place | null = null;
  #isXml = true;
  #hasText = false;

  constructor(key: string | null) {
    this.#key = key;
  }

  push(slice: string): void {
    if (this.#isXml && !this.#markup.broken) this.#markup.push(slice);
  }

  /** Ends the reading, and says whether the text is XML: every element closed, and one that holds them all. */
  end(): boolean {
    this.#markup.end();
    return this.#isXml && !this.#markup.broken && this.#frames.length === 0 && this.#root !== null;
  }

  opened(name: string, written: string): void {
    const parent = this.#frames.at(-1);
    if ((parent === undefined && this.#root !== null) || this.#frames.length >= DEPTH_MAX) this.#isXml = false;
    const place = parent === undefined ? newPlace(null, name) : this.#places.under(parent.place, name);
    this.#root ??= place;
    const attributes = attributesOf(written, "xml");
    place.elements++;
    if (attributes.length > 0) place.hasBareField = true;
    const beside = (parent?.holds.get(place) ?? 0) + 1;
    parent?.holds.set(place, beside);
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
    else {
      frame.hasText = true;
      frame.place.hasText = true;
    }
  }

  /** The walk over the rows and where they stand, or `null` where the text holds none.
   *
   *  A feed's are its entries. Else records that have the key come first, those that stand several together before one
   *  alone; then the root, where it is the one record that has it; then records that repeat; bare values that repeat; a
   *  record alone; nothing at all; and the root as the one record. What stands within the records of a place is part of
   *  them; but one alone is no record where its name says that it lists what stands within it, or where it holds an empty
   *  element that is named as the rows are. */
  chosen(): Reading | null {
    const root = this.#root;
    if (root === null) return null;
    settled(root, placesJoined);
    const walkOf = (rows: Place | null): Reading => ({
      walk: () => new XmlRows(rows, root, this.#key),
      stand: rows && {
        way: [root.name, ...wayTo(rows)],
        isAlone: rows.elements === 1,
        passesBy: ([name, ...way]) =>
          name === root.name && placeAt(root, way.slice(0, -1)) !== null && placeAt(root, way) !== rows,
      },
    });
    const feed = feedOf(root);
    if (feed !== null && (feed.rows === null || this.#key === null || feed.rows.keyed > 0)) return walkOf(feed.rows);
    const [, ...places] = placesOf(root);
    const repeated = places.filter((place) => place.most > 1);
    const keyed = (place: Place): number => place.keyed;
    const records = (place: Place): number => place.records;
    const isRootRecord = root.records > 0 && (root.members.size > 0 || root.others !== null);
    const several = mostOf(repeated, keyed);
    if (several !== null) return walkOf(several);
    const alone = mostOf(places, keyed) ?? (isRootRecord && root.keyed > 0 ? root : null);
    if (alone !== null) {
      const listed = listedIn(alone);
      const isListed = listed.up !== null && isListOf(listed.up.name, listed.name);
      return walkOf(!isListed && holdsNoRows(listed) ? null : listed);
    }
    const best =
      mostOf(repeated, records) ??
      mostOf(repeated, (place) => place.elements) ??
      mostOf(places, (place) => (place.hasBareField ? place.records : 0));
    if (best !== null) return walkOf(best);
    if (!this.#hasText) return walkOf(null);
    return isRootRecord ? walkOf(root) : null;
  }
}

/** The entries of a feed, `null` within where it has none now; `null` for what is no feed. */
function feedOf(root: Place): { readonly rows: Place | null } | null {
  const under = (place: Place | undefined, name: string): Place | null => place?.members.get(name) ?? null;
  const channel = root.members.get("channel");
  const name = root.name.replace(/^.*:/, "");
  if (name === "rss" && channel !== undefined) return { rows: under(channel, "item") };
  if (name === "RDF" && channel !== undefined) return { rows: under(root, "item") };
  if (name === "feed" && root.members.has("id") && root.members.has("updated")) return { rows: under(root, "entry") };
  return null;
}

/** Where an element alone lists others by its name: the place of those. */
function listedIn(place: Place): Place {
  for (const one of place.members.values())
    if (one.keyed > 0 && one.records > 0 && isListOf(place.name, one.name)) return listedIn(one);
  return place;
}

function isListOf(list: string, one: string): boolean {
  const [many, single] = [list.toLowerCase(), one.toLowerCase()];
  if (/^(?:rows|records|results|items|entries|features|list)$/.test(many)) return true;
  if (many.startsWith(single)) return /^(?:e?s|[-_]?(?:list|set|collection))$/.test(many.slice(single.length));
  return single.endsWith("y") && many === `${single.slice(0, -1)}ies`;
}

/** Whether an element holds, by itself or in one that stands alone in it, an empty one where its rows would be. */
function holdsNoRows(place: Place): boolean {
  for (const one of place.members.values()) {
    if (namesRows(one.name) && one.records === 0 && !one.hasText) return true;
    if (one.most === 1 && holdsNoRows(one)) return true;
  }
  return false;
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
      const place = up === undefined ? this.#root : placeUnder(up, name);
      if (place === null) throw new Error("the text reads otherwise than when it was opened");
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
