// What a string or a stream of a PDF says that is no page's content: read as the format writes a text, a rich one
// without its tags, and what stands in codes read as letters.

import { bytesOf, decodeAs } from "../platform.ts";
import type { Passages } from "../words.ts";
import { expand } from "../xml.ts";
import { type Obj, type PdfValue, text, textOf } from "./graph.ts";

const TAG = /<[^>]*>/g;

/** A rich text's words. */
export const withoutTags = (said: string): string => expand(said.replace(TAG, " "));

/** The words of a string under `key`: of one that says how letters look, all but the names it gives fonts by; of one
 *  with tags in it, as it is and without them, since a tag may part a word. */
export function saidIn(v: Obj, key: string): string {
  const said = textOf(v) ?? "";
  if (key === "DA") return said.replace(/\/[^\s/]*/g, " ");
  return /<[^>]*>|&[#\w]/.test(said) ? `${said}\n${expand(said.replace(TAG, ""))}\n${withoutTags(said)}` : said;
}

/** The words of a stream that holds a text, rich or plain. */
export const wordsIn = (plain: Uint8Array): string => {
  const marked = plain[0] === 0xfe || plain[0] === 0xff;
  return withoutTags(marked ? textOf(text(plain))! : decodeAs(plain, "utf-8"));
};

const CODES = /<([0-9A-Fa-f\s]{8,})>/g;

/** Whether a removed passage stands in a stream that is no content, no picture and no program: in its bytes as they are,
 *  as a text with tags, or in codes. */
export function tellsIn(plain: Uint8Array, passages: Passages): boolean {
  if (passages.inBytes(plain)) return true;
  const said = decodeAs(plain, "latin1");
  for (const [, codes] of said.matchAll(CODES)) {
    const hex = codes!.replace(/\s/g, "");
    const bytes = Uint8Array.from({ length: hex.length >> 1 }, (_, i) =>
      Number.parseInt(hex.slice(2 * i, 2 * i + 2), 16),
    );
    if (passages.inBytes(bytes)) return true;
  }
  return said.includes("<") && passages.inHidden(wordsIn(plain));
}

/** Whether one stands in what a file's properties say under a key. */
export const wordOf = (v: PdfValue): string =>
  v !== null && typeof v === "object" && v.t === "name" ? v.v : (textOf(v) ?? "");

/** Whether bytes that are to be a font's program or a colour profile begin as one does. */
export function isAsNamed(plain: Uint8Array, use: "font" | "profile"): boolean {
  const at = (from: number, word: string): boolean => bytesOf(word).every((c, i) => plain[from + i] === c);
  if (use === "profile") return at(36, "acsp");
  const heads = ["\0\x01\0\0", "true", "ttcf", "OTTO", "%!", "\x80\x01", "\x01\0"];
  return heads.some((head) => at(0, head));
}
