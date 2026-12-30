// What a text says once every way of writing it is undone: a page's references, an address's codes, a program's, a
// style's and an XML name's escapes, the codes of a letter, digits to the base 64, and the tags a name may be broken by.

import { asShown } from "./entities.ts";
import { bytesOf, decodeAs, latin1 } from "./platform.ts";
import { unproven, unreadable } from "./refusal.ts";

/** How a program writes a character by its number: a script to the base eight, a style to the base sixteen. */
export type Numbered = "script" | "style";

/** The most ways of writing that are undone one within another; past them it can't be told what a text says. */
const WITHIN = 6;
/** The most tags one within another, as a page's in an attribute's value, that are taken out. */
const TAGS_WITHIN = 4;

const PERCENT = /(?:%[0-9a-f]{2}){1,9999}/gi;
const PERCENT_WIDE = /%u([0-9a-f]{4})/gi;
const NAMED_BY_XML = /_x([0-9a-f]{4})_/gi;
const ENDS: Readonly<Record<string, string>> = {
  n: "\n",
  r: "\n",
  t: "\t",
  b: " ",
  f: " ",
  v: " ",
  "\n": "",
  "\r": "",
};
const ESCAPE = {
  script: /\\(?:u\{([0-9a-f]{1,6})\}|u([0-9a-f]{4})|x([0-9a-f]{2})|([0-7]{1,3})|(\r\n|[\s\S]))/gi,
  style: /\\(?:u\{([0-9a-f]{1,6})\}|u([0-9a-f]{4})|x([0-9a-f]{2})|([0-9a-f]{1,6})\s?|(\r\n|[\s\S]))/gi,
};
/** A letter's codes, where the text says that it uses them or many stand together. */
const QUOTED = /quoted-?printable/i;
const [CODES, FEW_CODES] = [/(?:=[0-9A-F]{2}){3,9999}/g, /(?:=[0-9A-F]{2}){1,9999}/gi];
/** Some of them that no text says it uses: a blank, or two together. */
const ANY_CODES = /=20|(?:=[0-9A-F]{2}){2}/;
const CODED_LINE = /=[ \t]*\r?\n/g;
/** A calendar's or a card's long lines, which go on after a blank. */
const FOLDED = /^BEGIN:V/im;
/** Digits to the base 64, and those of the next line. */
const DIGITS = /[\w+/-]{10}[\w+/-]*/g;
const MORE_DIGITS = /\r?\n[ \t]*[\w+/-]{4}[\w+/-]*/y;
/** Digits that an address of its own says are to the base 64, which are left where they are no text. */
const ADDRESSED = /;\s*base64\s*,\s*[a-z0-9+/_-]{2,}/i;
const ENTITY = /<!ENTITY\s+([\w.:-]+)\s+(?:"([^"]*)"|'([^']*)')/g;

const character = (code: number): string => (code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : " ");

function inBytes(run: string, sign: string): string {
  const bytes = bytesOf(
    run.replaceAll(sign, "").replace(/../g, (two) => String.fromCharCode(Number.parseInt(two, 16))),
  );
  const read = decodeAs(bytes, "utf-8");
  return read.includes("\ufffd") ? decodeAs(bytes, "windows-1252") : read;
}

const CONTROL = /[\0-\x08\x0b\x0e-\x1f\x7f\ufffd]/;

/** The text that bytes are, or `null` where they are none. */
function textOf(bytes: Uint8Array): string | null {
  if (bytes.length === 0) return "";
  const read = decodeAs(bytes, "utf-8");
  if (!CONTROL.test(read)) return read;
  let even = 0;
  let odd = 0;
  bytes.forEach((b, i) => {
    if (b === 0) i % 2 === 0 ? even++ : odd++;
  });
  if (even + odd > bytes.length / 4) {
    const wide = decodeAs(bytes, odd >= even ? "utf-16le" : "utf-16be");
    return CONTROL.test(wide) ? null : wide;
  }
  const narrow = latin1(bytes);
  const plain = narrow.replace(/[^\t\n\r\x20-\x7e]/g, "").length;
  return !CONTROL.test(narrow) && plain > 0.8 * narrow.length ? decodeAs(bytes, "windows-1252") : null;
}

const VALUES = new Int8Array(128).fill(-1);
for (const [i, c] of [..."ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"].entries())
  VALUES[c.charCodeAt(0)] = i;
[VALUES[45], VALUES[95]] = [62, 63];

function bytesIn(digits: string): Uint8Array {
  const out = new Uint8Array(Math.ceil((digits.length * 3) / 4));
  let [held, bits, at] = [0, 0, 0];
  for (let i = 0; i < digits.length; i++) {
    const value = VALUES[digits.charCodeAt(i)] ?? -1;
    if (value < 0) continue;
    held = ((held << 6) | value) & 0xffff;
    bits += 6;
    if (bits < 8) continue;
    bits -= 8;
    out[at++] = held >> bits;
  }
  return out.subarray(0, at);
}

function undigited(run: string): string {
  const read = textOf(bytesIn(run));
  if (read !== null) return ` ${read} `;
  // The line after the digits may be a word.
  const last = run.lastIndexOf("\n");
  const less = last < 0 ? null : textOf(bytesIn(run.slice(0, last)));
  if (less !== null) return ` ${less} ${run.slice(last)}`;
  // What an address or a name has before the digits is of the same signs, and puts them out of step.
  return run.replace(/[^/_-]{10,}/g, (part) => {
    const said = textOf(bytesIn(part));
    return said === null ? part : ` ${said} `;
  });
}

// `text` with every run of digits that is text put as that text.
function withoutDigits(text: string): string {
  let out = "";
  let at = 0;
  DIGITS.lastIndex = 0;
  for (let one = DIGITS.exec(text); one !== null; one = DIGITS.exec(text)) {
    let end = DIGITS.lastIndex;
    while (text[end] !== "=") {
      MORE_DIGITS.lastIndex = end;
      if (!MORE_DIGITS.test(text)) break;
      end = MORE_DIGITS.lastIndex;
    }
    while (text[end] === "=") end++;
    const run = text.slice(one.index, end);
    const said = undigited(run);
    if (said !== run) {
      out += text.slice(at, one.index) + said;
      at = end;
    }
    DIGITS.lastIndex = end;
  }
  return at === 0 ? text : out + text.slice(at);
}

// An XML's own names for its words, which its reader puts in their place.
function named(text: string): string {
  const words = new Map<string, string>();
  for (const [, name, double, single] of text.matchAll(ENTITY)) words.set(name!, double ?? single ?? "");
  if (words.size === 0) return text;
  let more = text.length + (1 << 20);
  return text.replace(/&([\w.:-]+);/g, (whole, name: string) => {
    const said = words.get(name);
    if (said === undefined) return whole;
    more -= said.length;
    if (more < 0) throw unreadable("too_large");
    return said;
  });
}

/** `text` with one layer of every way of writing undone. */
function undone(text: string, numbered: Numbered): string {
  // What was written over and over, as a sign of a sign, is undone at once.
  let s = asShown(named(text).replace(/&(?:amp;){2,}/g, "&"))
    .replace(/\\{9,}/g, "\\")
    .replace(/%(?:25){2,}/g, "%");
  if (s.includes("%"))
    s = s
      .replace(PERCENT_WIDE, (_, code: string) => String.fromCharCode(Number.parseInt(code, 16)))
      .replace(PERCENT, (run) => inBytes(run, "%"));
  if (s.includes("\\"))
    s = s.replace(ESCAPE[numbered], (_, long, four, two, number: string | undefined, one: string) => {
      const code = long ?? four ?? two;
      if (code !== undefined) return character(Number.parseInt(code, 16));
      if (number !== undefined) return character(Number.parseInt(number, numbered === "script" ? 8 : 16));
      return ENDS[one] ?? (one === "\r\n" ? "" : one);
    });
  if (s.includes("_x"))
    s = s.replace(NAMED_BY_XML, (_, code: string) => String.fromCharCode(Number.parseInt(code, 16)));
  const quoted = QUOTED.test(s);
  if (quoted) s = s.replace(CODED_LINE, "");
  if (s.includes("=")) s = s.replace(quoted ? FEW_CODES : CODES, (run) => inBytes(run, "="));
  if (FOLDED.test(s)) s = s.replace(/\r?\n[ \t]/g, "");
  return withoutDigits(s);
}

// Tags that end no word of the text they stand in.
const INLINE =
  /^<\/?(?:a|abbr|acronym|b|bdi|bdo|big|cite|code|data|del|dfn|em|font|i|ins|kbd|mark|q|s|samp|small|span|strike|strong|sub|sup|time|tt|u|var|wbr)(?=[\s/>])/i;
const SECTION = /<!\[CDATA\[|\]\]>/g;
const TAG = /<!--|-->|<[a-z/?!][^<>]*>/gi;

// The words of `text` without the tags between them; the innermost first, so that a page in an attribute's value is read.
function* untagged(text: string): Generator<string> {
  let s = text;
  for (let i = 0; i < TAGS_WITHIN && s.includes(">"); i++) {
    const next = s.replace(SECTION, "").replace(TAG, (tag) => (INLINE.test(tag) ? "" : " "));
    if (next === s) return;
    yield next;
    s = next;
  }
}

/** All that `text` may say to whoever reads or decodes it: as it is written, with each layer of writing undone, and each
 *  of those without its tags. It refuses where a part of it can't be told: a file of its own that is no text, or writing
 *  within writing past what is undone. A web page's text is told with its references undone from the first. */
export function* sayings(text: string, numbered: Numbered = "script"): Generator<string> {
  let s = numbered === "style" ? asShown(text) : text;
  for (let i = 0; i <= WITHIN; i++) {
    yield s;
    if (ANY_CODES.test(s) && !QUOTED.test(s))
      yield s.replace(CODED_LINE, "").replace(FEW_CODES, (run) => inBytes(run, "="));
    yield* untagged(s);
    const next = undone(s, numbered);
    if (next === s) {
      if (ADDRESSED.test(s)) throw unproven("part_unread");
      return;
    }
    s = next;
  }
  throw unproven("part_unread");
}
