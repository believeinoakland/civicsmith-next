// Markup read as text with its offsets kept: what every register page needs to read its fields as written.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import type { RegisterKind } from "../../contract.ts";
import { languagePiece, useRegex } from "../shared.ts";

// One tag's attributes, read so that a `>` inside a quoted value does not end it. A tag never holds a `<`, quoted or
// not, so a tag that does not close is given up at the next `<`: the work of trying one is bounded by the text to the
// next tag, never by the rest of the page.
export const TAG = String.raw`(?:[^<>"']|"[^"<]*"|'[^'<]*')*`;

/** A text cut after the last match of `close` (global), and the rest: a lazy `open…close` pattern is run on the head
 *  only, since no open after the last close can match, so an unclosed open never rescans the rest of the page. */
export function upToLast(s: string, close: RegExp): [head: string, tail: string] {
  let end = 0;
  close.lastIndex = 0;
  for (let m = close.exec(s); m !== null; m = close.exec(s)) {
    end = m.index + m[0].length;
    if (m[0] === "") close.lastIndex++;
  }
  close.lastIndex = 0;
  return [s.slice(0, end), s.slice(end)];
}

// `re` (global) replaced on the head of `s` up to the last match of `close`, the tail kept as it stands.
function replaceClosed(s: string, re: RegExp, close: RegExp, by: string): string {
  const [head, tail] = upToLast(s, close);
  return head.replace(re, by) + tail;
}

const NAMED: Readonly<Record<string, string>> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  shy: "",
};

/** Character references decoded: the numeric ones and the few named ones these pages use. */
export function decode(s: string | null | undefined): string {
  return String(s ?? "").replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, r: string) => {
    if (r[0] === "#") {
      const n = r[1] === "x" || r[1] === "X" ? Number.parseInt(r.slice(2), 16) : Number.parseInt(r.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
    }
    return NAMED[r.toLowerCase()] ?? m;
  });
}

// Tags that end a run of text; any other tag joins the text on either side as written.
const BLOCK =
  /^(?:br|p|div|td|th|tr|li|ul|ol|table|tbody|thead|h[1-6]|dd|dt|dl|section|article|header|footer|form|label)$/i;

/** A fragment as the text a member reads: scripts and styles dropped, tags removed (a block reads as a space),
 *  references decoded, white space collapsed. */
export function textOf(html: string | null | undefined): string {
  let s = String(html ?? "");
  s = replaceClosed(s, /<script\b[\s\S]*?<\/script\s*>/gi, /<\/script\s*>/gi, " ");
  s = replaceClosed(s, /<style\b[\s\S]*?<\/style\s*>/gi, /<\/style\s*>/gi, " ");
  s = replaceClosed(s, /<!--[\s\S]*?-->/g, /-->/g, " ");
  s = s.replace(new RegExp(`<\\/?([a-zA-Z][a-zA-Z0-9]*)${TAG}>`, "g"), (_m, name: string) =>
    BLOCK.test(name) ? " " : "",
  );
  return decode(s).replace(/\s+/g, " ").trim();
}

/** A value as written, or null when the fragment gives no text. */
export const written = (html: string | null | undefined): string | null => textOf(html) || null;

export interface Element {
  readonly start: number;
  readonly end: number;
  readonly innerStart: number;
  readonly inner: string;
}

/** A page's elements balanced by tag name, each name's tags read in one pass and paired with a stack, so finding any
 *  number of elements costs one reading of the page per name, however unbalanced its tags are. Only tags of an
 *  element's own name are counted, which is all a well-formed page needs; a self-closing tag opens nothing. */
export class Markup {
  readonly html: string;
  private readonly byName = new Map<string, Map<number, Element>>();
  constructor(html: string) {
    this.html = html;
  }

  private index(name: string): Map<number, Element> {
    const held = this.byName.get(name);
    if (held) return held;
    const out = new Map<number, Element>();
    const open: { start: number; innerStart: number }[] = [];
    const any = new RegExp(`<(\\/?)${name}(?![a-zA-Z0-9])${TAG}>`, "gi");
    for (let t = any.exec(this.html); t !== null; t = any.exec(this.html)) {
      if (t[0].endsWith("/>")) continue;
      if (!t[1]) open.push({ start: t.index, innerStart: t.index + t[0].length });
      else {
        const o = open.pop();
        if (o)
          out.set(o.start, {
            start: o.start,
            end: t.index + t[0].length,
            innerStart: o.innerStart,
            inner: this.html.slice(o.innerStart, t.index),
          });
      }
    }
    this.byName.set(name, out);
    return out;
  }

  /** The element opening at `start`, to its balancing close tag; null when it is not balanced. */
  element(start: number): Element | null {
    const open = new RegExp(`<([a-zA-Z][a-zA-Z0-9]*)${TAG}>`, "y");
    open.lastIndex = start;
    const m = open.exec(this.html);
    if (!m?.[1]) return null;
    return this.index(m[1].toLowerCase()).get(start) ?? null;
  }

  /** Every element opening where `re` (global, matching at a tag's `<`) matches, balanced, in page order. */
  elements(re: RegExp): (Element & { match: RegExpExecArray })[] {
    const out: (Element & { match: RegExpExecArray })[] = [];
    re.lastIndex = 0;
    for (let m = re.exec(this.html); m !== null; m = re.exec(this.html)) {
      const e = this.element(m.index);
      if (e) {
        out.push({ ...e, match: m });
        re.lastIndex = e.end;
      } else if (m[0] === "") re.lastIndex++;
    }
    re.lastIndex = 0;
    return out;
  }
}

/** The element opening at `start`, to its balancing close tag; null when it is not balanced. */
export function element(html: string, start: number): Element | null {
  return new Markup(html).element(start);
}

/** Every element opening where `re` (global, matching at a tag's `<`) matches, balanced, in page order. */
export function elements(html: string, re: RegExp): (Element & { match: RegExpExecArray })[] {
  return new Markup(html).elements(re);
}

export interface Link {
  label: string | null;
  readonly href: string;
  readonly at: number;
}

/** The links of a fragment, one per address, in order; a link with no text is kept only when no labelled link to
 *  that address is held. */
export function linksIn(html: string, base = 0): Link[] {
  const out: Link[] = [];
  const seen = new Map<string, number>();
  const re = new RegExp(`<a\\b(${TAG})>([\\s\\S]*?)<\\/a\\s*>`, "gi");
  for (const m of upToLast(String(html), /<\/a\s*>/gi)[0].matchAll(re)) {
    const href = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(m[1] ?? "");
    if (!href) continue;
    const url = decode(href[1] ?? href[2]).trim();
    if (!url || url.startsWith("#") || /^javascript:/i.test(url)) continue;
    const label = written(m[2]);
    const held = seen.get(url);
    if (held !== undefined) {
      const h = out[held];
      if (h && !h.label && label) h.label = label;
      continue;
    }
    seen.set(url, out.length);
    out.push({ label, href: url, at: base + (m.index ?? 0) });
  }
  return out;
}

/** Whether a link's label says following it costs money: a purchase in the jurisdiction's words, or a price above
 *  zero after a currency sign of its language. */
export function feeBearing(label: string | null, j: Jurisdiction, system: RegisterKind): boolean {
  const t = String(label ?? "");
  if (useRegex(j, "register_words", "purchase", "", system)?.test(t)) return true;
  const price = new RegExp(`${languagePiece(j, "currency_signs")}\\s?([0-9][0-9,]*(?:\\.[0-9]+)?)`, "g");
  return [...t.matchAll(price)].some((m) => Number((m[1] ?? "").replace(/,/g, "")) > 0);
}
