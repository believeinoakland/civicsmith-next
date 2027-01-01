// The copy of a PDF. Each page a place names is written again without what is in the place; annotations, fonts and
// descriptions that would repeat it follow; what no page shows is left out or searched; and the file is written afresh
// from what is left. The copy is then opened and read again, by this package's own walk and by `found/formats-pdf`.

import { type PdfReading, readPdf } from "@civicsmith/found-formats-pdf";
import type { Extent } from "@civicsmith/found-passages";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { isCalled, mayBeCalled } from "../called.ts";
import { pictureTells } from "../details.ts";
import type { Asked } from "../places.ts";
import { bytesOf, concat, decodeAs, digestOf, latin1 } from "../platform.ts";
import { pause } from "../reading.ts";
import { noPlace, Room, unproven, unreadable } from "../refusal.ts";
import { type Copy, type LeftOuts, type Passages, StillShown } from "../words.ts";
import { expand, textOf as saidAt, scan } from "../xml.ts";
import {
  type Area,
  boxOf,
  isIn,
  type Matrix,
  meets,
  type Rect,
  Shown,
  START,
  type Stretch,
  times,
  Walk,
  walkContent,
} from "./content.ts";
import { Fields, fitFields, fontsNamed } from "./fields.ts";
import { cutFonts } from "./font-cut.ts";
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
  type Obj,
  type PdfValue,
  placeText,
  ref,
  refOf,
  type Stream,
  text,
  textOf,
  writePdf,
} from "./graph.ts";
import { Kept } from "./kept.ts";
import { Names } from "./names.ts";
import { bytesIn, checkPicture, cutPicture, isCoded } from "./pictures.ts";
import { type Recoded, recodeContents } from "./recode.ts";
import { isAsNamed, ownUnder, saidIn, tellsIn, tellsPacked, withFonts, withoutTags, wordsIn } from "./said.ts";
import { scrubbed } from "./scrub.ts";
import { Sight } from "./sight.ts";
import { liesOn, withBlack } from "./widths.ts";

type Entries = Readonly<Record<string, PdfValue>>;

const SAME: Matrix = [1, 0, 0, 1, 0, 0];

/** A page as it is shown: the part of it in sight, how it is turned, and how many points a unit of it is. */
export interface Sheet {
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

/** What is asked of a page: areas of it, those among them that were marked by sight, or all of it for the first place
 *  that says so; and whether the letters that show nothing go from it too. */
interface PageCut {
  areas: Area[];
  readonly seen: Area[];
  whole: number | null;
  isCleared: boolean;
}

function cutsOf(
  g: Graph,
  asked: readonly Asked[],
  bySight: ReadonlySet<number>,
  fields: Map<number, string>,
): Map<number, PageCut> {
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
    const cut = cuts.get(page) ?? { areas: [], seen: [], whole: null, isCleared: false };
    cuts.set(page, cut);
    if (rect) {
      cut.areas.push({ rect, place: index });
      if (bySight.has(index)) cut.seen.push({ rect, place: index });
    } else cut.whole ??= index;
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

function* annotationsDrawn(g: Graph): Generator<PdfValue> {
  for (const page of g.pages) for (const a of annotationsOf(g, page)) yield* drawnBy(g, g.dict(a) ?? {});
}

/** The text a page shows, its annotations' included, and what it uses; `cut`, the page written again without that. */
async function walkPage(
  walk: Walk,
  g: Graph,
  page: number,
  areas: readonly Area[],
  sight: Sight | null = null,
): Promise<{ readonly text: string; readonly again: Awaited<ReturnType<typeof walkContent>> | null }> {
  const shown = new Shown();
  const plain = await contentOf(g, page);
  if (!plain) walk.partial = true;
  const resources = g.inherited(page, "Resources");
  const again = plain ? await walkContent(walk, plain, resources, SAME, areas, shown, 0, START, sight) : null;
  if (!again && areas.length) throw unproven("page_unread", areas[0]!.place);
  for (const a of annotationsOf(g, page)) {
    const d = g.dict(a);
    if (!d || (areas.length > 0 && (inAreas(g, d, areas).length > 0 || liesOn(g, a, areas)))) continue;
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

/** Annotations that mark what is beneath them and hide none of it, and the window that one opens. */
const MARKUP = /^(?:Highlight|Underline|Squiggly|StrikeOut|Popup)$/;
/** Whether a reader is shown an annotation nowhere: by its flags, or for its place. */
const isUnseen = (g: Graph, annotation: Entries, sheet: Rect): boolean => {
  const r = g.numbers(annotation.Rect);
  if (g.name(annotation.Subtype) === "Popup") return false;
  const [x0, y0, x1, y1] = r?.length === 4 ? ordered(r) : [0, 0, 0, 0];
  // Its second flag hides it, and its sixth on a screen.
  return (
    ((g.number(annotation.F) ?? 0) & 34) !== 0 || x1 - x0 < 0.5 || y1 - y0 < 0.5 || !meets([x0, y0, x1, y1], sheet)
  );
};

/** What a page paints and in which order, with what lies over it: `plain`, without what is in `areas`. */
async function sightOf(g: Graph, page: number, plain: Uint8Array, areas: readonly Area[]): Promise<Sight> {
  const { box: sheet } = sheetOf(g, page);
  const sight = new Sight(g, sheet);
  const walk = new Walk(g, null);
  await walkContent(walk, plain, g.inherited(page, "Resources"), SAME, [], new Shown(), 0, START, sight);
  sight.ends();
  for (const a of annotationsOf(g, page)) {
    const d = g.dict(a);
    if (!d || MARKUP.test(g.name(d.Subtype) ?? "") || isUnseen(g, d, sheet) || inAreas(g, d, areas).length) continue;
    const looks = g.dict(d.AP)?.N;
    const s = isStream(g.get(looks)) ? g.get(looks) : g.get(g.dict(looks)?.[g.name(d.AS) ?? ""]);
    const drawn = isStream(s) ? await g.plain(s) : null;
    if (!drawn || !isStream(s)) continue;
    // What it draws is fitted from its own box to its place on the page.
    const own = (g.numbers(s.dict.Matrix) ?? SAME) as unknown as Matrix;
    const [x0, y0, x1, y1] = ordered(g.numbers(d.Rect)!);
    const from = boxOf(own, ordered(g.numbers(s.dict.BBox) ?? [0, 0, x1 - x0, y1 - y0]));
    const [w, h] = [(x1 - x0) / (from[2] - from[0] || 1), (y1 - y0) / (from[3] - from[1] || 1)];
    const m = times(own, [w, 0, 0, h, x0 - from[0] * w, y0 - from[1] * h]);
    const layers = sight.enters(d);
    const look = sight.within(sight.start, s.dict, m);
    await walkContent(walk, drawn, s.dict.Resources, m, [], new Shown(), 0, { ...START, look }, sight);
    sight.leaves(layers);
  }
  return sight;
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
  bySight: ReadonlySet<number>,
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
  const cuts = cutsOf(g, asked, bySight, fields);
  const followed: number[] = [];
  const fitted = new Set(
    asked.flatMap(({ place: one, index }) => (one.at === "extent" && one.extent.kind === "pdf-page" ? [index] : [])),
  );

  const walk = new Walk(g, (s, m, areas) => cutPicture(g, s, m, areas));
  const gone = new Set<number>();
  // The fields above the annotations that go.
  const parted = new Set<number>();
  const named = new Set<number>();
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
    if (cut.whole !== null) await cutWhole(walk, g, page, cut.whole, passages, { gone, parted, named }, leftOut);
    else followed.push(...(await cutAreas(walk, g, page, cut, fitted, passages, { gone, parted, named }, leftOut)));
    // A page's own words are let go once it is known what to look for of them.
    for (const [at, shown] of walk.words) {
      if (UNKNOWN_WORD.test(shown.text)) unknown ??= at;
      passages.add(at, shown.text, true, at === cut.whole);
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
  await removeFields(g, fields, passages, leftOut);
  const recoded = new Map<number, NonNullable<ReturnType<Recoded["get"]>>>();
  for (const n of await fontsNaming(g, walk, passages, rest)) named.add(n);
  const fonts = await cutFonts(g, walk.fonts, leftOut, recoded, named);
  for (const n of fonts.spent) walk.spent.add(n);
  for (const n of fonts.painted) walk.painted.add(n);
  await recodeContents(g, walk, recoded, annotationsDrawn(g), rest, {
    contentOf: (page) => contentOf(g, page),
    setContent: async (page, plain) => {
      const content = await g.addStream(copyOf({}), plain);
      setPage(g, page, (d) => {
        d.Contents = ref(content);
      });
    },
  });
  const names = new Names(passages);
  await fitFields(g, new Fields(g, walk, fonts, names, leftOut), rest, {
    annotationsOf: (page) => annotationsOf(g, page),
    setAnnotations: (page, own) =>
      setPage(g, page, (d) => {
        d.Annots = own;
      }),
    placeOn: (i) => cuts.get(i)?.areas[0]?.place ?? null,
  });
  for (const n of [...gone, ...fonts.gone, ...fonts.spent]) g.objects.delete(n);
  await rest();
  const changed = new Set([...cuts.keys()].map((i) => g.pages[i]!));
  const annotations = (page: number): readonly PdfValue[] => annotationsOf(g, page);
  const drawn = (annotation: Entries): Iterable<PdfValue> => drawnBy(g, annotation);
  const kept = new Kept(g, walk, { changed, cut: parted, annotations, drawnBy: drawn }, passages, names, leftOut);
  kept.clean();
  await rest();
  await cleanStreams(g, kept, passages, names, leftOut, rest);
  if (names.any) leftOut.add("hidden_words");
  if (savedBefore(bytes)) leftOut.add("earlier_versions");

  const copy = writePdf(g);
  // The proof reads the copy by itself, and needs the room.
  g.release();
  await rest();
  const { still, unread } = await provePdf(copy, original, cuts, walk, passages, rest);
  return { bytes: copy, stillShown: still.settled(allow), unread, followed: followed.sort((a, b) => a - b) };
}

/** The fonts whose program repeats a name that was taken out, as one made of somebody's hand says whose it is: they are
 *  written anew as if a letter had gone from them, which leaves out what a program says of itself. */
async function fontsNaming(
  g: Graph,
  walk: Walk,
  passages: Passages,
  rest: () => Promise<void>,
): Promise<readonly number[]> {
  const out: number[] = [];
  const told = new Map<number, boolean>();
  for (const key of walk.fonts.keys()) {
    if (typeof key !== "number") continue;
    const d = g.dict(ref(key));
    const inner = g.dict(g.array(d?.DescendantFonts)?.[0]) ?? d;
    const descriptor = g.dict(inner?.FontDescriptor);
    for (const k of ["FontFile", "FontFile2", "FontFile3"]) {
      const program = g.get(descriptor?.[k]);
      if (!isStream(program)) continue;
      const n = refOf(descriptor![k]) ?? -1;
      let tells = told.get(n);
      if (tells === undefined) {
        await rest();
        const plain = await g.plain(program);
        told.set(n, (tells = plain !== null && passages.inNamesOf(plain)));
      }
      if (tells) out.push(key);
    }
  }
  return out;
}

// One sign alone is a bullet or an arrow; two together, or one that touches a letter, are of a word that cannot be
// looked for.
export const UNKNOWN_WORD = /\ufffd{2}|[\p{L}\p{N}]\ufffd|\ufffd[\p{L}\p{N}]/u;

/** The lines of a page that were set anew, or went under the black whole. */
const linesOf = (areas: readonly Area[]): ReadonlyMap<Stretch, Area> =>
  new Map(areas.flatMap((a) => (a.line?.stretch?.set ? [[a.line.stretch, a] as const] : [])).reverse());
/** All that is drawn over the areas of a page. */
const drawnOver = (areas: readonly Area[]): string =>
  [
    ...areas.flatMap(({ rect, line }) => (line?.stretch?.set ? [] : [line?.black ?? rect])),
    ...[...linesOf(areas).keys()].flatMap(({ set }) => set!.marks),
  ]
    .map(blackOver)
    .join("");
/** The areas of a page in which its copy has nothing: of a line set anew its marks, as high as no other line reaches. */
const emptyIn = (areas: readonly Area[]): readonly Area[] => [
  ...areas.filter(({ line }) => !line?.stretch?.set?.letters.length),
  ...[...linesOf(areas)].flatMap(
    ([
      {
        along,
        set,
        strip: [low, high],
      },
      { place },
    ]) =>
      set!.letters.length === 0
        ? []
        : set!.marks.map(
            (m): Area => ({ rect: along === 0 ? [m[0], low, m[2], high] : [low, m[1], high, m[3]], place }),
          ),
  ),
];
const blackOver = ([x0, y0, x1, y1]: Rect): string => `q 0 g ${placeText([x0, y0, x1 - x0, y1 - y0])} re f Q\n`;

function setPage(g: Graph, page: number, change: (d: Dict) => void): void {
  const d = copyOf(g.dict(ref(page))!);
  change(d);
  g.objects.set(page, dict(d));
}

/** The numbers of what goes: the annotations taken out, and the fields above them; and of what those named. */
interface Out {
  readonly gone: Set<number>;
  readonly parted: Set<number>;
  /** The fonts of those that nothing in the file draws. */
  readonly named: Set<number>;
}

async function cutAreas(
  walk: Walk,
  g: Graph,
  page: number,
  cut: PageCut,
  fitted: ReadonlySet<number>,
  passages: Passages,
  out: Out,
  leftOut: LeftOuts,
): Promise<readonly number[]> {
  const plain = cut.seen.length ? await contentOf(g, page) : null;
  const sight = plain && (await sightOf(g, page, plain, cut.areas));
  const unseen = sight ? sight.settle(cut.seen, cut.areas) : null;
  cut.isCleared = unseen !== null;
  const told = await withBlack(walk, page, sheetOf(g, page), cut.areas, (at) => fitted.has(at), cut.isCleared);
  const areas = (cut.areas = [...told.areas]);
  if (unseen || told.isLess) leftOut.add("hidden_words");
  const { again } = await walkPage(walk, g, page, areas, cut.isCleared ? sight : null);
  if (cut.isCleared && !sight?.isAll) throw unproven("letters_unseen", cut.seen[0]!.place);
  const left = await dropAnnotations(walk, g, page, areas, passages, out, leftOut, cut.isCleared);
  const content = await g.addStream(
    copyOf({}),
    concat([bytesOf("q\n"), again!.bytes, bytesOf("Q\n"), bytesOf(drawnOver(areas))]),
  );
  setPage(g, page, (d) => {
    d.Contents = ref(content);
    d.Resources = dict(again!.resources);
    if (d.Annots !== undefined) d.Annots = list(left);
  });
  return told.followed;
}

async function cutWhole(
  walk: Walk,
  g: Graph,
  page: number,
  at: number,
  passages: Passages,
  out: Out,
  leftOut: LeftOuts,
): Promise<void> {
  // A page whose letters cannot be read goes whole all the same; only what it said cannot then be looked for.
  const seen = new Walk(g, null);
  const { text: words, again } = await walkPage(seen, g, page, []);
  walk.takeOut(seen);
  const annotations = annotationsOf(g, page).length > 0;
  if (!again || again.isDrawn || annotations) walk.found.add(at);
  if (!again) throw unproven("page_unread", at);
  // What repeats on other pages, a letterhead's picture as its words, is not what a page is marked for.
  for (const n of seen.met) walk.met.add(n);
  if (seen.pictures > 0) walk.pictured.add(at);
  const shown = walk.words.get(at) ?? new Shown();
  shown.text += ` ${words}`;
  walk.words.set(at, shown);
  await dropAnnotations(walk, g, page, [{ rect: EVERYWHERE, place: at }], passages, out, leftOut);
  const content = await g.addStream(copyOf({}), bytesOf(blackOver(sheetOf(g, page).box)));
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
      if (!keys.has(key)) return;
      const said = textOf(o) ?? "";
      say(said);
      if (/^R[CV]$/.test(key) && said.includes("<")) say(withoutTags(said));
    } else if (o.t === "arr") for (const x of o.items) await take(x, key);
    else if (o.t === "dict") await each(o.map);
    else if (o.t === "stream" && keys.has(key)) say(wordsIn((await g.plain(o)) ?? new Uint8Array(0)));
  };
  const each = async (d: Entries): Promise<void> => {
    for (const [k, x] of Object.entries(d)) if (!ELSEWHERE.has(k)) await take(x, k);
  };
  await each(annotation);
  return out;
}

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
  out: Out,
  leftOut: LeftOuts,
  isCleared = false,
): Promise<PdfValue[]> {
  const left: PdfValue[] = [];
  const { box: sheet } = sheetOf(g, page);
  for (const a of annotationsOf(g, page)) {
    const d = g.dict(a);
    if (!d) continue;
    const hit = inAreas(g, d, areas);
    const isBeside = !hit.length && liesOn(g, a, areas);
    const goes = isCleared && !hit.length && isUnseen(g, d, sheet);
    if (!hit.length && !goes && !isBeside) {
      left.push(a);
      continue;
    }
    const said = await wordsOf(g, d, STANDS);
    const rect = g.numbers(d.Rect);
    if (goes) leftOut.add("hidden_words");
    else if (rect?.length === 4 && !hit.some((h) => covers(h.rect, rect)))
      leftOut.add(g.name(d.Subtype) === "Link" ? "links" : "notes");
    const n = refOf(a);
    if (n !== null) out.gone.add(n);
    // One about the words that stay is lost, and may be said elsewhere.
    if (isBeside) continue;
    if (g.get(g.dict(d.AP)?.N) === null) for (const one of fontsNamed(g, d)) out.named.add(one);
    // A field shown in several places keeps its value apart from them.
    for (let up = refOf(d.Parent), i = 0; up !== null && i < 64; i++) {
      const field = copyOf(g.dict(ref(up)) ?? {});
      if (!("FT" in field || "Kids" in field) || nameOf(field.Type) === "Page") break;
      out.parted.add(up);
      // Which of its choices were taken says as much as its value.
      delete field.I;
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
    walk.takeOut(drawn);
    for (const { place: at, rect: area } of hit) {
      walk.found.add(at);
      for (const words of [...said, ...shown.text.split("\n")])
        if (words.trim()) passages.add(at, words, true, area === EVERYWHERE);
      if (drawn.partial || drawn.pictures > 0 || UNKNOWN_WORD.test(shown.text)) passages.unread(at);
    }
  }
  return left;
}

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
async function removeFields(
  g: Graph,
  fields: ReadonlyMap<number, string>,
  passages: Passages,
  leftOut: LeftOuts,
): Promise<void> {
  if (!fields.size) return;
  const second = await secondOf(g);
  const listed = Object.keys(g.info ?? {});
  const gone = new Set<string>();
  for (const [index, field] of fields) {
    const those = listed.filter((name) => isCalled("pdf", name, field));
    // The second record's `subject` is what the list has as its keywords.
    const stated = second.filter(
      ({ name }) => name === field || isCalled("pdf", name === "subject" ? "Keywords" : name, field),
    );
    // A name that the second record gives to one of two things in the list doesn't say which of them is meant.
    const isEither =
      !listed.includes(field) &&
      second.some(({ name }) => name === field) &&
      listed.some((name) => mayBeCalled(name, field));
    if (isEither || those.length + stated.length === 0) throw noPlace("place_absent", index);
    for (const name of those) {
      passages.add(index, textOf(g.get(g.info![name]!)) ?? "", false);
      gone.add(name);
    }
    if (those.length > 1) leftOut.add("hidden_words");
    // The second record never stays, but another hidden part may repeat what it said.
    for (const { says } of stated) passages.add(index, says, false);
  }
  // Taken out together, since two places may name one property.
  for (const name of gone) delete g.info![name];
}

/** What a PDF's second record states, each value by the name of its element or attribute; nothing where it isn't well
 *  formed. */
async function secondOf(g: Graph): Promise<readonly { readonly name: string; readonly says: string }[]> {
  const packet = g.get(g.dict(ref(g.root))?.Metadata);
  const plain = isStream(packet) ? await g.plain(packet) : null;
  if (!plain) return [];
  const label = plain[0] === 0xfe ? "utf-16be" : plain[0] === 0xff ? "utf-16le" : "utf-8";
  const m = scan(decodeAs(plain, label));
  const out: { readonly name: string; readonly says: string }[] = [];
  for (const t of m?.texts ?? []) {
    const says = saidAt(m!, t);
    if (says.trim() === "") continue;
    // A value may stand in a list of the record's own form, `rdf:Seq` with an `rdf:li`.
    let of = t.in;
    for (let i = 0; i < 4 && of?.name.startsWith("rdf:"); i++) of = of.parent;
    if (of) out.push({ name: of.local, says });
  }
  m?.eachAttribute((_by, name, from, to) => {
    const says = expand(m.source.slice(from, to));
    if (/^(?!rdf:|xml(?:ns)?:)[^:]+:/.test(name) && says.trim() !== "")
      out.push({ name: name.slice(name.indexOf(":") + 1), says });
  });
  return out;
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

const isPicture = (g: Graph, s: Stream): boolean => g.name(s.dict.Subtype) === "Image";
/** A picture with nothing in it beside its points, but for what its own coding says that repeats nothing removed. */
async function barePicture(g: Graph, s: Stream, passages: Passages, leftOut: LeftOuts): Promise<Stream> {
  const filters = g.array(s.dict.Filter);
  const last = (filters ? g.name(filters.at(-1)) : g.name(s.dict.Filter)) ?? "";
  if (!isCoded(last)) {
    const most = bytesIn(g, s);
    const bare = await g.bare(s, most ?? undefined);
    if (!bare) throw unproven("picture_unread");
    const plain = most === null ? await g.plain(bare) : null;
    if (most === null && (!plain || (await tellsIn(plain, passages)))) throw unproven("still_hidden");
    return bare;
  }
  const coded = await g.coded(s);
  if (!coded) throw unproven("picture_unread");
  const told = /^(?:DCT(?:Decode)?|JPXDecode)$/.test(last)
    ? pictureTells(coded, passages)
    : passages.inBytes(coded)
      ? "tells"
      : "nothing";
  // One whose coding repeats a passage where it can't be taken out is made anew of its points.
  if (told === "tells") {
    leftOut.add("file_details");
    return cutPicture(g, s, SAME, []);
  }
  if (told !== "nothing") leftOut.add("file_details");
  if (told === "nothing" && !filters) return s;
  const parms = g.array(s.dict.DecodeParms);
  const d = copyOf(s.dict);
  if (filters) d.Filter = filters.at(-1)!;
  if (parms) d.DecodeParms = parms.at(-1) ?? null;
  return { t: "stream", dict: d, raw: told === "nothing" ? coded : told, from: null };
}

// Takes what repeats a removed passage out of every stream of what is kept, by what each is for: what a content states
// and does not paint, a picture's details, a text no reader is shown; and what follows a stream's own end in any.
async function cleanStreams(
  g: Graph,
  kept: Kept,
  passages: Passages,
  names: Names,
  leftOut: LeftOuts,
  rest: () => Promise<void>,
): Promise<void> {
  const hold = (n: number, was: Stream, now: Stream | null): void => {
    if (!now) throw unproven("still_hidden");
    if (now !== was) g.objects.set(n, now);
  };
  const pages = new Set<number>();
  for (const page of g.pages) {
    const plain = await contentOf(g, page);
    const left = plain && (await scrubbed(plain, passages, names, leftOut));
    if (left) {
      const content = await g.addStream(copyOf({}), left);
      setPage(g, page, (d) => {
        d.Contents = ref(content);
      });
      pages.add(content);
    } else for (const n of pageStreams(g, page)) pages.add(n);
  }
  g.forget();
  for (const [n, s] of g.objects) {
    if (!isStream(s)) continue;
    await rest();
    const use = kept.useOf(n);
    if (pages.has(n) || use === "shown") {
      const plain = use === "shown" ? await g.plain(s) : null;
      if (use === "shown" && (!plain || (await tellsPacked(plain, passages)))) throw unproven("still_hidden");
      hold(n, s, await g.bare(s));
      continue;
    }
    switch (use) {
      case "picture":
        hold(n, s, await barePicture(g, s, passages, leftOut));
        break;
      case "content": {
        const plain = await g.plain(s);
        const left = plain && (await scrubbed(plain, passages, names, leftOut));
        hold(n, s, left ? await compressed(s.dict, left) : await g.bare(s));
        break;
      }
      case "font":
      case "profile": {
        // What one says of itself is looked through for names alone; what only stands in its place for all.
        const plain = await g.plain(s);
        if (!plain || (!isAsNamed(plain, use) && (await tellsIn(plain, passages)))) throw unproven("still_hidden");
        if (passages.inNamesOf(plain)) throw unproven(use === "font" ? "font_tells" : "still_hidden");
        hold(n, s, await g.bare(s));
        break;
      }
      case "map":
      case "figures":
      case "hidden": {
        const plain = await g.plain(s);
        const tells = !plain || (await tellsIn(plain, passages));
        // Without its figures a page wouldn't look as it did.
        if (tells && use !== "hidden") throw unproven("still_hidden");
        if (tells) leftOut.add("hidden_words");
        hold(n, s, tells ? await compressed(s.dict, new Uint8Array(0)) : await g.bare(s));
        break;
      }
      default:
        throw unproven("still_hidden");
    }
  }
}

const pageStreams = (g: Graph, page: number): number[] => {
  const c = g.dict(ref(page))?.Contents;
  return [...(c === undefined ? [] : [c]), ...(g.array(c) ?? [])].flatMap((p) => refOf(p) ?? []);
};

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
): Promise<{ readonly still: StillShown; readonly unread: Extent[] }> {
  const g = await Graph.open(copy).catch(() => {
    throw unproven("copy_differs");
  });
  if (g.pages.length !== original.pages || savedBefore(copy)) throw unproven("copy_differs");
  // Nothing that a file says of itself is in a copy, whatever it says.
  if (g.info !== null || SAYS_OF_ITSELF.some((k) => g.dict(ref(g.root))?.[k] !== undefined))
    throw unproven("still_hidden");
  // What the walks below add to it isn't the copy's.
  const held = g.objects.numbers();
  const shownAt = new Set<number>();
  // All that a reader is shown on a page, as this walk and the reader each give it, but for what stops the copy already.
  const said = new Map<number, string[]>();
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
    const here = passages.inNever(words) || passages.isAlike(words) ? [words] : [];
    if (walk.pictures > before || UNKNOWN_WORD.test(words)) unread.push(i);
    for (const a of annotationsOf(g, page))
      for (const one of await wordsOf(g, g.dict(a) ?? {}, SEEN)) {
        if (passages.isIn(one)) shownAt.add(i);
        if (passages.inNever(one) || passages.isAlike(one)) here.push(one);
      }
    if (here.length > 0) said.set(i, here);
    const cut = cuts.get(i);
    if (!cut) continue;
    if (cut.whole !== null) {
      if (words.trim() !== "" || annotationsOf(g, page).length > 0) throw unproven("still_shown", cut.whole);
      continue;
    }
    // The boxes drawn over the areas are this copy's own, and stand last.
    const plain = latin1((await contentOf(g, page)) ?? new Uint8Array(0));
    const boxes = drawnOver(cut.areas);
    if (!plain.trimEnd().endsWith(boxes.trimEnd())) throw unproven("copy_differs");
    const content = bytesOf(plain.slice(0, plain.lastIndexOf(boxes.trimEnd())));
    await walkContent(check, content, g.inherited(page, "Resources"), SAME, emptyIn(cut.areas), new Shown());
    await proveLines(g, page, content, cut.areas);
    if (cut.isCleared) {
      const sight = await sightOf(g, page, content, cut.areas);
      if (sight.settle(cut.seen, cut.areas)) throw unproven("still_hidden", cut.seen[0]!.place);
      const { box: sheet } = sheetOf(g, page);
      if (annotationsOf(g, page).some((a) => g.dict(a) !== null && isUnseen(g, g.dict(a)!, sheet)))
        throw unproven("still_hidden", cut.seen[0]!.place);
    }
    if (check.words.size) throw unproven("still_shown", [...check.words.keys()][0]!);
    for (const a of annotationsOf(g, page))
      if (inAreas(g, g.dict(a) ?? {}, cut.areas).length || liesOn(g, a, cut.areas))
        throw unproven("still_shown", cut.areas[0]!.place);
  }
  // A picture cut on one page and whole on another still shows what was removed.
  const twice = [...made.cutPictures.keys()].filter((n) => made.painted.has(n));
  if (twice.length) for (const i of await pagesPainting(made, twice)) shownAt.add(i);

  if (walk.inGlyphs.some((said) => passages.isIn(said))) throw unproven("still_hidden");
  await rest();
  await proveHidden(g, held, walk, passages, rest);
  await proveReading(g, copy, original, cuts, { shownAt, said }, passages);
  const still = new StillShown();
  for (const i of [...new Set([...shownAt, ...said.keys()])].sort((a, b) => a - b))
    still.note(passages, place(i), (said.get(i) ?? []).join("\n"), shownAt.has(i));
  return { still, unread: unread.map(place) };
}

/** What a file's catalog says of the file by, and never where something on a page is. */
const SAYS_OF_ITSELF = ["Metadata", "Outlines", "Dests", "PieceInfo"];

// On each line that was set anew stands what was set there and nothing else, each letter where it was put.
async function proveLines(g: Graph, page: number, content: Uint8Array, areas: readonly Area[]): Promise<void> {
  const lines = linesOf(areas);
  if (lines.size === 0) return;
  const shown = new Shown("marks");
  await walkContent(new Walk(g, null), content, g.inherited(page, "Resources"), SAME, [], shown);
  for (const [stretch, { place }] of lines) {
    const here = shown.marks!.letters.filter((one) => isIn(stretch, one.em, one.box));
    const { letters } = stretch.set!;
    const isAsSet = letters.every(({ to, says }, i) => {
      const one = here[i];
      return one?.says === says && Math.hypot(one.em[4] - to[4], one.em[5] - to[5]) < 0.1;
    });
    if (here.length !== letters.length || !isAsSet) throw unproven("still_shown", place);
  }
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

/** The keys that name what a page's letters, colours and shadings are read by. */
const READ_BY = new Set(
  (
    "FontFile FontFile2 FontFile3 DestOutputProfile ToUnicode Encoding UseCMap CIDToGIDMap CIDSet ColorSpace CS Colorants " +
    "Alternate Function Functions TR TR2 BG BG2 UCR UCR2 Shading JBIG2Globals"
  ).split(" "),
);

// Every string, name and stream the copy holds, whatever names it and whatever the copying took it for: a string stands
// among the words of an annotation that a page lists, which are looked for there, or repeats nothing; and a stream is
// painted, or one of those words, or of a font or a colour, or it refuses the copy.
async function proveHidden(
  g: Graph,
  held: readonly number[],
  walk: Walk,
  passages: Passages,
  rest: () => Promise<void>,
): Promise<void> {
  const names = new Names(passages);
  const [shown, apart] = [new Set<string>(), new Map<number, string>()];
  const painted = new Set(walk.painted);
  const read = new Map<number, string>();
  for (const page of g.pages) {
    for (const n of pageStreams(g, page)) painted.add(n);
    for (const a of annotationsOf(g, page)) {
      const d = g.dict(a);
      if (!d) continue;
      for (const said of await wordsOf(g, d, SEEN, apart)) if (passages.inHidden(said)) shown.add(said);
      for (const v of drawnBy(g, d)) painted.add(refOf(v) ?? -1);
    }
  }
  const check = (v: Obj, key: string, within: string): void => {
    if (v === null || typeof v !== "object") return;
    const n = refOf(v);
    if (n !== null) {
      // A list apart is of what names it.
      if (!READ_BY.has(within) || read.has(n)) return;
      read.set(n, within);
      if (!isStream(g.get(v))) check(g.get(v), key, within);
    } else if (v.t === "str") {
      if (passages.inHidden(saidIn(v, key), true, ownUnder(key)) && !shown.has(textOf(v) ?? ""))
        throw unproven("still_hidden");
      if (key === "DA" && withFonts(v, (one) => (names.tells(one) ? "" : one)) !== v) throw unproven("still_hidden");
    } else if (v.t === "name") {
      if (names.tells(v.v, key)) throw unproven("still_hidden");
    } else if (v.t === "arr") for (const x of v.items) check(x, key, within);
    else if (v.t === "dict" || v.t === "stream")
      for (const [k, x] of Object.entries(v.t === "dict" ? v.map : v.dict)) {
        if (names.tells(k)) throw unproven("still_hidden");
        // What a list of colours, shadings or states gives names to is what the list is of.
        check(x, k, READ_BY.has(k) || !READ_BY.has(within) ? k : within);
      }
  };
  for (const n of held) check(g.objects.get(n) ?? null, "", "");

  for (const page of g.pages) {
    const plain = await contentOf(g, page);
    if (!plain || (await scrubbed(plain, passages, names))) throw unproven("still_hidden");
  }
  const pages = new Set(g.pages.flatMap((p) => pageStreams(g, p)));
  for (const n of held) {
    const s = g.objects.get(n) ?? null;
    if (!isStream(s)) continue;
    await rest();
    const isShown = apart.has(n);
    const by = read.get(n);
    if (!isShown && !painted.has(n) && by === undefined) throw unproven("still_hidden");
    if (isPicture(g, s)) {
      if (!painted.has(n)) throw unproven("still_hidden");
      await provePicture(g, s, passages);
      continue;
    }
    const plain = await g.plain(s);
    const own = by?.startsWith("FontFile") ? "font" : s.dict.N === undefined ? null : "profile";
    if (own && plain && passages.inNamesOf(plain)) throw unproven(own === "font" ? "font_tells" : "still_hidden");
    // Nothing stands after a stream's own end.
    if (!plain || (await g.bare(s)) !== s) throw unproven("still_hidden");
    if (isShown && (await tellsPacked(plain, passages))) throw unproven("still_hidden");
    if (pages.has(n) || isShown) continue;
    if (
      painted.has(n)
        ? await scrubbed(plain, passages, names)
        : !(own && isAsNamed(plain, own)) && (await tellsIn(plain, passages))
    )
      throw unproven("still_hidden");
  }
}

// A picture holds as many points as it says, and its coding repeats nothing.
async function provePicture(g: Graph, s: Stream, passages: Passages): Promise<void> {
  const last = g.name(g.array(s.dict.Filter)?.at(-1) ?? s.dict.Filter) ?? "";
  if (isCoded(last)) {
    const coded = await g.coded(s);
    if (!coded || (/^(?:DCT|JPX)/.test(last) ? pictureTells(coded, passages) !== "nothing" : passages.inBytes(coded)))
      throw unproven("still_hidden");
    return;
  }
  const most = bytesIn(g, s);
  if ((await g.bare(s, most ?? undefined)) !== s) throw unproven("still_hidden");
  if (most === null && (await tellsIn((await g.plain(s)) ?? s.raw, passages))) throw unproven("still_hidden");
}

/** The bounds that end a reading, or leave out what a page paints, whether or not a mark on the page says so. */
const ENDS: ReadonlySet<string> = new Set(["limit.pdf.work_bytes", "limit.pdf.object_weight"]);
/** Whether a page's words, or its links, may be missing from a reading: it says so itself, or ended at such a bound. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const isCutShort = ({ notes }: PdfReading): boolean =>
  notes.some((note) => note.textLost || (note.code === "over-bound" && ENDS.has(note.key)));

/** The pages that still show a passage removed, and by page what they show that may be read nowhere or is to be told. */
interface ShownOn {
  readonly shownAt: Set<number>;
  readonly said: Map<number, string[]>;
}

// Every page not marked says what it said, to any reader of Civicsmith's.
async function proveText(
  copy: Uint8Array,
  original: Original,
  cuts: ReadonlyMap<number, PageCut>,
  shown: ShownOn,
  passages: Passages,
): Promise<void> {
  const read = await readPdf(copy);
  // What a reading didn't come to proves nothing.
  if (!read.ok || isCutShort(read)) throw unproven("copy_differs");
  read.text.pages.forEach((p, i) => {
    if (passages.inShown(p.text)) shown.shownAt.add(i);
    if (passages.inNever(p.text) || passages.isAlike(p.text)) shown.said.set(i, [...(shown.said.get(i) ?? []), p.text]);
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
  shown: ShownOn,
  passages: Passages,
): Promise<void> {
  g.release();
  await proveText(copy, original, cuts, shown, passages);
  const asks: { readonly page: number; readonly area: Area }[] = [];
  for (const [i, cut] of cuts) for (const area of emptyIn(cut.areas)) asks.push({ page: i, area });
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
