// Places in a document: the form a row keeps one in, the key two of one place share, and what an extent from outside
// is judged by.
import {
  canonicalExtent,
  checkExtentBounds,
  type DocumentFacts,
  type Extent,
  type ExtentBounds,
  type ExtentUnreadable,
  type ImageExtent,
  readExtent,
} from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { PlaceFinding, PlaceMalformed, PlaceOutside } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { json, written } from "./values.ts";

/** The key of a place: two extents that mean one place have one. */
export const keyOf = (place: Extent): string => canonicalExtent(place);

export const placeFrom = (row: unknown): Extent => json<Extent>(row);

/** A picture's place as the text read off it is cited, however it was given. */
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
export const asText = (place: ImageExtent): ImageExtent => ({ ...place, citedAs: "text" });

/** The picture an image extent cited as text names, by its key, or `null` where the place is none. */
export const pictureKey = (place: Extent): string | null =>
  place.kind === "image" && place.citedAs === "text" ? keyOf(place) : null;

export const WHOLE: Extent = { kind: "document", ref: "document" };

/** A document's facts as a row keeps them: its maps as their entries. */
type StoredFacts = Omit<DocumentFacts, "pageBoxes" | "shapes" | "sheets" | "pageImages"> & {
  readonly pageBoxes: readonly unknown[] | null;
  readonly shapes: readonly unknown[] | null;
  readonly sheets: readonly unknown[] | null;
  readonly pageImages: readonly unknown[] | null;
};

const entries = (map: ReadonlyMap<unknown, unknown> | null): readonly unknown[] | null =>
  map === null ? null : [...map];

export const storedFacts = (facts: DocumentFacts): string =>
  written({
    ...facts,
    pageBoxes: entries(facts.pageBoxes),
    shapes: entries(facts.shapes),
    sheets: entries(facts.sheets),
    pageImages: entries(facts.pageImages),
  } satisfies StoredFacts);

export function factsFrom(row: unknown): DocumentFacts {
  const stored = json<StoredFacts>(row);
  const map = <K, V>(list: readonly unknown[] | null): ReadonlyMap<K, V> | null =>
    list === null ? null : new Map(list as readonly (readonly [K, V])[]);
  return {
    ...stored,
    pageBoxes: map(stored.pageBoxes),
    shapes: map(stored.shapes),
    sheets: map(stored.sheets),
    pageImages: map(stored.pageImages),
  };
}

export type PlaceRead = Outcome<Extent, PlaceMalformed, PlaceFinding>;

/** An extent given from outside, or why it is none. */
export function parsePlace(value: unknown): PlaceRead {
  const read = readExtent(value);
  return read.ok ? accept(read.extent) : refuse("place_malformed", { bounds: read as ExtentUnreadable });
}

/** An extent held to its document, or why it lies outside it. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export function within(place: Extent, facts: DocumentFacts): Outcome<Extent, PlaceOutside, PlaceFinding> {
  const bounds: ExtentBounds = checkExtentBounds(place, facts);
  return bounds.ok ? accept(place) : refuse("place_outside", { bounds });
}
