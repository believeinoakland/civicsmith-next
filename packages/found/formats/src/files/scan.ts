// The files that stand in a text: at an address of their own (`data:`), as base64 or hexadecimal digits, or in one of
// the older ways of writing bytes as characters; and, in markup, a page within a page, macros and scripts. A text is
// gone over as characters and not as its format has it, so what stands in an attribute, a style, a script or a comment
// is found alike. Nothing is unpacked: a stretch's first bytes are decoded, by which `kinds.ts` tells what it is.

import type { Extent } from "@civicsmith/found-passages";
import type { ActivePart, DocumentFormat, Unread } from "../../contract.ts";
import { decodeAddress } from "../html/entities.ts";
import { stating } from "../units.ts";
import { beginsFile, type Judged, judged, LARGE } from "./kinds.ts";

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
const RUN = "(?<run>(?:[a-z0-9+/_-]|\\\\/){40})";
const PAGE = "\\ssrcdoc\\s*=\\s*(?<page>[\"']?)";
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
/** Bytes written as characters before base64 was, and what is encrypted or signed as a whole. */
const PACKED =
  "(?<packed>(?<![^\\n])(?:begin [0-7]{3,4} [^\\r\\n]{1,255}\\r?\\n[!-M][ -`]{4,}|begin-base64 [0-7]{3,4} |=ybegin |" +
  "-----BEGIN (?:PGP MESSAGE|PKCS ?#?7|CMS)-|\\(This file must be converted with BinHex))";

const patternOf = (format: DocumentFormat): RegExp => {
  const own = {
    html: [TAG, PAGE, HANDLER],
    xml: [TAG, HANDLER, MACRO, OFFICE],
    json: [KEY],
  }[format as string];
  return new RegExp([DATA, ...(own ?? []), PACKED, RUN].join("|"), "gi");
};

// ---- a stretch of base64 ----

/** Digits, a slash among them as JSON may write it, and what an address writes by number. */
const DIGITS = /(?:[A-Za-z0-9+/_-]+|\\\/|%2[bf])+/iy;
/** What may stand between two lines of one stretch, as each format writes a line's end. An empty line ends it. */
const BREAK = /(?![ \t\r]*\n[ \t\r]*\n)(?:\s|\\[nrt]|&#(?:10|13|x[ad]);)+/iy;

const sticky = (of: RegExp, text: string, at: number): number => {
  of.lastIndex = at;
  return of.exec(text)?.[0].length ?? 0;
};

/** The same within the marks that an address stands between, where a browser drops all white space. */
const SPACE = /(?:\s|\\[nrt]|&#(?:10|13|x[ad]);)+/iy;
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
    const n = sticky(DIGITS, text, at);
    digits += n;
    at += n;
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

const LINE_ENDS = /\s|\\[nrt]|&#(?:10|13|x[ad]);/gi;
/** The digits a text begins with, its line ends aside. */
const digitsOf = (text: string): string =>
  /^[A-Za-z0-9+/_-]*/.exec(text.replaceAll("\\/", "/").replace(LINE_ENDS, ""))?.[0] ?? "";

// ---- an address ----

const spelled = (text: string): string =>
  decodeAddress(
    text
      .replace(/\\u([0-9a-f]{4})|\\x([0-9a-f]{2})/gi, (_, four?: string, two?: string) =>
        String.fromCharCode(Number.parseInt(four ?? two ?? "", 16)),
      )
      .replaceAll("\\/", "/"),
  );
const percented = (text: string): string =>
  text.replace(/%([0-9a-f]{2})/gi, (_, two: string) => String.fromCharCode(Number.parseInt(two, 16)));

/** What an address says before its comma: its type, if any, and what else. */
const SAYS = /^data:(?:([\w.+*-]+\/[\w.+*-]+))?((?:;[^,]*)?)$/i;
/** What a program would put in the place of the bytes, or an address that its text ends with. */
const FILLED_IN = /^(?:$|["'`>)\\]|\$\{|\{\{|\{%|<%|%s)/;
/** Fewer digits than these are the rest of a pattern that addresses are told by, in a program. */
const LEAST = 8;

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
  private inRun: "lines" | "marked" | null = null;
  private ofMacros = false;
  private acts = false;
  private documents = 0;
  /** Where the beginning ends of the address last judged that is written as it reads. */
  private judgedTo = 0;
  /** Where an address last looked at ends, for each mark that ends one: those within a long address end where it does. */
  private readonly endings = new Map<string, { readonly from: number; readonly at: number }>();
  /** `skip` is how many were given before. */
  constructor(format: DocumentFormat, skip = 0) {
    this.format = format;
    this.skip = skip;
    this.pattern = patternOf(format);
  }

  take(text: string, place: P): void {
    this.places.push({ at: this.text.length, place, before: 0 });
    this.text += text;
    if (this.text.length >= BATCH) this.over(false);
  }
  end(): void {
    this.over(true);
  }

  /** Tells one, given what holds it. */
  tell(kind: Found, place: P, past: number, holder: string | null): void {
    if (this.skip > 0) this.skip--;
    else if (this.found.length === MOST) this.full = true;
    else this.found.push({ kind, place, past, holder });
  }
  private tellAt(kind: Found, at: number): void {
    const of = this.places.findLast((p) => p.at <= at) ?? this.places[0];
    if (of !== undefined) this.tell(kind, of.place, at - of.at + of.before, this.holder);
  }

  private over(last: boolean): void {
    const { text, pattern } = this;
    this.endings.clear();
    this.judgedTo = 0;
    const limit = last ? text.length : text.length - AHEAD;
    let i = this.from;
    if (this.inRun !== null) i = this.past(i, this.inRun === "marked").to;
    while (i < limit && !this.full) {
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
    const { data, tag, key, run, page, handler, macro, office, packed } = token.groups ?? {};
    const after = index + token[0].length;
    if (tag !== undefined) this.tagged(tag, index, after);
    else if (key !== undefined) this.holder = key;
    else if (data !== undefined) return this.address(index, after);
    else if (page !== undefined) return this.page(index, after, page);
    else if (handler !== undefined) this.act(index);
    else if (macro !== undefined) this.ofMacros = true;
    else if (packed !== undefined) this.tellAt("embedded-file", index);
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

  /** A page written into another's attribute: told where it has words, or is too long for a frame's own dressing. */
  private page(at: number, from: number, mark: string): number {
    const end = this.endFrom(from, mark);
    const whole = end - from <= BEGINS;
    const words = decodeAddress(this.text.slice(from, Math.min(end, from + BEGINS))).replace(
      /<(style|script)\b[\s\S]*?<\/\1\s*>|<[^>]*>|&\w+;/gi,
      " ",
    );
    if (whole && !/[\p{L}\p{N}]/u.test(words)) return from;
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

  /** Tells a file of so many bytes judged so, and a picture. A web page's are stated with its words, by its reader. */
  private judge(is: Judged, size: number, at: number): boolean {
    const isFile = is === "file" || (typeof is === "object" && size >= is.from);
    if (isFile) this.tellAt("embedded-file", at);
    if (typeof is === "object" && is.picture && this.format !== "html") this.tellAt("picture", at);
    return isFile;
  }

  private address(at: number, colon: number): number {
    const { text } = this;
    const near = text.slice(colon, colon + HEADER);
    const comma = COMMA.exec(near);
    if (comma === null) return colon;
    const says = SAYS.exec(`data:${spelled(near.slice(0, comma.index)).replace(/\s/g, "")}`);
    if (says === null) return colon;
    const from = colon + comma.index + comma[0].length;
    const type = says[1] ?? "text/plain";
    const before = text.slice(Math.max(0, at - BEHIND), at);
    // A program's own map of its lines, for whoever mends it.
    if (/sourceMappingURL\s*=\s*$/.test(before)) return from;
    if (/;base64$/i.test(says[2] ?? "")) {
      const begins = spelled(/^[^"'`<>]*/.exec(text.slice(from, from + BEGINS))?.[0] ?? "").trimStart();
      if (FILLED_IN.test(begins)) return from;
      const digits = digitsOf(percented(begins));
      if (digits.length < LEAST) return from;
      const run = this.past(from, /(?:["'`]|&(?:quot|apos|#3[49]);)\s*$/.test(before));
      const more = () => fromBase64(digitsOf(percented(text.slice(from, run.to))));
      this.judge(judged(fromBase64(digits), type, more), run.digits * 0.75, at);
      return run.to;
    }
    const end = this.endFrom(from, before);
    const begin = Math.min(end, from + (from < this.judgedTo ? WITHIN : BEGINS));
    this.judgedTo = Math.max(this.judgedTo, begin);
    const begins = spelled(text.slice(from, begin)).trimStart();
    if (FILLED_IN.test(begins)) return from;
    const is = judged(
      Uint8Array.from(percented(begins), (c) => c.charCodeAt(0) & 255),
      type,
    );
    // What stands in one that is told is told with it.
    if (this.judge(is, end - from, at)) return end;
    // Another may stand in what is written as it reads.
    return from;
  }

  private run(at: number): number {
    const { text, format } = this;
    const { to, digits: length, longest } = this.past(at, false);
    if (this.ofMacros) {
      this.ofMacros = false;
      this.tellAt("macros", at);
      return to;
    }
    const digits = digitsOf(text.slice(at, Math.min(to, at + BEGINS)));
    // Its first line may be a short one, after a name, as a calendar's is.
    const led = /(?<![A-Za-z0-9+/])([A-Za-z0-9+/]{4,})(?:\s|\\[nrt]|&#(?:10|13|x[ad]);)+$/i.exec(
      text.slice(Math.max(0, at - BEHIND), at),
    );
    const all = () => digitsOf(text.slice(at, to));
    const ways = [
      judged(fromBase64(digits), null, () => fromBase64(all())),
      ...(led === null ? [] : [judged(fromBase64(`${led[1]}${digits}`), null, () => fromBase64(`${led[1]}${all()}`))]),
      ...(/^[0-9a-f]+$/i.test(digits) ? [judged(fromHex(digits), null, () => fromHex(all()))] : []),
    ];
    const is =
      ways.find((way) => way !== "text" && way !== "unknown") ?? ways.find((way) => way === "text") ?? "unknown";
    if (this.judge(is, length * 0.75, at)) return to;
    // What a page keeps for its own program is written so too, and no first bytes tell it.
    if ((is === "text" || is === "unknown") && format !== "html") {
      // Lines of few kinds of digit are a list, of sums or of what a laboratory read, and each stands by itself.
      const isMixed = /[g-z]/.test(digits) && /[G-Z]/.test(digits) && /\d/.test(digits);
      if (HOLDS_BYTES.test(this.holder ?? "") || (is === "text" && length >= 1024)) this.tellAt("embedded-file", at);
      else if ((isMixed ? length : longest) * 0.75 >= LARGE) this.tellAt("unread", at);
    }
    return to;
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
