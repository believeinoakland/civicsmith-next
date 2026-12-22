// A hyperlink as a sheet's record holds it (MS-XLS 2.4.140, MS-OSHARED 2.3.7): the cells it is on, and an address, a
// file's path, a place in the workbook, or an address and a place in what it names.

import type { Rect } from "../address.ts";
import { u16, u32 } from "./records.ts";
import { low, Texts } from "./strings.ts";

/** A link: its cells, from one; what it leads to outside the workbook; and the place in that, or in the workbook. */
export type SheetLink = { readonly on: Rect; readonly target: string | null; readonly place: string | null };

const HAS_MONIKER = 0x001;
const HAS_PLACE = 0x008;
const HAS_NAME = 0x010;
const HAS_FRAME = 0x080;
const AS_TEXT = 0x100;

// The two forms of an address, by the first bytes of the ids that name them.
const URL_MONIKER = 0x79eac9e0;
const FILE_MONIKER = 0x00000303;

const wide = new Texts(true, 0);

/** UTF-16 of `bytes` bytes at `at`, up to its NUL. */
function wideText(b: Uint8Array, at: number, bytes: number): string | null {
  const count = Math.floor(bytes / 2);
  if (at + 2 * count > b.length) return null;
  const marked = new Uint8Array(1 + 2 * count);
  marked[0] = 1;
  marked.set(b.subarray(at, at + 2 * count), 1);
  return wide.body(marked, 0, count)?.text?.replace(/\0[\s\S]*$/, "") ?? null;
}

/** Reads a link; null where its record is not one. */
export function linkOf(b: Uint8Array): SheetLink | null {
  if (b.length < 32 || u32(b, 24) !== 2) return null;
  const on = { r1: u16(b, 0) + 1, r2: u16(b, 2) + 1, c1: u16(b, 4) + 1, c2: u16(b, 6) + 1 };
  const flags = u32(b, 28);
  let at = 32;
  // A text after the number of its characters, its NUL among them.
  const text = (): string | null => {
    const bytes = 2 * u32(b, at);
    const read = wideText(b, at + 4, bytes);
    at += 4 + bytes;
    return read;
  };
  if ((flags & HAS_NAME) !== 0 && text() === null) return null;
  if ((flags & HAS_FRAME) !== 0 && text() === null) return null;
  let target: string | null = null;
  if ((flags & HAS_MONIKER) !== 0) {
    if ((flags & AS_TEXT) !== 0) target = text();
    else {
      const form = u32(b, at);
      at += 16;
      if (form === URL_MONIKER) {
        const bytes = u32(b, at);
        target = wideText(b, at + 4, bytes);
        at += 4 + bytes;
      } else if (form === FILE_MONIKER) {
        const up = u16(b, at);
        const length = u32(b, at + 2);
        const short = low(b.subarray(at + 6, Math.min(b.length, at + 6 + length))).replace(/\0[\s\S]*$/, "");
        at += 6 + length + 24;
        const more = u32(b, at);
        at += 4;
        // The path is given again in full where the short form could not hold it.
        const long = more > 6 ? wideText(b, at + 6, u32(b, at)) : null;
        at += more;
        target = "..\\".repeat(Math.min(up, 64)) + (long ?? short);
      }
    }
    if (target === null || at > b.length) return null;
  }
  const place = (flags & HAS_PLACE) !== 0 ? text() : null;
  if ((flags & HAS_PLACE) !== 0 && place === null) return null;
  return { on, target, place };
}

/** What a link leads to outside, the place in it after a `#` as an address has it; null for one inside the workbook. */
export const outsideOf = ({ target, place }: SheetLink): string | null =>
  target === null || target === "" ? null : place === null || target.includes("#") ? target : `${target}#${place}`;
