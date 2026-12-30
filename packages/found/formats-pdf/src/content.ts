// The content-stream lexer, over the stream's bytes (a page of 60 MiB is never made a string beside them). Its grammar
// is postfix, unlike the object grammar: operands, then an operator. A shown string's bytes are the codes its font maps,
// so they are kept as bytes and never decoded as text here.

import { binaryString, isDelimiter, isJsSpaceByte, isWhitespace } from "./bytes.ts";
import { readHex, readLiteral, readName, readNumber } from "./values.ts";

/** A longer word than any operator is made in one step: a character at a time, each would weigh some 30 bytes. */
const WORD_BYTES = 64;

/** One content token. */
export type Token =
  | { readonly t: "str"; readonly bytes: Uint8Array }
  | { readonly t: "num"; readonly v: number }
  | { readonly t: "name"; readonly v: string }
  | { readonly t: "op"; readonly v: string }
  | { readonly t: "arr_open" }
  | { readonly t: "arr_close" }
  | { readonly t: "dict_open" }
  | { readonly t: "dict_close" };

/** What going through one byte of a content stream costs, where parsing one of an object costs 1. */
export const TOKENIZE_COST = 1 / 2;

/** The operators that show text (ISO 32000-1 §9.4.3). */
export const TEXT_SHOWING = new Set(["Tj", "TJ", "'", '"']);

/**
 * The tokens of a content stream. With `inlineImages`, an inline image's data (between `ID` and the first `EI` that
 * stands alone after white space and before white space, a delimiter or the end) is skipped, so sample bytes are never
 * read as operators; the text walk reads without it.
 */
export function* tokenize(b: Uint8Array, inlineImages = false): Generator<Token> {
  const n = b.length;
  const at = (i: number): number => b[i] ?? 0;
  let i = 0;
  while (i < n) {
    const c = b[i]!;
    if (isWhitespace(c)) {
      i++;
      continue;
    }
    if (c === 0x25) {
      while (i < n && b[i] !== 0x0a && b[i] !== 0x0d) i++;
      continue;
    }
    if (c === 0x28) {
      const r = readLiteral(at, n, i);
      yield { t: "str", bytes: r.bytes };
      i = r.pos;
      continue;
    }
    if (c === 0x3c) {
      if (b[i + 1] === 0x3c) {
        yield { t: "dict_open" };
        i += 2;
        continue;
      }
      const r = readHex(at, n, i);
      yield { t: "str", bytes: r.bytes };
      i = r.pos;
      continue;
    }
    if (c === 0x3e && b[i + 1] === 0x3e) {
      yield { t: "dict_close" };
      i += 2;
      continue;
    }
    if (c === 0x5b) {
      yield { t: "arr_open" };
      i++;
      continue;
    }
    if (c === 0x5d) {
      yield { t: "arr_close" };
      i++;
      continue;
    }
    if (c === 0x2f) {
      const r = readName(at, n, i);
      yield { t: "name", v: r.v };
      i = r.pos;
      continue;
    }
    if (c === 0x2b || c === 0x2d || c === 0x2e || (c >= 0x30 && c <= 0x39)) {
      const r = readNumber(at, n, i);
      yield { t: "num", v: r.v };
      i = r.pos;
      continue;
    }
    const start = i;
    while (i < n && !isWhitespace(b[i]) && !isDelimiter(b[i])) i++;
    if (i > start) {
      let op = "";
      if (i - start > WORD_BYTES) op = binaryString(b.subarray(start, i));
      else for (let k = start; k < i; k++) op += String.fromCharCode(b[k]!);
      yield { t: "op", v: op };
      if (inlineImages && op === "ID") {
        let found = -1;
        for (let j = i + 1; j + 2 < n; j++) {
          if (isJsSpaceByte(b[j]) && b[j + 1] === 0x45 && b[j + 2] === 0x49) {
            const a = b[j + 3];
            if (j + 3 >= n || isJsSpaceByte(a) || a === 0x2f || a === 0x5b || a === 0x3c || a === 0x28) {
              found = j;
              break;
            }
          }
        }
        i = found >= 0 ? found + 1 : n;
      }
    } else i++;
  }
}

/** What a content that isn't run may show: the bytes its text operators carry, and whether it paints another. */
export function unreadIn(toks: Iterable<Token>): { readonly shown: number; readonly paints: boolean } {
  let shown = 0;
  let paints = false;
  let pending = 0;
  for (const tk of toks) {
    if (tk.t !== "op") {
      if (tk.t === "str") pending += tk.bytes.length;
      continue;
    }
    if (TEXT_SHOWING.has(tk.v)) shown += pending;
    else if (tk.v === "Do") paints = true;
    pending = 0;
  }
  return { shown, paints };
}
