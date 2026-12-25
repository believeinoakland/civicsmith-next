// A file as it is read, whatever it came in: its bytes in order, and a place from which they can be had again.

import type { GzipState } from "./gzip.ts";
import { Inflate, type InflateState } from "./inflate.ts";
import { type Pieces, Unread } from "./pieces.ts";
import { base64Of, bytesOf } from "./runtime.ts";
import type { ZipState } from "./zip.ts";

/** How many bytes are looked at together. */
export const SLICE = 65_536;

/** Where the bytes of a file can be had from again: a state of what unpacks it, and how many of the bytes that come from
 *  there are to be passed by. */
export type Place = { readonly state: FileState; readonly pass: number };
export type FileState = { readonly in: "plain"; readonly at: number } | GzipState | ZipState;

export interface Unpacking {
  /** The next bytes of the file, or `null` at its end. */
  next(): Promise<Uint8Array | null>;
  /** Reads what stands after the file, about so many bytes of it, and says whether that was all and is whole. */
  finish(most: number): Promise<boolean>;
  /** Where the bytes from a place in the file on can be had, which is no earlier than the last one that was left behind
   *  (`leave`). After the file's end, the place in what follows it. */
  place(at: number): Place;
  leave(at: number): void;
  close(): Promise<void>;
}

/** A file in no archive. */
export class Plain implements Unpacking {
  readonly #pieces: Pieces;

  constructor(pieces: Pieces) {
    this.#pieces = pieces;
  }

  next(): Promise<Uint8Array | null> {
    return this.#pieces.next(SLICE);
  }

  finish(): Promise<boolean> {
    return Promise.resolve(true);
  }

  place(at: number): Place {
    return { state: { in: "plain", at }, pass: 0 };
  }

  leave(): void {}

  close(): Promise<void> {
    return this.#pieces.close();
  }
}

/** The places to go back to in what is unpacked: a state for each stretch of it, held until the file is read past. */
export class Marks<State> {
  #marks: { readonly at: number; readonly state: State }[] = [];

  add(at: number, state: State): void {
    this.#marks.push({ at, state });
  }

  /** The last one that stands no further than a place. */
  before(at: number): { readonly at: number; readonly state: State } {
    const found = this.#marks.findLast((mark) => mark.at <= at);
    if (found === undefined) throw new Error("a place that was left behind");
    return found;
  }

  leave(at: number): void {
    const found = this.#marks.findLastIndex((mark) => mark.at <= at);
    if (found > 0) this.#marks = this.#marks.slice(found);
  }
}

/** An inflating as a text can hold it. */
export type InflateWritten = Omit<InflateState, "window"> & { readonly window: string };
export const written = (state: InflateState | null): InflateWritten | null =>
  state === null ? null : { ...state, window: base64Of(state.window) };
export const inflateFrom = (state: InflateWritten | null): Inflate | null =>
  state === null ? null : new Inflate({ ...state, window: bytesOf(state.window) });

/** Unpacks the next stretch, from pieces of which at most `left` belong to it, or answers `null` at its end, when what
 *  was read past it is put back. */
export async function inflated(
  inflate: Inflate,
  pieces: Pieces,
  left: () => number,
  used: (count: number) => void,
): Promise<Uint8Array | null> {
  for (;;) {
    const came = inflate.run();
    if (came === "damaged") throw new Unread("file_damaged");
    if (came === "full" || (came === "over" && inflate.hasBytes)) return inflate.take();
    if (came === "over") {
      const rest = inflate.rest();
      pieces.back(rest);
      used(-rest.length);
      return null;
    }
    const bytes = left() > 0 ? await pieces.next(Math.min(SLICE, left())) : null;
    if (bytes === null) throw new Unread("file_damaged");
    used(bytes.length);
    inflate.give(bytes);
  }
}
