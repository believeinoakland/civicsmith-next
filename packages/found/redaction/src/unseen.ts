// The contract's `findUnseen`: what a file holds and no page of it shows, read from the file itself, each thing with where
// it stands; and what of that can't be told.

import {
  type EnvelopeRead,
  openDocument,
  readWorkbook,
  type StructureCursor,
  type UnitsCursor,
} from "@civicsmith/found-formats";
import { type ByteInput, decodeText, type Source } from "@civicsmith/found-formats-container";
import type { Extent } from "@civicsmith/found-passages";
import type {
  NamesOf,
  RedactOptions,
  RedactRefusal,
  Unseen,
  UnseenKind,
  UnseenRead,
  UnseenUntold,
} from "../contract.ts";
import { type OfficeFormat, Parts } from "./package.ts";
import { unseenOf } from "./page.ts";
import { unseenInPdf } from "./pdf/unseen.ts";
import { pause } from "./reading.ts";
import { bytesOf, formatOf } from "./redact.ts";
import { HELD_MOST, Refused, Room, unreadable } from "./refusal.ts";
import { type Element, type Markup, scan, textOf, valueOf } from "./xml.ts";

type Look<T> = (text: string) => readonly T[];

const SAYS_MOST = 200;
const LISTED_MOST = 500;
/** How much of one thing's words is looked through at a time, and how much of two such stretches is the same. */
const LOOKED_AT = 1 << 16;
const AGAIN = 400;

/** A link by which somebody is written to or called, or that opens a folder of somebody's own. */
const TO_SOMEBODY = /^\s*(?:mailto|tel|sms|callto|sip|skype|facetime):|\/personal\/[^/]+|\/~[^/]+/i;
export const namesSomebody = (link: string): boolean => TO_SOMEBODY.test(link);

/** What is gathered of one file, in order. */
export class Listing<T> {
  private readonly look: Look<T>;
  private readonly holds: Unseen<T>[] = [];
  private readonly untold: UnseenUntold[] = [];
  private isMore = false;
  constructor(look: Look<T>) {
    this.look = look;
  }

  looks(text: string): boolean {
    return this.look(text).length > 0;
  }

  /** Adds one thing with its words, which are looked through whole and kept as far as they are shown. */
  add(
    one: { readonly what: UnseenKind; readonly words?: string | null } & Partial<
      Pick<Unseen<T>, "at" | "called" | "many" | "first">
    >,
  ): void {
    if (this.holds.length >= LISTED_MOST) {
      this.isMore = true;
      return;
    }
    const { what, words = null, at = null, called = null, many = null, first = null } = one;
    const text = words?.trim() ?? "";
    const says = text === "" ? null : text.length > SAYS_MOST ? `${text.slice(0, SAYS_MOST)}…` : text;
    this.holds.push({ what, at, called, many, first, says, found: this.foundIn(text) });
  }

  private foundIn(text: string): readonly T[] {
    const found = new Map<string, T>();
    for (let from = 0; from < text.length; from += LOOKED_AT - AGAIN)
      for (const one of this.look(text.slice(from, from + LOOKED_AT))) found.set(JSON.stringify(one), one);
    return [...found.values()];
  }

  names(of: NamesOf, names: ReadonlySet<string>): void {
    if (names.size > 0) this.add({ what: "names", called: of, many: names.size, words: [...names].join(", ") });
  }

  cantTell(why: UnseenUntold["why"], at: Extent | null = null): void {
    if (this.untold.length >= LISTED_MOST) this.isMore = true;
    else if (!this.untold.some((one) => one.why === why && JSON.stringify(one.at) === JSON.stringify(at)))
      this.untold.push({ why, at });
  }

  read(): UnseenRead<T> {
    const { holds, untold } = this;
    return { ok: true, holds, untold: this.isMore ? [...untold, { why: "more", at: null }] : untold };
  }
}

/** The contract's `findUnseen`. */
export async function findUnseen<T>(
  source: Source,
  look: Look<T>,
  options: Pick<RedactOptions, "declaredType" | "yieldNow"> = {},
): Promise<UnseenRead<T> | RedactRefusal> {
  try {
    const bytes = await bytesOf(source);
    const { format, charset } = await formatOf(bytes, options.declaredType ?? null);
    const list = new Listing(look);
    switch (format) {
      case "pdf":
        return await unseenInPdf(bytes, list, options.yieldNow);
      case "html":
        inPage(bytes, charset, list);
        return list.read();
      case "docx":
      case "xlsx":
      case "pptx":
      case "odt":
      case "ods":
      case "odp":
        await inOffice(bytes, format, list, options.yieldNow);
        return list.read();
      default:
        return list.read();
    }
  } catch (e) {
    if (e instanceof Refused) return e.refusal;
    return { ok: false, code: "file_unreadable", detail: "failed", place: null, shownAt: [], stands: [] };
  }
}

// ---- a web page ----

/** What may hide something by a rule, which no element says of itself. */
const RULED = /<style\b|<link\b[^>]*\bstylesheet\b/i;

function inPage<T>(bytes: Uint8Array, charset: string | null, list: Listing<T>): void {
  const page = decodeText(bytes as ByteInput, { declared: charset, kind: "html" });
  const m = page.ok ? scan(page.text, "html") : null;
  if (m === null) throw unreadable("damaged");
  const hidden = unseenOf(m);
  for (const e of m.elements) {
    if (e.local === "img") describes(m, e, "alt", list);
    if (e.local === "a" || e.local === "area") {
      const leads = valueOf(m, e, "href");
      if (leads !== null && (namesSomebody(leads) || list.looks(leads))) list.add({ what: "link", words: leads });
    }
    if (hidden[e.index] !== 1 || (e.parent !== null && hidden[e.parent.index] === 1)) continue;
    // Whoever reads its words reads them as the page sets them, a blank between two of its blocks.
    const words = [...m.textsIn(e.open, e.close)].map((one) => textOf(m, one)).join(" ");
    if (words.trim() !== "") list.add({ what: "hidden_words", words: words.replace(/\s+/g, " ") });
  }
  if (RULED.test(m.source)) list.cantTell("style_sheet");
}

function describes<T>(m: Markup, e: Element, by: string, list: Listing<T>): void {
  const says = valueOf(m, e, by);
  if (says !== null && says.trim() !== "") list.add({ what: "picture_text", words: says });
}

// ---- an office file ----

async function inOffice<T>(
  bytes: Uint8Array,
  format: OfficeFormat,
  list: Listing<T>,
  yieldNow: (() => unknown) | undefined,
): Promise<void> {
  const opened = await openDocument(bytes, format, yieldNow ? { yieldNow } : {});
  if (!opened.ok) throw unreadable(opened.code === "over-limit" ? "too_large" : "damaged");
  const sheets = new Map<string, string>();
  const slides = new Map<string, string>();
  let cursor: UnitsCursor | null = null;
  do {
    const read = await opened.units(cursor);
    if (!read.ok) throw unreadable(read.code === "over-limit" ? "too_large" : "damaged");
    for (const { kind, hidden, text, place, anchor } of read.units) {
      if (kind === "picture-text") list.add({ what: "picture_text", at: place, words: text });
      else if (!hidden) continue;
      else if ("sheet" in place && typeof place.sheet === "string") join(sheets, place.sheet, text);
      // What hangs on a hidden slide is told with it, and a shape's words with the shape.
      else if (format === "pptx" || format === "odp") join(slides, slideOf(anchor ?? place), text);
      else if (kind !== "tracked-deletion" && kind !== "comment")
        list.add({ what: "hidden_words", at: place, words: text });
    }
    for (const { code, at } of read.unread)
      if (code === "hidden-words-kept") list.add({ what: "hidden_words", at });
      else if (code === "hidden-words-untold" || code === "styles-untold" || code === "deleted-words-untold")
        list.cantTell("words", at);
    cursor = read.next;
  } while (cursor !== null);

  const notShown = new Set<string>();
  let beside: StructureCursor | null = null;
  do {
    const read = await opened.structurePiece(beside);
    if (!read.ok) throw unreadable(read.code === "over-limit" ? "too_large" : "damaged");
    for (const one of read.lists.envelope) besideText(one, list, { sheets, slides, notShown });
    for (const link of read.lists.links) {
      const leads = "url" in link ? link.url : link.partition === "undetermined" ? link.target : null;
      if (leads !== null && (namesSomebody(leads) || list.looks(leads)))
        list.add({ what: "link", at: link.from, words: leads });
    }
    for (const one of read.lists.active) if (one.kind !== "external") list.cantTell("part");
    for (const one of read.lists.unread)
      if (one.misses.includes("envelope") || (one.textLost && !one.code.startsWith("picture")))
        list.cantTell("part", one.at);
    beside = read.next;
  } while (beside !== null);
  await pause(yieldNow);
  if (format === "xlsx" || format === "ods") await inWorkbook(bytes, list);
  await inParts(bytes, format, list);
}

const join = (all: Map<string, string>, at: string, text: string): void =>
  void all.set(at, all.has(at) ? `${all.get(at)}\n${text}` : text);

/** What tells a slide from another, whatever of it an extent names. */
const slideOf = (at: Extent): string => ("slide" in at ? String(at.slide) : at.ref);

type Gathered = {
  readonly sheets: ReadonlyMap<string, string>;
  readonly slides: ReadonlyMap<string, string>;
  /** The slides that were told as hidden. */
  readonly notShown: Set<string>;
};

function besideText<T>(one: EnvelopeRead, list: Listing<T>, { sheets, slides, notShown }: Gathered): void {
  const at = one.place ?? one.at;
  switch (one.item) {
    case "hidden-part": {
      const { hidden } = one;
      if (hidden.what === "sheet")
        return list.add({ what: "hidden_sheet", called: hidden.sheet, words: sheets.get(hidden.sheet) ?? null });
      const { first, last, sheet } = hidden;
      const what = hidden.what === "rows" ? "hidden_rows" : "hidden_columns";
      return list.add({ what, called: sheet, many: last - first + 1, first });
    }
    case "hidden-slide":
      if (at !== null) notShown.add(slideOf(at));
      return list.add({ what: "hidden_slide", at, words: at === null ? null : (slides.get(slideOf(at)) ?? null) });
    case "hidden-shape":
      // Its words are given with its slide's others that are hidden.
      if (at !== null && notShown.has(slideOf(at))) return;
      return list.add({ what: "hidden_shape", at, words: at === null ? null : (slides.get(slideOf(at)) ?? null) });
    case "speaker-note":
      return list.add({ what: "speaker_note", at, words: one.text });
    case "comment":
      return list.add({ what: "comment", at, words: one.text });
    case "tracked-change":
      if (one.change === "deletion") list.add({ what: "deleted_words", at, words: one.text });
  }
}

/** A file or a folder of a computer, as a formula names it. */
const ON_COMPUTER = /(?:^|[^a-z])[a-z]:[\\/]|\\\\[^\\\s]+\\|file:\/\//i;
/** What a program names by itself. */
const OWN_NAME = /^_/;

async function inWorkbook<T>(bytes: Uint8Array, list: Listing<T>): Promise<void> {
  const book = await readWorkbook(bytes);
  if (!book.ok) return list.cantTell("part");
  for (const { sheet, cell, formula } of book.formulas)
    if (ON_COMPUTER.test(formula))
      list.add({
        what: "file_path",
        at: { kind: "sheet-cell", ref: `${sheet}!${cell}`, sheet, cell },
        words: formula,
      });
  list.names("defined_names", new Set(book.names.flatMap(({ name }) => (OWN_NAME.test(name) ? [] : [name]))));
}

/** Parts that hold a sheet's own cells, in which no name stands that isn't read above. */
const CELLS = /^xl\/(?:worksheets\/|sharedStrings|calcChain|styles)/i;

async function inParts<T>(bytes: Uint8Array, format: OfficeFormat, list: Listing<T>): Promise<void> {
  const parts = new Parts(bytes, new Room(HELD_MOST));
  const isOpen = format.startsWith("od");
  const names: { readonly [K in NamesOf]?: Set<string> } = {
    ...{ bookmarks: new Set(), styles: new Set(), tables: new Set() },
    ...{ connections: new Set(), tags: new Set(), controls: new Set(), fonts: new Set() },
  };
  const name = (of: NamesOf, called: string | null): void => {
    if (called !== null && called.trim() !== "" && !OWN_NAME.test(called)) names[of]?.add(called.trim());
  };
  // What a pivot table keeps stands in two parts: the words in one, by whose order the rows of the other name them.
  const kept: string[] = [];
  let rows = 0;
  for (const part of parts.names()) {
    if (CELLS.test(part)) continue;
    await parts.read(part, (m) => {
      if (/^xl\/pivotCache\//i.test(part)) {
        for (const e of m.elements) {
          const says = e.local === "s" || e.local === "n" || e.local === "d" ? valueOf(m, e, "v") : null;
          if (says !== null) kept.push(says);
          if (e.local === "r" && e.parent?.local === "pivotCacheRecords") rows++;
        }
        return;
      }
      if (/^xl\/externalLinks\//i.test(part)) {
        const cells = [...m.elements].filter((e) => e.local === "cell");
        if (cells.length > 0)
          list.add({
            what: "stored_values",
            many: cells.length,
            words: cells.map((e) => [...m.textsIn(e.open, e.close)].map((one) => textOf(m, one)).join("")).join("\n"),
          });
        return;
      }
      for (const e of m.elements) named(m, e, part, isOpen, name);
    });
  }
  if (rows > 0) list.add({ what: "stored_rows", many: rows, words: kept.join("\n") });
  for (const [of, its] of Object.entries(names)) list.names(of as NamesOf, its);
}

/** The names that one element gives a thing, which a reader of its page isn't shown. */
function named(
  m: Markup,
  e: Element,
  part: string,
  isOpen: boolean,
  name: (of: NamesOf, called: string | null) => void,
): void {
  switch (e.local) {
    case "bookmarkStart":
    case "bookmark":
    case "bookmark-start":
    case "reference-mark":
    case "reference-mark-start":
      return name("bookmarks", valueOf(m, e, "name"));
    case "style":
      // A program's own styles have a class, and those it makes as it goes stand apart from the rest.
      if (isOpen && e.parent?.local === "styles" && valueOf(m, e, "class") === null)
        name("styles", valueOf(m, e, "display-name") ?? valueOf(m, e, "name"));
      if (!isOpen && /^(?:1|true|on)$/.test(valueOf(m, e, "customStyle") ?? "")) {
        const called = e.child((one) => one.local === "name");
        name("styles", called === undefined ? valueOf(m, e, "styleId") : valueOf(m, called, "val"));
      }
      return;
    case "table":
      if (/^xl\/tables\//i.test(part)) name("tables", valueOf(m, e, "displayName") ?? valueOf(m, e, "name"));
      return;
    case "database-range":
      return name("tables", valueOf(m, e, "name"));
    case "connection":
      name("connections", valueOf(m, e, "name"));
      return name("connections", valueOf(m, e, "description"));
    case "tag":
      name("tags", valueOf(m, e, "val"));
      return name("tags", valueOf(m, e, "name"));
    case "alias":
      return name("controls", valueOf(m, e, "val"));
    case "font":
      if (/fontTable\.xml$/i.test(part)) name("fonts", valueOf(m, e, "name"));
      return;
    case "font-face":
      return name("fonts", valueOf(m, e, "name"));
  }
}
