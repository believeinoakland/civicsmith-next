// What stands about a file and is no part of it, nor of another: what programs, transfers and servers fill a file up
// with. Every look for bytes joined to a file asks here.
import { isWhitespace } from "./bytes.ts";

/** Whether `bytes`, which stand after a file's end, are filling alone, as the contract says of `isFilling`. */
export function isFilling(bytes: Uint8Array): boolean {
  let hasMark = false;
  for (const byte of bytes) {
    if (isWhitespace(byte)) continue;
    if (byte !== 0x1a || hasMark) return false;
    hasMark = true;
  }
  return true;
}

/** Where the filling before a file ends: one UTF-8 mark at the very start, and white space. */
export function startOf(bytes: Uint8Array): number {
  let at = bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf ? 3 : 0;
  while (at < bytes.length && isWhitespace(bytes[at])) at++;
  return at;
}
