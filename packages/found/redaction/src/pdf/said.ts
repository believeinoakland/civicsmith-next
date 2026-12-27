// What a string or a stream of a PDF says that is no page's content: read as the format writes a text, a rich one
// without its tags, and what stands in codes read as letters.

import { bytesOf, decodeAs, inflatedTo } from "../platform.ts";
import type { Passages } from "../words.ts";
import { expand } from "../xml.ts";
import { type Obj, text, textOf } from "./graph.ts";

const TAG = /<[^>]*>/g;

/** A rich text's words. */
export const withoutTags = (said: string): string => expand(said.replace(TAG, " "));

/** The words of a string under `key`: of one that says how letters look, all but the names it gives fonts by; of one
 *  with tags in it, as it is and without them, since a tag may part a word. */
export function saidIn(v: Obj, key: string): string {
  const said = textOf(v) ?? "";
  // A text may be given as the numbers of its letters.
  if (/^(?:[0-9A-Fa-f]{2}\s*){4,}$/.test(said)) return `${said}\n${textOf(text(fromHex(said.replace(/\s/g, ""))))}`;
  if (key === "DA") return said.replace(/\/[^\s/]*/g, " ");
  return /<[^>]*>|&[#\w]/.test(said) ? `${said}\n${expand(said.replace(TAG, ""))}\n${withoutTags(said)}` : said;
}

/** The words of a stream that holds a text, rich or plain. */
export const wordsIn = (plain: Uint8Array): string => {
  const marked = plain[0] === 0xfe || plain[0] === 0xff;
  return withoutTags(marked ? textOf(text(plain))! : decodeAs(plain, "utf-8"));
};

const CODES = /<([0-9A-Fa-f\s]{8,})>/g;

const fromHex = (hex: string): Uint8Array =>
  Uint8Array.from({ length: hex.length >> 1 }, (_, i) => Number.parseInt(hex.slice(2 * i, 2 * i + 2), 16));

/** What a packed stream comes to at most that is unpacked to be looked through. */
const UNPACKED_MOST = 4 * 1024 * 1024;

/** Whether bytes that nothing says are packed are, and hold a removed passage, or can't be unpacked here. */
export async function tellsPacked(plain: Uint8Array, passages: Passages, depth = 0): Promise<boolean> {
  const [a = 0, b = 0] = plain;
  if (a === 0x50 && b === 0x4b && plain[2] === 3 && plain[3] === 4) return true;
  const isGzip = a === 0x1f && b === 0x8b;
  if (!isGzip && ((a & 15) !== 8 || (a * 256 + b) % 31 !== 0)) return false;
  const inside = await inflatedTo(plain, UNPACKED_MOST, isGzip ? "gzip" : "deflate");
  if (inside.length === 0) return false;
  return depth > 2 || inside.length > UNPACKED_MOST || tellsIn(inside, passages, depth + 1);
}

/** Whether a removed passage stands in a stream that is no content, no picture and no program: in its bytes as they are,
 *  as a text with tags, in codes, or packed. */
export async function tellsIn(plain: Uint8Array, passages: Passages, depth = 0): Promise<boolean> {
  if (passages.inBytes(plain)) return true;
  const said = decodeAs(plain, "latin1");
  for (const [, codes] of said.matchAll(CODES)) if (passages.inBytes(fromHex(codes!.replace(/\s/g, "")))) return true;
  if (said.includes("<") && passages.inHidden(wordsIn(plain))) return true;
  return tellsPacked(plain, passages, depth);
}

/** Whether bytes that are to be a font's program or a colour profile begin as one does. */
export function isAsNamed(plain: Uint8Array, use: "font" | "profile"): boolean {
  const at = (from: number, word: string): boolean => bytesOf(word).every((c, i) => plain[from + i] === c);
  if (use === "profile") return at(36, "acsp");
  const heads = ["\0\x01\0\0", "true", "ttcf", "OTTO", "%!", "\x80\x01", "\x01\0"];
  return heads.some((head) => at(0, head));
}
