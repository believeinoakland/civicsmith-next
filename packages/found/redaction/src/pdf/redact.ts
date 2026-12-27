// The copy of a PDF. Each page a place names is written again without what is in the place; annotations, fonts and
// descriptions that would repeat it follow; what no page shows is left out or searched; and the file is written afresh
// from what is left. The copy is then opened and read again, by this package's own walk and by `found/formats-pdf`.

import { type PdfReading, readPdf } from "@civicsmith/found-formats-pdf";
import type { Extent } from "@civicsmith/found-passages";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { pictureTells } from "../details.ts";
import type { Asked } from "../places.ts";
import { bytesOf, concat, decodeAs, digestOf, latin1 } from "../platform.ts";
import { pause } from "../reading.ts";
import { noPlace, Room, unproven, unreadable } from "../refusal.ts";
import { type Copy, type LeftOuts, type Passages, shownOr } from "../words.ts";
import { expand } from "../xml.ts";
import { type Area, type Matrix, meets, type Rect, Shown, Walk, walkContent } from "./content.ts";
import { cutFonts, emptyText } from "./font-cut.ts";
import {
  compressed,
  copyOf,
  type Dict,
  dict,
  Graph,
  isStream,
  list,
  name,
  nameOf,
  numberText,
  type Obj,
  type PdfValue,
  ref,
  refOf,
  type Stream,
  text,
  textOf,
  writePdf,
} from "./graph.ts";
import { Names } from "./names.ts";
import { checkPicture, cutPicture } from "./pictures.ts";
import { scrubbed } from "./scrub.ts";

type Entries = Readonly<Record<string, PdfValue>>;

const SAME: Matrix = [1, 0, 0, 1, 0, 0];

/** A page as it is shown: the part of it in sight, how it is turned, and how many points a unit of it is. */
interface Sheet {
  readonly box: Rect;
  readonly turn: number;
  readonly unit: number;
}

const ordered = (r: readonly number[]): Rect => [
  Math.min(r[0]!, r[2]!),
  Math.min(r[1]!, r[3]!),
  Math.max(r[0]!, r[2]!),
  Math.max(r[1]!, r[3]!),
];

function sheetOf(g: Graph, page: number): Sheet {
  const media = g.numbers(g.inherited(page, "MediaBox"));
  const crop = g.numbers(g.inherited(page, "CropBox"));
  const whole: Rect = media?.length === 4 ? ordered(media) : [0, 0, 612, 792];
  const c = crop?.length === 4 ? ordered(crop) : whole;
  const cut: Rect = [
    Math.max(whole[0], c[0]),
    Math.max(whole[1], c[1]),
    Math.min(whole[2], c[2]),
    Math.min(whole[3], c[3]),
  ];
  const turn = (((g.number(g.inherited(page, "Rotate")) ?? 0) % 360) + 360) % 360;
  return {
    box: cut[0] < cut[2] && cut[1] < cut[3] ? cut : whole,
    turn,
    unit: g.number(g.inherited(page, "UserUnit")) ?? 1,
  };
}

// A rectangle from the top left of the page as it is shown, in the page's own space.
function onSheet({ box: [bx0, by0, bx1, by1], turn, unit }: Sheet, b: readonly number[]): Rect {
  const [x0, y0, x1, y1] = b.map((n) => n / unit) as [number, number, number, number];
  switch (turn) {
    case 90:
      return [bx0 + y0, by0 + x0, bx0 + y1, by0 + x1];
    case 180:
      return [bx1 - x1, by0 + y0, bx1 - x0, by0 + y1];
    case 270:
      return [bx1 - y1, by1 - x1, bx1 - y0, by1 - x0];
    default:
      return [bx0 + x0, by1 - y1, bx0 + x1, by1 - y0];
  }
}

/** What is asked of a page: areas of it, or all of it for the first place that says so. */
interface PageCut {
  readonly areas: Area[];
  whole: number | null;
}

function cutsOf(g: Graph, asked: readonly Asked[], fields: Map<number, string>): Map<number, PageCut> {
  const cuts = new Map<number, PageCut>();
  for (const { place, index } of asked) {
    if (place.at === "metadata") {
      fields.set(index, place.field);
      continue;
    }
    let page: number;
    let rect: Rect | null = null;
    if (place.at === "extent") {
      const { extent } = place;
      if (extent.kind === "envelope" && extent.item === "core-property" && extent.name !== null) {
        fields.set(index, extent.name);
        continue;
      }
      const painted = extent.kind === "image" && extent.page !== undefined && extent.rect !== undefined;
      // A run of a page's text is a reading's own cut of it, and stands in no one place on the page.
      if ((extent.kind !== "pdf-page" && !painted) || ("run" in extent && extent.run !== undefined) || place.chars)
        throw noPlace("place_kind", index);
      page = extent.page!;
      rect = extent.rect ? ordered(extent.rect) : null;
    } else page = place.page;
    if (page >= g.pages.length) throw noPlace("place_absent", index);
    const sheet = sheetOf(g, g.pages[page]!);
    if (place.at === "area") {
      rect = onSheet(sheet, place.box);
      if (!meets(rect, sheet.box)) throw noPlace("place_absent", index);
    }
    const cut = cuts.get(page) ?? { areas: [], whole: null };
    cuts.set(page, cut);
    if (rect) cut.areas.push({ rect, place: index });
    else cut.whole ??= index;
  }
  return cuts;
}

const EVERYWHERE: Rect = [-1e9, -1e9, 1e9, 1e9];

/** A page's content as one, or null where a part of it is not read. */
export async function contentOf(g: Graph, page: number): Promise<Uint8Array | null> {
  const c = g.dict(ref(page))?.Contents;
  const parts = g.array(c) ?? (c === undefined ? [] : [c]);
  const read: Uint8Array[] = [];
  const room = new Room(CONTENT_MOST);
  for (const p of parts) {
    const s = g.get(p);
    if (s === null) continue;
    const plain = isStream(s) ? await g.plain(s) : null;
    if (!plain) return null;
    room.take(plain.length);
    read.push(plain);
  }
  // One alone as it is, so that a large one isn't held twice.
  return read.length === 1 ? read[0]! : concat(read.flatMap((plain) => [plain, NEWLINE]));
}
const NEWLINE = Uint8Array.of(10);
/** What the parts of a page's content may come to, one named again and again too, as in the reader. */
const CONTENT_MOST = boundOf("pdf", "page_content");

export const annotationsOf = (g: Graph, page: number): readonly PdfValue[] => g.array(g.dict(ref(page))?.Annots) ?? [];

/** Everything an annotation draws. */
export function* drawnBy(g: Graph, annotation: Entries): Generator<PdfValue> {
  const looks = g.dict(annotation.AP);
  for (const k of ["N", "R", "D"]) {
    const v = looks?.[k];
    if (v === undefined) continue;
    if (isStream(g.get(v))) yield v;
    else for (const x of Object.values(g.dict(v) ?? {})) if (isStream(g.get(x))) yield x;
  }
}

/** The text a page shows, its annotations' included, and what it uses; `cut`, the page written again without that. */
async function walkPage(
  walk: Walk,
  g: Graph,
  page: number,
  areas: readonly Area[],
): Promise<{ readonly text: string; readonly again: Awaited<ReturnType<typeof walkContent>> | null }> {
  const shown = new Shown();
  const plain = await contentOf(g, page);
  if (!plain) walk.partial = true;
  const again = plain ? await walkContent(walk, plain, g.inherited(page, "Resources"), SAME, areas, shown) : null;
  if (!again && areas.length) throw unproven("page_unread", areas[0]!.place);
  for (const a of annotationsOf(g, page)) {
    const d = g.dict(a);
    if (!d || (areas.length > 0 && inAreas(g, d, areas).length > 0)) continue;
    for (const v of drawnBy(g, d)) {
      const s = g.get(v);
      const drawn = isStream(s) ? await g.plain(s) : null;
      if (!drawn) walk.partial = true;
      if (!drawn || !isStream(s)) continue;
      shown.stop();
      await walkContent(walk, drawn, s.dict.Resources, SAME, [], shown);
    }
  }
  return { text: shown.text, again };
}

const inAreas = (g: Graph, annotation: Entries, areas: readonly Area[]): Area[] => {
  const r = g.numbers(annotation.Rect);
  if (r?.length !== 4) return [...areas];
  const [x0, y0, x1, y1] = ordered(r);
  const box: Rect = [x0 - 0.05, y0 - 0.05, x1 + 0.05, y1 + 0.05];
  return areas.filter((a) => meets(box, a.rect));
};

export const place = (page: number): Extent => ({ kind: "pdf-page", ref: `page ${page + 1}`, page });

/** How many pages a file has, and what each says to its reader, by a digest: a text as long as a file can hold isn't held
 *  beside the copy's. */
interface Original {
  readonly pages: number;
  readonly said: readonly string[];
}

async function saidBy(bytes: Uint8Array): Promise<Original> {
  const read = await readPdf(bytes);
  if (!read.ok) throw unreadable(read.code === "too-large-to-read" ? "too_large" : "damaged");
  return { pages: read.pages, said: await digestsOf(read) };
}
async function digestsOf(read: PdfReading): Promise<readonly string[]> {
  const said: string[] = [];
  for (const { text } of read.text.pages) said.push(await digestOf(text));
  return said;
}

/** What is looked for of all that was removed may weigh. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const SOUGHT_MOST = 32 * 1024 * 1024;

/** A redacted copy of a PDF, proved. */
export async function redactPdf(
  bytes: Uint8Array,
  asked: readonly Asked[],
  passages: Passages,
  leftOut: LeftOuts,
  allow: boolean,
  yieldNow: (() => unknown) | undefined,
): Promise<Copy> {
  const rest = (): Promise<void> => pause(yieldNow);
  const g = await Graph.open(bytes);
  g.release();
  const original = await saidBy(bytes);
  const fields = new Map<number, string>();
  const cuts = cutsOf(g, asked, fields);

  const walk = new Walk(g, (s, m, areas) => cutPicture(g, s, m, areas));
  const gone = new Set<number>();
  passages.within(new Room(SOUGHT_MOST));
  const worded = new Set<number>();
  let unknown: number | null = null;
  for (const [i, page] of g.pages.entries()) {
    await rest();
    const cut = cuts.get(i);
    if (!cut) {
      await walkPage(walk, g, page, []);
      continue;
    }
    if (cut.whole !== null) await cutWhole(walk, g, page, cut.whole, passages, gone, leftOut);
    else await cutAreas(walk, g, page, cut.areas, passages, gone, leftOut);
    // A page's own words are let go once it is known what to look for of them.
    for (const [at, shown] of walk.words) {
      if (UNKNOWN_WORD.test(shown.text)) unknown ??= at;
      passages.add(at, shown.text);
      if (shown.text.trim()) worded.add(at);
    }
    walk.words.clear();
  }
  if (unknown !== null) throw unproven("letters_unknown", unknown);
  for (const at of walk.pictured) passages.unread(at);
  for (const cut of cuts.values())
    for (const at of [...cut.areas.map((a) => a.place), ...(cut.whole === null ? [] : [cut.whole])]) {
      if (!walk.found.has(at)) throw noPlace("place_empty", at);
      if (!worded.has(at)) passages.unread(at);
    }
  // A page that could not be read may show or hide anything.
  if (walk.partial) throw unproven("page_unread");
  if (walk.cutShapes) leftOut.add("drawings");
  if (walk.cutDescriptions) leftOut.add("text_descriptions");
  removeFields(g, fields, passages);
  for (const n of await cutFonts(g, walk.fonts, leftOut)) gone.add(n);
  for (const n of gone) g.objects.delete(n);
  const names = new Names(passages);
  await rest();
  cleanObjects(
    g,
    new Set([...cuts.keys()].map((i) => g.pages[i]!)),
    await seenApart(g),
    ...([walk, passages, names, leftOut] as const),
  );
  g.forget();
  await rest();
  await cleanStreams(g, walk, passages, names, leftOut);
  if (names.any) leftOut.add("hidden_words");
  if (savedBefore(bytes)) leftOut.add("earlier_versions");

  const copy = writePdf(g);
  // The proof reads the copy by itself, and needs the room.
  g.release();
  await rest();
  const { shownAt, unread } = await provePdf(copy, original, cuts, walk, passages, rest);
  return { bytes: copy, stillShown: shownOr(shownAt, allow), unread };
}

// One sign alone is a bullet or an arrow; two together, or one that touches a letter, are of a word that cannot be
// looked for.
export const UNKNOWN_WORD = /\ufffd{2}|[\p{L}\p{N}]\ufffd|\ufffd[\p{L}\p{N}]/u;

const black = ([x0, y0, x1, y1]: Rect): string =>
  `q 0 g ${[x0, y0, x1 - x0, y1 - y0].map(numberText).join(" ")} re f Q\n`;

function setPage(g: Graph, page: number, change: (d: Dict) => void): void {
  const d = copyOf(g.dict(ref(page))!);
  change(d);
  g.objects.set(page, dict(d));
}

async function cutAreas(
  walk: Walk,
  g: Graph,
  page: number,
  areas: readonly Area[],
  passages: Passages,
  gone: Set<number>,
  leftOut: LeftOuts,
): Promise<void> {
  const { again } = await walkPage(walk, g, page, areas);
  const left = await dropAnnotations(walk, g, page, areas, passages, gone, leftOut);
  const content = await g.addStream(
    copyOf({}),
    concat([bytesOf("q\n"), again!.bytes, bytesOf("Q\n"), ...areas.map((a) => bytesOf(black(a.rect)))]),
  );
  setPage(g, page, (d) => {
    d.Contents = ref(content);
    d.Resources = dict(again!.resources);
    if (d.Annots !== undefined) d.Annots = list(left);
  });
}

async function cutWhole(
  walk: Walk,
  g: Graph,
  page: number,
  at: number,
  passages: Passages,
  gone: Set<number>,
  leftOut: LeftOuts,
): Promise<void> {
  // A page whose letters cannot be read goes whole all the same; only what it said cannot then be looked for.
  const seen = new Walk(g, null);
  const { text: words, again } = await walkPage(seen, g, page, []);
  for (const [key, use] of seen.fonts) {
    const held = walk.fonts.get(key);
    const into = held ?? { ...use, before: new Map<number, number>(), after: new Set<number>() };
    if (!held) walk.fonts.set(key, into);
    for (const [code, bytes] of use.before) walk.note(into, code, bytes);
  }
  const annotations = annotationsOf(g, page).length > 0;
  if (!again || again.isDrawn || annotations) walk.found.add(at);
  if (!again) throw unproven("page_unread", at);
  // What repeats on other pages, a letterhead's picture as its words, is not what a page is marked for.
  for (const n of seen.met) walk.met.add(n);
  if (seen.pictures > 0) walk.pictured.add(at);
  const shown = walk.words.get(at) ?? new Shown();
  shown.text += ` ${words}`;
  walk.words.set(at, shown);
  await dropAnnotations(walk, g, page, [{ rect: EVERYWHERE, place: at }], passages, gone, leftOut);
  const content = await g.addStream(copyOf({}), bytesOf(black(sheetOf(g, page).box)));
  setPage(g, page, (d) => {
    d.Contents = ref(content);
    d.Resources = dict(copyOf({}));
    delete d.Annots;
  });
}

/** What a person sees or is told of an annotation or a field, beside what it draws. */
export const SEEN = new Set(["Contents", "RC", "V", "DV", "RV", "TU", "T", "Subj", "Opt", "CA", "AC"]);
/** Of those, what stands in it, and is not said of it. */
const STANDS = new Set(["Contents", "RC", "V", "DV", "RV"]);
/** What of an annotation leads to other things than its own words. */
const ELSEWHERE = new Set(["P", "Parent", "Popup", "IRT", "AP", "Kids", "Dest", "A", "AA", "OC", "FS", "StructParent"]);

/** What the words of one annotation may weigh. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const WORDS_MOST = 16 * 1024 * 1024;

/** An annotation's words and where they stand: in arrays, in dictionaries of its own, in streams, and in objects apart,
 *  whose numbers and keys are added to `apart`. */
export async function wordsOf(
  g: Graph,
  annotation: Entries,
  keys: ReadonlySet<string>,
  apart?: Map<number, string>,
): Promise<string[]> {
  const out: string[] = [];
  const room = new Room(WORDS_MOST);
  const say = (words: string): void => {
    room.take(32 + 2 * words.length);
    out.push(words);
  };
  const met = new Set<number>();
  const take = async (v: Obj | undefined, key: string): Promise<void> => {
    const n = refOf(v);
    if (n !== null) {
      if (met.has(n)) return;
      met.add(n);
      apart?.set(n, key);
    }
    const o = g.get(v);
    if (o === null || typeof o !== "object") return;
    if (o.t === "str") {
      if (keys.has(key)) say(textOf(o) ?? "");
    } else if (o.t === "arr") for (const x of o.items) await take(x, key);
    else if (o.t === "dict") await each(o.map);
    else if (o.t === "stream" && keys.has(key)) say(asText((await g.plain(o)) ?? new Uint8Array(0)));
  };
  const each = async (d: Entries): Promise<void> => {
    for (const [k, x] of Object.entries(d)) if (!ELSEWHERE.has(k)) await take(x, k);
  };
  await each(annotation);
  return out;
}

// A stream that holds a text, rich or plain: without its tags.
const asText = (plain: Uint8Array): string => {
  const marked = plain[0] === 0xfe || plain[0] === 0xff;
  return expand((marked ? textOf(text(plain))! : decodeAs(plain, "utf-8")).replace(/<[^>]*>/g, " "));
};

const covers = (area: Rect, r: readonly number[]): boolean => {
  const [x0, y0, x1, y1] = ordered(r);
  return x0 >= area[0] - 0.05 && y0 >= area[1] - 0.05 && x1 <= area[2] + 0.05 && y1 <= area[3] + 0.05;
};

// Takes out the annotations that stand in an area, with the fields they show; answers those left.
async function dropAnnotations(
  walk: Walk,
  g: Graph,
  page: number,
  areas: readonly Area[],
  passages: Passages,
  gone: Set<number>,
  leftOut: LeftOuts,
): Promise<PdfValue[]> {
  const left: PdfValue[] = [];
  for (const a of annotationsOf(g, page)) {
    const d = g.dict(a);
    if (!d) continue;
    const hit = inAreas(g, d, areas);
    if (!hit.length) {
      left.push(a);
      continue;
    }
    const said = await wordsOf(g, d, STANDS);
    const rect = g.numbers(d.Rect);
    if (rect?.length === 4 && !hit.some((h) => covers(h.rect, rect)))
      leftOut.add(g.name(d.Subtype) === "Link" ? "links" : "notes");
    const n = refOf(a);
    if (n !== null) gone.add(n);
    // A field shown in several places keeps its value apart from them.
    for (let up = refOf(d.Parent), i = 0; up !== null && i < 64; i++) {
      const field = copyOf(g.dict(ref(up)) ?? {});
      if (!("FT" in field || "Kids" in field) || nameOf(field.Type) === "Page") break;
      for (const k of ["V", "DV", "RV"]) {
        said.push(...(await wordsOf(g, k in field ? { [k]: field[k]! } : {}, STANDS)));
        delete field[k];
      }
      g.objects.set(up, dict(field));
      up = refOf(field.Parent);
    }
    // What it draws may say more than it states, as a stamp does.
    const drawn = new Walk(g, null);
    const shown = new Shown();
    for (const v of drawnBy(g, d)) {
      const s = g.get(v);
      const plain = isStream(s) ? await g.plain(s) : null;
      if (!plain) drawn.partial = true;
      if (!plain || !isStream(s)) continue;
      shown.stop();
      await walkContent(drawn, plain, s.dict.Resources, SAME, [], shown);
    }
    for (const { place: at } of hit) {
      walk.found.add(at);
      for (const words of [...said, ...shown.text.split("\n")]) if (words.trim()) passages.add(at, words);
      if (drawn.partial || drawn.pictures > 0 || UNKNOWN_WORD.test(shown.text)) passages.unread(at);
    }
  }
  return left;
}

function removeFields(g: Graph, fields: ReadonlyMap<number, string>, passages: Passages): void {
  const packet = g.get(g.dict(ref(g.root))?.Metadata);
  for (const [index, field] of fields) {
    const said = g.info && field in g.info ? g.info[field] : undefined;
    // The second record of a file's properties never stays, so a property only it states is gone with it.
    if (said === undefined && !(isStream(packet) && latin1(packet.raw).includes(field)))
      throw noPlace("place_absent", index);
    if (said === undefined) continue;
    passages.add(index, textOf(g.get(said)) ?? "", false);
    delete g.info![field];
  }
}

// Whether the file was saved more than once: each time adds an index of its own, and a file laid out for the web has two
// from one. The bytes are searched where they are, since a large file as text would be held a second time.
function savedBefore(bytes: Uint8Array): boolean {
  const word = bytesOf("startxref");
  let indexes = 0;
  for (let i = bytes.indexOf(word[0]!); i >= 0; i = bytes.indexOf(word[0]!, i + 1))
    if (word.every((c, k) => bytes[i + k] === c)) indexes++;
  return indexes > (/\/Linearized\b/.test(latin1(bytes, 0, Math.min(bytes.length, 2048))) ? 2 : 1);
}

// ---- what no page shows ----

/** What of a catalog a copy keeps; the rest acts, signs, describes or belongs to a program. */
const CATALOG = new Set(
  "Type Version Extensions Pages PageLabels Names Dests ViewerPreferences PageLayout PageMode Outlines Threads StructTreeRoot MarkInfo Lang AcroForm OCProperties OutputIntents URI".split(
    " ",
  ),
);
const ACTS = new Set(
  "JavaScript Launch SubmitForm ImportData ResetForm Rendition Sound Movie RichMediaExecute GoTo3DView GoToE".split(
    " ",
  ),
);
const HOLDS_FILE = new Set("FileAttachment RichMedia Screen Movie Sound 3D".split(" "));
const DROPPED: Readonly<Record<string, Parameters<LeftOuts["add"]>[0]>> = {
  Metadata: "file_details",
  PieceInfo: "program_data",
  LastModified: "program_data",
  Thumb: "thumbnails",
  AF: "attached_files",
  EF: "attached_files",
  AA: "active_content",
};
const isDict = (v: PdfValue): boolean => typeof v === "object" && v?.t === "dict";
/** Strings that are the format's own words. */
const TECHNICAL = new Set(["Registry", "Ordering", "FontFamily"]);

/** The words of a string under `key`: of one that says how letters look, all but the names it gives fonts by. */
const saidIn = (v: Obj, key: string): string => {
  const said = textOf(v) ?? "";
  return key === "DA" ? said.replace(/\/[^\s/]*/g, " ") : said;
};

/** The streams of a file by what they are, by number: all of them; contents some page paints; and those whose bytes are a
 *  font's program or a colour profile, which speak of themselves. */
function streamsOf(g: Graph, walk: Walk) {
  const contents = new Set(walk.painted);
  const own = new Set<number>();
  const streams: number[] = [];
  const profile = (v: PdfValue | undefined): void => {
    const items = g.array(v);
    if (items && g.name(items[0]) === "ICCBased") own.add(refOf(items[1]) ?? -1);
    // One colour space may rest on another.
    else for (const x of items ?? []) if (typeof x === "object" && x?.t === "arr") profile(x);
  };
  const look = (v: Obj): void => {
    if (v === null || typeof v !== "object") return;
    if (v.t === "arr") {
      profile(v);
      for (const x of v.items) look(x);
    } else if (v.t === "dict" || v.t === "stream")
      for (const [k, x] of Object.entries(v.t === "dict" ? v.map : v.dict)) {
        if (/^(?:FontFile[23]?|DestOutputProfile)$/.test(k)) own.add(refOf(x) ?? -1);
        look(x);
      }
  };
  for (const [n, o] of g.objects) {
    if (isStream(o)) streams.push(n);
    look(o);
  }
  for (const page of g.pages) {
    const c = g.dict(ref(page))?.Contents;
    for (const p of [...(g.array(c) ?? []), ...(c === undefined ? [] : [c])]) contents.add(refOf(p) ?? -1);
    for (const a of annotationsOf(g, page)) for (const v of drawnBy(g, g.dict(a) ?? {})) contents.add(refOf(v) ?? -1);
  }
  return { streams, contents, own };
}

const isPicture = (g: Graph, s: Stream): boolean => g.name(s.dict.Subtype) === "Image";
const isContent = (g: Graph, s: Stream): boolean =>
  g.name(s.dict.Subtype) === "Form" || s.dict.PatternType !== undefined;

/** What a picture's own coding holds beside its points: its bytes stripped, or whether it tells. */
async function detailsOf(g: Graph, s: Stream, passages: Passages): Promise<Uint8Array | "nothing" | "tells"> {
  const filters = g.array(s.dict.Filter);
  const last = filters ? g.name(filters.at(-1)) : g.name(s.dict.Filter);
  const coded = /^(?:DCT(?:Decode)?|JPXDecode)$/.test(last ?? "") ? await g.coded(s) : null;
  return coded ? pictureTells(coded, passages) : "nothing";
}

// Takes what repeats a removed passage out of every stream no letter of which is shown: what a content states and does
// not paint, a picture's details, a text some program left. What no page paints is emptied.
async function cleanStreams(g: Graph, walk: Walk, passages: Passages, names: Names, leftOut: LeftOuts): Promise<void> {
  for (const page of g.pages) {
    const plain = await contentOf(g, page);
    const left = plain && scrubbed(plain, passages, names);
    if (!left) continue;
    leftOut.add("hidden_words");
    const content = await g.addStream(copyOf({}), left);
    setPage(g, page, (d) => {
      d.Contents = ref(content);
    });
  }
  const { streams, contents, own } = streamsOf(g, walk);
  const seen = await seenApart(g);
  const pages = new Set(g.pages.flatMap((p) => pageStreams(g, p)));
  for (const n of streams) {
    if (own.has(n) || pages.has(n) || seen.has(n)) continue;
    const s = g.objects.get(n) ?? null;
    if (!isStream(s)) continue;
    if (isPicture(g, s)) {
      const told = await detailsOf(g, s, passages);
      if (told === "tells") throw unproven("still_hidden");
      if (told === "nothing") continue;
      const filters = g.array(s.dict.Filter);
      const parms = g.array(s.dict.DecodeParms);
      const d = copyOf(s.dict);
      if (filters) d.Filter = filters.at(-1)!;
      if (parms) d.DecodeParms = parms.at(-1) ?? null;
      g.objects.set(n, { t: "stream", dict: d, raw: told, from: null });
      leftOut.add("file_details");
      continue;
    }
    const plain = await g.plain(s);
    if (contents.has(n)) {
      const left = plain && scrubbed(plain, passages, names);
      if (!left) continue;
      leftOut.add("hidden_words");
      g.objects.set(n, await compressed(s.dict, left));
      continue;
    }
    if (isContent(g, s)) {
      g.objects.set(n, await compressed(s.dict, new Uint8Array(0)));
      continue;
    }
    if (plain && !passages.inBytes(plain)) continue;
    g.objects.set(n, await compressed(s.dict, new Uint8Array(0)));
    leftOut.add(plain ? "hidden_words" : "program_data");
  }
}

const pageStreams = (g: Graph, page: number): number[] => {
  const c = g.dict(ref(page))?.Contents;
  return [...(c === undefined ? [] : [c]), ...(g.array(c) ?? [])].flatMap((p) => refOf(p) ?? []);
};

// The objects apart that hold what an annotation says, with the key it says it under.
async function seenApart(g: Graph): Promise<Map<number, string>> {
  const out = new Map<number, string>();
  for (const page of g.pages) for (const a of annotationsOf(g, page)) await wordsOf(g, g.dict(a) ?? {}, SEEN, out);
  return out;
}

function cleanObjects(
  g: Graph,
  pages: ReadonlySet<number>,
  seenIn: ReadonlyMap<number, string>,
  walk: Walk,
  passages: Passages,
  names: Names,
  leftOut: LeftOuts,
): void {
  const root = copyOf(g.dict(ref(g.root))!);
  const listed = g.dict(root.Names);
  if (listed?.EmbeddedFiles || root.AF || root.Collection) leftOut.add("attached_files");
  if (listed?.JavaScript || root.OpenAction !== undefined || root.AA) leftOut.add("active_content");
  if (root.Metadata) leftOut.add("file_details");
  if (root.Perms || root.DSS) leftOut.add("signatures");
  if (root.PieceInfo) leftOut.add("program_data");
  for (const k of Object.keys(root)) if (!CATALOG.has(k)) delete root[k];
  if (listed) root.Names = dict(copyOf(listed.Dests === undefined ? {} : { Dests: listed.Dests }));
  const form = g.dict(root.AcroForm);
  if (form) {
    const { XFA, SigFlags: _, ...rest } = form;
    if (XFA !== undefined) leftOut.add("program_data");
    root.AcroForm = dict(copyOf(rest));
  }
  g.objects.set(g.root, dict(root));

  const annotations = new Set(g.pages.flatMap((p) => annotationsOf(g, p).map((a) => refOf(a) ?? -1)));
  const isSeen = (n: number): boolean => annotations.has(n) || seenIn.has(n);
  // A value without what a copy never keeps, itself where it holds none of that.
  const clean = (v: PdfValue, seen: boolean, key: string): PdfValue | undefined => {
    if (v === null || typeof v !== "object") return v;
    switch (v.t) {
      case "ref":
        return g.objects.has(v.n) ? v : undefined;
      case "str": {
        if ((seen && SEEN.has(key)) || TECHNICAL.has(key) || !passages.inHidden(saidIn(v, key))) return v;
        leftOut.add("hidden_words");
        return emptyText;
      }
      case "name": {
        const to = names.of(v.v, key);
        return to === v.v ? v : name(to);
      }
      case "arr": {
        // One that is `null` goes from a list too.
        const items = v.items.flatMap((x) => clean(x, seen, key) ?? []);
        return items.length === v.items.length && items.every((x, i) => x === v.items[i]) ? v : list(items);
      }
      case "dict": {
        const map = entries(v.map, seen);
        return map === v.map ? v : map ? dict(map) : undefined;
      }
      default:
        return v;
    }
  };
  // The same of a dictionary, or null where it goes whole.
  const entries = (d: Entries, within: boolean): Entries | null => {
    const kind = nameOf(d.Subtype);
    if (ACTS.has(nameOf(d.S) ?? "") && !("P" in d || "K" in d)) {
      leftOut.add("active_content");
      return null;
    }
    if (d.Rect !== undefined && HOLDS_FILE.has(kind ?? "")) {
      leftOut.add("attached_files");
      return null;
    }
    const seen = within || d.Rect !== undefined;
    const described = "S" in d && ("P" in d || "K" in d) && (d.Pg === undefined || pages.has(refOf(d.Pg) ?? -1));
    const out = copyOf({});
    const all = Object.entries(d);
    for (const [k, v] of all) {
      const why = DROPPED[k];
      if (why) {
        leftOut.add(why);
        continue;
      }
      if (described && (k === "ActualText" || k === "Alt" || k === "E" || k === "T")) {
        leftOut.add("text_descriptions");
        continue;
      }
      if (k === "V" && g.dict(v)?.ByteRange !== undefined) {
        leftOut.add("signatures");
        continue;
      }
      if (k === "XObject") {
        // Pages often share one list of all that any of them paints. What none paints any longer goes from it: a picture
        // cut, a group cut, and one no page ever showed.
        const every = Object.entries(g.dict(v) ?? {});
        const painted = every.flatMap(([key, x]) =>
          walk.painted.has(refOf(x) ?? -1) ? [[names.of(key), x, key] as const] : [],
        );
        const isAll = painted.length === every.length && painted.every(([to, , key]) => to === key);
        out[k] = isAll && isDict(v) ? v : dict(copyOf(Object.fromEntries(painted.map(([to, x]) => [to, x]))));
        continue;
      }
      // So with a pattern, a mask made of a drawing, and a font whose letters are drawings.
      if (k === "Pattern" || k === "Font") {
        const every = Object.entries(g.dict(v) ?? {});
        const used = every.filter(([, x]) =>
          k === "Pattern"
            ? !isStream(g.get(x)) || walk.painted.has(refOf(x) ?? -1)
            : g.name(g.dict(x)?.Subtype) !== "Type3" || walk.fonts.has(refOf(x) ?? -1),
        );
        if (g.dict(v)) {
          const left = used.length === every.length && isDict(v) ? v : dict(copyOf(Object.fromEntries(used)));
          out[k] = clean(left, false, "") ?? null;
          continue;
        }
      }
      if (k === "SMask" && isStream(g.get(g.dict(v)?.G)) && !walk.painted.has(refOf(g.dict(v)?.G) ?? -1)) continue;
      const left = clean(v, seen, k);
      if (left !== undefined) out[names.of(k)] = left;
    }
    const isSame = Object.keys(out).length === all.length && all.every(([k, v]) => k in out && out[k] === v);
    return isSame ? d : out;
  };
  // Holds an object that was changed; one that wasn't is read again when it is asked for.
  const hold = (n: number, was: Obj, now: Obj): void => {
    if (now !== was) g.objects.set(n, now);
  };
  const holdStream = (n: number, was: Stream, d: Entries): void =>
    hold(n, was, d === was.dict ? was : { ...was, dict: d });
  const gone: number[] = [];
  for (const [n, o] of g.objects) {
    if (isStream(o)) {
      const d = entries(o.dict, false);
      if (d) holdStream(n, o, d);
      else gone.push(n);
    } else if (o !== null) {
      const left = clean(o, isSeen(n), seenIn.get(n) ?? "");
      if (left === undefined) gone.push(n);
      else hold(n, o, left);
    }
  }
  if (gone.length) {
    // What named an object that went is cleaned of it in turn.
    for (const n of gone) g.objects.delete(n);
    for (const [n, o] of g.objects)
      if (isStream(o)) holdStream(n, o, entries(o.dict, false) ?? copyOf({}));
      else hold(n, o, clean(o, isSeen(n), seenIn.get(n) ?? "") ?? null);
  }
  if (g.info)
    for (const [k, v] of Object.entries(g.info)) {
      const said = textOf(g.get(v));
      if (!(said && passages.inHidden(said)) && !names.tells(k)) continue;
      delete g.info[k];
      leftOut.add("hidden_words");
    }
}

// ---- the proof ----

/** What an annotation the check adds names its area by. */
const PROBE = "x-area:";

async function provePdf(
  copy: Uint8Array,
  original: Original,
  cuts: ReadonlyMap<number, PageCut>,
  made: Walk,
  passages: Passages,
  rest: () => Promise<void>,
): Promise<{ readonly shownAt: Extent[]; readonly unread: Extent[] }> {
  const g = await Graph.open(copy).catch(() => {
    throw unproven("copy_differs");
  });
  if (g.pages.length !== original.pages || savedBefore(copy)) throw unproven("copy_differs");
  const shownAt = new Set<number>();
  const unread: number[] = [];
  // Walked again with the same areas, nothing is left in any; what it would cut refuses the copy.
  const walk = new Walk(g, null);
  const check = new Walk(g, (s, m, areas) => checkPicture(g, s, m, areas));
  for (const [i, page] of g.pages.entries()) {
    await rest();
    const before = walk.pictures;
    const { text: words } = await walkPage(walk, g, page, []);
    // What a page of the copy may show unread is not known to hold nothing of them.
    if (walk.partial) throw unproven("page_unread");
    if (passages.inShown(words)) shownAt.add(i);
    if (walk.pictures > before || UNKNOWN_WORD.test(words)) unread.push(i);
    for (const a of annotationsOf(g, page))
      if ((await wordsOf(g, g.dict(a) ?? {}, SEEN)).some((said) => passages.inShown(said))) shownAt.add(i);
    const cut = cuts.get(i);
    if (!cut) continue;
    if (cut.whole !== null) {
      if (words.trim() !== "" || annotationsOf(g, page).length > 0) throw unproven("still_shown", cut.whole);
      continue;
    }
    // The boxes drawn over the areas are this copy's own, and stand last.
    const plain = latin1((await contentOf(g, page)) ?? new Uint8Array(0));
    const boxes = cut.areas.map((a) => black(a.rect)).join("");
    if (!plain.trimEnd().endsWith(boxes.trimEnd())) throw unproven("copy_differs");
    const content = bytesOf(plain.slice(0, plain.lastIndexOf(boxes.trimEnd())));
    await walkContent(check, content, g.inherited(page, "Resources"), SAME, cut.areas, new Shown());
    if (check.words.size) throw unproven("still_shown", [...check.words.keys()][0]!);
    for (const a of annotationsOf(g, page))
      if (inAreas(g, g.dict(a) ?? {}, cut.areas).length) throw unproven("still_shown", cut.areas[0]!.place);
  }
  // A picture cut on one page and whole on another still shows what was removed.
  const twice = [...made.cutPictures.keys()].filter((n) => made.painted.has(n));
  if (twice.length) for (const i of await pagesPainting(made, twice)) shownAt.add(i);

  if (walk.inGlyphs.some((said) => passages.inShown(said))) throw unproven("still_hidden");
  await rest();
  await proveHidden(g, walk, passages);
  await proveReading(g, copy, original, cuts, shownAt, passages);
  return { shownAt: [...shownAt].sort((a, b) => a - b).map(place), unread: unread.map(place) };
}

// The pages that still paint one of these pictures as it was.
async function pagesPainting(made: Walk, pictures: readonly number[]): Promise<number[]> {
  const out: number[] = [];
  for (const [i, page] of made.graph.pages.entries()) {
    const walk = new Walk(made.graph, null);
    await walkPage(walk, made.graph, page, []);
    if (pictures.some((n) => walk.painted.has(n))) out.push(i);
  }
  return out;
}

// Every string, name and stream of the file that no page shows.
async function proveHidden(g: Graph, walk: Walk, passages: Passages): Promise<void> {
  const names = new Names(passages);
  const seenIn = await seenApart(g);
  const annotations = new Set(g.pages.flatMap((p) => annotationsOf(g, p).map((a) => refOf(a) ?? -1)));
  const check = (v: Obj, key: string, seen: boolean): void => {
    if (v === null || typeof v !== "object") return;
    if (v.t === "str") {
      if (!(seen && SEEN.has(key)) && !TECHNICAL.has(key) && passages.inHidden(saidIn(v, key)))
        throw unproven("still_hidden");
    } else if (v.t === "name") {
      if (names.tells(v.v, key)) throw unproven("still_hidden");
    } else if (v.t === "arr") for (const x of v.items) check(x, key, seen);
    else if (v.t === "dict" || v.t === "stream") {
      const d = v.t === "dict" ? v.map : v.dict;
      for (const [k, x] of Object.entries(d)) {
        if (names.tells(k)) throw unproven("still_hidden");
        check(x, k, seen || d.Rect !== undefined);
      }
    }
  };
  for (const [n, o] of g.objects) check(o, seenIn.get(n) ?? "", seenIn.has(n) || annotations.has(n));
  if (g.info) check(dict(g.info), "", false);

  for (const page of g.pages) {
    const plain = await contentOf(g, page);
    if (!plain || scrubbed(plain, passages, names)) throw unproven("still_hidden");
  }
  const { streams, contents, own } = streamsOf(g, walk);
  const pages = new Set(g.pages.flatMap((p) => pageStreams(g, p)));
  for (const n of streams) {
    if (own.has(n) || pages.has(n) || seenIn.has(n)) continue;
    const s = g.objects.get(n) ?? null;
    if (!isStream(s)) continue;
    let tells: boolean;
    if (isPicture(g, s)) tells = (await detailsOf(g, s, passages)) !== "nothing";
    else {
      const plain = await g.plain(s);
      if (!plain) throw unproven("still_hidden");
      tells = contents.has(n) ? scrubbed(plain, passages, names) !== null : passages.inBytes(plain);
    }
    if (tells) throw unproven("still_hidden");
  }
}

/** The bounds that end a reading, or leave out what a page paints, whether or not a mark on the page says so. */
const ENDS: ReadonlySet<string> = new Set(["limit.pdf.work_bytes", "limit.pdf.object_weight"]);
/** Whether a page's words, or its links, may be missing from a reading: it says so itself, or ended at such a bound. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const isCutShort = ({ notes }: PdfReading): boolean =>
  notes.some((note) => note.textLost || (note.code === "over-bound" && ENDS.has(note.key)));

// Every page not marked says what it said, to any reader of Civicsmith's.
async function proveText(
  copy: Uint8Array,
  original: Original,
  cuts: ReadonlyMap<number, PageCut>,
  shownAt: Set<number>,
  passages: Passages,
): Promise<void> {
  const read = await readPdf(copy);
  // What a reading didn't come to proves nothing.
  if (!read.ok || isCutShort(read)) throw unproven("copy_differs");
  read.text.pages.forEach((p, i) => {
    if (passages.inShown(p.text)) shownAt.add(i);
  });
  const now = await digestsOf(read);
  if (now.some((said, i) => !cuts.has(i) && said !== original.said[i])) throw unproven("copy_differs");
}

// The file as such a reader reads it: that, and nothing it shows lies in an area, which an annotation laid over each asks
// of it.
async function proveReading(
  g: Graph,
  copy: Uint8Array,
  original: Original,
  cuts: ReadonlyMap<number, PageCut>,
  shownAt: Set<number>,
  passages: Passages,
): Promise<void> {
  g.release();
  await proveText(copy, original, cuts, shownAt, passages);
  const asks: { readonly page: number; readonly area: Area }[] = [];
  for (const [i, cut] of cuts) for (const area of cut.areas) asks.push({ page: i, area });
  if (!asks.length) return;
  for (const [n, { page, area }] of asks.entries()) {
    const link = g.add(
      dict(
        copyOf({
          Type: name("Annot"),
          Subtype: name("Link"),
          Rect: list([...area.rect]),
          A: dict(copyOf({ S: name("URI"), URI: text(bytesOf(`${PROBE}${n}`)) })),
        }),
      ),
    );
    setPage(g, g.pages[page]!, (d) => {
      d.Annots = list([...annotationsOf(g, g.pages[page]!), ref(link)]);
    });
  }
  const probed = writePdf(g);
  g.release();
  const asked = await readPdf(probed);
  if (!asked.ok || isCutShort(asked)) throw unproven("copy_differs");
  const told = asked.links.filter((l) => "url" in l.target && l.target.url.startsWith(PROBE));
  if (told.length !== asks.length) throw unproven("copy_differs");
  for (const l of told) {
    const { area } = asks[Number((l.target as { url: string }).url.slice(PROBE.length))]!;
    if (l.anchor.text !== null || /undecodable$/.test(l.anchor.why ?? "")) throw unproven("still_shown", area.place);
  }
}
