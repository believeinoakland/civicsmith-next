// The copy of a PDF. Each page a place names is written again without what is in the place; annotations, fonts and
// descriptions that would repeat it follow; what no page shows is left out or searched; and the file is written afresh
// from what is left. The copy is then opened and read again, by this package's own walk and by `found/formats-pdf`.

import { type PdfReading, readPdf } from "@civicsmith/found-formats-pdf";
import type { Extent } from "@civicsmith/found-passages";
import type { Asked } from "../places.ts";
import { bytesOf, concat, decodeAs, latin1 } from "../platform.ts";
import { noPlace, unproven, unreadable } from "../refusal.ts";
import { type LeftOuts, type Passages, shownOr } from "../words.ts";
import { type Area, type Matrix, meets, type Rect, Shown, Walk, walkContent } from "./content.ts";
import { cutFonts, emptyText } from "./font-cut.ts";
import {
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
  text,
  writePdf,
} from "./graph.ts";
import { checkPicture, cutPicture } from "./pictures.ts";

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
async function contentOf(g: Graph, page: number): Promise<Uint8Array | null> {
  const c = g.dict(ref(page))?.Contents;
  const parts = g.array(c) ?? (c === undefined ? [] : [c]);
  const read: Uint8Array[] = [];
  for (const p of parts) {
    const s = g.get(p);
    if (s === null) continue;
    const plain = isStream(s) ? await g.plain(s) : null;
    if (!plain) return null;
    read.push(plain, NEWLINE);
  }
  return concat(read);
}
const NEWLINE = Uint8Array.of(10);

const annotationsOf = (g: Graph, page: number): readonly PdfValue[] => g.array(g.dict(ref(page))?.Annots) ?? [];

/** Everything an annotation draws. */
function* drawnBy(g: Graph, annotation: Entries): Generator<PdfValue> {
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

const place = (page: number): Extent => ({ kind: "pdf-page", ref: `page ${page + 1}`, page });

/** A redacted copy of a PDF, proved. */
export async function redactPdf(
  bytes: Uint8Array,
  asked: readonly Asked[],
  passages: Passages,
  leftOut: LeftOuts,
  allow: boolean,
  yieldNow: (() => unknown) | undefined,
): Promise<{ bytes: Uint8Array; stillShown: readonly Extent[] }> {
  const rest = async (): Promise<void> => {
    try {
      await yieldNow?.();
    } catch {
      // The caller's pause is its own affair.
    }
  };
  const g = await Graph.open(bytes);
  const original = await readPdf(bytes);
  if (!original.ok) throw unreadable(original.code === "too-large-to-read" ? "too_large" : "damaged");
  const fields = new Map<number, string>();
  const cuts = cutsOf(g, asked, fields);

  const walk = new Walk(g, (s, m, areas) => cutPicture(g, s, m, areas));
  const gone = new Set<number>();
  for (const [i, page] of g.pages.entries()) {
    await rest();
    const cut = cuts.get(i);
    if (!cut) {
      await walkPage(walk, g, page, []);
      continue;
    }
    if (cut.whole !== null) await cutWhole(walk, g, page, cut.whole, passages, gone);
    else await cutAreas(walk, g, page, cut.areas, passages, gone);
  }
  for (const [at, shown] of walk.words) {
    // One sign alone is a bullet or an arrow; two together are a word that cannot be looked for.
    if (UNKNOWN_WORD.test(shown.text)) throw unproven("letters_unknown", at);
    passages.add(at, shown.text);
  }
  for (const at of walk.pictured) passages.unread(at);
  for (const cut of cuts.values())
    for (const at of [...cut.areas.map((a) => a.place), ...(cut.whole === null ? [] : [cut.whole])]) {
      if (!walk.found.has(at)) throw noPlace("place_empty", at);
      if (!walk.words.get(at)?.text.trim()) passages.unread(at);
    }
  // A page that could not be read may show or hide anything.
  if (walk.partial) throw unproven("page_unread");
  if (walk.cutShapes) leftOut.add("drawings");
  if (walk.cutDescriptions) leftOut.add("text_descriptions");
  removeFields(g, fields, passages);
  for (const n of await cutFonts(g, walk.fonts, leftOut)) gone.add(n);
  for (const n of gone) g.objects.delete(n);
  cleanObjects(g, new Set([...cuts.keys()].map((i) => g.pages[i]!)), walk, passages, leftOut);
  if (savedBefore(bytes)) leftOut.add("earlier_versions");

  const copy = writePdf(g);
  await rest();
  const stillShown = await provePdf(copy, original, cuts, walk, passages, rest);
  return { bytes: copy, stillShown: shownOr(stillShown, allow) };
}

const UNKNOWN_WORD = /\ufffd{2}/;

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
): Promise<void> {
  const { again } = await walkPage(walk, g, page, areas);
  const left = dropAnnotations(walk, g, page, areas, passages, gone);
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
): Promise<void> {
  // A page whose letters cannot be read goes whole all the same; only what it said cannot then be looked for.
  const seen = new Walk(g, null);
  const { text: words, again } = await walkPage(seen, g, page, []);
  for (const [key, use] of seen.fonts) {
    const held = walk.fonts.get(key);
    if (!held) walk.fonts.set(key, { ...use, after: new Set() });
    else for (const [code, c] of use.before) held.before.set(code, c);
  }
  const annotations = annotationsOf(g, page).length > 0;
  if (!again || again.bytes.length > 0 || annotations) walk.found.add(at);
  if (!again) throw unproven("page_unread", at);
  // What repeats on other pages, a letterhead's picture as its words, is not what a page is marked for.
  for (const n of seen.met) walk.met.add(n);
  if (seen.met.size) walk.pictured.add(at);
  const shown = walk.words.get(at) ?? new Shown();
  shown.text += ` ${words}`;
  walk.words.set(at, shown);
  dropAnnotations(walk, g, page, [{ rect: EVERYWHERE, place: at }], passages, gone);
  const content = await g.addStream(copyOf({}), bytesOf(black(sheetOf(g, page).box)));
  setPage(g, page, (d) => {
    d.Contents = ref(content);
    d.Resources = dict(copyOf({}));
    delete d.Annots;
  });
}

const WORDS_OF_ANNOTATION = ["Contents", "V", "DV"];

// Takes out the annotations that stand in an area, with the fields they show; answers those left.
function dropAnnotations(
  walk: Walk,
  g: Graph,
  page: number,
  areas: readonly Area[],
  passages: Passages,
  gone: Set<number>,
): PdfValue[] {
  return annotationsOf(g, page).filter((a) => {
    const d = g.dict(a);
    if (!d) return false;
    const hit = inAreas(g, d, areas);
    if (!hit.length) return true;
    for (const { place: at } of hit) {
      walk.found.add(at);
      for (const k of WORDS_OF_ANNOTATION) {
        const said = textOf(g.get(d[k]));
        if (said?.trim()) passages.add(at, said);
      }
    }
    const n = refOf(a);
    if (n !== null) gone.add(n);
    // A field shown in several places keeps its value apart from them.
    for (let up = refOf(d.Parent), i = 0; up !== null && i < 64; i++) {
      const field = copyOf(g.dict(ref(up)) ?? {});
      if (!("FT" in field || "Kids" in field) || nameOf(field.Type) === "Page") break;
      for (const k of ["V", "DV", "RV"]) delete field[k];
      g.objects.set(up, dict(field));
      up = refOf(field.Parent);
    }
    return false;
  });
}

/** A string's text: by its mark, else a byte a letter; `null` for what is no string. */
function textOf(v: Obj | undefined): string | null {
  if (v == null || typeof v !== "object" || v.t !== "str") return null;
  const { raw } = v;
  if (raw[0] === 0xfe && raw[1] === 0xff) return decodeAs(raw.subarray(2), "utf-16be");
  if (raw[0] === 0xff && raw[1] === 0xfe) return decodeAs(raw.subarray(2), "utf-16le");
  if (raw[0] === 0xef && raw[1] === 0xbb) return decodeAs(raw.subarray(3), "utf-8");
  return latin1(raw);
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
/** What a person sees or is told of an annotation or a field, beside what it draws. */
const SEEN = new Set(["Contents", "RC", "V", "DV", "RV", "TU", "T", "Subj", "Opt", "CA"]);

/** Strings that are the format's own words. */
const TECHNICAL = new Set(["Registry", "Ordering", "DA"]);

function cleanObjects(g: Graph, pages: ReadonlySet<number>, walk: Walk, passages: Passages, leftOut: LeftOuts): void {
  const root = copyOf(g.dict(ref(g.root))!);
  const names = g.dict(root.Names);
  if (names?.EmbeddedFiles || root.AF || root.Collection) leftOut.add("attached_files");
  if (names?.JavaScript || root.OpenAction !== undefined || root.AA) leftOut.add("active_content");
  if (root.Metadata) leftOut.add("file_details");
  if (root.Perms || root.DSS) leftOut.add("signatures");
  if (root.PieceInfo) leftOut.add("program_data");
  for (const k of Object.keys(root)) if (!CATALOG.has(k)) delete root[k];
  if (names) root.Names = dict(copyOf(names.Dests === undefined ? {} : { Dests: names.Dests }));
  const form = g.dict(root.AcroForm);
  if (form) {
    const { XFA, SigFlags: _, ...rest } = form;
    if (XFA !== undefined) leftOut.add("program_data");
    root.AcroForm = dict(copyOf(rest));
  }
  g.objects.set(g.root, dict(root));

  const annotations = new Set(g.pages.flatMap((p) => annotationsOf(g, p).map((a) => refOf(a) ?? -1)));
  const clean = (v: PdfValue, seen: boolean, key: string): PdfValue | undefined => {
    if (v === null || typeof v !== "object") return v;
    switch (v.t) {
      case "ref":
        return g.objects.has(v.n) ? v : undefined;
      case "str": {
        const said = textOf(v);
        if ((seen && SEEN.has(key)) || TECHNICAL.has(key) || !said || !passages.inHidden(said)) return v;
        leftOut.add("hidden_words");
        return emptyText;
      }
      case "arr":
        return list(v.items.flatMap((x) => clean(x, seen, key) ?? []));
      case "dict": {
        const map = entries(v.map, seen);
        return map ? dict(map) : undefined;
      }
      default:
        return v;
    }
  };
  // A dictionary without what a copy never keeps, or null where it goes whole.
  const entries = (d: Entries, within: boolean): Dict | null => {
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
    for (const [k, v] of Object.entries(d)) {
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
        const painted = Object.entries(g.dict(v) ?? {}).filter(([, x]) => walk.painted.has(refOf(x) ?? -1));
        out[k] = dict(copyOf(Object.fromEntries(painted)));
        continue;
      }
      const left = clean(v, seen, k);
      if (left !== undefined) out[k] = left;
    }
    return out;
  };
  const gone: number[] = [];
  for (const [n, o] of g.objects) {
    if (isStream(o)) {
      const d = entries(o.dict, false);
      if (d) g.objects.set(n, { ...o, dict: d });
      else gone.push(n);
    } else if (o !== null) {
      const left = clean(o, annotations.has(n), "");
      if (left === undefined) gone.push(n);
      else g.objects.set(n, left);
    }
  }
  if (gone.length) {
    // What named an object that went is cleaned of it in turn.
    for (const n of gone) g.objects.delete(n);
    for (const [n, o] of g.objects)
      if (isStream(o)) g.objects.set(n, { ...o, dict: entries(o.dict, false) ?? copyOf({}) });
      else g.objects.set(n, clean(o, annotations.has(n), "") ?? null);
  }
  if (g.info)
    for (const [k, v] of Object.entries(g.info)) {
      const said = textOf(g.get(v));
      if (!said || !passages.inHidden(said)) continue;
      delete g.info[k];
      leftOut.add("hidden_words");
    }
}

// ---- the proof ----

/** What an annotation the check adds names its area by. */
const PROBE = "x-area:";

async function provePdf(
  copy: Uint8Array,
  original: PdfReading,
  cuts: ReadonlyMap<number, PageCut>,
  made: Walk,
  passages: Passages,
  rest: () => Promise<void>,
): Promise<Extent[]> {
  const g = await Graph.open(copy).catch(() => {
    throw unproven("copy_differs");
  });
  if (g.pages.length !== original.pages || savedBefore(copy)) throw unproven("copy_differs");
  const shownAt = new Set<number>();
  // Walked again with the same areas, nothing is left in any; what it would cut refuses the copy.
  const walk = new Walk(g, null);
  const check = new Walk(g, (s, m, areas) => checkPicture(g, s, m, areas));
  for (const [i, page] of g.pages.entries()) {
    await rest();
    const { text: words } = await walkPage(walk, g, page, []);
    if (passages.inShown(words)) shownAt.add(i);
    for (const a of annotationsOf(g, page)) {
      const d = g.dict(a);
      for (const k of SEEN) {
        const said = d && textOf(g.get(d[k]));
        if (said && passages.inShown(said)) shownAt.add(i);
      }
    }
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

  proveHidden(g, passages);
  await proveReading(g, copy, original, cuts, shownAt, passages);
  return [...shownAt].sort((a, b) => a - b).map(place);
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

// Every string of the file that no page shows.
function proveHidden(g: Graph, passages: Passages): void {
  const check = (v: Obj, key: string, seen: boolean): void => {
    if (v === null || typeof v !== "object") return;
    if (v.t === "str") {
      if (!(seen && SEEN.has(key)) && !TECHNICAL.has(key) && passages.inHidden(textOf(v) ?? ""))
        throw unproven("still_hidden");
    } else if (v.t === "name") {
      // Of names, only a state a button is in may be a member's words; the rest are the format's own.
      if (key === "AS" && passages.inHidden(v.v)) throw unproven("still_hidden");
    } else if (v.t === "arr") for (const x of v.items) check(x, key, seen);
    else if (v.t === "dict" || v.t === "stream") {
      const d = v.t === "dict" ? v.map : v.dict;
      for (const [k, x] of Object.entries(d)) check(x, k, seen || d.Rect !== undefined);
    }
  };
  for (const o of g.objects.values()) check(o, "", false);
  for (const v of Object.values(g.info ?? {})) check(v, "", false);
}

// The file as any reader of Civicsmith's reads it: every page not marked says what it said, and nothing it shows lies
// in an area, which an annotation laid over each asks of it.
async function proveReading(
  g: Graph,
  copy: Uint8Array,
  original: PdfReading,
  cuts: ReadonlyMap<number, PageCut>,
  shownAt: Set<number>,
  passages: Passages,
): Promise<void> {
  const read = await readPdf(copy);
  if (!read.ok) throw unproven("copy_differs");
  read.text.pages.forEach((p, i) => {
    if (passages.inShown(p.text)) shownAt.add(i);
    if (!cuts.has(i) && p.text !== original.text.pages[i]?.text) throw unproven("copy_differs");
  });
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
  const asked = await readPdf(writePdf(g));
  if (!asked.ok) throw unproven("copy_differs");
  const told = asked.links.filter((l) => "url" in l.target && l.target.url.startsWith(PROBE));
  if (told.length !== asks.length) throw unproven("copy_differs");
  for (const l of told) {
    const { area } = asks[Number((l.target as { url: string }).url.slice(PROBE.length))]!;
    if (l.anchor.text !== null || /undecodable$/.test(l.anchor.why ?? "")) throw unproven("still_shown", area.place);
  }
}
