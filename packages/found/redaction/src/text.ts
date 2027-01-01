// The copy of a text: plain text, JSON, XML, a web page and a delimited file. The passages `found/formats` reads are
// found again in the decoded text in their order; a web page's by a probe in which each text is a name of its own, as an
// office file's are; a delimited file's fields by its own quoting, checked against the cells read.

import { type CellsRead, type DelimiterName, type DocumentFormat, readCells } from "@civicsmith/found-formats";
import { type ByteInput, decodeText } from "@civicsmith/found-formats-container";
import type { Extent } from "@civicsmith/found-passages";
import { type CellRange, charsIn, readRange } from "./cells.ts";
import { asRead, asShown, REFERENCE } from "./entities.ts";
import { codeOf, onlyKept, proveKept, unseenOf } from "./page.ts";
import type { Asked } from "./places.ts";
import { concat, utf8 } from "./platform.ts";
import { isWithout, pause, type Reading, readPieces, readWhole, type Stretch, stretchesIn } from "./reading.ts";
import { HELD_MOST, noPlace, Room, unlike, unproven, unreadable } from "./refusal.ts";
import { sayings } from "./said.ts";
import {
  addTimes,
  bothStood,
  type Copy,
  type LeftOuts,
  MARK,
  Passages,
  StillShown,
  type Times,
  withoutStretches,
} from "./words.ts";
import { Edits, type Markup, scan, type Text, textOf, weightOf } from "./xml.ts";

/** The formats a text is read as. */
export type TextFormat = "text" | "json" | "xml" | "html" | "delimited";

/** What a text's copy is made with. */
export interface TextOptions {
  readonly charset: string | null;
  readonly allow: boolean;
  readonly yieldNow: (() => unknown) | undefined;
}

const BOM = Uint8Array.of(0xef, 0xbb, 0xbf);

interface Decoded {
  readonly text: string;
  /** Whether the copy opens with UTF-8's mark: the original had one, or was in another encoding, which it may name. */
  readonly marked: boolean;
}

function decode(bytes: Uint8Array, format: TextFormat, charset: string | null): Decoded {
  const kind = format === "xml" ? "xml" : format === "html" ? "html" : "text";
  const read = decodeText(bytes as ByteInput, { declared: charset, kind });
  if (!read.ok || read.replaced > 0) throw unreadable("damaged");
  const text = read.text.replace(/^\ufeff/, "");
  const marked = (bytes[0] === 0xef && bytes[1] === 0xbb) || !/^(?:utf-8|us-ascii|ascii)$/i.test(read.encoding);
  return { text, marked };
}

const encode = (text: string, marked: boolean): Uint8Array => (marked ? concat([BOM, utf8(text)]) : utf8(text));

/** What a text and its copy may weigh as they are held and read: no part of either is unpacked beside them. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const TEXTS_MOST = 80 * 1024 * 1024;

/** A redacted copy of a text, proved. */
export async function redactText(
  bytes: Uint8Array,
  format: TextFormat,
  asked: readonly Asked[],
  passages: Passages,
  leftOut: LeftOuts,
  options: TextOptions,
): Promise<Copy> {
  for (const { place, index } of asked)
    if (place.at !== "extent") throw noPlace(place.at === "metadata" ? "place_absent" : "place_kind", index);
  const decoded = decode(bytes, format, options.charset);
  if (format === "delimited") return redactRows(bytes, decoded, asked, passages, options);
  // The file's text and its reading, and the copy's, are held at once.
  const room = new Room(TEXTS_MOST);
  room.take(2 * weightOf(decoded.text));
  const reading = await readWhole(bytes, format, options.charset, options.yieldNow, room);
  const cut = new Map<number, Stretch[]>();
  const near = byParagraph(reading);
  for (const { place, index } of asked) {
    if (place.at !== "extent") continue;
    if (place.extent.kind === "document") throw noPlace("place_kind", index);
    const { extent } = place;
    let found = near(extent).flatMap((i) => stretchesIn(reading.pieces[i]!, i, extent));
    if (!found.length) throw noPlace("place_absent", index);
    if (place.chars) {
      const [s, [from, to]] = [found[0]!, place.chars];
      if (found.length > 1) throw noPlace("place_kind", index);
      if (s.from + to > s.to) throw noPlace("place_absent", index);
      found = [{ piece: s.piece, from: s.from + from, to: s.from + to }];
    }
    let words = false;
    for (const s of found) {
      const said = reading.pieces[s.piece]!.text.slice(s.from, s.to);
      words ||= said.trim() !== "";
      passages.add(index, said);
      if (cut.has(s.piece)) cut.get(s.piece)!.push(s);
      else cut.set(s.piece, [s]);
    }
    if (!words) throw noPlace("place_empty", index);
  }
  const text =
    format === "html"
      ? await room.within((own) => withoutHtml(decoded.text, reading, cut, passages, leftOut, options, own))
      : withoutPlain(decoded.text, format, reading, cut);
  const copy = encode(text, decoded.marked);
  const again = await readWhole(copy, format as DocumentFormat, null, options.yieldNow, room).catch((e: unknown) => {
    throw unlike(e);
  });
  let next = 0;
  // An XML's declaration names the encoding of the copy, and everything else in it is as it was.
  const named = format === "xml" ? DECLARED.exec(decoded.text)?.[3] : undefined;
  reading.pieces.forEach((p, i) => {
    let now = again.pieces[next]?.text;
    if (next === 0 && named !== undefined)
      now = now?.replace(DECLARED, (_, before: string, quote: string) => before + quote + named + quote);
    const list = cut.get(i);
    if (now !== undefined && (list ? isWithout(p.text, list, now) : now === p.text)) next++;
    // A web page's reader tells a passage from a menu by its words, and may take a mark alone for neither.
    else if (!list || format !== "html") throw unproven("copy_differs");
  });
  if (next !== again.pieces.length) throw unproven("copy_differs");
  const says = format === "html" ? asShown : (s: string): string => s;
  await pause(options.yieldNow);
  // The proof is of the bytes written, and of nothing that was found in making them.
  const written = decode(copy, format, null).text;
  const unseen =
    format === "html"
      ? await room.within((own) => unseenIn(written, passages, again, options, own))
      : new Set<number>();
  const still = new StillShown(passages);
  let before: string | null = null;
  again.pieces.forEach(({ text: now, place }, i) => {
    const shown = says(now);
    const joined = Passages.across(before, shown);
    const stood = passages.standing(shown, unseen.has(i));
    const isUntold = unseen.has(i) && !passages.isIn(shown);
    still.note(place, joined === null ? stood : bothStood(stood, passages.standing(joined)), isUntold);
    before = shown;
  });
  if (format === "html") proveHtml(written, passages, again);
  else {
    const inPlaces = placed(passages, again, says);
    provePlain(written, passages, inPlaces);
    // What an XML's reader is given has no remark, instruction or tag between its words, whatever stands in those.
    const m = format === "xml" ? scan(written) : null;
    let all = "";
    if (m) for (const t of m.texts) all += ` ${textOf(m, t)}`;
    if (passages.isPast(inPlaces, all)) throw unproven("still_hidden");
  }
  if (again.holdsFiles) throw unproven("part_unread");
  return { bytes: copy, stillShown: still.settled(options.allow), unread: [] };
}

// The pieces that an extent may name, by their number: a paragraph's are found at once, since a long text may be asked
// for thousands of its places.
function byParagraph({ pieces }: Reading): (extent: Extent) => readonly number[] {
  const of = new Map<number, number[]>();
  const others: number[] = [];
  pieces.forEach(({ place }, i) => {
    if (place.kind !== "doc-para") others.push(i);
    else if (of.has(place.para)) of.get(place.para)!.push(i);
    else of.set(place.para, [i]);
  });
  const all = pieces.map((_, i) => i);
  return (extent) => (extent.kind === "doc-para" ? [...(of.get(extent.para) ?? []), ...others] : all);
}

// All of a plain text is what its paragraphs say: a passage that stands in the whole more often than in them runs over
// two of them, or is written in another way, or broken by tags.
function provePlain(text: string, passages: Passages, inPlaces: Times): void {
  if (isPastPlain(text, passages, inPlaces)) throw unproven("still_hidden");
}
function isPastPlain(text: string, passages: Passages, inPlaces: Times): boolean {
  for (const one of sayings(text)) if (passages.isPast(inPlaces, one)) return true;
  return false;
}

// The stretches of one text, in order and joined where they touch.
function ordered(all: readonly { readonly from: number; readonly to: number }[]): { from: number; to: number }[] {
  const out: { from: number; to: number }[] = [];
  for (const s of [...all].sort((a, b) => a.from - b.from)) {
    const last = out.at(-1);
    if (last && s.from <= last.to) last.to = Math.max(last.to, s.to);
    else out.push({ from: s.from, to: s.to });
  }
  return out;
}

// ---- plain text ----

/** An XML's declaration up to the name of its encoding, the quotes about it, and the name. */
const DECLARED = /^(\s*<\?xml\b[^>]*?\sencoding\s*=\s*)(["'])([^"']*)\2/;

/** As many blanks as are looked at beside a passage. */
const PADDED = 400;

function withoutPlain(text: string, format: TextFormat, reading: Reading, cut: ReadonlyMap<number, Stretch[]>): string {
  const e = new Edits();
  let at = 0;
  reading.pieces.forEach((p, i) => {
    // A paragraph stands in the file as it was read, but that a line may end there in a carriage return too.
    const found = locate(text, p.text, at);
    if (!found) throw unproven("copy_differs");
    let past = 0;
    for (const s of ordered(cut.get(i) ?? [])) {
      const [from, to] = [found[s.from]!, found[s.to - 1]! + 1];
      // The blanks that set a column of a plain text at its place are as many as the words beside them leave.
      // Those between two passages go with the first: a change that reached into another would not be made.
      const before =
        format === "text" ? (/ {3,}$/.exec(text.slice(Math.max(past, from - PADDED), from))?.[0].length ?? 0) : 0;
      const after = format === "text" ? (/^ {3,}/.exec(text.slice(to, to + PADDED))?.[0].length ?? 0) : 0;
      e.put(from - before, to + after, `${before ? "  " : ""}${MARK}${after ? "  " : ""}`);
      past = to + after;
    }
    at = found.at(-1)! + 1;
  });
  const out = e.apply(text);
  return format === "xml" ? out.replace(DECLARED, "$1$2UTF-8$2") : out;
}

// Where each character of `part` stands in `text`, from `from` on; null where it does not.
function locate(text: string, part: string, from: number): number[] | null {
  const lines = part.split("\n");
  for (let start = text.indexOf(lines[0]!, from); start >= 0; start = text.indexOf(lines[0]!, start + 1)) {
    const out: number[] = [];
    let at = start;
    const whole = lines.every((line, k) => {
      if (k > 0) {
        if (text[at] === "\r") at++;
        else if (text[at] !== "\n") return false;
        out.push(at);
        if (text[at] === "\n") at++;
      }
      if (!text.startsWith(line, at)) return false;
      for (let i = 0; i < line.length; i++) out.push(at++);
      return true;
    });
    if (whole) return out;
  }
  return null;
}

// ---- a web page ----

export const TOKEN = /qz([0-9a-z]{5})zq/g;
const showing = (s: string): boolean => /[^\s\u00a0]/.test(s);
export const isIn = (code: Uint8Array, t: Text): boolean => t.in !== null && code[t.in.index] === 1;

/** The page read again with each of its texts named by its number (`TOKEN`), so that `found/formats` itself says which
 *  texts each passage of `reading` is made of; null where that makes other passages of it. */
export async function namedTexts(
  m: Markup,
  reading: Pick<Reading, "pieces">,
  yieldNow: (() => unknown) | undefined,
  room: Room = new Room(HELD_MOST),
): Promise<Reading | null> {
  const code = codeOf(m);
  const named = async (which: (words: string) => boolean): Promise<Reading> => {
    const probe = new Edits();
    let i = -1;
    for (const t of m.texts) {
      i++;
      const s = m.source.slice(t.from, t.to);
      const words = asRead(s);
      if (!isIn(code, t) && showing(words) && which(words))
        probe.put(t.from, t.to, kept(s, `qz${i.toString(36).padStart(5, "0")}zq`));
    }
    return readWhole(encode(probe.apply(m.source), true), "html", null, yieldNow, room);
  };
  // A reader gives no passage of a text that is signs alone, or a template's own; named, each would be one. The page is
  // read with every text named, and where that makes other passages of it, with those left as they are.
  let read = await named(() => true);
  if (read.pieces.length !== reading.pieces.length)
    read = await named((words) => /[\p{L}\p{N}]/u.test(words) && !/\{\{|\{%/.test(words));
  return read.pieces.length === reading.pieces.length ? read : null;
}

/** What holds more than a passage and its row. */
const AROUND = new Set("table tbody thead tfoot body html main article section form ul ol dl svg nav aside".split(" "));
/** The attributes by which an element says of its words what they don't, or how wide they are. */
const SAYS = new Set(
  "title name id aria-label aria-description aria-valuetext abbr alt value datetime textlength".split(" "),
);

async function withoutHtml(
  source: string,
  reading: Reading,
  cut: ReadonlyMap<number, Stretch[]>,
  passages: Passages,
  leftOut: LeftOuts,
  options: TextOptions,
  room: Room,
): Promise<string> {
  const m = scan(source, "html");
  if (!m) throw unreadable("damaged");
  const read = await namedTexts(m, reading, options.yieldNow, room);
  if (read === null) throw unproven("copy_differs");
  const e = new Edits();
  read.pieces.forEach((p, i) => {
    const list = ordered(cut.get(i) ?? []);
    if (!list.length) return;
    const text = reading.pieces[i]!.text;
    const count = (s: string): number => s.replace(/\s/g, "").length;
    let shown = 0;
    let at = 0;
    const open = new Set<number>();
    for (const t of p.text.matchAll(TOKEN)) {
      shown += count(p.text.slice(at, t.index));
      at = t.index + t[0].length;
      const piece = m.texts.at(Number.parseInt(t[1]!, 36))!;
      const raw = source.slice(piece.from, piece.to);
      const chars = charsOf(raw);
      const size = count(chars.map((c) => c.says).join(""));
      list.forEach((s, k) => {
        const [from, to] = [count(text.slice(0, s.from)) - shown, count(text.slice(0, s.to)) - shown];
        const inside = chars.filter((c) => /\S/.test(c.says)).slice(Math.max(0, from), Math.max(0, to));
        if (!inside.length) return;
        e.put(piece.from + inside[0]!.from, piece.from + inside.at(-1)!.to, open.has(k) ? "" : MARK);
        open.add(k);
      });
      shown += size;
      let parent = piece.in;
      if (list.some((s) => count(text.slice(0, s.from)) < shown && count(text.slice(0, s.to)) > shown - size))
        for (; parent; parent = parent.parent) {
          // Up to the passage and its row, an element may say of its words what they don't: the name in full, a number.
          if (AROUND.has(parent.local)) break;
          for (const a of parent.attrs) {
            const name = a.name.toLowerCase();
            const isLink = parent.local === "a" && /^(?:href|download)$/.test(name);
            if (
              !isLink &&
              !SAYS.has(name) &&
              !(/^(?:x|y|dx|dy|rotate)$/.test(name) && /[\s,]/.test(source.slice(a.from, a.to)))
            )
              continue;
            // With no quotes and nothing in it, a value would be what comes next in the tag.
            const none = /["']/.test(source[a.from - 1]!) ? "" : '""';
            const first = /^[^\s,]*/.exec(source.slice(a.from, a.to))![0];
            const isMany = !isLink && !SAYS.has(name);
            e.put(a.from, a.to, name === "href" ? "#" : isMany ? first || none : none);
            if (!isMany) leftOut.add(parent.local === "a" ? "links" : "text_descriptions");
          }
        }
    }
  });
  const first = e.apply(source).replace(/(<meta\b[^>]*?charset\s*=\s*["']?)[\w-]+/i, "$1utf-8");
  await pause(options.yieldNow);
  return onlyKept(first, passages, leftOut);
}

// A text's own white space at its ends, with `word` between.
const kept = (s: string, word: string): string => `${/^\s*/.exec(s)![0]}${word}${/\s*$/.exec(s)![0]}`;

// Each character a text shows, a reference being one, with where it is written.
function charsOf(raw: string): { says: string; from: number; to: number }[] {
  const out: { says: string; from: number; to: number }[] = [];
  let at = 0;
  const plain = (to: number): void => {
    for (; at < to; at++) out.push({ says: raw[at]!, from: at, to: at + 1 });
  };
  for (const t of raw.matchAll(REFERENCE)) {
    const says = asRead(t[0]);
    if (says === t[0]) continue;
    plain(t.index);
    at = t.index + t[0].length;
    for (let i = 0; i < says.length; i++) out.push({ says: says[i]!, from: t.index, to: at });
  }
  plain(raw.length);
  return out;
}

// Tags that end no word of the text they stand in, and comments between them.
const INLINE =
  /^(?:<\/?(?:a|abbr|acronym|b|bdi|bdo|big|cite|code|data|del|dfn|em|font|i|ins|kbd|mark|q|s|samp|small|span|strike|strong|sub|sup|time|tt|u|var|wbr)(?=[\s/>])[^>]*>)*$/i;
export const runsOn = (between: string): boolean => INLINE.test(between.replace(/<!--[\s\S]*?-->/g, ""));

// What the page's reader sets aside, its menus and banners, is shown to whoever opens the page, and has no place of its
// own to be marked by: a passage there refuses the copy. It is told by its number: the page shows it more often than its
// passages do.
function proveHtml(text: string, passages: Passages, again: Reading): void {
  const shown = placed(passages, again, asShown);
  proveKept(text, passages, shown);
  const m = scan(text, "html");
  if (!m) throw unproven("copy_differs");
  const code = codeOf(m);
  let all = "";
  let last = 0;
  for (const t of m.texts) {
    if (isIn(code, t)) continue;
    all += `${runsOn(text.slice(last, t.from)) ? "" : " "}${asShown(text.slice(t.from, t.to))}`;
    last = t.to;
  }
  if (passages.isPast(shown, all)) throw unproven("still_hidden");
}

// The passages of a page in which what may stand where the page shows it stands where it doesn't, by their number: it
// is there more often than in what of them is shown.
async function unseenIn(
  text: string,
  passages: Passages,
  again: Reading,
  { yieldNow }: TextOptions,
  room: Room,
): Promise<ReadonlySet<number>> {
  const out = new Set<number>();
  if (!again.pieces.some((p) => passages.inAllowed(asShown(p.text)))) return out;
  const m = scan(text, "html");
  if (!m) throw unproven("copy_differs");
  const hidden = unseenOf(m);
  // A film or a frame of another page most often has no words of its own, and then nothing is to be held against them.
  let hasWords = false;
  for (const t of m.texts) hasWords ||= isIn(hidden, t) && showing(text.slice(t.from, t.to));
  if (!hasWords) return out;
  const read = await namedTexts(m, again, yieldNow, room);
  if (read === null) throw unproven("copy_differs");
  read.pieces.forEach((p, i) => {
    const saying = (isAll: boolean): string =>
      p.text.replace(TOKEN, (_, n: string) => {
        const one = m.texts.at(Number.parseInt(n, 36))!;
        return isAll || !isIn(hidden, one) ? asShown(text.slice(one.from, one.to)) : " ";
      });
    if (passages.isPast(passages.timesIn(saying(false)), saying(true))) out.add(i);
  });
  return out;
}

// How often the passages of a reading show what was removed.
function placed(passages: Passages, again: Reading, says: (s: string) => string): Times {
  const times: Times = new Map();
  let before: string | null = null;
  for (const p of again.pieces) {
    const now = says(p.text);
    addTimes(times, passages.timesIn(now));
    addTimes(times, passages.timesAcross(before, now));
    before = now;
  }
  return times;
}

// ---- a delimited file ----

export const DELIMITERS: Readonly<Record<DelimiterName, string>> = { comma: ",", semicolon: ";", tab: "\t", pipe: "|" };

export interface Field {
  readonly row: number;
  readonly column: number;
  readonly from: number;
  readonly to: number;
  readonly says: string;
}

// Every field with where it is written, its quotes included.
export function fieldsOf(text: string, delimiter: string | null): Field[] {
  const out: Field[] = [];
  let [at, row, column] = [0, 1, 1];
  while (at < text.length) {
    const from = at;
    let says = "";
    if (text[at] === '"') {
      at++;
      for (;;) {
        const q = text.indexOf('"', at);
        if (q < 0) throw unreadable("damaged");
        says += text.slice(at, q);
        at = q + 1;
        if (text[at] !== '"') break;
        says += '"';
        at++;
      }
    }
    const rest = at;
    while (at < text.length && text[at] !== delimiter && text[at] !== "\n" && text[at] !== "\r") at++;
    says += text.slice(rest, at);
    out.push({ row, column, from, to: at, says });
    if (text[at] === delimiter && delimiter !== null) {
      at++;
      column++;
      if (at === text.length) out.push({ row, column, from: at, to: at, says: "" });
      continue;
    }
    if (text[at] === "\r") at++;
    if (text[at] === "\n") at++;
    row++;
    column = 1;
  }
  return out;
}

async function redactRows(
  bytes: Uint8Array,
  decoded: Decoded,
  asked: readonly Asked[],
  passages: Passages,
  options: TextOptions,
): Promise<Copy> {
  const read = await readCells(bytes, { whole: "delimited" }, { charset: options.charset });
  if (!read.ok) throw unreadable(read.code === "over-limit" ? "too_large" : "damaged");
  const delimiter = read.dialect?.delimiter ? DELIMITERS[read.dialect.delimiter] : null;
  const { text } = decoded;
  const fields = fieldsOf(text, delimiter);
  const at = cellsAt(read);
  for (const f of fields) if ((at.get(`${f.row}:${f.column}`) ?? "") !== f.says) throw unproven("copy_differs");

  // Where the fields of each row begin, since a long table may be asked for thousands of its cells.
  const starts: number[] = [];
  fields.forEach(({ row }, i) => {
    while (starts.length <= row) starts.push(i);
  });
  // What is taken out of each field: some of its characters, or with `null` all of them.
  const removed = new Map<Field, (readonly [from: number, to: number])[] | null>();
  for (const { place, index } of asked) {
    if (place.at !== "extent") continue;
    const { extent } = place;
    if (extent.kind !== "sheet-cell" && (extent.kind !== "sheet-range" || extent.run !== undefined))
      throw noPlace("place_kind", index);
    const { chars } = place;
    if (chars && extent.kind !== "sheet-cell") throw noPlace("place_kind", index);
    const range: CellRange = readRange(extent, index);
    if (range.sheet !== "csv") throw noPlace("place_absent", index);
    const rows = fields.slice(starts[range.top] ?? fields.length, starts[range.bottom + 1] ?? fields.length);
    const within = rows.filter((f) => f.column >= range.left && f.column <= range.right);
    if (!within.length) throw noPlace("place_absent", index);
    const filled = within.filter((f) => f.says.trim() !== "");
    if (!filled.length) throw noPlace("place_empty", index);
    for (const f of filled) {
      const says = chars ? charsIn(f.says, chars, index) : f.says;
      passages.add(index, says);
      const own = removed.get(f);
      if (!chars || own === null) removed.set(f, null);
      else if (own === undefined) removed.set(f, [chars]);
      else own.push(chars);
    }
  }
  const e = new Edits();
  const left = new Map<Field, string>();
  for (const [f, stretches] of removed) {
    const says = stretches === null ? MARK : withoutStretches(f.says, stretches);
    left.set(f, says);
    // A field keeps the quotes it was in, where anything of it stays.
    const isQuoted =
      says !== MARK && (text[f.from] === '"' || /["\r\n]/.test(says) || says.includes(delimiter ?? "\n"));
    e.put(f.from, f.to, isQuoted ? `"${says.replaceAll('"', '""')}"` : says);
  }
  const out = e.apply(text);
  const copy = encode(out, decoded.marked);
  const again = await readCells(copy, { whole: "delimited" });
  if (!again.ok || again.dialect?.delimiter !== read.dialect?.delimiter) throw unproven("copy_differs");
  const now = cellsAt(again);
  if (now.size !== at.size) throw unproven("copy_differs");
  const still = new StillShown(passages);
  const inCells: Times = new Map();
  let before: { readonly row: number; readonly says: string } | null = null;
  for (const f of fields) {
    const says = now.get(`${f.row}:${f.column}`) ?? "";
    if (says !== (left.get(f) ?? f.says)) throw unproven("copy_differs");
    const beside: string | null = before?.row === f.row ? before.says : null;
    before = { row: f.row, says };
    addTimes(inCells, passages.timesIn(says));
    addTimes(inCells, passages.timesAcross(beside, says));
    const joined = Passages.across(beside, says);
    const stood = passages.standing(says);
    const cell = `${letters(f.column)}${f.row}`;
    still.note(
      { kind: "sheet-cell", ref: `csv!${cell}`, sheet: "csv", cell },
      joined === null ? stood : bothStood(stood, passages.standing(joined)),
    );
  }
  // One that stands in the whole more often than in its cells runs over two, and is told by those, or is written in another
  // way.
  const whole = decode(copy, "delimited", null).text;
  if (isPastPlain(whole, passages, inCells)) {
    noteAcross(
      fields.map((f) => ({ cell: f, says: now.get(`${f.row}:${f.column}`) ?? "" })),
      passages,
      still,
      inCells,
    );
    provePlain(whole, passages, inCells);
  }
  const { holdsFiles } = await readPieces(copy, "delimited", null, options.yieldNow, new Room(TEXTS_MOST), () => {});
  if (holdsFiles) throw unproven("part_unread");
  return { bytes: copy, stillShown: still.settled(options.allow), unread: [] };
}

/** Over how many cells beside each other a passage is looked for: a name over two or three, with an empty one between. */
const ACROSS_CELLS = 4;

/** Notes each cell over which, with those beside it, a removed passage still stands that none of them holds by itself, as a
 *  first and a last name in two columns, and adds how often that is to `times`. */
// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
function noteAcross(
  cells: readonly { readonly cell: Pick<Field, "row" | "column">; readonly says: string }[],
  passages: Passages,
  still: StillShown,
  times: Times,
): void {
  /** What the cells from `i` up to `to` say together. */
  const said = (i: number, to: number): string =>
    cells
      .slice(i, to)
      .map(({ says }) => says)
      .join(" ");
  for (let many = 2; many <= ACROSS_CELLS; many++)
    for (let i = 0; i + many <= cells.length; i++) {
      const [first, last] = [cells[i]!, cells[i + many - 1]!];
      if (first.says.trim() === "" || last.says.trim() === "") continue;
      const whole = passages.timesIn(said(i, i + many));
      if (whole.size === 0) continue;
      const within = [said(i, i + many - 1), said(i + 1, i + many)] as const;
      const both = passages.timesIn(said(i + 1, i + many - 1));
      const [a, b] = [passages.timesIn(within[0]), passages.timesIn(within[1])];
      const isHome = many === 2 && first.cell.row === last.cell.row;
      // A house number and its street in two cells were counted as the cells were gone through.
      const counted: Times = isHome ? passages.timesAcross(first.says, last.says) : new Map();
      const more: Times = new Map();
      for (const [w, n] of whole) {
        const own = n - (a.get(w) ?? 0) - (b.get(w) ?? 0) + (both.get(w) ?? 0) - (counted.get(w) ?? 0);
        if (own > 0) more.set(w, own);
      }
      if (more.size === 0) continue;
      addTimes(times, more);
      const alone = within.map((one) => passages.standing(one).stops);
      const stood = passages.standing(said(i, i + many));
      // What those beside each other say already was noted there; but not where it was let stand, and may not here.
      const isNoted = (key: string, mayStay: boolean): boolean =>
        alone.some((stops) => stops.has(key) && (mayStay || !stops.get(key)!.mayStay));
      const stops = new Map([...stood.stops].filter(([key, { mayStay }]) => !isNoted(key, mayStay)));
      for (const { cell } of cells.slice(i, i + many)) {
        const at = `${letters(cell.column)}${cell.row}`;
        still.note({ kind: "sheet-cell", ref: `csv!${at}`, sheet: "csv", cell: at }, { ...stood, stops });
      }
    }
}

const letters = (n: number): string =>
  (n > 26 ? letters(Math.floor((n - 1) / 26)) : "") + String.fromCharCode(65 + ((n - 1) % 26));

function cellsAt(read: CellsRead): Map<string, string> {
  const out = new Map<string, string>();
  read.rows.forEach((row, y) => {
    row.forEach((text, x) => {
      if (text !== null && text !== "") out.set(`${read.rowNumbers[y]}:${read.firstColumn + x}`, text);
    });
  });
  return out;
}
