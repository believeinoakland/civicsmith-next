// The scanner of an office document's parts, which reads what a damaged part still holds. It takes a part in pieces
// that end anywhere and tells a reader what it meets, in order. `src/xml.ts` is the strict one, for a workbook's
// cells, where a part that is not well formed is refused whole: here a stray `<` is text, a tag longer than its limit
// is text, and markup that never closes ends the part, each counted so the reader can say so.
//
// Every character is examined a bounded number of times whatever the input: a comment or a CDATA section is let go as
// it passes, and what is carried from one piece to the next is never longer than a tag may be.

import { readBounds } from "@civicsmith/found-runtime-limits";

const TAG_MAX = readBounds.xml.tag.standard;

/** What a scan tells its reader: an element opened, by its local name, with its attributes and whether it closed
 * itself (no `close` follows one that did); an element closed; and character data, decoded, in runs of any length. */
export interface PartReader {
  open(name: string, attrs: Attributes, empty: boolean): void;
  close(name: string): void;
  text(text: string): void;
}

const isSpace = (c: number): boolean => c === 32 || c === 9 || c === 10 || c === 13;
const isNameStart = (c: number): boolean =>
  (c >= 97 && c <= 122) || (c >= 65 && c <= 90) || c === 95 || c === 58 || c >= 0xc0;

const localOf = (name: string): string => name.slice(name.lastIndexOf(":") + 1);

const NAMED: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
// A numeric reference may lead with any number of zeros; one longer than a tag may be is text, wherever a piece ends.
const REFERENCE = new RegExp(`&(?:#([^;&<\\s]{0,${TAG_MAX}})|([a-zA-Z]+));`, "g");
// A reference a piece's end may have cut: a numeric one, or one of XML's five names.
const UNFINISHED = new RegExp(`^&(?:#[^;&<\\s]{0,${TAG_MAX}}|[a-zA-Z]{0,4})$`);

/** The character a numeric reference names, or null when it names none XML or Unicode has. */
function characterOf(digits: string): string | null {
  const m = /^(?:[xX]0*([0-9A-Fa-f]{1,6})|0*([0-9]{1,7}))$/.exec(digits);
  if (m === null) return null;
  const code = m[1] === undefined ? Number(m[2]) : Number.parseInt(m[1], 16);
  if (code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) return null;
  return String.fromCodePoint(code);
}

/** Text with its references put as the characters they name. A name that is not one of XML's five stays as written;
 * `bad` is called for a numeric reference that names no character. */
function decoded(raw: string, bad: () => void): string {
  if (raw.indexOf("&") < 0) return raw;
  return raw.replace(REFERENCE, (whole, digits: string | undefined, name: string | undefined) => {
    if (digits === undefined) return (name !== undefined && Object.hasOwn(NAMED, name) ? NAMED[name] : null) ?? whole;
    const character = characterOf(digits);
    if (character === null) bad();
    return character ?? whole;
  });
}

/** One tag's attributes, read when first asked for. */
export class Attributes {
  /** The element's name as written, its prefix included. */
  readonly element: string;
  private readonly raw: string;
  private list: { readonly name: string; readonly value: string }[] | null = null;
  constructor(element: string, raw: string) {
    this.element = element;
    this.raw = raw;
  }
  /** Every attribute as written, its value decoded, in order. */
  all(): readonly { readonly name: string; readonly value: string }[] {
    if (this.list !== null) return this.list;
    this.list = [];
    const { raw } = this;
    const n = raw.length;
    let i = 0;
    while (i < n) {
      while (i < n && isSpace(raw.charCodeAt(i))) i++;
      const from = i;
      while (i < n && raw.charCodeAt(i) !== 61 && !isSpace(raw.charCodeAt(i))) i++;
      const name = raw.slice(from, i);
      while (i < n && isSpace(raw.charCodeAt(i))) i++;
      if (raw.charCodeAt(i) !== 61) continue;
      i++;
      while (i < n && isSpace(raw.charCodeAt(i))) i++;
      const quote = raw.charAt(i);
      let end: number;
      if (quote === '"' || quote === "'") {
        i++;
        end = raw.indexOf(quote, i);
        if (end < 0) end = n;
      } else {
        end = i;
        while (end < n && !isSpace(raw.charCodeAt(end))) end++;
      }
      if (name !== "") this.list.push({ name, value: decoded(raw.slice(i, end), () => {}) });
      i = end + (quote === '"' || quote === "'" ? 1 : 0);
    }
    return this.list;
  }
  /** The first attribute of this local name, whatever its prefix, or null. */
  get(local: string): string | null {
    return this.all().find((a) => localOf(a.name) === local)?.value ?? null;
  }
  /** The first attribute of this local name that has a prefix, or null: a relationship's `r:id` beside an `id`. */
  prefixed(local: string): string | null {
    return this.all().find((a) => a.name.includes(":") && localOf(a.name) === local)?.value ?? null;
  }
}

/** The parts of a document that are let go as they pass, and what ends each. */
const PASSED = { comment: "-->", instruction: "?>", declaration: ">", cdata: "]]>" } as const;

/** Reads one part's markup. */
export class Scanner {
  /** Tags longer than `limit.xml.tag`, read as text. */
  tagsOver = 0;
  /** Whether markup opened and never closed; the part was read to where it opened. */
  unterminated = false;
  /** Whether a numeric reference names no character: the part is then not XML. */
  badReference = false;
  private carry = "";
  private passing: keyof typeof PASSED | null = null;
  private readonly reader: PartReader;
  private readonly stopped: () => boolean;
  /** `stopped` is asked before each tag; once true, nothing more is told. */
  constructor(reader: PartReader, stopped: () => boolean = () => false) {
    this.reader = reader;
    this.stopped = stopped;
  }

  private say(raw: string): void {
    if (raw !== "")
      this.reader.text(
        decoded(raw, () => {
          this.badReference = true;
        }),
      );
  }

  /** Takes the next piece of the part; `last` says that it ends there. */
  push(piece: string, last: boolean): void {
    const xml = this.carry === "" ? piece : this.carry + piece;
    this.carry = "";
    const n = xml.length;
    let i = 0;
    while (i < n && !this.stopped()) {
      if (this.passing !== null) {
        const ends = PASSED[this.passing];
        const end = xml.indexOf(ends, i);
        const upTo = end < 0 ? Math.max(i, n - (last ? 0 : ends.length - 1)) : end;
        if (this.passing === "cdata" && upTo > i) this.reader.text(xml.slice(i, upTo));
        if (end < 0) {
          if (!last) this.carry = xml.slice(upTo);
          break;
        }
        this.passing = null;
        i = end + ends.length;
        continue;
      }
      const lt = xml.indexOf("<", i);
      if (lt < 0) {
        // A reference cut by the piece's end waits for the rest of it.
        const and = last ? -1 : xml.lastIndexOf("&");
        const upTo = and >= i && n - and <= TAG_MAX + 2 && UNFINISHED.test(xml.slice(and)) ? and : n;
        this.say(xml.slice(i, upTo));
        this.carry = xml.slice(upTo);
        break;
      }
      this.say(xml.slice(i, lt));
      i = lt;
      // The longest opening, `<![CDATA[`, is 9 characters.
      if (!last && n - lt < 9) {
        this.carry = xml.slice(lt);
        break;
      }
      const passed = this.opensPassed(xml, lt);
      if (passed !== null) {
        this.passing = passed.what;
        i = lt + passed.length;
        continue;
      }
      const closing = xml.charCodeAt(lt + 1) === 47;
      if (!isNameStart(xml.charCodeAt(lt + (closing ? 2 : 1)))) {
        this.reader.text("<");
        i = lt + 1;
        continue;
      }
      const end = tagEnd(xml, lt);
      if (end < 0) {
        if (n - lt > TAG_MAX) {
          this.tagsOver++;
          this.say(xml.slice(lt, lt + TAG_MAX));
          i = lt + TAG_MAX;
          continue;
        }
        if (last) this.unterminated = true;
        else this.carry = xml.slice(lt);
        break;
      }
      this.tag(xml.slice(lt + (closing ? 2 : 1), end), closing);
      i = end + 1;
    }
    if (last && this.passing !== null) this.unterminated = true;
  }

  private opensPassed(xml: string, at: number): { what: keyof typeof PASSED; length: number } | null {
    if (xml.charCodeAt(at + 1) === 63) return { what: "instruction", length: 2 };
    if (xml.charCodeAt(at + 1) !== 33) return null;
    if (xml.startsWith("<!--", at)) return { what: "comment", length: 4 };
    if (xml.startsWith("<![CDATA[", at)) return { what: "cdata", length: 9 };
    return { what: "declaration", length: 2 };
  }

  private tag(inner: string, closing: boolean): void {
    const empty = !closing && inner.endsWith("/");
    const body = empty ? inner.slice(0, -1) : inner;
    let end = 0;
    while (end < body.length && !isSpace(body.charCodeAt(end))) end++;
    const name = body.slice(0, end);
    if (closing) {
      this.reader.close(localOf(name));
      return;
    }
    const raw = body.slice(end);
    if (raw.indexOf("&#") >= 0)
      decoded(raw, () => {
        this.badReference = true;
      });
    this.reader.open(localOf(name), new Attributes(name, raw), empty);
  }
}

// The `>` that ends the tag at `from`, outside quotes and within the tag limit, or -1. Quotes are a value's right after
// its `=` alone: one too many, in a damaged part, would take the words after the tag for the tag's own.
function tagEnd(xml: string, from: number): number {
  const limit = Math.min(xml.length, from + TAG_MAX + 1);
  let quote = 0;
  // Whether nothing but white space stands since a `=`.
  let equals = false;
  for (let i = from + 1; i < limit; i++) {
    const c = xml.charCodeAt(i);
    if (quote !== 0) {
      if (c === quote) quote = 0;
      continue;
    }
    if (c === 62) return i;
    if (equals && (c === 34 || c === 39)) quote = c;
    equals = c === 61 || (equals && isSpace(c));
  }
  return -1;
}

/** Wraps a reader so that content a file writes twice for older programs (`mc:AlternateContent`) is told once: its
 * first branch that holds anything, the producer's own before the others, and no other. */
export function oneBranch(reader: PartReader): PartReader {
  const taken: boolean[] = [];
  // Whether the scan stands in a branch of the innermost such content that has held nothing yet.
  let blank = false;
  const holds = (): void => {
    if (!blank) return;
    blank = false;
    taken[taken.length - 1] = true;
  };
  let skipping: { readonly name: string; depth: number } | null = null;
  return {
    open(name, attrs, empty) {
      if (skipping !== null) {
        if (name === skipping.name && !empty) skipping.depth++;
        return;
      }
      if (name === "AlternateContent" && !empty) {
        holds();
        taken.push(false);
      } else if ((name === "Choice" || name === "Fallback") && taken.length > 0) {
        if (taken[taken.length - 1]) {
          if (!empty) skipping = { name, depth: 1 };
          return;
        }
        blank = !empty;
      } else holds();
      reader.open(name, attrs, empty);
    },
    close(name) {
      if (skipping !== null) {
        if (name === skipping.name && --skipping.depth === 0) skipping = null;
        return;
      }
      if (name === "AlternateContent") taken.pop();
      if (name === "AlternateContent" || name === "Choice" || name === "Fallback") blank = false;
      reader.close(name);
    },
    text(text) {
      if (skipping !== null) return;
      if (blank && /\S/.test(text)) holds();
      reader.text(text);
    },
  };
}
