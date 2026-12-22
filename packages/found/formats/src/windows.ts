// A text's bytes a window at a time. A window is cut in its bytes, between two characters or after a character the
// reader names, so the place a piece ends at is a byte offset and the next piece begins there with nothing read twice.

import { decodeText, type TextKind } from "@civicsmith/found-formats-container";
import type { DocumentRefused, TextEncodingRead } from "../contract.ts";
import { decoder } from "./platform.ts";
import { refused } from "./units.ts";

// The encoding a text names in its own prolog or `meta`, as written: the container's decoder judges it and gives no name.
function declaredIn(first: Uint8Array): string | null {
  const head = decoder("windows-1252")?.decode(first.subarray(0, 4096)) ?? "";
  return /\b(?:encoding|charset)\s*=\s*["']?\s*([^\s"';>/]+)/i.exec(head)?.[1] ?? null;
}

/** How a text's first window is decoded, by its mark, the charset its source declared, its own declaration, or its
 * bytes, and then stated as assumed; or the refusal of an encoding not decoded, named as it was declared. The first
 * window is what is judged: bytes after it that the encoding cannot read are replaced and counted. */
// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
export function encodingOf(
  first: Uint8Array,
  charset: string | null,
  kind: TextKind,
): TextEncodingRead | DocumentRefused {
  const read = decodeText(first, { declared: charset, kind });
  if (!read.ok) return refused("encoding-unsupported", charset || declaredIn(first));
  return { encoding: read.encoding, assumed: read.assumed, replaced: read.replaced };
}

/** The bytes of a code unit in an encoding: 2 in UTF-16, else 1. */
const unitBytes = (encoding: string): 1 | 2 => (encoding.startsWith("utf-16") ? 2 : 1);

/** The offset after the last `character` in `bytes`, or 0 when they hold none. It is an ASCII character: in every
 * encoding read here, its byte is never part of another character. */
export function afterLast(bytes: Uint8Array, encoding: string, character: string): number {
  const code = character.charCodeAt(0);
  if (unitBytes(encoding) === 1) return bytes.lastIndexOf(code) + 1;
  const [high, low] = encoding === "utf-16be" ? [0, 1] : [1, 0];
  for (let at = (bytes.length & ~1) - 2; at >= 0; at -= 2)
    if (bytes[at + low] === code && bytes[at + high] === 0) return at + 2;
  return 0;
}

/** The offset of the last place in `bytes` that divides no character. */
export function wholeCharacters(bytes: Uint8Array, encoding: string): number {
  const n = bytes.length;
  if (unitBytes(encoding) === 2) {
    const even = n & ~1;
    const high = bytes[encoding === "utf-16be" ? even - 2 : even - 1] ?? 0;
    return high >= 0xd8 && high <= 0xdb ? even - 2 : even;
  }
  if (encoding !== "utf-8") return n;
  for (let back = 1; back <= 3 && back <= n; back++) {
    const b = bytes[n - back] ?? 0;
    if ((b & 0xc0) === 0x80) continue;
    const length = b >= 0xf0 ? 4 : b >= 0xe0 ? 3 : b >= 0xc0 ? 2 : 1;
    return length > back ? n - back : n;
  }
  return n;
}

/** A window's text and the characters of it replaced. `opens` says the window begins the file, whose byte-order mark
 * is no text. */
export function decodeWindow(
  bytes: Uint8Array,
  encoding: string,
  opens: boolean,
): { readonly text: string; readonly replaced: number } {
  const decoded = decoder(encoding)?.decode(bytes) ?? "";
  const text = opens && decoded.charCodeAt(0) === 0xfeff ? decoded.slice(1) : decoded;
  let replaced = 0;
  for (let at = text.indexOf("\uFFFD"); at >= 0; at = text.indexOf("\uFFFD", at + 1)) replaced++;
  return { text, replaced };
}
