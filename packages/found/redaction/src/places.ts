// The places a caller names, checked for their shape before the file is looked into.

import { type Extent, readExtent } from "@civicsmith/found-passages";
import type { Place } from "../contract.ts";
import { noPlace } from "./refusal.ts";

/** A place as checked: an extent is one of the grammar's. */
export type CheckedPlace =
  | { readonly at: "extent"; readonly extent: Extent; readonly chars?: readonly [number, number] }
  | Exclude<Place, { readonly at: "extent" }>;

/** A place with its index among those the caller gave. */
export interface Asked {
  readonly place: CheckedPlace;
  readonly index: number;
}

const whole = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0;

/** Checks the places' shapes, or refuses the first that has none. */
export function checkPlaces(places: readonly Place[]): Asked[] {
  return places.map((place, index): Asked => {
    const bad = noPlace("place_malformed", index);
    if (place === null || typeof place !== "object") throw bad;
    switch (place.at) {
      case "extent": {
        const read = readExtent(place.extent);
        if (!read.ok) throw bad;
        const { chars } = place;
        if (chars === undefined) return { place: { at: "extent", extent: read.extent }, index };
        if (!Array.isArray(chars) || !whole(chars[0]) || !whole(chars[1]) || chars[0] >= chars[1]) throw bad;
        return { place: { at: "extent", extent: read.extent, chars: [chars[0], chars[1]] }, index };
      }
      case "area": {
        const { box } = place;
        if (!whole(place.page) || !Array.isArray(box) || box.length !== 4 || !box.every(Number.isFinite)) throw bad;
        if (box[0] >= box[2] || box[1] >= box[3]) throw bad;
        return { place, index };
      }
      case "page":
        if (!whole(place.page)) throw bad;
        return { place, index };
      case "metadata":
        if (typeof place.field !== "string" || place.field === "") throw bad;
        return { place, index };
      default:
        throw bad;
    }
  });
}
