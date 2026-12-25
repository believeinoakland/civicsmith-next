// The tags and the text of XML and of web pages, from slices cut anywhere. A tag is held until it ends; text, a comment,
// a script or a document type never is.

import { ROW_CHARS_MAX } from "./limits.ts";

/** What meets the markup. `at` counts characters from the text's start: where a tag begins as it opens, and the
 *  character after it as it closes. */
export interface MarkupMeets {
  opened(name: string, attributes: string, at: number): void;
  closed(name: string, at: number): void;
  text(text: string): void;
  /** The name that the document type of an XML text gives. */
  typed?(name: string): void;
}

export type Kind = "xml" | "html";

/** Elements of a page whose content is no markup, and shows nothing in a table. */
const RAW: ReadonlySet<string> = new Set(["script", "style", "textarea", "title", "template"]);
/** Elements of a page that hold nothing and have no end. */
const EMPTY: ReadonlySet<string> = new Set("area base br col embed hr img input link meta source track wbr".split(" "));

/** What is skipped, or taken as it stands, up to its end. */
type Until = { readonly end: string; readonly asText: boolean };

const isLetter = (one: string): boolean => /[\p{L}_:]/u.test(one);
const LOOK_AHEAD = "<![CDATA[".length;
/** How far into a document type its name is looked for. */
const TYPE_NAMED_WITHIN = 4096;
const TYPE_NAME = /^<!doctype\s+([^\s>[]+)(?=[\s>[])/i;
/** The longest a reference such as `&amp;` is written. */
const REFERENCE_MAX = 32;

export class Markup {
  /** Whether the text ended within a tag, a comment or the like, or holds a tag that is none. A page may be read all
   *  the same. */
  broken = false;
  readonly #meets: MarkupMeets;
  readonly #isHtml: boolean;
  /** What is not yet read, and where it begins in the text. */
  #rest = "";
  #base = 0;
  #until: Until | null = null;
  /** Within an XML text's document type: whether among its own declarations, in brackets, and what ends the quotation,
   *  comment or instruction it is in the midst of. */
  #type: { isInner: boolean; until: string | null } | null = null;
  /** The element whose raw content is being passed by. */
  #raw: RegExp | null = null;
  /** Within a tag: how far it was looked through, and in which quote. */
  #looked = 0;
  #quote = "";
  #afterEquals = false;

  constructor(kind: Kind, meets: MarkupMeets) {
    this.#isHtml = kind === "html";
    this.#meets = meets;
  }

  push(slice: string): void {
    this.#rest += slice;
    this.#read(false);
  }

  end(): void {
    this.#read(true);
    if (this.#until !== null || this.#type !== null || this.#rest !== "") this.broken = true;
  }

  #read(last: boolean): void {
    let at = 0;
    while (at < this.#rest.length) {
      const next = this.#step(at, last);
      if (next === at) break;
      at = next;
      // A step that could not finish says so by giving back how far it came as a negative place.
      if (at < 0) {
        at = -at - 1;
        break;
      }
    }
    this.#rest = this.#rest.slice(at);
    this.#base += at;
  }

  /** Reads one thing from a place on, and answers the place after it: the same place where more of the text is needed,
   *  and `-place - 1` where it read up to a place and needs more to go on. */
  #step(at: number, last: boolean): number {
    const rest = this.#rest;
    if (this.#until !== null) return this.#skip(at, this.#until);
    if (this.#raw !== null) return this.#skipRaw(at, this.#raw);
    if (this.#type !== null) return this.#skipType(at, this.#type);
    const open = rest.indexOf("<", at);
    if (open < 0) {
      const reference = last ? -1 : rest.lastIndexOf("&");
      const held = reference >= at && rest.length - reference < REFERENCE_MAX && !rest.includes(";", reference);
      const end = held ? reference : rest.length;
      this.#tell(rest.slice(at, end));
      return held ? -end - 1 : end;
    }
    if (open > at) {
      this.#tell(rest.slice(at, open));
      return open;
    }
    if (rest.length - at < LOOK_AHEAD && !last) return at;
    const after = rest[at + 1] ?? "";
    if (after === "!") return this.#declared(at, last);
    if (after === "?") return this.#startSkip(at + 2, this.#isHtml ? ">" : "?>");
    if (after === "/" || isLetter(after)) return this.#tag(at, last);
    if (!this.#isHtml) this.broken = true;
    this.#tell("<");
    return at + 1;
  }

  #tell(text: string): void {
    if (text !== "") this.#meets.text(referencesRead(text));
  }

  #startSkip(from: number, end: string, asText = false): number {
    this.#until = { end, asText };
    return from;
  }

  #skip(at: number, { end, asText }: Until): number {
    const rest = this.#rest;
    const found = rest.indexOf(end, at);
    const upTo = found < 0 ? Math.max(at, rest.length - end.length + 1) : found;
    if (asText && upTo > at) this.#meets.text(rest.slice(at, upTo));
    if (found < 0) return -upTo - 1;
    this.#until = null;
    return found + end.length;
  }

  #skipRaw(at: number, end: RegExp): number {
    end.lastIndex = at;
    const found = end.exec(this.#rest);
    if (found === null) return -Math.max(at, this.#rest.length - REFERENCE_MAX) - 1;
    this.#raw = null;
    return found.index;
  }

  #declared(at: number, last: boolean): number {
    const rest = this.#rest;
    if (rest.startsWith("<!--", at)) return this.#startSkip(at + 4, "-->");
    if (this.#isHtml) return this.#startSkip(at + 2, ">");
    if (rest.startsWith("<![CDATA[", at)) return this.#startSkip(at + 9, "]]>", true);
    const head = rest.slice(at, at + TYPE_NAMED_WITHIN);
    // Its name may be cut where the slice ends.
    if (!last && head.length < TYPE_NAMED_WITHIN && !/[>[]/.test(head) && !TYPE_NAME.test(head)) return at;
    const name = TYPE_NAME.exec(head)?.[1];
    if (name !== undefined) this.#meets.typed?.(name);
    this.#type = { isInner: false, until: null };
    return at + 2;
  }

  /** Passes by a document type, which may hold declarations of its own, in brackets. */
  #skipType(from: number, type: { isInner: boolean; until: string | null }): number {
    const rest = this.#rest;
    let at = from;
    for (;;) {
      if (type.until !== null) {
        const end = rest.indexOf(type.until, at);
        if (end < 0) return -Math.max(at, rest.length - type.until.length + 1) - 1;
        at = end + type.until.length;
        type.until = null;
      }
      const next = type.isInner ? /["'\]]|<!--|<\?/g : /["'[>]/g;
      next.lastIndex = at;
      const found = next.exec(rest);
      // The beginning of a comment may be cut where the slice ends.
      if (found === null) return -Math.max(at, rest.length - (type.isInner ? 3 : 0)) - 1;
      at = next.lastIndex;
      const [one] = found;
      if (one === ">") {
        this.#type = null;
        return at;
      }
      if (one === "[" || one === "]") type.isInner = one === "[";
      else type.until = one === "<!--" ? "-->" : one === "<?" ? "?>" : one;
    }
  }

  #tag(at: number, last: boolean): number {
    const rest = this.#rest;
    let to = Math.max(this.#looked - this.#base, at + 1);
    for (; to < rest.length; to++) {
      const one = rest[to] as string;
      if (this.#quote !== "") {
        if (one === this.#quote) this.#quote = "";
      } else if (one === ">") break;
      else if ((one === '"' || one === "'") && this.#afterEquals) this.#quote = one;
      if (one === "=") this.#afterEquals = true;
      else if (one.trim() !== "") this.#afterEquals = false;
    }
    if (to >= rest.length) {
      this.#looked = this.#base + to;
      if (to - at <= ROW_CHARS_MAX && !last) return at;
      this.broken = true;
      return last ? at : to;
    }
    this.#looked = 0;
    this.#quote = "";
    this.#afterEquals = false;
    this.#tellTag(rest.slice(at + 1, to), this.#base + at, this.#base + to + 1);
    return to + 1;
  }

  #tellTag(tag: string, from: number, to: number): void {
    const closes = tag.startsWith("/");
    const written = /^[^\s/]+/.exec(closes ? tag.slice(1) : tag)?.[0] ?? "";
    const name = this.#isHtml ? written.toLowerCase() : written;
    if (closes) {
      this.#meets.closed(name, to);
      return;
    }
    const selfClosed = tag.endsWith("/");
    this.#meets.opened(name, tag.slice(written.length, selfClosed ? -1 : undefined), from);
    if (this.#isHtml ? EMPTY.has(name) : selfClosed) this.#meets.closed(name, to);
    else if (this.#isHtml && RAW.has(name)) this.#raw = new RegExp(`</${name}[\\s/>]`, "gi");
  }
}

/** The attributes of a tag, each with its value, those that only declare a namespace left out. */
export function attributesOf(written: string, kind: Kind): readonly (readonly [string, string])[] {
  const found: [string, string][] = [];
  for (const one of written.matchAll(/([^\s=/"'<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    const [, name = "", double, single, bare] = one;
    if (kind === "xml" && /^xmlns(?::|$)/.test(name)) continue;
    found.push([kind === "html" ? name.toLowerCase() : name, referencesRead(double ?? single ?? bare ?? "")]);
  }
  return found;
}

/** The references read by name, the commonest of a page's; any other is left as it is written. */
const NAMED: Readonly<Record<string, string>> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  ndash: "\u2013",
  mdash: "\u2014",
  lsquo: "\u2018",
  rsquo: "\u2019",
  ldquo: "\u201c",
  rdquo: "\u201d",
  hellip: "\u2026",
  middot: "\u00b7",
  bull: "\u2022",
  sect: "\u00a7",
  copy: "\u00a9",
  reg: "\u00ae",
  trade: "\u2122",
  deg: "\u00b0",
  frac12: "\u00bd",
  frac14: "\u00bc",
  frac34: "\u00be",
  aacute: "\u00e1",
  eacute: "\u00e9",
  iacute: "\u00ed",
  oacute: "\u00f3",
  uacute: "\u00fa",
  ntilde: "\u00f1",
  uuml: "\u00fc",
  egrave: "\u00e8",
  ccedil: "\u00e7",
};

export function referencesRead(text: string): string {
  if (!text.includes("&")) return text;
  return text.replace(
    /&(?:#x([0-9a-f]{1,6})|#(\d{1,7})|(\w{2,8}));/gi,
    (written, hex?: string, digits?: string, name?: string) => {
      if (name !== undefined) return (Object.hasOwn(NAMED, name) ? NAMED[name] : undefined) ?? written;
      const code = hex === undefined ? Number(digits) : Number.parseInt(hex, 16);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : written;
    },
  );
}
