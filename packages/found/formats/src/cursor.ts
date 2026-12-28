// Where a piece ends, as a text a caller stores. The text holds the reader's own state in plain JSON behind a checksum
// taken over that state and the file's own mark, so a cursor of another file, another format or another form of this
// reader is refused, and so is one that was changed. The checksum finds a mistake; it is no signature, so a reader
// still checks each figure it reads back.

import { crc32 } from "@civicsmith/found-formats-container";
import type { StructureCursor, UnitsCursor } from "../contract.ts";
import { utf8 } from "./platform.ts";

/** What a reader keeps between two pieces: plain data. */
export type CursorState =
  string | number | boolean | null | readonly CursorState[] | { readonly [key: string]: CursorState };

// The form of the state. It changes with any change to what a reader keeps or to how a document is cut into units, so
// a cursor stored under an earlier form is refused, never read as this one. The state of a reading in progress
// (`found/reading`, `src/machine/state.ts`) holds one, so its form changes with this: a cursor refused inside a state
// that is not would end the reading for good.
const FORM = "8";
const MAX_CHARS = 2000;

const checksum = (mark: string, json: string): string =>
  crc32(utf8(`${FORM}\u0000${mark}\u0000${json}`))
    .toString(16)
    .padStart(8, "0");

/** The cursor holding `state`, for the file `mark` tells apart. A state too long for a cursor is a defect of its
 * reader. */
export function writeCursor<C extends UnitsCursor | StructureCursor = UnitsCursor>(
  mark: string,
  state: CursorState,
): C {
  const json = JSON.stringify(state);
  const cursor = `${FORM}.${checksum(mark, json)}.${json}`;
  if (cursor.length > MAX_CHARS) throw new Error(`a cursor of ${cursor.length} characters`);
  return cursor as C;
}

/** The state a cursor holds, or `undefined` when it was not written for the file `mark` tells apart. */
export function readCursor(mark: string, cursor: UnitsCursor | StructureCursor): CursorState | undefined {
  if (typeof cursor !== "string" || cursor.length > MAX_CHARS) return undefined;
  const parts = /^([^.]*)\.([0-9a-f]{8})\.([\s\S]*)$/.exec(cursor);
  const json = parts?.[3];
  if (json === undefined || parts?.[1] !== FORM || parts[2] !== checksum(mark, json)) return undefined;
  try {
    return JSON.parse(json) as CursorState;
  } catch {
    return undefined;
  }
}

/** Whether a figure read back from a cursor is a count: a whole number from zero. */
export const isCount = (x: unknown): x is number => Number.isSafeInteger(x) && (x as number) >= 0;
