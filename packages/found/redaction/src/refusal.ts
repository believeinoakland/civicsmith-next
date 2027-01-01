// A refusal inside the package: thrown where it is found and caught once, at the contract's edge.

import type { Extent } from "@civicsmith/found-passages";
import type { RedactCode, RedactDetail, RedactRefusal, StillStands } from "../contract.ts";

/** A copy that is not to be made. */
export class Refused extends Error {
  readonly refusal: RedactRefusal;
  constructor(
    code: RedactCode,
    detail: RedactDetail,
    place: number | null = null,
    shownAt: readonly Extent[] = [],
    stands: readonly StillStands[] = [],
  ) {
    super(`${code}: ${detail}`);
    this.refusal = { ok: false, code, detail, place, shownAt, stands };
  }
}

/** A place that is not in the file, by its index. */
export const noPlace = (detail: RedactDetail, place: number): Refused => new Refused("place_unknown", detail, place);

/** A copy that cannot be shown clean. */
export const unproven = (detail: RedactDetail, place: number | null = null): Refused =>
  new Refused("removal_unproven", detail, place);

/** A file that cannot be read. */
export const unreadable = (detail: RedactDetail): Refused => new Refused("file_unreadable", detail);

/** Why a copy that could not be read again is none: it is not as it was to be, or there is too much of it to tell. */
export const unlike = (e: unknown): Refused =>
  e instanceof Refused && e.refusal.detail === "too_large" ? e : unproven("copy_differs");

/** What one copy may hold of a file at once beside its bytes: half of a Worker's memory. The other half is the file, its
 *  copy, what `found/formats` holds while it reads them, and the program. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export const HELD_MOST = 64 * 1024 * 1024;

/** What one use may still hold of a file, by its weight in memory, in bytes about; past that the file is too large. */
export class Room {
  private left: number;
  private readonly whole: Room | null;
  /** Lets go of what can be read again, until `weight` fits or there is no more of it. */
  private spare: ((weight: number) => void) | null = null;
  /** With `whole`, what is taken is of that one, and told apart so that it can be given back together. */
  constructor(most: number, whole: Room | null = null) {
    this.left = most;
    this.whole = whole;
  }

  take(weight: number): void {
    if (weight > this.left) this.spare?.(weight);
    this.left -= weight;
    if (this.left < 0) throw unreadable("too_large");
    this.whole?.take(weight);
  }

  give(weight: number): void {
    this.left += weight;
    this.whole?.give(weight);
  }

  /** Whether `weight` would still fit. */
  fits(weight: number): boolean {
    return weight <= this.left && (this.whole?.fits(weight) ?? true);
  }

  /** Has `spare` asked wherever there is too little left. */
  sparedBy(spare: (weight: number) => void): void {
    this.spare = spare;
    this.whole?.sparedBy(spare);
  }

  /** Gives `use` a room within this one, and gives back all that is still taken of it once it is done. */
  async within<T>(use: (room: Room) => Promise<T>): Promise<T> {
    const most = this.left;
    const room = new Room(most, this);
    const out = await use(room);
    this.give(most - room.left);
    this.spare = null;
    return out;
  }
}
