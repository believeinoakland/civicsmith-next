// The files that stand in a text: at an address of their own (`data:`), as base64 or hexadecimal digits, or in one of
// the older ways of writing bytes as characters; and, in markup, a page within a page, macros and scripts. A text is
// gone over as characters and not as its format has it, so what stands in an attribute, a style, a script or a comment
// is found alike. Nothing is unpacked: a stretch's first bytes are decoded, by which `kinds.ts` tells what it is.

import type { Extent } from "@civicsmith/found-passages";
import type { ActivePart, DocumentFormat, Unread } from "../../contract.ts";
import { decodeAddress, decodeReferences } from "../html/entities.ts";
import { attributesOf } from "../html/names.ts";
import { stating } from "../units.ts";
import {
  areBytes,
  beginsFile,
  hasSentence,
  type Judged,
  judged,
  LARGE,
  LEAST,
  MIGHT,
  PAGE,
  PICTURE,
  SAID,
  showsWords,
} from "./kinds.ts";
import { isEncoded, SEAL } from "./mail.ts";

/** More digits soon after a stretch, but none after one that a writer cut off with dots, and no rule of one mark. */
const MORE = /^(?!\.\.|…|\\u2026|&hellip;)[^]*?(?!([-_/+])\1{7})[a-z0-9+/_-]{40}/i;
/** What of a stretch is looked at to tell what it is, and what is kept in hand so that it and its length are: more than
 * the longest thing a camera writes before its photo's sides. */
const BEGINS = 4096;
const HEADER = 1024;
/** What is looked at of an address that stands in the beginning of another, so that many of them cost no more than one. */
const WITHIN = 256;
const AHEAD = 131_072;
const BATCH = 262_144;
/** What before a place says something of it. */
const BEHIND = 128;

/** The most given at once; those after them are found by going over the text again. */
const MOST = 50_000;
/** The most that is told of one text, so that going over it again costs no more than so many times its size: that there
 * may be more is told after them. */
const ALL = 200_000;

// ---- what is looked for ----

const hex = (c: string): string => c.charCodeAt(0).toString(16);
/** A character of an address, or a reference to it. A browser lets go of tabs and line breaks anywhere in an address. */
const letter = (c: string): string =>
  `(?:${c}|&#0*(?:${c.charCodeAt(0)}|${c.toUpperCase().charCodeAt(0)});?|&#x0*(?:${hex(c)}|${hex(c.toUpperCase())});?)`;
const spelling = (word: string): string =>
  [...word].map(letter).join("(?:[\\t\\n\\r]|&Tab;|&NewLine;|&#(?:9|10|13|x0*[9ad]);?)*");
const COLON = "(?:[\\t\\n\\r])*(?::|&colon;|&#0*58;?|&#x0*3a;?|\\\\u003a|\\\\x3a)";
const DATA = `(?<![\\w-])(?<data>${spelling("data")}${COLON})`;
const COMMA = /,|&comma;|&#0*44;?|&#x0*2c;?|\\u002c|\\x2c/i;

const TAG = "<(?<tag>[a-z][\\w.:-]{0,127})";
const KEY = '"(?<key>[^"\\\\\\n]{1,64})"\\s*:';
/** The two digits of base64 that a program may write by number: in a string, once or in a string within a string, in
 * markup and in an address. */
const PLUS = "(?:\\\\{1,8}u002b|&(?:amp;){0,2}#(?:x0*2b|0*43);|%(?:25){0,2}2b)";
const SLASH = "(?:\\\\{1,8}(?:/|u002f)|&(?:amp;){0,2}#(?:x0*2f|0*47);|%(?:25){0,2}2f)";
const RUN = `(?<run>(?:[a-z0-9+/_-]|${PLUS}|${SLASH}){40})`;
/** A line's end, as each format writes one. */
const LINE_END = "\\\\{1,8}(?:[nrt]|u000[ad]|\\r?\\n)|&#(?:0*1[03]|x0*[ad]);";
/** A page within a page, as its element has it, where the attribute may follow another's mark with nothing between, or as
 * a program writes it. */
const WITHIN_PAGE = "[\\s\"'/.]srcdoc(?:\\s*=|[\"']\\s*[,:])\\s*(?<page>\\\\?[\"'`]?)";
/** The events of a page and of a drawing that a script is written at, by name: a word of the text and another schema's
 * attribute may begin with the same two letters. */
const EVENTS =
  "abort|activate|after(?:print|scriptexecute)|animation[a-z]+|auxclick|before[a-z]+|begin|blur|bounce|cancel|canplay|" +
  "canplaythrough|change|click|close|command|contextlost|contextmenu|contextrestored|copy|cuechange|cut|dblclick|drag|" +
  "drag(?:end|enter|exit|leave|over|start)|drop|durationchange|emptied|end|ended|error|finish|focus|focusin|focusout|formdata|" +
  "fullscreen(?:change|error)|gesture[a-z]+|gotpointercapture|hashchange|input|invalid|key(?:down|press|up)|languagechange|" +
  "load|loadeddata|loadedmetadata|loadstart|lostpointercapture|message|messageerror|" +
  "mouse(?:down|enter|leave|move|out|over|up|wheel)|offline|online|page(?:hide|reveal|show|swap)|paste|pause|play|playing|" +
  "pointer[a-z]+|popstate|progress|propertychange|ratechange|readystatechange|rejectionhandled|repeat|reset|resize|scroll|" +
  "scroll(?:end|snapchange|snapchanging)|search|securitypolicyviolation|seeked|seeking|select|selectionchange|selectstart|" +
  "show|slotchange|stalled|start|storage|submit|suspend|timeupdate|toggle|touch[a-z]+|transition[a-z]+|" +
  "unhandledrejection|unload|volumechange|waiting|webkit[a-z]+|wheel|zoom";
/** A script at an event, or at an address. */
const HANDLER =
  `(?<handler>[\\s"'/]on(?:${EVENTS})\\s*=|["'=](?:\\s|&(?:Tab|NewLine);|&#x?[0-9a-d]{1,4};?)*${spelling("javascript")}${COLON}|` +
  "presentation:action\\s*=\\s*[\"']execute[\"'])";
const MACRO = "(?<macro>editdata\\.mso|vbaProject\\.bin)[\"']";
const OFFICE =
  "mimetype\\s*=\\s*[\"']application/(?:x-)?vnd\\.(?:oasis\\.opendocument|sun\\.xml)\\.(?<office>[\\w.-]+)";
/** The first two lines of a file printed for whoever mends programs, each after how many bytes stand before it: `xxd`,
 * `hexdump`, `od` and others write one so. */
const DUMP =
  "(?<![^\\n])0{4,16}:?[ \\t]+(?:[0-9a-f]{2,8}(?:[ \\t-]{1,3}|(?=\\r?\\n))){8}[^\\n]{0,160}\\n0{2,14}[12]0:?[ \\t]";
const NEW_LINE = "(?:\\r?\\n|\\\\r\\\\n|\\\\n)";
/** A binary file in a patch of Git's: how many bytes it or what changed in it has, and where that takes few lines, as of
 * a file that is deleted, how many the one before it has. */
const PATCH =
  `GIT binary patch${NEW_LINE}(?:literal|delta) \\d{1,12}` +
  `(?:(?:${NEW_LINE}[^\\r\\n\\\\]{1,99}){0,8}${NEW_LINE}{2}(?:literal|delta) \\d{1,12})?`;
/** Bytes written as characters before base64 was, at a line's beginning, one that is quoted or stands in a string too;
 * and what stands between the marks of a key, a certificate or an encrypted message. */
const PACKED =
  "(?<packed>begin(?<=(?:^|[\\n>\"'`|;]|\\\\[nr])[ \\t]{0,8}begin)(?: [0-7]{3,4} (?=\\S)|-base64 [0-7]{3,4} )|=ybegin |" +
  `${PATCH}|<~(?=[!-uz]{60})|${DUMP}|` +
  "-----BEGIN [a-z0-9 #]{2,40}-|\\(This file must be converted with BinHex)";
/** What the head of a letter's part says of how it is written, where a program keeps the head as names and values too. */
const WRITTEN =
  "(?<written>content-transfer-encoding\\\\?[\"']?(?:\\s*:|[\\s,\"']{1,16}value[\"']?\\s*:|\\s*,)(?:\\s*\\\\?[\"'])?)";
const SPACES = "(?:\\s|\\\\[nrt]){0,64}";
/** A value of a byte in a list, as a program prints one, with its number before it or not. */
const VALUE = '(?:\\\\?"\\d{1,9}\\\\?"\\s*:\\s*)?(?:0x[0-9a-f]{1,2}|-?\\d{1,3})(?![\\w.])';
const PAIR = "[0-9a-f]{2}[ :]";
const LISTED = `(?<list>(?<![\\w.%#-])(?:${VALUE}${SPACES}[,;]${SPACES}){16}|(?<![\\w:])(?:${PAIR}){16})`;
/** A byte written by its number, as an address, a string or markup writes one. */
const NUMBERED = "(?:%[0-9a-f]{2}|\\\\{1,2}(?:x|u00)[0-9a-f]{2}|&#(?:x0*[0-9a-f]{2}|0*\\d{2,3});)";
const PLAIN = "(?:[\\w.~!*():;@+$,/?#=[\\]-]|&(?!#))";
const ESCAPED = `(?<escaped>(?:${NUMBERED}${PLAIN}{0,16}){12})`;

const patternOf = (format: DocumentFormat): RegExp => {
  const own = {
    html: [TAG, WITHIN_PAGE, HANDLER],
    xml: [TAG, HANDLER, MACRO, OFFICE],
    json: [KEY],
  }[format as string];
  return new RegExp([DATA, LISTED, ...(own ?? []), PACKED, WRITTEN, RUN, ESCAPED].join("|"), "gi");
};

// ---- a stretch of base64 ----

/** Digits, however each is written. */
const DIGITS = new RegExp(`(?:[A-Za-z0-9+/_-]+|${PLUS}|${SLASH})+`, "iy");
const [PLUSES, SLASHES] = [new RegExp(PLUS, "gi"), new RegExp(SLASH, "gi")];
const plainDigits = (text: string): string =>
  /[\\&%]/.test(text) ? text.replace(PLUSES, "+").replace(SLASHES, "/") : text;
/** What a program writes between two strings that it joins. */
const JOINED = "\\\\?[\"'`]\\s*[+.&]\\s*(?:_\\s*)?b?\\\\?[\"'`]";
/** What may stand between two lines of one stretch, as each format writes a line's end, and what a line begins with that
 * is quoted or stands in a remark. An empty line ends it. */
const BREAK = new RegExp(
  `(?![ \\t\\r]*\\n[ \\t\\r]*\\n)(?:\\s|${LINE_END}|<br ?/?>)+(?:(?:>[ \\t]?)+|(?://|[*#])[ \\t]+)?|${JOINED}`,
  "iy",
);

const sticky = (of: RegExp, text: string, at: number): number => {
  of.lastIndex = at;
  return of.exec(text)?.[0].length ?? 0;
};

/** The same within the marks that an address stands between, where a browser drops all white space. */
const SPACE = new RegExp(`(?:\\s|${LINE_END})+|${JOINED}`, "iy");
/** More white space than this is no line's end. */
const GAP = 1024;
/** A line of so many digits is a stretch by itself: nothing breaks its lines there. */
const LINE = Math.ceil((LARGE * 4) / 3);

/** A stretch as far as the text in hand goes: where it ends, how many digits it has and how many its longest line, and
 * whether it goes on past what is in hand. */
type Run = { readonly to: number; readonly digits: number; readonly longest: number; readonly goesOn: boolean };

/** The stretch that goes on at `from`. Lines are of one stretch as a program breaks them, each as long as the one before
 * it but the last, and none after the first beginning as a file does; `marked` is one between an address's marks. */
function runFrom(text: string, from: number, marked: boolean): Run {
  let [digits, longest, before] = [0, 0, 0];
  for (let at = from; ; ) {
    const to = at + sticky(DIGITS, text, at);
    const n = plainDigits(text.slice(at, to)).length;
    digits += n;
    at = to;
    longest = Math.max(longest, n);
    const run = (goesOn: boolean): Run => ({ to: at, digits, longest, goesOn });
    if (at >= text.length) return run(true);
    const gap = sticky(marked ? SPACE : BREAK, text, at);
    if (gap === 0 || gap > GAP) return run(false);
    const next = at + gap;
    if (next >= text.length) return run(true);
    if (!marked) {
      if (n < before || n >= LINE || beginsFile(text, next)) return run(false);
      const line = sticky(DIGITS, text, next);
      // Words after the last line are no line of it.
      if (line < 40) return run(next + line >= text.length);
    }
    before = n;
    at = next;
  }
}

const VALUES = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const VALUE_OF: ReadonlyMap<string, number> = new Map([
  ...Array.from(VALUES, (c, i): [string, number] => [c, i]),
  ["-", 62],
  ["_", 63],
]);

function fromBase64(digits: string): Uint8Array {
  const out = new Uint8Array(Math.floor((digits.length * 3) / 4));
  let [held, bits, n] = [0, 0, 0];
  for (const digit of digits) {
    held = ((held << 6) | (VALUE_OF.get(digit) ?? 0)) & 0xffff;
    bits += 6;
    if (bits < 8) continue;
    bits -= 8;
    out[n++] = (held >> bits) & 255;
  }
  return out;
}
const fromHex = (digits: string): Uint8Array =>
  Uint8Array.from({ length: digits.length >> 1 }, (_, i) => Number.parseInt(digits.slice(i * 2, i * 2 + 2), 16));

const LINE_ENDS = new RegExp(
  `(?=[>/*#])(?<=\\n[ \\t]*)(?:(?:>[ \\t]?)+|(?://|[*#])[ \\t]+)|${JOINED}|<br ?/?>|\\s|${LINE_END}`,
  "gi",
);
/** The digits a text begins with, its line ends aside. */
const digitsOf = (text: string): string =>
  /^[A-Za-z0-9+/_-]*/.exec(plainDigits(text).replace(LINE_ENDS, ""))?.[0] ?? "";

// ---- an address ----

const spelled = (text: string): string =>
  decodeAddress(
    text
      .replace(/\\u([0-9a-f]{4})|\\x([0-9a-f]{2})/gi, (_, four?: string, two?: string) =>
        String.fromCharCode(Number.parseInt(four ?? two ?? "", 16)),
      )
      .replaceAll("\\/", "/"),
  );
/** Whether a page's markup has a script, as an element or at an event of one. */
function hasScript(markup: string): boolean {
  if (/<script\b/i.test(markup)) return true;
  if (!/on[a-z]/i.test(markup)) return false;
  // Where a program writes the page, a mark in it stands behind a backslash.
  const page = markup.replaceAll("\\", "");
  const opens = /<[a-z][^ \t\n\f\r/>]*/gi;
  while (opens.exec(page) !== null)
    for (const { name, to } of attributesOf(page, false, opens.lastIndex)) {
      if (/^on[a-z]+$/.test(name)) return true;
      opens.lastIndex = to;
    }
  return false;
}
const percented = (text: string): string =>
  text.replace(/%([0-9a-f]{2})/gi, (_, two: string) => String.fromCharCode(Number.parseInt(two, 16)));

/** What an address says before its comma: its type, if any, and what else. */
const SAYS = /^data:(?:([\w.+*-]+\/[\w.+*-]+))?((?:;[^,]*)?)$/i;
/** The bytes that a text writes by number, and its other characters as they are. */
const numbered = (text: string): string =>
  text.replace(
    /%([0-9a-f]{2})|\\{1,2}(?:x|u00)([0-9a-f]{2})|&#(?:x0*([0-9a-f]{2})|0*(\d{2,3}));/gi,
    (_, a?: string, b?: string, c?: string, d?: string) =>
      String.fromCharCode(d === undefined ? Number.parseInt(a ?? b ?? c ?? "", 16) : Number(d) & 255),
  );
const bytesOf = (text: string): Uint8Array => Uint8Array.from(text, (c) => c.charCodeAt(0) & 255);
const latinOf = (bytes: Uint8Array): string => {
  let out = "";
  for (let i = 0; i < bytes.length; i += 8192) out += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return out;
};

/** What a program would put in the place of the bytes, or an address that its text ends with. */
const FILLED_IN = /^(?:$|["'`>)\\]|\$\{|\{\{|\{%|<%|%s)/;

// ---- what isn't base64 ----

/** One value of a list, and what follows it. */
const NEXT_VALUE = new RegExp(`(${VALUE})${SPACES}(?:[,;]${SPACES}|(?=[\\])}]))`, "iy");
const NEXT_PAIR = /([0-9a-f]{2})(?:[ :]|(?![\w]))/iy;
/** Whether a list is one of pairs of hexadecimal digits. */
const isPair = (text: string, at: number): boolean => /^[0-9a-f]{2}[ :](?!\s*[,;])/i.test(text.slice(at, at + 80));
const NEXT_PLAIN = new RegExp(`(${NUMBERED})|${PLAIN}+|'(?=[\\w%\\\\])`, "iy");
/** The same in a program's string, which writes by number only what doesn't print. */
const NEXT_IN_STRING = new RegExp(
  `(${NUMBERED})|\\\\{1,2}[0abfnrtv'"\\\\]|[ !#-&(-\\[\\]-~]+|["'](?=[^\\s,;)\\]}]|[^\\n\\\\]{1,16}\\\\{1,2}(?:x|u00))`,
  "iy",
);
/** The bytes that sums of them have, in hexadecimal digits: lines of such a length are a list of sums. */
const SUMS: ReadonlySet<number> = new Set([32, 40, 48, 56, 64, 96, 128]);

const ASCII85 = /[!-uz\s]+/y;
/** A place in a file at the beginning of a line that prints it. */
const PLACE = /([0-9a-f]{4,16}):?[ \t]/iy;
/** What follows the line `begin 644 name`, up to that line's end, and a line of data after it: how many bytes it has, and
 * the digits, each three of them in four. */
const NAMED = /[^\r\n\\]{1,255}?(?=\r?\n|(?:\\r)?\\n)/y;
const DATA_LINE =
  /(?:\r?\n|(?:\\r)?\\n)(?:>[ \t]?)*([!-M]|&(?:lt|gt|amp|quot|#\d{2});|\\["\\])((?:&(?:lt|gt|amp|quot|#\d{2});|\\(?![nr])|[ -[\]-`])+)/y;
const plainly = (text: string): string => decodeReferences(text).replace(/\\(["\\])/g, "$1");

/** Where an address ends, by what stands before it. */
function endOf(before: string): RegExp {
  if (/(?:&quot;|&apos;|&#3[49];)\s*$/.test(before)) return /&(?:quot|apos|#3[49]);|["'\0]/g;
  const mark = before.trimEnd().slice(-1);
  if (mark === '"' || mark === "'" || mark === "`") return new RegExp(`[${mark}\\0]`, "g");
  return mark === "(" ? /[)\0]/g : BARE;
}
const BARE = /[\s"'<>)\]\0]/g;

// ---- the scan ----

type Told = "embedded-file" | "object" | "script-event" | "macros" | "unread";
type Found = Told | "picture";

const activeOf = (kind: Told, part: string): ActivePart => {
  if (kind === "unread") return { kind, part, code: "part-undecodable" };
  if (kind !== "macros") return { kind, part };
  const none = { modules: [], autoRun: [], suspicious: [], events: [] };
  return { kind, part, macros: { parts: [part], ...none, unread: [{ part, code: "macro-not-read" }] } };
};

/** The elements of the office formats whose text is bytes, whatever they are. */
const HOLDS_BYTES = /(?:^|:)(?:binary-?data|bindata|foreigndata)$/i;
/** A script, whatever its schema is called for short, and what OpenDocument binds one to an event by. */
const SCRIPT = /^(?:(?:[\w.-]+:)?script|script:event-listener)$/i;
/** OpenDocument's holder of its own macros, which every program writes, with none of its own in it. */
const HOLDS_NO_SCRIPT = /^[^<>]*(?:\/>|>\s*(?:<\/|<ooo:librar))/i;

/** What stands between two places whose stretches are never one. */
export const APART = "\n\0\n";

/** Goes over a text given a stretch at a time, each with its place, of which `partOf` makes the name of a thing found
 * there: `past` is how far into its stretch it stands, and `holder` the element or the name it stands in. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
export class Files<P> {
  readonly found: { readonly kind: Found; readonly place: P; readonly past: number; readonly holder: string | null }[] =
    [];
  /** Whether there are more than are given at once. */
  full = false;
  private readonly format: DocumentFormat;
  private readonly pattern: RegExp;
  private skip: number;
  private text = "";
  private from = 0;
  private readonly places: { at: number; readonly place: P; before: number }[] = [];
  private holder: string | null = null;
  private inRun: "lines" | "marked" | "list" | "escaped" | null = null;
  private ofMacros = false;
  private acts = false;
  private documents = 0;
  /** What a head or a mark says of the digits that follow it before `to`: what they are from so many bytes on, and where
   * that is told, null for where they stand. */
  private coded: {
    to: number;
    readonly from: number;
    readonly kind: "embedded-file" | "unread";
    at: number | null;
  } | null = null;
  /** Where the last stretch ends that is written by number. */
  private escapedTo = 0;
  /** The first comma not before the address last looked at, for many of them before one. */
  private comma: { readonly from: number; readonly at: number; readonly length: number } | null = null;
  /** Whether as many were told as are told of one text. */
  private ended = false;
  private readonly given: number;
  /** Where the beginning ends of the address last judged that is written as it reads. */
  private judgedTo = 0;
  /** Where an address last looked at ends, for each mark that ends one: those within a long address end where it does. */
  private readonly endings = new Map<string, { readonly from: number; readonly at: number }>();
  /** `skip` is how many were given before. */
  constructor(format: DocumentFormat, skip = 0) {
    this.format = format;
    this.skip = skip;
    this.given = skip;
    this.pattern = patternOf(format);
  }

  take(text: string, place: P): void {
    this.places.push({ at: this.text.length, place, before: 0 });
    this.text += text;
    if (this.text.length >= BATCH) this.over(false);
  }
  end(): void {
    this.over(true);
    this.coded = null;
    this.inRun = null;
  }

  /** Tells one, given what holds it. */
  tell(kind: Found, place: P, past: number, holder: string | null): void {
    if (this.ended) return;
    if (this.skip > 0) this.skip--;
    else if (this.given + this.found.length >= ALL) {
      this.ended = true;
      this.found.push({ kind: "unread", place, past, holder: null });
    } else if (this.found.length === MOST) this.full = true;
    else this.found.push({ kind, place, past, holder });
  }
  private tellAt(kind: Found, at: number): void {
    // Where it stands, among as many places as a stretch in hand has lines.
    let [low, high] = [0, this.places.length - 1];
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if ((this.places[middle]?.at ?? 0) <= at) low = middle;
      else high = middle - 1;
    }
    const of = this.places[low];
    if (of !== undefined) this.tell(kind, of.place, at - of.at + of.before, this.holder);
  }

  private over(last: boolean): void {
    const { text, pattern } = this;
    this.isLast = last;
    this.endings.clear();
    this.judgedTo = 0;
    this.comma = null;
    const limit = last ? text.length : text.length - AHEAD;
    let i = this.from;
    if (this.inRun === "list") i = this.listed(i, 0).to;
    else if (this.inRun === "escaped") i = this.byNumber(i, 0).to;
    else if (this.inRun !== null) i = this.past(i, this.inRun === "marked").to;
    while (i < limit && !this.full && !this.ended) {
      pattern.lastIndex = i;
      const token = pattern.exec(text);
      if (token === null || token.index >= limit) break;
      i = this.at(token);
    }
    // What is kept begins a little before what is still to be gone over, for what stands before it.
    const next = Math.max(limit, i);
    const cut = Math.max(0, next - BEHIND);
    this.text = text.slice(cut);
    this.from = next - cut;
    this.escapedTo -= cut;
    if (this.coded !== null) {
      this.coded.to -= cut;
      if (this.coded.at !== null) this.coded.at = Math.max(0, this.coded.at - cut);
    }
    for (const place of this.places) {
      if (place.at < cut) place.before += cut - place.at;
      place.at = Math.max(0, place.at - cut);
    }
    const first = this.places.findLastIndex((p) => p.at === 0);
    if (first > 0) this.places.splice(0, first);
  }

  /** Goes past a stretch of base64 from `at`. */
  private past(at: number, marked: boolean): Run {
    const run = runFrom(this.text, at, marked);
    this.inRun = run.goesOn ? (marked ? "marked" : "lines") : null;
    return run;
  }

  /** Takes what was met, and says where to go on. */
  private at(token: RegExpExecArray): number {
    const { index } = token;
    const { data, tag, key, run, page, handler, macro, office, packed, written, list, escaped } = token.groups ?? {};
    const after = index + token[0].length;
    if (tag !== undefined) this.tagged(tag, index, after);
    else if (key !== undefined) this.holder = key;
    else if (data !== undefined) return this.address(index, after);
    else if (page !== undefined) return this.page(index, after, page);
    else if (handler !== undefined) this.act(index);
    else if (macro !== undefined) this.ofMacros = true;
    else if (packed !== undefined) return this.packed(packed.toLowerCase(), index, after);
    else if (written !== undefined) this.written(index, after);
    else if (list !== undefined) return this.list(index);
    else if (escaped !== undefined) return this.escaped(index);
    else if (office !== undefined) {
      // The first is what the file itself is. A chart or a formula is a drawing, whose words are among the text.
      if (this.documents++ > 0 && !/^(?:chart|formula|math)/.test(office)) this.tellAt("object", index);
    } else if (run !== undefined) return this.run(index);
    return after;
  }

  private tagged(tag: string, at: number, after: number): void {
    this.holder = this.format === "html" ? tag.toLowerCase() : tag;
    if (/(?:^|:)(?:part|bindata)$/i.test(tag)) this.ofMacros = false;
    if (
      SCRIPT.test(tag) &&
      !(/^office:script$/i.test(tag) && HOLDS_NO_SCRIPT.test(this.text.slice(after, after + HEADER)))
    )
      this.act(at);
    if (this.format === "xml" && /^ooo:module$/i.test(tag)) this.tellAt("macros", at);
  }
  /** That a page or a drawing has a program is told once. */
  private act(at: number): void {
    if (!this.acts) this.tellAt("script-event", at);
    this.acts = true;
  }

  /** A page written into another's attribute: told where it has words, or is too long to be gone over for them. */
  private page(at: number, from: number, mark: string): number {
    const end = this.endFrom(from, mark);
    const to = Math.min(end, from + (from < this.judgedTo ? WITHIN : PAGE));
    this.judgedTo = Math.max(this.judgedTo, to);
    const markup = spelled(this.text.slice(from, to));
    if (hasScript(markup)) this.act(at);
    if (to === end && !showsWords(markup)) return from;
    this.tellAt("embedded-file", at);
    return end;
  }

  /** Where the address ends whose words begin at `from`, as far as the text in hand goes. */
  private endFrom(from: number, before: string): number {
    const end = endOf(before);
    const last = this.endings.get(end.source);
    if (last !== undefined && last.from <= from && from <= last.at) return last.at;
    end.lastIndex = from;
    const at = end.exec(this.text)?.index ?? this.text.length;
    this.endings.set(end.source, { from, at });
    return at;
  }

  /** Tells what was judged so and has so many bytes, and a picture. A web page's are stated with its words, by its
   * reader. */
  private judge(is: Judged, size: number, at: number): boolean {
    const isTold = size >= is.from;
    if (isTold) this.tellAt(is.kind, at);
    if (is.picture && this.format !== "html") this.tellAt("picture", at);
    return isTold;
  }
  /** Tells that a file wasn't read whose first piece ends before `to` and is known, or shows a picture of a page: fewer
   * bytes than any such file has, with more digits soon after them. */
  private breaksOff(is: Judged, size: number, at: number, to: number): boolean {
    const isPiece =
      is.known &&
      size < LEAST &&
      (is.from === LEAST || (is.picture && is.from <= PICTURE)) &&
      MORE.test(this.text.slice(to, to + 512));
    if (isPiece) this.tellAt("unread", at);
    return isPiece;
  }
  /** Looks for a file in a text that is itself encoded and isn't told, `whole` being whether all of it is in hand. */
  private within(bytes: Uint8Array, whole: boolean, at: number): void {
    if (bytes.length < LEAST) return;
    const files = new Files<null>("html");
    files.take(latinOf(bytes), null);
    files.end();
    const kind = files.found.find((one) => one.kind === "embedded-file" || one.kind === "unread")?.kind;
    if (kind !== undefined || !whole) this.tellAt(kind ?? "unread", at);
  }

  /** The first comma from `from`, if an address has one that near. */
  private commaFrom(from: number): { readonly at: number; readonly length: number } | null {
    if (this.comma === null || this.comma.from > from || this.comma.at < from) {
      const found = COMMA.exec(this.text.slice(from, from + 2 * HEADER));
      this.comma = { from, at: found === null ? from + HEADER : from + found.index, length: found?.[0].length ?? 0 };
    }
    const { at, length } = this.comma;
    return length === 0 || at >= from + HEADER ? null : { at, length };
  }

  private address(at: number, colon: number): number {
    const { text } = this;
    const comma = this.commaFrom(colon);
    if (comma === null) return colon;
    const says = SAYS.exec(`data:${spelled(text.slice(colon, comma.at)).replace(/\s/g, "")}`);
    if (says === null) return colon;
    const from = comma.at + comma.length;
    const type = says[1] ?? "text/plain";
    const before = text.slice(Math.max(0, at - BEHIND), at);
    const inPage = this.format === "html";
    if (/;base64$/i.test(says[2] ?? "")) {
      if (FILLED_IN.test(spelled(text.slice(from, from + 64)).trimStart())) return from;
      const run = this.past(from, /(?:["'`]|&(?:quot|apos|#3[49]);)\s*$/.test(before));
      // Its digits may be written by number themselves.
      const isNumbered = /[&%\\]/.test(text.charAt(run.to));
      if (isNumbered) this.escapedTo = Math.max(this.escapedTo, this.endFrom(from, before));
      const first = text.slice(from, isNumbered ? from + BEGINS : Math.min(run.to, from + BEGINS));
      const digits = digitsOf(percented(spelled(/^[^<>]*/.exec(first)?.[0] ?? "")));
      const more = () => fromBase64(digitsOf(percented(text.slice(from, run.to))));
      const is = judged(fromBase64(digits), type, inPage, more);
      const size = Math.max(run.digits, digits.length) * 0.75;
      if (this.breaksOff(is, size, at, run.to)) return run.to;
      if (!this.judge(is, size, at) && is.text) this.within(more(), !run.goesOn, at);
      return run.to;
    }
    const end = this.endFrom(from, before);
    const begin = Math.min(end, from + (from < this.judgedTo ? WITHIN : BEGINS));
    this.judgedTo = Math.max(this.judgedTo, begin);
    const begins = spelled(text.slice(from, begin)).trimStart();
    if (FILLED_IN.test(begins)) return from;
    const bytes = bytesOf(percented(begins));
    const is = judged(bytes, type, inPage, () =>
      bytesOf(percented(spelled(text.slice(from, Math.min(end, from + 3 * PAGE))))),
    );
    // What stands in one that is told is told with it.
    if (this.judge(is, ((end - from) * bytes.length) / Math.max(1, begin - from), at)) return end;
    // Another may stand in what is written as it reads.
    this.escapedTo = Math.max(this.escapedTo, end);
    return from;
  }

  private run(start: number): number {
    const { text } = this;
    // What stands before the digits may end in a letter or a digit of its own: a database's mark of hexadecimal ones, a
    // string's of a line's end, and a byte that an address or a string writes by number.
    const near = text.slice(start, start + 64);
    const mark =
      /^0?x(?=[0-9a-f]{38})/i.exec(near) ??
      (text[start - 1] === "\\"
        ? /^(?:u00|x)[0-9a-f]{2}|^[nrt]/i
        : text[start - 1] === "%"
          ? /^[0-9a-f]{2}/
          : null
      )?.exec(near);
    const at = start + (mark?.[0].length ?? 0);
    const { to, digits: length, longest, goesOn } = this.past(at, false);
    if (this.ofMacros) {
      this.ofMacros = false;
      this.tellAt("macros", start);
      return to;
    }
    const first = digitsOf(text.slice(at, Math.min(to, at + BEGINS)));
    // Its first line may be a short one, after a name, as a calendar's is.
    const led = /(?<![A-Za-z0-9+/])([A-Za-z0-9+/]{4,39})(?:\s|\\[nrt]|&#(?:10|13|x[ad]);)+$/i.exec(
      text.slice(Math.max(0, start - BEHIND), start),
    );
    // A sum, a key or a name: shorter than any bound, and beginning as no file does.
    if (
      length + (led?.[1]?.length ?? 0) < LEAST &&
      (this.coded === null || start > this.coded.to) &&
      !HOLDS_BYTES.test(this.holder ?? "") &&
      !beginsFile(text, at) &&
      (led === null || !beginsFile(`${led[1]}${first}`, 0))
    )
      return to;
    const isHex = /^[0-9a-f]+$/i.test(first);
    const all = () => digitsOf(text.slice(at, to));
    const inPage = this.format === "html";
    const of = (bytes: Uint8Array, size: number, more: () => Uint8Array) => ({
      is: judged(bytes, null, inPage, more),
      size,
      more,
    });
    const ways = [
      of(fromBase64(first), length * 0.75, () => fromBase64(all())),
      ...(led === null
        ? []
        : [of(fromBase64(`${led[1]}${first}`), length * 0.75, () => fromBase64(`${led[1]}${all()}`))]),
      ...(isHex ? [of(fromHex(first), length / 2, () => fromHex(all()))] : []),
    ];
    const way = ways.find(({ is }) => is.known) ?? ways.find(({ is }) => is.text) ?? ways[0];
    if (way === undefined) return to;
    const { is, size } = way;
    const { coded } = this;
    if (!is.known) {
      if (coded !== null && start <= coded.to && size >= Math.min(coded.from, 96)) {
        this.coded = null;
        if (size >= coded.from) this.tellAt(coded.kind, coded.at ?? start);
        return to;
      }
      if (HOLDS_BYTES.test(this.holder ?? "")) {
        this.tellAt("embedded-file", start);
        return to;
      }
    } else if (size >= 96) this.coded = null;
    if (this.breaksOff(is, size, start, to)) return to;
    if (is.kind === "unread") {
      // Lines of few kinds of digit are a list, of sums or of what a laboratory read, and each stands by itself.
      const isMixed = /[g-z]/.test(first) && /[G-Z]/.test(first) && /\d/.test(first);
      const isBase32 = /^[A-Z2-7]+$/.test(first) && /[2-7]/.test(first);
      const share = isHex ? 0.5 : isBase32 ? 0.625 : 0.75;
      const isWhole = isMixed || isBase32 || (isHex && !SUMS.has(longest));
      this.judge(is, (isWhole ? length : longest) * share, start);
      return to;
    }
    if (!this.judge(is, size, start) && is.text) this.within(way.more(), !goesOn, start);
    return to;
  }

  /** Remembers what the head of a letter's part says of the digits after it. */
  private written(index: number, after: number): void {
    const { text } = this;
    if (!isEncoded(text.slice(after, after + WITHIN))) return;
    // A signature is as long as it is, and holds nothing. The rest of the head stands between two empty lines.
    const EMPTY = /(?:\r?\n|(?:\\r)?\\n)[> \t]*(?:\r?\n|(?:\\r)?\\n)/;
    const head =
      (text
        .slice(Math.max(0, index - HEADER), index)
        .split(EMPTY)
        .at(-1) ?? "") + (text.slice(after, after + HEADER).split(EMPTY)[0] ?? "");
    const type = /content-type\s*:\s*([\w.+/-]+)/i.exec(head)?.[1] ?? "";
    if (!SEAL.test(type)) this.coded = { to: after + BEGINS, from: 96, kind: "embedded-file", at: null };
  }

  /** What was written as characters before base64 was, where the data stands after its first line; and what follows a mark
   * of a key's. */
  private packed(mark: string, index: number, after: number): number {
    const { text } = this;
    const to = after + BEGINS;
    if (mark.startsWith("-----")) {
      this.coded = /^-----begin (?:pgp message|pkcs ?#?7|cms)-/.test(mark)
        ? { to, from: LEAST, kind: "embedded-file", at: index }
        : { to, from: LARGE, kind: "unread", at: null };
      return after;
    }
    if (mark.startsWith("git")) {
      // `literal` is a whole file, `delta` what changed in one.
      const large = Array.from(mark.matchAll(/(literal|delta) (\d+)/g)).filter(([, , size]) => Number(size) >= LEAST);
      if (large.length > 0) this.tellAt(large.some(([, how]) => how === "literal") ? "embedded-file" : "unread", index);
      return after;
    }
    if (mark === "<~") {
      const size = sticky(ASCII85, text, after);
      if (size >= SAID) this.tellAt("unread", index);
      return after + size;
    }
    if (mark.startsWith("0")) return this.dumped(index);
    if (mark.startsWith("begin-")) {
      this.coded = { to, from: LEAST, kind: "embedded-file", at: index };
      return after;
    }
    if (mark.startsWith("begin")) {
      NAMED.lastIndex = after;
      if (NAMED.exec(text) === null) return after;
      let [end, size] = [NAMED.lastIndex, 0];
      for (;;) {
        DATA_LINE.lastIndex = end;
        const line = DATA_LINE.exec(text);
        if (line === null) break;
        const bytes = plainly(line[1] ?? "").charCodeAt(0) - 32;
        const digits = Math.ceil(bytes / 3) * 4;
        const is = plainly(line[2] ?? "").length;
        if (is < digits * 0.75 || is > digits + 4) break;
        size += bytes;
        end = DATA_LINE.lastIndex;
      }
      if (size < LEAST) return after;
      this.tellAt("embedded-file", index);
      return end;
    }
    const near = text.slice(after, after + BEGINS);
    const isFile = mark.startsWith("=y")
      ? Number(/^[^\r\n]{0,255}?\bsize=(\d{1,15})/.exec(near)?.[1] ?? 0) >= LEAST &&
        /^[^\r\n]*\r?\n(?:=ypart[^\n]*\n)?[^\n]{100}/.test(near)
      : /^[^:]{0,64}:(?:\s|\\[nr])*(?:(?:[!-[\]-r]|\\"){40,80}(?:\s|\\[nr])+){5}/.test(near);
    if (isFile) this.tellAt("embedded-file", index);
    return after;
  }

  /** Goes past a file printed by lines of sixteen bytes, each after its place in the file. */
  private dumped(index: number): number {
    const { text } = this;
    let [to, lines, before, base] = [index, 0, 0, 16];
    for (; ; lines++) {
      PLACE.lastIndex = to;
      const digits = PLACE.exec(text)?.[1];
      if (digits === undefined) break;
      if (lines === 1 && /20$/.test(digits)) base = 8;
      const place = Number.parseInt(digits, base);
      // Lines that say what the one before them does are left out, with a star in their place.
      if (
        lines > 0 &&
        place !== before + 16 &&
        !(place > before && /\n\*\r?\n$/.test(text.slice(Math.max(0, to - 4), to)))
      )
        break;
      before = place;
      const end = text.indexOf("\n", to);
      if (end < 0) {
        to = text.length;
        break;
      }
      to = text.startsWith("*", end + 1) ? text.indexOf("\n", end + 1) + 1 || text.length : end + 1;
    }
    if (before >= SAID) this.tellAt("unread", index);
    return Math.max(to, index + 1);
  }

  /** Goes past a list of bytes from `at`, and gives the first `most` of them. */
  private listed(at: number, most: number): { readonly to: number; readonly size: number; readonly first: number[] } {
    const isPairs = this.pairs ?? isPair(this.text, at);
    const one = isPairs ? NEXT_PAIR : NEXT_VALUE;
    const first: number[] = [];
    let [to, size] = [at, 0];
    for (;;) {
      one.lastIndex = to;
      const found = one.exec(this.text);
      if (found === null) break;
      const digits = (found[1] ?? "").replace(/^.*:\s*/, "");
      const value = isPairs ? Number.parseInt(digits, 16) : Number(digits);
      if (!(value >= -128 && value < 256)) break;
      if (size++ < most) first.push(value & 255);
      to = one.lastIndex;
    }
    // One that reaches so near the end of what is in hand may go on after it.
    this.inRun = to > this.text.length - HEADER && !this.isLast ? "list" : null;
    this.pairs = this.inRun === null ? null : isPairs;
    return { to, size, first };
  }
  private pairs: boolean | null = null;
  private isLast = false;
  private list(at: number): number {
    const { to, size, first } = this.listed(at, BEGINS);
    const bytes = Uint8Array.from(first);
    // Pairs of digits alone are an amount each.
    const isPairs = isPair(this.text, at);
    const is = judged(bytes, null, this.format === "html");
    if ((!isPairs || /[a-f]/i.test(this.text.slice(at, Math.min(to, at + BEGINS)))) && areBytes(bytes, is.known))
      this.judge(is, size, at);
    return Math.max(to, at + 1);
  }

  /** Goes past what is written by number from `at`, and says how many bytes it has and how many of them are so written. */
  private byNumber(
    at: number,
    most: number,
  ): { readonly to: number; readonly size: number; readonly by: number; readonly begins: string } {
    let [to, size, by] = [at, 0, 0];
    const next = this.text[at] === "\\" ? NEXT_IN_STRING : NEXT_PLAIN;
    for (;;) {
      next.lastIndex = to;
      const found = next.exec(this.text);
      if (found === null) break;
      if (found[1] !== undefined) by++;
      size += found[1] === undefined ? found[0].length : 1;
      to = next.lastIndex;
    }
    this.inRun = to > this.text.length - HEADER && !this.isLast ? "escaped" : null;
    return { to, size, by, begins: numbered(this.text.slice(at, Math.min(to, at + most))) };
  }
  private escaped(at: number): number {
    if (at < this.escapedTo) return at + 1;
    const { to, size, by, begins } = this.byNumber(at, BEGINS);
    this.escapedTo = to;
    const is = judged(bytesOf(begins), null, this.format === "html");
    // An address writes what is no letter so, and a program what would end its string: that hides no words but a space's.
    const isHidden =
      by >= size * 0.5 ||
      (this.text[at] === "%" && by >= size * 0.05 && (!is.text || hasSentence(numbered(this.text.slice(at, to)))));
    const from = is.known ? is.from : Math.max(is.from, MIGHT);
    if ((is.known || isHidden) && this.judge({ ...is, from }, size, at)) return to;
    this.inRun = null;
    return at + 1;
  }
}

/** The active parts found, each named by its place and what holds it. */
export const partsFound = <P>(
  { found }: Files<P>,
  nameOf: (place: P, past: number) => string | null,
): readonly ActivePart[] =>
  found.flatMap(({ kind, place, past, holder }) => {
    if (kind === "picture") return [];
    const name = nameOf(place, past);
    return activeOf(kind, name === null ? (holder ?? "") : holder === null ? name : `${name} (${holder})`);
  });

/** The pictures found, whose words nobody read, as many of one place as follow each other together. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export function picturesFound<P>({ found }: Files<P>, extentOf: (place: P) => Extent): readonly Unread[] {
  const all: { readonly at: Extent; count: number }[] = [];
  for (const { kind, place } of found) {
    if (kind !== "picture") continue;
    const at = extentOf(place);
    const last = all.at(-1);
    if (last !== undefined && last.at.ref === at.ref) last.count++;
    else all.push({ at, count: 1 });
  }
  return stating(
    "picture-unread",
    true,
    all.map(({ at, count }) => ({ at, count: count > 1 ? count : null })),
  );
}

/** Whether an address holds a file of its own. */
export function holdsFile(address: string): boolean {
  if (!/^[\s\p{Cc}]*d[\t\n\r]*a[\t\n\r]*t[\t\n\r]*a[\t\n\r]*:/iu.test(address)) return false;
  const files = new Files<null>("text");
  files.take(`"${address.trim()}"`, null);
  files.end();
  return files.found.some(({ kind }) => kind !== "picture");
}
