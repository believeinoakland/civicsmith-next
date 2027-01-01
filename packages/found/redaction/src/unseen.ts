// The contract's `findUnseen`: what a file holds and no page of it shows, read from the file itself, each thing with where
// it stands; and what of that can't be told.

import {
  type EnvelopeRead,
  openDocument,
  readWorkbook,
  type StructureCursor,
  type Unit,
  type UnitsCursor,
  type WorkbookRead,
  type WorkbookRefusal,
} from "@civicsmith/found-formats";
import { type ByteInput, decodeText, type Source } from "@civicsmith/found-formats-container";
import type { Extent } from "@civicsmith/found-passages";
import type {
  NamesOf,
  RedactableFormat,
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
import { Asides, asidesOf, offersOf, saidBy } from "./unseen-aside.ts";
import {
  besideCells,
  choicesOf,
  hasFaintCells,
  hiddenCells,
  isCut,
  isFaint,
  isUnreadPart,
  OWN_SHAPE,
  Pictures,
  runKey,
  shapeCalled,
  stylesHad,
  unusedHeads,
} from "./unseen-office.ts";
import {
  type Aside,
  besidePages,
  besideSlide,
  cellsBeneath,
  type Lead,
  leadsIn,
  liesOver,
  pageSizes,
  slidesOf,
} from "./unseen-shapes.ts";
import { type Element, type Markup, scan, textIn, textOf, valueOf } from "./xml.ts";

type Look<T> = (text: string) => readonly T[];

const SAYS_MOST = 200;
const LISTED_MOST = 500;
/** How much of one thing's words is looked through at a time, and how much of two such stretches is the same. */
const LOOKED_AT = 1 << 16;
const AGAIN = 400;
/** How many of the things found in one thing's words are given. */
const FOUND_MOST = 20;
/** What a file often says over and over, as a link or a seal at the foot of each page: told once, with how often. */
const REPEATED: ReadonlySet<UnseenKind> = new Set(["link", "picture_text"]);

/** A link by which somebody is written to or called, or that opens a folder of somebody's own. */
const TO_SOMEBODY = /^\s*(?:mailto|tel|sms|callto|sip|skype|facetime):|\/personal\/[^/]+|\/~[^/]+/i;
export const namesSomebody = (link: string): boolean => TO_SOMEBODY.test(link);

/** What is gathered of one file, in order. */
export class Listing<T> {
  private readonly look: Look<T>;
  private readonly format: RedactableFormat;
  private readonly holds: Unseen<T>[] = [];
  private readonly untold: UnseenUntold[] = [];
  private readonly untoldKeys = new Set<string>();
  /** Where in `holds` what is repeated stands, by its words. */
  private readonly repeated = new Map<string, number>();
  private isMore = false;
  constructor(look: Look<T>, format: RedactableFormat) {
    this.look = look;
    this.format = format;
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
    const { what, words = null, at = null, called = null, many = null, first = null } = one;
    const text = words?.trim() ?? "";
    const isRepeated = REPEATED.has(what) || (what === "hidden_words" && at === null);
    const key = isRepeated && text !== "" ? `${what} ${text}` : null;
    const before = key === null ? undefined : this.repeated.get(key);
    if (before !== undefined) {
      const met = this.holds[before]!;
      this.holds[before] = { ...met, many: (met.many ?? 1) + 1 };
      return;
    }
    const { found, more } = this.foundIn(text);
    // Past the most that are listed, one in which something was found is listed all the same, as many again.
    if (this.holds.length >= (found.length > 0 ? 2 : 1) * LISTED_MOST) {
      this.isMore = true;
      return;
    }
    if (key !== null) this.repeated.set(key, this.holds.length);
    const says = text === "" ? null : text.length > SAYS_MOST ? `${text.slice(0, SAYS_MOST)}…` : text;
    this.holds.push({ what, at, called, many, first, says, found, more });
  }

  private foundIn(text: string): Pick<Unseen<T>, "found" | "more"> {
    const found = new Map<string, T>();
    for (let from = 0; from < text.length; from += LOOKED_AT - AGAIN)
      for (const one of this.look(text.slice(from, from + LOOKED_AT))) {
        const key = JSON.stringify(one);
        if (found.size >= FOUND_MOST && !found.has(key)) return { found: [...found.values()], more: true };
        found.set(key, one);
      }
    return { found: [...found.values()], more: false };
  }

  names(of: NamesOf, names: ReadonlySet<string>): void {
    if (names.size > 0) this.add({ what: "names", called: of, many: names.size, words: [...names].join(", ") });
  }

  cantTell(why: UnseenUntold["why"], at: Extent | null = null): void {
    const key = `${why} ${JSON.stringify(at)}`;
    if (this.untoldKeys.has(key)) return;
    if (this.untold.length >= LISTED_MOST) this.isMore = true;
    else {
      this.untoldKeys.add(key);
      this.untold.push({ why, at });
    }
  }

  read(): UnseenRead<T> {
    const { format, holds, untold } = this;
    return { ok: true, format, holds, untold: this.isMore ? [...untold, { why: "more", at: null }] : untold };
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
    const list = new Listing(look, format);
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
/** A style on an element itself by which its words may not show, though it isn't hidden. */
const FAINT =
  /\bstyle\s*=\s*(?:"[^"]*|'[^']*)(?:\bopacity\s*:|\bclip(?:-path)?\s*:|font-size\s*:\s*(?:0|1(?:px|pt)\b)|background(?:-color)?\s*:\s*(?:#0{3}(?:0{3})?\b|black)|text-indent\s*:\s*-|\b(?:left|top)\s*:\s*-|(?<!-)color\s*:\s*(?:#f{3}(?:f{3})?\b|white|transparent))|<font\b[^>]*\bcolor\s*=\s*["']?(?:#?f{6}|white)\b/i;

function inPage<T>(bytes: Uint8Array, charset: string | null, list: Listing<T>): void {
  const page = decodeText(bytes as ByteInput, { declared: charset, kind: "html" });
  const m = page.ok ? scan(page.text, "html") : null;
  if (m === null) throw unreadable("damaged");
  const hidden = unseenOf(m);
  const choices = new Set<string>();
  for (const e of m.elements) {
    for (const offer of offersOf(m, e)) choices.add(offer);
    if (e.local === "img") {
      const says = saidBy(m, e, "alt");
      if (says !== null && says.trim() !== "") list.add({ what: "picture_text", words: says });
    }
    if (e.local === "a" || e.local === "area") {
      const leads = saidBy(m, e, "href");
      if (leads !== null && (namesSomebody(leads) || list.looks(leads))) list.add({ what: "link", words: leads });
    }
    const isCode = e.local === "template";
    if (!isCode && (hidden[e.index] !== 1 || (e.parent !== null && hidden[e.parent.index] === 1))) continue;
    // What a list offers is told as that.
    if (e.local === "datalist") continue;
    // Whoever reads its words reads them as the page sets them, a blank between two of its blocks.
    const words = [...m.textsIn(e.open, e.close)].map((one) => textOf(m, one)).join(" ");
    const says = isCode ? words.replace(/<[^>]*>/g, " ") : words;
    if (says.trim() !== "") list.add({ what: "hidden_words", words: says.replace(/\s+/g, " ") });
  }
  if (choices.size > 0) list.add({ what: "choices", many: choices.size, words: [...choices].join("\n") });
  const { words, hasFile } = asidesOf(m, (text) => list.looks(text));
  if (words.size > 0) list.add({ what: "side_words", many: words.size, words: [...words].join("\n") });
  if (hasFile) list.cantTell("part");
  if (RULED.test(m.source)) list.cantTell("style_sheet");
  if (FAINT.test(m.source)) list.cantTell("faint");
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
    const partly = read.unread.some(({ code }) => code === "hidden-words-kept") ? wordsBy(read.units) : null;
    for (const { code, at } of read.unread)
      if (code === "hidden-words-kept")
        list.add({ what: "hidden_words", at, words: partly?.get(JSON.stringify(at)) ?? null });
      else if (code === "hidden-words-untold" || code === "styles-untold" || code === "deleted-words-untold")
        list.cantTell("words", at);
    cursor = read.next;
  } while (cursor !== null);

  const parts = new Parts(bytes, new Room(HELD_MOST));
  const leads = format.startsWith("od") ? [] : await leadsIn(parts);
  /** What is kept beside what shows, gathered from all of the file. */
  const asides = new Set<string>();
  const book = format === "xlsx" || format === "ods" ? await readWorkbook(bytes) : null;
  const words = book === null ? new Map<string, string>() : await inWorkbook(book, parts, leads, asides, list);
  parts.release();
  const notShown = new Set<string>();
  let beside: StructureCursor | null = null;
  do {
    const read = await opened.structurePiece(beside);
    if (!read.ok) throw unreadable(read.code === "over-limit" ? "too_large" : "damaged");
    for (const one of read.lists.envelope) besideText(one, list, { sheets, slides, notShown, words });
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
  await inParts(parts, leads, format, asides, list);
}

/** What each paragraph says, by its place: of one some words of which are hidden, all are told. */
const wordsBy = (units: readonly Unit[]): ReadonlyMap<string, string> =>
  new Map(units.map(({ place, text }) => [JSON.stringify(place), text]));

const join = (all: Map<string, string>, at: string, text: string): void =>
  void all.set(at, all.has(at) ? `${all.get(at)}\n${text}` : text);

/** What tells a slide from another, whatever of it an extent names. */
const slideOf = (at: Extent): string => ("slide" in at ? String(at.slide) : at.ref);

type Gathered = {
  readonly sheets: ReadonlyMap<string, string>;
  readonly slides: ReadonlyMap<string, string>;
  /** What the hidden rows and columns say, by `runKey`. */
  readonly words: ReadonlyMap<string, string>;
  /** The slides of which what is hidden was told. */
  readonly notShown: Set<string>;
};

function besideText<T>(one: EnvelopeRead, list: Listing<T>, { sheets, slides, notShown, words }: Gathered): void {
  const at = one.place ?? one.at;
  switch (one.item) {
    case "hidden-part": {
      const { hidden } = one;
      if (hidden.what === "sheet")
        return list.add({ what: "hidden_sheet", called: hidden.sheet, words: sheets.get(hidden.sheet) ?? null });
      const { first, last, sheet } = hidden;
      const what = hidden.what === "rows" ? "hidden_rows" : "hidden_columns";
      const own = words.get(runKey({ sheet, what: hidden.what, first })) ?? null;
      return list.add({ what, called: sheet, many: last - first + 1, first, words: own });
    }
    case "hidden-slide":
      if (at !== null) notShown.add(slideOf(at));
      return list.add({ what: "hidden_slide", at, words: at === null ? null : (slides.get(slideOf(at)) ?? null) });
    case "hidden-shape":
      // Its words are given with its slide's others that are hidden, and so once for them all.
      if (at !== null && notShown.has(slideOf(at))) return;
      if (at !== null) notShown.add(slideOf(at));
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

/** The words that a formula, or a name for one, has written out. */
const literalsIn = (formula: string): string =>
  [...formula.matchAll(/"([^"]*)"/g)].flatMap(([, one]) => (/\p{L}/u.test(one!) ? [one] : [])).join("\n");

/** Lists what the cells of a workbook keep, and answers what those say that stand in hidden rows and columns. */
async function inWorkbook<T>(
  book: WorkbookRead | WorkbookRefusal,
  parts: Parts,
  leads: readonly Lead[],
  asides: Set<string>,
  list: Listing<T>,
): Promise<ReadonlyMap<string, string>> {
  if (!book.ok) {
    list.cantTell("part");
    return new Map();
  }
  // A formula is filled down many rows, and its words are looked through once.
  const looked = new Map<string, boolean>();
  const isFound = (formula: string): boolean => {
    const says = literalsIn(formula);
    if (says === "") return false;
    const before = looked.get(says) ?? list.looks(says);
    looked.set(says, before);
    return before;
  };
  for (const { sheet, cell, formula } of book.formulas) {
    const isPath = ON_COMPUTER.test(formula);
    if (!isPath && !isFound(formula)) continue;
    const at = { kind: "sheet-cell", ref: `${sheet}!${cell}`, sheet, cell } as const;
    list.add({ what: isPath ? "file_path" : "side_words", at, words: formula });
  }
  list.names("defined_names", new Set(book.names.flatMap(({ name }) => (OWN_NAME.test(name) ? [] : [name]))));
  for (const { name, refersTo } of book.names)
    if (ON_COMPUTER.test(refersTo) || literalsIn(refersTo) !== "") asides.add(`${name}: ${refersTo}`);
  for (const [sheet, cell] of await cellsBeneath(parts, leads, book))
    list.cantTell("beneath", { kind: "sheet-cell", ref: `${sheet}!${cell}`, sheet, cell });
  return hiddenCells(book);
}

/** Parts that hold a sheet's own cells, in which no name stands that isn't read above. */
const CELLS = /^xl\/(?:worksheets\/|sharedStrings|calcChain)/i;
const SHEET = /^xl\/worksheets\/[^/]+\.xml$/i;

async function inParts<T>(
  parts: Parts,
  leads: readonly Lead[],
  format: OfficeFormat,
  asides: Set<string>,
  list: Listing<T>,
): Promise<void> {
  const isOpen = format.startsWith("od");
  const names: { readonly [K in NamesOf]?: Set<string> } = {
    ...{ bookmarks: new Set(), styles: new Set(), tables: new Set() },
    ...{ connections: new Set(), tags: new Set(), controls: new Set(), shapes: new Set(), fonts: new Set() },
  };
  const name = (of: NamesOf, called: string | null): void => {
    if (called !== null && called.trim() !== "" && !OWN_NAME.test(called)) names[of]?.add(called.trim());
  };
  // What a pivot table keeps stands in two parts: the words in one, by whose order the rows of the other name them.
  const kept: string[] = [];
  let rows = 0;
  const choices = new Set<string>();
  const slides = format === "pptx" ? await slidesOf(parts, leads) : null;
  // A deck that doesn't say how large its slides are can't be measured.
  if (format === "pptx" && slides === null) list.cantTell("beneath");
  const sizes = format === "odp" ? await pageSizes(parts) : null;
  const unused = format === "docx" ? await unusedHeads(parts, leads) : new Set<string>();
  const had = isOpen ? await stylesHad(parts) : null;
  const isHad = (m: Markup, e: Element, part: string): boolean =>
    had === null ||
    part !== "styles.xml" ||
    e.parent?.local !== "style" ||
    had.has(valueOf(m, e.parent, "style:name") ?? "");
  const pictures = new Pictures(parts.names(), leads);
  for (const part of parts.names()) {
    if (isUnreadPart(part)) list.cantTell("part");
    if (SHEET.test(part)) {
      const beside = await besideCells(parts, part);
      for (const one of beside.choices) choices.add(one);
      for (const one of beside.says) asides.add(one);
    }
    if (CELLS.test(part)) {
      pictures.pass(part);
      continue;
    }
    await parts.read(part, (m) => {
      if (!part.endsWith(".rels")) pictures.look(part, m.source);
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
      // Words kept to be put into a text, or for a page that the text doesn't have, which its pages don't show.
      if (/^word\/glossary\/document\.xml$/i.test(part) || unused.has(part)) {
        const words = [...m.elements].flatMap((e) => (e.local === "p" ? [textIn(m, e)] : [])).join("\n");
        if (words.trim() !== "") list.add({ what: "hidden_words", words });
      }
      if (slides !== null && /^ppt\/slideLayouts\/[^/]+\.xml$/i.test(part) && !slides.layouts.has(part)) {
        // Every deck has layouts that no slide of it has, which say what to write where.
        const words = [...m.elements].flatMap((e) => (e.local === "p" ? [textIn(m, e)] : [])).join("\n");
        if (list.looks(words)) list.add({ what: "hidden_words", words });
      }
      if (/^xl\/styles\.xml$/i.test(part) && hasFaintCells(m)) list.cantTell("faint");
      if (slides?.numbers.has(part)) aside(besideSlide(m, part, slides), slides.numbers.get(part)!, list);
      if (sizes !== null && part === "content.xml") {
        let slide = 0;
        for (const one of besidePages(m, sizes)) aside(one, ++slide, list);
      }
      const said = new Asides((says) => asides.add(says));
      for (const e of m.elements) {
        named(m, e, part, isOpen, name);
        said.take(m, e);
        const shape = shapeCalled(m, e, part, isOpen);
        if (shape !== null && (!OWN_SHAPE.test(shape.trim()) || list.looks(shape))) name("shapes", shape);
        for (const choice of choicesOf(m, e)) choices.add(choice);
        if (isCut(m, e)) list.cantTell("pictures");
        if (isFaint(m, e, part) && isHad(m, e, part)) list.cantTell("faint");
        if (slides === null && sizes === null && liesOver(m, e, part)) list.cantTell("beneath");
      }
    });
  }
  if (pictures.unnamed > 0) list.add({ what: "hidden_picture", many: pictures.unnamed });
  if (choices.size > 0) list.add({ what: "choices", many: choices.size, words: [...choices].join("\n") });
  if (asides.size > 0) list.add({ what: "side_words", many: asides.size, words: [...asides].join("\n") });
  if (kept.length > 0 || rows > 0)
    list.add({ what: "stored_rows", many: rows === 0 ? null : rows, words: kept.join("\n") });
  for (const [of, its] of Object.entries(names)) list.names(of as NamesOf, its);
}

/** Lists what stands beside a slide whole, together, and says where some of it may not show. */
function aside<T>({ words, many, isUntold }: Aside, slide: number, list: Listing<T>): void {
  const at = { kind: "slide-shape", ref: `slide ${slide}`, slide } as const;
  if (many > 0) list.add({ what: "hidden_shape", at, many, words: words.join("\n") });
  if (isUntold) list.cantTell("beneath", at);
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
