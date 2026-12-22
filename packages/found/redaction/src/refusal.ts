// A refusal inside the package: thrown where it is found and caught once, at the contract's edge.

import type { Extent } from "@civicsmith/found-passages";
import type { RedactCode, RedactDetail, RedactRefusal } from "../contract.ts";

/** A copy that is not to be made. */
export class Refused extends Error {
  readonly refusal: RedactRefusal;
  constructor(code: RedactCode, detail: RedactDetail, place: number | null = null, shownAt: readonly Extent[] = []) {
    super(`${code}: ${detail}`);
    this.refusal = { ok: false, code, detail, place, shownAt };
  }
}

/** A place that is not in the file, by its index. */
export const noPlace = (detail: RedactDetail, place: number): Refused => new Refused("place_unknown", detail, place);

/** A copy that cannot be shown clean. */
export const unproven = (detail: RedactDetail, place: number | null = null): Refused =>
  new Refused("removal_unproven", detail, place);

/** A file that cannot be read. */
export const unreadable = (detail: RedactDetail): Refused => new Refused("file_unreadable", detail);
