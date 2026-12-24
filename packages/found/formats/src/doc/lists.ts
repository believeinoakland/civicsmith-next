// The lists of texts a Word file keeps beside its text: the names of its bookmarks, of the people who changed it and who
// commented on it, and of the files it goes with.

import { codePageDecoder } from "../ole/text.ts";
import type { Fib } from "./fib.ts";

const u16 = (b: Uint8Array, at: number): number => (b[at] ?? 0) | ((b[at + 1] ?? 0) << 8);

/** Texts one after another, each behind its length in characters: a byte and characters of one byte, or two of each. */
function textsFrom(
  b: Uint8Array,
  from: number,
  wide: boolean,
  codePage: number,
  extra: number,
  most: number,
): string[] {
  const text = codePageDecoder(wide ? 1200 : codePage);
  const texts: string[] = [];
  for (let at = from; at < b.length && texts.length < most; ) {
    const length = wide ? 2 * u16(b, at) : (b[at] ?? 0);
    at += wide ? 2 : 1;
    if (at + length > b.length) break;
    texts.push(text.decode(b.subarray(at, at + length)));
    at += length + extra;
  }
  return texts;
}

/** A list of texts; none for a file that has not the list. `oldExtra` is the bytes Word 6 puts after each of this list's
 * texts, which that form does not state. */
export function textsOf(
  b: Uint8Array | null,
  { old, tablesPage }: Pick<Fib, "old" | "tablesPage">,
  oldExtra = 0,
): readonly string[] {
  if (b === null) return [];
  // Word 6 states the list's bytes, itself among them.
  if (old) return textsFrom(b.subarray(0, u16(b, 0)), 2, false, tablesPage, oldExtra, Number.POSITIVE_INFINITY);
  const wide = u16(b, 0) === 0xffff;
  const at = wide ? 2 : 0;
  return textsFrom(b, at + 4, wide, tablesPage, u16(b, at + 2), u16(b, at));
}

/** The names of those who commented, which are written with no count before them. */
export const ownersOf = (b: Uint8Array | null, { old, tablesPage }: Fib): readonly string[] =>
  b === null ? [] : textsFrom(b, 0, !old, tablesPage, 0, Number.POSITIVE_INFINITY);

const two = (n: number): string => String(n).padStart(2, "0");

/** A time as Word packs it, to the minute and with no zone, or null for none. */
export function timeOf(packed: number | null): string | null {
  if (packed === null || packed === 0) return null;
  const [minute, hour, day] = [packed & 0x3f, (packed >>> 6) & 0x1f, (packed >>> 11) & 0x1f];
  const [month, year] = [(packed >>> 16) & 0xf, 1900 + ((packed >>> 20) & 0x1ff)];
  if (minute > 59 || hour > 23 || day === 0 || month === 0 || month > 12) return null;
  return `${year}-${two(month)}-${two(day)}T${two(hour)}:${two(minute)}:00`;
}
