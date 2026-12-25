// A file's bytes as characters. What stands for no character in the encoding is read as Windows-1252's, that byte alone,
// so that no byte is lost and none changes how another reads.

import { strictUtf8, windows1252 } from "./runtime.ts";

/** An encoding as it is read here: UTF-16 with the order of its bytes. */
export type Encoding = "utf-8" | "utf-16le" | "utf-16be" | "windows-1252";

const ONE_BYTE: readonly string[] = [...windows1252.decode(Uint8Array.from({ length: 256 }, (_, one) => one))];
const oneByte = (byte: number | undefined): string => ONE_BYTE[byte ?? 0] ?? "";

/** Tells a file's encoding, which is the one stated, else that of its byte-order mark, else UTF-8; and how many bytes
 *  its mark takes, whatever is stated. */
// canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
export function encodingOf(
  head: Uint8Array,
  stated: "utf-8" | "utf-16" | "windows-1252" | null,
): { readonly encoding: Encoding; readonly mark: number } {
  const [a, b, c] = head;
  const marked: Encoding | null =
    a === 0xef && b === 0xbb && c === 0xbf
      ? "utf-8"
      : a === 0xff && b === 0xfe
        ? "utf-16le"
        : a === 0xfe && b === 0xff
          ? "utf-16be"
          : null;
  if (marked === "utf-8") return { encoding: stated === null ? marked : ordered(stated, head), mark: 3 };
  if (marked !== null && (stated === null || stated === "utf-16")) return { encoding: marked, mark: 2 };
  return { encoding: stated === null ? "utf-8" : ordered(stated, head), mark: 0 };
}

/** UTF-16 without a mark has its low bytes first, unless its first character shows otherwise. */
const ordered = (stated: "utf-8" | "utf-16" | "windows-1252", head: Uint8Array): Encoding =>
  stated !== "utf-16" ? stated : head[0] === 0 && head[1] !== 0 ? "utf-16be" : "utf-16le";

/** How many bytes the character at a place takes, by what UTF-8 allows: 0 where the bytes end within it, and -1 where
 *  the byte there begins none. */
function utf8At(bytes: Uint8Array, at: number): number {
  const first = bytes[at] ?? 0;
  if (first < 0x80) return 1;
  const length =
    first >= 0xc2 && first <= 0xdf ? 2 : first >= 0xe0 && first <= 0xef ? 3 : first >= 0xf0 && first <= 0xf4 ? 4 : 0;
  if (length === 0) return -1;
  for (let next = 1; next < length; next++) {
    if (at + next >= bytes.length) return 0;
    const byte = bytes[at + next] ?? 0;
    const least = next > 1 ? 0x80 : first === 0xe0 ? 0xa0 : first === 0xf0 ? 0x90 : 0x80;
    const most = next > 1 ? 0xbf : first === 0xed ? 0x9f : first === 0xf4 ? 0x8f : 0xbf;
    if (byte < least || byte > most) return -1;
  }
  return length;
}

/** The same of UTF-16, in which a half of a pair alone is no character. */
function utf16At(bytes: Uint8Array, at: number, high: 0 | 1): number {
  const [one, other] = [bytes[at + high], bytes[at + 2 + high]];
  if (at + 1 >= bytes.length || one === undefined) return 0;
  if (one < 0xd8 || one > 0xdf) return 2;
  if (one > 0xdb) return -1;
  if (at + 3 >= bytes.length || other === undefined) return 0;
  return other >= 0xdc && other <= 0xdf ? 4 : -1;
}

const lengthAt = (encoding: Encoding, bytes: Uint8Array, at: number): number =>
  encoding === "windows-1252"
    ? 1
    : encoding === "utf-8"
      ? utf8At(bytes, at)
      : utf16At(bytes, at, encoding === "utf-16le" ? 1 : 0);

/** Goes over bytes a character at a time: `step` is given where one begins, how long it is, and whether it is one of
 *  the encoding's. Ends where `step` answers `false`, and where the bytes end within a character, unless they are the
 *  last. Answers where it ended. */
function eachOf(
  encoding: Encoding,
  bytes: Uint8Array,
  areLast: boolean,
  step: (at: number, length: number, isRead: boolean) => boolean,
): number {
  let at = 0;
  while (at < bytes.length) {
    const length = lengthAt(encoding, bytes, at);
    if (length === 0 && !areLast) break;
    // Half of a pair is two bytes, and neither is a character by itself.
    const taken = length > 0 ? length : encoding === "utf-8" ? 1 : Math.min(2, bytes.length - at);
    if (!step(at, taken, length > 0)) break;
    at += taken;
  }
  return at;
}

/** Decodes bytes up to the last whole character, or, of the last bytes, all of them. */
// canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
export function decoded(
  encoding: Encoding,
  bytes: Uint8Array,
  areLast: boolean,
): { readonly text: string; readonly taken: number } {
  if (encoding === "windows-1252") return { text: windows1252.decode(bytes), taken: bytes.length };
  if (encoding === "utf-8") {
    const taken = areLast ? bytes.length : wholeOf(bytes);
    try {
      return { text: strictUtf8.decode(bytes.subarray(0, taken)), taken };
    } catch {
      // Some byte of it is no UTF-8, so it is read a character at a time.
    }
  }
  const parts: string[] = [];
  let whole = 0;
  const flush = (to: number): void => {
    if (to > whole)
      parts.push(encoding === "utf-8" ? strictUtf8.decode(bytes.subarray(whole, to)) : wide(bytes, whole, to));
  };
  const wide = (from: Uint8Array, start: number, to: number): string => {
    const [low, high] = encoding === "utf-16le" ? [0, 1] : [1, 0];
    let text = "";
    for (let at = start; at < to; at += 2)
      text += String.fromCharCode(((from[at + high] ?? 0) << 8) | (from[at + low] ?? 0));
    return text;
  };
  const taken = eachOf(encoding, bytes, areLast, (at, length, isRead) => {
    if (isRead) return true;
    flush(at);
    for (let one = at; one < at + length; one++) parts.push(oneByte(bytes[one]));
    whole = at + length;
    return true;
  });
  flush(taken);
  return { text: parts.join(""), taken };
}

/** How many bytes stand before a character of UTF-8 that the bytes end within. */
function wholeOf(bytes: Uint8Array): number {
  for (let at = bytes.length - 1; at >= Math.max(0, bytes.length - 3); at--) {
    const byte = bytes[at] ?? 0;
    if (byte >= 0xc0) return utf8At(bytes, at) === 0 ? at : bytes.length;
    if (byte < 0x80) break;
  }
  return bytes.length;
}

/** How many bytes the first characters of a text take, by how many of UTF-16's units they are. */
export function bytesOfChars(encoding: Encoding, bytes: Uint8Array, text: string, chars: number): number {
  if (chars === text.length) return bytes.length;
  if (text.length === bytes.length) return chars;
  let met = 0;
  return eachOf(encoding, bytes, true, (_, length, isRead) => {
    if (met >= chars) return false;
    met += !isRead ? length : encoding === "utf-8" ? (length === 4 ? 2 : 1) : length / 2;
    return true;
  });
}
