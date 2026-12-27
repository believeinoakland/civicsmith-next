// An office or OpenDocument package's copy. Where a passage stands in the markup is not worked out here a second time:
// a probe is made of the file in which every word-bearing text is a name of its own, `found/formats` reads it, and the
// names it gives at each place say which texts that place is. A place can then never be taken for another by a count
// that differs from the reader's. Cells are found by their address (`cells.ts`).

import { readSheets } from "@civicsmith/found-formats";
import { corePropertiesPart } from "@civicsmith/found-formats-container";
import { type CanonicalExtent, canonicalExtent, type Extent } from "@civicsmith/found-passages";
import type { LeftOut } from "../contract.ts";
import { type CellRange, cellsWithin, forgetUnused, readRange, removeCells, sheetsOf } from "./cells.ts";
import { dropParts, ownWords } from "./office-parts.ts";
import { blackPicture, hashesOf, provePictures, renameParts, stripPictures } from "./office-pictures.ts";
import { type OfficeFormat, openParts, type Parts, saysUtf8, setText, zipOf } from "./package.ts";
import type { Asked } from "./places.ts";
import { utf8 } from "./platform.ts";
import { isWithout, type Piece, type Reading, readWhole, type Stretch, stretchesOf } from "./reading.ts";
import { noPlace, unproven, unreadable } from "./refusal.ts";
import { type Copy, type LeftOuts, MARK, type Passages, shownOr } from "./words.ts";
import { type Attr, Edits, type Element, escapeXml, expand, type Markup, type Text, textOf, valueOf } from "./xml.ts";
import { type Member, writeZip } from "./zip.ts";

// ---- the words of a package ----

/** A text or an attribute that may hold words: where it stands, what it says, and the paragraph it is of. `cell` is
 *  one that a workbook's cells show, which are found by their address and not by the probe. */
interface Word {
  readonly part: string;
  readonly from: number;
  readonly to: number;
  readonly says: string;
  readonly group: Element | null;
  /** The element its text stands in, or whose attribute it is. */
  readonly own: Element | null;
  readonly attribute: boolean;
  readonly role: "word" | "cell" | "other";
  /** Its text holds codes beside its words, a sheet's header's, so that it goes whole or not at all. */
  readonly whole: boolean;
  /** Deleted with changes tracked: in the file, and no longer what it says. */
  readonly deleted: boolean;
}

const PROPERTIES = new Set<string>([corePropertiesPart, "docProps/app.xml", "docProps/custom.xml", "meta.xml"]);
const PARAGRAPH = new Set(["p", "h", "si", "is", "pt", "title", "desc"]);
const WORD_TEXT = new Set(["t", "delText", "text", "pt", "v"]);
const WORD_ATTRIBUTES: Readonly<Record<string, readonly string[]>> = {
  docPr: ["descr", "title"],
  cNvPr: ["descr", "title"],
  tblPr: ["descr", "title"],
  tblCaption: ["val"],
  tblDescription: ["val"],
  shape: ["alt", "title"],
  textpath: ["string"],
};

const HEADER = /^(?:odd|even|first)(?:Header|Footer)$/;

const visible = (s: string): boolean => /[\p{L}\p{N}\p{P}\p{S}]/u.test(s);

const ancestor = (e: Element | null, test: (e: Element) => boolean): Element | null => {
  for (let x = e; x; x = x.parent) if (test(x)) return x;
  return null;
};

const groupOf = (e: Element | null): Element | null => ancestor(e, (x) => PARAGRAPH.has(x.local)) ?? e;

// Whether a text of an OpenDocument sheet is a cell's own, and not of a note or a shape standing in the cell.
const inOdfCell = (e: Element | null): boolean =>
  ancestor(e, (x) =>
    /^(?:annotation|frame|custom-shape|rect|text-box|shapes|table-cell|covered-table-cell)$/.test(x.local),
  )?.local.endsWith("table-cell") ?? false;

function roleOf(format: OfficeFormat, part: string, t: Text): Word["role"] {
  const local = t.in?.local ?? "";
  if (format === "odt" || format === "ods" || format === "odp") {
    if (!/(?:^|\/)(?:content|styles)\.xml$/.test(part)) return "other";
    if (local === "title" || local === "desc") return t.in?.name.startsWith("svg:") ? "word" : "other";
    if (!ancestor(t.in, (x) => x.name === "text:p" || x.name === "text:h")) return "other";
    return format === "ods" && part === "content.xml" && inOdfCell(t.in) ? "cell" : "word";
  }
  if (format === "xlsx") {
    if (HEADER.test(local)) return "word";
    const sheet = /^xl\/worksheets\//.test(part);
    // How a cell's words are said aloud is written beside them, and no reader gives it.
    if (ancestor(t.in, (x) => x.local === "rPh")) return "other";
    if (sheet && (local === "v" || ancestor(t.in, (x) => x.local === "is"))) return "cell";
    if (part === "xl/sharedStrings.xml") return "cell";
    if (sheet) return "other";
  }
  if (!WORD_TEXT.has(local)) return "other";
  // A chart's kept figures are words of its picture; a `v` anywhere else is a program's own.
  if ((local === "v" || local === "pt") && !/chart/i.test(part)) return "other";
  return "word";
}

function wordsOf(format: OfficeFormat, parts: Parts): Word[] {
  const out: Word[] = [];
  for (const { name, markup: m } of parts.values()) {
    if (!m || PROPERTIES.has(name) || isPlumbing(name)) continue;
    for (const t of m.texts) {
      const says = textOf(m, t);
      if (visible(says))
        out.push({
          part: name,
          from: t.from,
          to: t.to,
          says,
          group: groupOf(t.in),
          own: t.in,
          attribute: false,
          role: roleOf(format, name, t),
          whole: HEADER.test(t.in?.local ?? ""),
          deleted: t.in?.local === "delText" || ancestor(t.in, (x) => x.name === "text:deletion") !== null,
        });
    }
    for (const e of m.elements) {
      const said = WORD_ATTRIBUTES[e.local];
      if (!said) continue;
      for (const a of e.attrs) {
        const says = expand(m.source.slice(a.from, a.to));
        if (said.includes(a.name.slice(a.name.indexOf(":") + 1)) && visible(says))
          out.push({
            ...{ part: name, from: a.from, to: a.to, says, group: e, own: e, attribute: true },
            ...{ role: "word", whole: false, deleted: false },
          });
      }
    }
  }
  return out;
}

const isPlumbing = (name: string): boolean =>
  name === "[Content_Types].xml" || name.endsWith(".rels") || name === "META-INF/manifest.xml";

const TOKEN = /qz([0-9a-z]{5})zq/g;
const tokenOf = (i: number): string => `qz${i.toString(36).padStart(5, "0")}zq`;

/** Which words each element is made of, in order, each with where it stands in the element's text. */
type Made = readonly { readonly word: number; readonly from: number; readonly to: number }[];

// The probe: the package with each word replaced by its own name, read as the original was. The two readings must be of
// the same elements at the same places, or nothing here can be placed.
async function probe(
  format: OfficeFormat,
  parts: Parts,
  words: readonly Word[],
  original: Reading,
  yieldNow: (() => unknown) | undefined,
  places?: ReadonlySet<CanonicalExtent>,
): Promise<{ readonly pieces: readonly Made[]; readonly envelope: ReadonlyMap<CanonicalExtent, readonly number[]> }> {
  const edits = new Map<string, Edits>();
  const named = (w: Word): boolean => w.role === "word" && /[\p{L}\p{N}]/u.test(w.says);
  words.forEach((w, i) => {
    if (named(w)) editsFor(edits, w.part).put(w.from, w.to, tokenOf(i));
  });
  const members: Member[] = [];
  for (const p of parts.values()) {
    const e = edits.get(p.name);
    const text = e && p.markup ? e.apply(p.markup.source) : null;
    members.push({
      name: p.name,
      stored: true,
      bytes: text === null ? p.bytes : utf8(saysUtf8(text)),
    });
  }
  const read = await readWhole(await writeZip(members), format, null, yieldNow, places);
  if (read.pieces.length !== original.pieces.length) throw unproven("copy_differs");
  const pieces = read.pieces.map((p, i): Made => {
    const was = original.pieces[i]!;
    if (was.kind !== p.kind) throw unproven("copy_differs");
    const made: { word: number; from: number; to: number }[] = [];
    // The reader sets some spacing aside, so a place in its text is counted in the characters that show.
    let shown = 0;
    let at = 0;
    let last = -1;
    // A text of signs alone keeps them, since a reader may give none of a paragraph that is nothing else. It is found
    // between the names around it, among the texts of their paragraphs.
    const signs = (gap: string, next: number): void => {
      const between = gap.replace(/\s/g, "");
      const groups = new Set([words[last]?.group, words[next]?.group]);
      let i = 0;
      const [from, to] = [last < 0 ? firstOf(words, next) : last + 1, next < 0 ? words.length : next];
      for (let w = from; w < to && i < between.length; w++) {
        const x = words[w]!;
        if (!groups.has(x.group)) {
          if (next < 0) break;
          continue;
        }
        const says = x.says.replace(/\s/g, "");
        const found = named(x) || x.role !== "word" ? -1 : between.indexOf(says, i);
        if (found < 0) continue;
        made.push({ word: w, from: shown + found, to: shown + found + says.length });
        i = found + says.length;
      }
      shown += between.length;
    };
    for (const m of p.text.matchAll(TOKEN)) {
      const word = Number.parseInt(m[1]!, 36);
      signs(p.text.slice(at, m.index), word);
      const size = (words[word]?.says ?? "").replace(/\s/g, "").length;
      made.push({ word, from: shown, to: shown + size });
      shown += size;
      last = word;
      at = m.index + m[0].length;
    }
    if (last >= 0) signs(p.text.slice(at), -1);
    return made;
  });
  // An item is known by its place alone: the reader may give the two readings' items in different orders.
  const envelope = new Map(
    [...read.envelope].map(([at, text]) => [at, [...text.matchAll(TOKEN)].map((m) => Number.parseInt(m[1]!, 36))]),
  );
  return { pieces, envelope };
}

// The first text of the paragraph a text is of.
const firstOf = (words: readonly Word[], of: number): number => {
  let i = of;
  while (i > 0 && words[i - 1]!.group === words[of]?.group) i--;
  return i;
};

const editsFor = (all: Map<string, Edits>, part: string): Edits => {
  let e = all.get(part);
  if (!e) all.set(part, (e = new Edits()));
  return e;
};

// ---- the copy ----

/** A redacted copy of an office or OpenDocument package, proved. */
export async function redactOffice(
  bytes: Uint8Array,
  format: OfficeFormat,
  asked: readonly Asked[],
  passages: Passages,
  leftOut: LeftOuts,
  allow: boolean,
  yieldNow: (() => unknown) | undefined,
): Promise<Copy> {
  const parts = await openParts(bytes);
  if (parts.get("META-INF/manifest.xml")?.markup?.elements.some((e) => e.local === "encryption-data"))
    throw unreadable("encrypted");
  const places = new Set(
    asked.flatMap(({ place }) =>
      place.at === "extent" && place.extent.kind === "envelope" ? [canonicalExtent(place.extent)] : [],
    ),
  );
  const original = await readWhole(bytes, format, null, yieldNow, places);
  const words = wordsOf(format, parts);
  const made = await probe(format, parts, words, original, yieldNow, places);

  // What each place asks: stretches of words, cells, pictures, properties.
  const cut = new Map<number, [number, number][]>();
  const cutPieces = new Map<number, Stretch[]>();
  const cells: CellRange[] = [];
  const pictures = new Map<string, number>();
  const properties = new Map<number, string>();
  const cutWord = (word: number, from: number, to: number): void => {
    const list = cut.get(word) ?? [];
    list.push([from, to]);
    cut.set(word, list);
  };
  for (const { place, index } of asked) {
    if (place.at === "metadata") {
      properties.set(index, place.field);
      continue;
    }
    if (place.at !== "extent") throw noPlace("place_kind", index);
    const { extent, chars } = place;
    if (extent.kind === "envelope" && extent.item === "core-property") {
      properties.set(index, extent.name ?? "");
      continue;
    }
    if (extent.kind === "image" && extent.part !== undefined) {
      pictures.set(extent.part, index);
      continue;
    }
    if (extent.kind === "sheet-cell" || (extent.kind === "sheet-range" && extent.run === undefined)) {
      if (chars) throw noPlace("place_kind", index);
      cells.push(readRange(extent, index));
      continue;
    }
    if (extent.kind === "envelope") {
      const at = canonicalExtent(extent);
      const text = original.envelope.get(at);
      if (text === undefined) throw noPlace("place_absent", index);
      if (chars) throw noPlace("place_kind", index);
      const names = made.envelope.get(at);
      if (!names) throw unproven("copy_differs", index);
      if (!names.length) throw noPlace("place_empty", index);
      passages.add(index, text);
      for (const w of names) {
        cutWord(w, 0, words[w]!.says.length);
        made.pieces.forEach((p, i) => {
          for (const m of p) if (m.word === w) stretch(cutPieces, i, shownTo(original.pieces[i]!.text, m));
        });
      }
      continue;
    }
    if (extent.kind === "document" || extent.kind === "sheet-range") throw noPlace("place_kind", index);
    let found = stretchesOf(original, extent);
    if (!found.length) throw noPlace("place_absent", index);
    if (chars) found = narrowed(found, chars, original.pieces, extent, index);
    for (const s of found) {
      const piece = original.pieces[s.piece]!;
      passages.add(index, piece.text.slice(s.from, s.to));
      const shown = (n: number): number => piece.text.slice(0, n).replace(/\s/g, "").length;
      const [a, b] = [shown(s.from), shown(s.to)];
      let any = false;
      for (const m of made.pieces[s.piece]!) {
        const from = Math.max(a, m.from);
        const to = Math.min(b, m.to);
        if (from >= to) continue;
        any = true;
        if (chars && words[m.word]!.whole) throw noPlace("place_kind", index);
        const says = words[m.word]!.says;
        // The spacing at a text's ends goes with a passage that runs on past it.
        cutWord(
          m.word,
          a < m.from ? 0 : nth(says, from - m.from),
          b > m.to ? says.length : nth(says, to - m.from - 1) + 1,
        );
      }
      if (!any) throw unproven("part_unread", index);
      stretch(cutPieces, s.piece, s);
    }
  }

  // What no place names goes with what stands beside it, and out of each piece the reader gives it as.
  const told = new Set(made.pieces.flat().map((m) => m.word));
  const beside = (i: number, as: LeftOut): void => {
    if (cut.has(i)) return;
    cutWord(i, 0, words[i]!.says.length);
    leftOut.add(as);
    made.pieces.forEach((p, piece) => {
      for (const m of p) if (m.word === i) stretch(cutPieces, piece, shownTo(original.pieces[piece]!.text, m));
    });
  };
  // What a changed paragraph said before goes with it: words deleted with changes tracked are still in the file.
  const changed = new Set([...cut.keys()].map((i) => words[i]!.group));
  const regions = deletedIn(parts, changed);
  words.forEach((w, i) => {
    if (w.deleted && (changed.has(w.group) || ancestor(w.group, (x) => regions.has(x)))) beside(i, "tracked_changes");
  });
  const gone = goneWhole(words, cut, told);
  words.forEach((w, i) => {
    if (DESCRIBING.has(w.own?.local ?? "") && gone.has(w.own)) beside(i, "text_descriptions");
  });

  const edits = new Map<string, Edits>();
  removeWords(parts, words, cut, edits, leftOut);
  clearBeside(parts, words, cut, told, gone, edits, leftOut);
  for (const [name, e] of edits) setText(parts.get(name)!, e.apply(parts.get(name)!.markup!.source));

  const sheets = cells.length ? sheetsOf(format, parts) : null;
  if (sheets) {
    for (const p of await cellsWithin(bytes, cells)) for (const text of p.texts) passages.add(p.place, text);
    await removeCells(bytes, format, parts, sheets, cells, leftOut);
  }
  if (!cells.length) forgetUnused(parts);
  const black = new Set<string>();
  for (const [part, index] of pictures) {
    if (!original.images?.some((i) => i.part === part)) throw noPlace("place_absent", index);
    for (const name of await blackPicture(parts, part, index)) black.add(name);
    passages.unread(index);
  }
  removeProperties(parts, properties, passages);
  dropParts(format, parts, leftOut);
  stripPictures(parts, passages, leftOut);
  renameParts(parts, black, passages, leftOut);
  clearHidden(format, parts, told, words, passages, leftOut);

  const out = await zipOf(parts);
  const proved = await proveOffice(out, bytes, format, original, cutPieces, cells, passages, allow, yieldNow);
  return {
    bytes: out,
    stillShown: proved.stillShown,
    unread: unreadPictures(proved.read.images, await hashesOf(parts, black)),
  };
}

// The pictures of the copy that no place named: words in one are not read here.
export const unreadPictures = (images: Reading["images"], black: ReadonlySet<string>): readonly Extent[] =>
  images === null
    ? [{ kind: "document", ref: "document" }]
    : images.filter((i) => !black.has(i.part)).map(({ ref, part }) => ({ kind: "image", ref, part }));

const stretch = (all: Map<number, Stretch[]>, piece: number, s: Omit<Stretch, "piece">): void => {
  all.set(piece, [...(all.get(piece) ?? []), { piece, from: s.from, to: s.to }]);
};

// Where the `n`th character that shows stands in `s`; its end where it has fewer.
function nth(s: string, n: number): number {
  for (let i = 0; i < s.length; i++) if (!/\s/.test(s[i]!) && n-- === 0) return i;
  return s.length;
}

const shownTo = (text: string, m: { from: number; to: number }): { from: number; to: number } => ({
  from: nth(text, m.from),
  to: nth(text, m.to - 1) + 1,
});

function narrowed(
  found: readonly Stretch[],
  [from, to]: readonly [number, number],
  pieces: readonly Piece[],
  extent: Extent,
  index: number,
): Stretch[] {
  // A slide's extent covers all that hangs on the slide, and its characters are those of its own words.
  const named = canonicalExtent(extent);
  const isOwn = ({ piece }: Stretch) => pieces[piece]?.runs.some(({ place }) => canonicalExtent(place) === named);
  const own = found.length > 1 ? found.filter(isOwn) : found;
  const s = own[0];
  if (s === undefined || own.length > 1) throw noPlace("place_kind", index);
  if (s.from + to > s.to) throw noPlace("place_absent", index);
  if (pieces[s.piece]!.text.slice(s.from + from, s.from + to).trim() === "") throw noPlace("place_empty", index);
  return [{ piece: s.piece, from: s.from + from, to: s.from + to }];
}

// Takes the cut stretches out of their texts, the mark in the place of each run of them, and with them what a changed
// paragraph holds that its words do not say: where its links lead.
function removeWords(
  parts: Parts,
  words: readonly Word[],
  cut: ReadonlyMap<number, readonly [number, number][]>,
  edits: Map<string, Edits>,
  leftOut: LeftOuts,
): void {
  const changed = new Map<string, Set<Element>>();
  // One mark for a passage, however many texts of its paragraph it is written in: a text cut from its beginning goes on
  // from one cut to its end.
  let open: { readonly word: number; readonly group: Element | null } | null = null;
  for (const i of [...cut.keys()].sort((a, b) => a - b)) {
    const w = words[i]!;
    let goesOn: boolean = open !== null && !w.deleted && open.word === i - 1 && open.group === w.group;
    let text = "";
    let at = 0;
    for (const [from, to] of w.whole ? [[0, w.says.length] as const] : [...cut.get(i)!].sort((a, b) => a[0] - b[0])) {
      if (to <= at) continue;
      const between = w.says.slice(at, Math.max(at, from));
      if (visible(between)) goesOn = false;
      text += between + (goesOn ? "" : MARK);
      goesOn = true;
      at = to;
    }
    const rest = w.says.slice(at);
    text += rest;
    open = w.deleted || visible(rest) ? null : { word: i, group: w.group };
    editsFor(edits, w.part).put(w.from, w.to, escapeXml(text));
    if (w.group) {
      const set = changed.get(w.part) ?? new Set();
      set.add(w.group);
      changed.set(w.part, set);
    }
  }
  for (const [part, groups] of changed) {
    const m = parts.get(part)!.markup!;
    const e = editsFor(edits, part);
    const own = (x: Element | null): boolean => {
      const g = groupOf(x);
      return g !== null && groups.has(g);
    };
    // What an older program is shown in the place of a changed box or shape is the same words over again.
    for (const g of groups) {
      const both = ancestor(g, (x) => x.local === "AlternateContent");
      const branch = both?.children.find((c) => c.from <= g.from && c.to >= g.to);
      if (!both || !branch) continue;
      for (const t of m.texts)
        if (t.from >= both.from && t.to <= both.to && (t.from < branch.from || t.from > branch.to))
          e.put(t.from, t.to, "");
    }
    for (const t of m.texts) {
      if (!own(t.in)) continue;
      if (/^(?:instrText|delInstrText)$/.test(t.in!.local) && /[/@]|LINK/i.test(textOf(m, t))) {
        e.put(t.from, t.to, " ");
        leftOut.add("links");
      }
    }
    for (const x of m.elements) {
      if (!own(x)) continue;
      const link = (from: number, to: number, instead: string): void => {
        e.put(from, to, instead);
        leftOut.add("links");
      };
      if (x.local === "hyperlink") for (const a of x.attrs) link(a.from - a.name.length - 2, a.to + 1, "");
      else if (/^hlink(?:Click|MouseOver|Hover)$/.test(x.local)) link(x.from, x.to, "");
      else if (x.name === "text:a")
        for (const a of x.attrs) {
          if (a.name === "xlink:href") link(a.from, a.to, "#");
          else if (/title|name/.test(a.name)) link(a.from, a.to, "");
        }
      else if (x.local === "fldSimple") for (const a of x.attrs) if (/instr$/.test(a.name)) link(a.from, a.to, " ");
    }
  }
}

// ---- what a passage removed whole leaves beside it ----

/** The deletions an OpenDocument text declares that are marked in one of these paragraphs. */
function deletedIn(parts: Parts, paragraphs: ReadonlySet<Element | null>): ReadonlySet<Element> {
  const out = new Set<Element>();
  for (const { markup: m } of parts.values()) {
    const declared = m?.elements.filter((e) => e.name === "text:changed-region") ?? [];
    if (!m || !declared.length) continue;
    const marked = new Set<string | null>();
    for (const e of m.elements)
      if (/^text:change(?:-start|-end)?$/.test(e.name) && paragraphs.has(groupOf(e)))
        marked.add(valueOf(m, e, "change-id"));
    for (const e of declared)
      if (marked.has(valueOf(m, e, "xml:id")) || marked.has(valueOf(m, e, "text:id"))) out.add(e);
  }
  return out;
}

/** What states a drawing's name and its words for those who cannot see it. */
const DESCRIBING = new Set(["docPr", "cNvPr", "shape", "title", "desc"]);
/** What holds paragraphs and says more of them than they do: a control, a drawing, a slide. */
const HOLDER = /^(?:sdt|sp|wsp|anchor|inline|shape|frame|custom-shape|sld|notes|page)$/;

/** The elements of every paragraph whose words all went, and of every control, drawing and slide whose paragraphs all
 *  did. */
function goneWhole(
  words: readonly Word[],
  cut: ReadonlyMap<number, readonly [number, number][]>,
  told: ReadonlySet<number>,
): { has(e: Element | null): boolean } {
  const groups = new Map<Element, boolean>();
  words.forEach((w, i) => {
    if (!w.group || w.attribute || w.deleted || !told.has(i) || DESCRIBING.has(w.own?.local ?? "")) return;
    let left = w.says;
    for (const [from, to] of cut.get(i) ?? []) left = left.slice(0, from) + " ".repeat(to - from) + left.slice(to);
    groups.set(w.group, (groups.get(w.group) ?? true) && !visible(left));
  });
  const holders = new Map<Element, boolean>();
  for (const [g, gone] of groups)
    for (let x = g.parent; x; x = x.parent) if (HOLDER.test(x.local)) holders.set(x, (holders.get(x) ?? true) && gone);
  // A holder is asked for by whatever stands in it; a paragraph for what is its own, and not of a box drawn in it.
  return {
    has: (e) => {
      const own = ancestor(e, (x) => PARAGRAPH.has(x.local) && !DESCRIBING.has(x.local));
      return (own !== null && groups.get(own) === true) || ancestor(e, (x) => holders.get(x) === true) !== null;
    },
  };
}

/** The elements of a control or a form's field that say what it holds. */
const CONTROL = /^(?:ffData|alias|tag|listItem|dataBinding)$/;
const UNSEEN_TEXT = /^(?:instrText|delInstrText|delText|t)$/;

// Takes out of what went whole every word the reader does not give: a field's code and what it holds, a control's
// choices, a drawing's name.
function clearBeside(
  parts: Parts,
  words: readonly Word[],
  cut: ReadonlyMap<number, unknown>,
  told: ReadonlySet<number>,
  gone: { has(e: Element | null): boolean },
  edits: Map<string, Edits>,
  leftOut: LeftOuts,
): void {
  const given = new Set<string>();
  words.forEach((w, i) => {
    if (told.has(i) || cut.has(i)) given.add(`${w.part}\0${w.from}`);
  });
  for (const name of new Set([...cut.keys()].map((i) => words[i]!.part))) {
    const m = parts.get(name)!.markup!;
    const e = editsFor(edits, name);
    const odf = m.elements[0]?.name.startsWith("office:") ?? false;
    for (const t of m.texts) {
      if (!(odf ? ancestor(t.in, (x) => PARAGRAPH.has(x.local)) : UNSEEN_TEXT.test(t.in?.local ?? ""))) continue;
      if (given.has(`${name}\0${t.from}`) || !visible(textOf(m, t)) || !gone.has(t.in)) continue;
      e.put(t.from, t.to, /nstrText$/.test(t.in!.local) ? " " : "");
      leftOut.add("hidden_words");
    }
    for (const x of m.elements) {
      if (!gone.has(x)) continue;
      if (CONTROL.test(x.local) && !odf) {
        e.put(x.from, x.to, "");
        leftOut.add("hidden_words");
        continue;
      }
      for (const a of x.attrs) {
        const local = a.name.slice(a.name.indexOf(":") + 1);
        const says = expand(m.source.slice(a.from, a.to));
        if (!visible(says) || given.has(`${name}\0${a.from}`)) continue;
        // A program numbers what it draws: "Picture 1" says nothing.
        const drawn = /^(?:docPr|cNvPr)$/.test(x.local) || (odf && a.name === "draw:name");
        if (drawn && local === "name" && !/^\p{L}+(?: \p{L}+)? \d+$/u.test(says)) {
          e.put(a.from, a.to, "r");
          leftOut.add("text_descriptions");
        } else if (WORD_ATTRIBUTES[x.local]?.includes(local)) {
          e.put(a.from, a.to, "");
          leftOut.add("text_descriptions");
        } else if (
          x.name.startsWith("text:") &&
          /^(?:string-value(?:-if-(?:true|false))?|condition|description)$/.test(local)
        ) {
          e.put(a.from, a.to, "");
          leftOut.add("hidden_words");
        } else if (
          (x.name.startsWith("text:") && /^(?:formula|(?:date-|time-|boolean-)?value)$/.test(local)) ||
          (local === "fullDate" && !odf)
        ) {
          e.put(a.from - a.name.length - 2, a.to + 1, "");
          leftOut.add("hidden_words");
        }
      }
    }
  }
}

// ---- properties ----

/** Every property a package states, by the name the file gives it. */
function propertiesOf(m: Markup): { readonly name: string; readonly element: Element }[] {
  const out: { name: string; element: Element }[] = [];
  for (const e of m.elements) {
    if (!e.parent) continue;
    if (e.local === "property" || e.local === "user-defined")
      out.push({ name: valueOf(m, e, "name") ?? e.local, element: e });
    else if (e.children.length === 0 && !/^(?:property|user-defined)$/.test(e.parent.local))
      out.push({ name: e.local, element: e });
  }
  return out;
}

function removeProperties(parts: Parts, asked: ReadonlyMap<number, string>, passages: Passages): void {
  for (const [index, field] of asked) {
    let found = false;
    for (const name of PROPERTIES) {
      const part = parts.get(name);
      if (!part?.markup) continue;
      const m = part.markup;
      const e = new Edits();
      for (const p of propertiesOf(m)) {
        if (p.name !== field) continue;
        found = true;
        for (const t of m.texts)
          if (t.from >= p.element.open && t.to <= p.element.close && visible(textOf(m, t)))
            passages.add(index, textOf(m, t), false);
        e.put(p.element.from, p.element.to, "");
      }
      if (e.any) setText(part, e.apply(m.source));
    }
    if (!found) throw noPlace("place_absent", index);
  }
}

// ---- what no reader is shown ----

// Empties every text and attribute that repeats a removed passage where `found/formats` gives no place for it, so that
// a member could never have marked it.
function clearHidden(
  format: OfficeFormat,
  parts: Parts,
  told: ReadonlySet<number>,
  words: readonly Word[],
  passages: Passages,
  leftOut: LeftOuts,
): void {
  // The words the reader told of, by their part and their place among its elements, which emptying them has not moved.
  const known = knownIn(words, told);
  // A name that others refer to is put in the place of it wherever it stands.
  const names = new Map<string, string>();
  const named = (says: string): string => {
    let to = names.get(says);
    if (!to) names.set(says, (to = `r${names.size + 1}`));
    return to;
  };
  for (const part of parts.values()) {
    const m = part.markup;
    if (!m) continue;
    const e = new Edits();
    for (const h of hiddenOf(format, part.name, m, known.get(part.name) ?? new Set(), named)) {
      if (!passages.inHidden(h.says, h.figures ?? true)) continue;
      if (h.needed) throw unproven("still_hidden");
      for (const r of h.at()) e.put(r.from, r.to, r.instead);
      leftOut.add("hidden_words");
    }
    if (e.any) setText(part, e.apply(m.source));
  }
}

function knownIn(words: readonly Word[], told: ReadonlySet<number>): Map<string, Set<string>> {
  const paths = new Map<string, (e: Element | null) => string>();
  const known = new Map<string, Set<string>>();
  words.forEach((w, i) => {
    if (!told.has(i)) return;
    let path = paths.get(w.part);
    if (!path) paths.set(w.part, (path = pathsIn()));
    const set = known.get(w.part) ?? new Set();
    set.add(path(w.own) + (w.attribute ? "@" : ""));
    known.set(w.part, set);
  });
  return known;
}

// An element's place in its part by the ordinals of its ancestors among those of their names, which no edit here
// changes but by taking whole elements that hold no words.
function pathsIn(): (e: Element | null) => string {
  const paths = new Map<Element, string>();
  const path = (e: Element | null): string => {
    if (!e) return "";
    const own = paths.get(e);
    if (own !== undefined) return own;
    if (!e.parent) paths.set(e, `${e.name}/`);
    else {
      const above = path(e.parent);
      const seen = new Map<string, number>();
      for (const c of e.parent.children) {
        const n = seen.get(c.name) ?? 0;
        seen.set(c.name, n + 1);
        paths.set(c, `${above}${c.name}.${n}/`);
      }
    }
    return paths.get(e)!;
  };
  return path;
}

/** The words of the formats themselves, which their attributes are full of: a cell that says "center" is not repeated by
 *  every cell set so. */
const FORMAT_WORDS = new Set(
  (
    "accent active application auto automatic baseline between black block body bold border bottom calibri caption center " +
    "centre character chart comment continuous custom dark date dashed decimal default dotted double drawing emphasis " +
    "endnote external false filled fixed footer footnote frame general graphic green grey gray grid group header heading " +
    "hidden horizontal image inline inset italic justify landscape layout left light line linear list long margin medium " +
    "minor major nextpage none normal number object office outline page paragraph percentage picture portrait position " +
    "preserve quote relative right section shape sheet short simple single slide solid standard start string strong style " +
    "subtitle table text theme thick thin title total true underline value vertical visible white window yellow"
  ).split(" "),
);

interface Hidden {
  /** What a program would call the file damaged without, so that a passage in it refuses the copy. */
  readonly needed?: true;
  /** `false` where the format states its own figures, a width, a colour, a count: a year or a sum among them is chance. */
  readonly figures?: boolean;
  readonly says: string;
  at(): readonly { readonly from: number; readonly to: number; readonly instead: string }[];
}

/** Elements whose text is a figure or a word of the format's own. */
const MEASURED = /^(?:posOffset|align|pct\w+|row|col|rowOff|colOff|Anchor|Row|Column|config-item|attr[NXY].*)$/;
/** Attributes whose figures may be a member's own, whatever element states them. */
const OWN_FIGURES =
  /^(?:name|displayName|author|initials|descr|title|alt|tooltip|display|location|caption|comment|prompt|promptTitle|error|errorTitle|string|string-value|date-value|time-value|current-value|formula|condition|label|content|instr|displayText|fullDate|description|help|text|ref-name)$/;
/** Elements whose `val` or `value` is what a member wrote. */
const OWN_VALUE =
  /^(?:docVar|alias|tag|default|listEntry|listItem|helpText|statusText|filter|customFilter|inputCells)$/;

const ownFigures = (e: Element, a: Attr, local: string): boolean =>
  OWN_FIGURES.test(local) || a.name === "office:value" || (/^val(?:ue)?$/.test(local) && OWN_VALUE.test(e.local));

/** Every text and attribute of a part that no place names: texts joined by their paragraph, as a passage may be written
 *  in several. */
function* hiddenOf(
  format: OfficeFormat,
  name: string,
  m: Markup,
  known: ReadonlySet<string>,
  named: (says: string) => string,
): Generator<Hidden> {
  if (isPlumbing(name)) {
    for (const e of m.elements)
      for (const a of e.attrs) {
        if (!/^(?:Target|Id|PartName|(?:manifest:)?full-path)$/.test(a.name)) continue;
        const says = expand(m.source.slice(a.from, a.to));
        if (a.name === "Target" && valueOf(m, e, "TargetMode") === "External")
          yield { says, at: () => [{ from: a.from, to: a.to, instead: "about:blank" }] };
        else yield { says: ownWords(says), figures: false, needed: true, at: () => [] };
      }
    return;
  }
  const path = pathsIn();
  const groups = new Map<Element | null, Text[]>();
  for (const t of m.texts) {
    // A cell's text is found by its address, and a text left in a store of strings is one a cell still shows.
    if (roleOf(format, name, t) === "cell" || known.has(path(t.in))) continue;
    if (MEASURED.test(t.in?.local ?? "")) {
      const says = textOf(m, t);
      if (!FORMAT_WORDS.has(says.toLowerCase()))
        yield { says, figures: false, at: () => [{ from: t.from, to: t.to, instead: "" }] };
      continue;
    }
    const g = groupOf(t.in);
    const list = groups.get(g);
    if (list) list.push(t);
    else groups.set(g, [t]);
  }
  for (const [g, texts] of groups)
    yield {
      says: texts.map((t) => textOf(m, t)).join(""),
      // A formula or a named one is nothing without its text.
      at: () =>
        g && /^(?:f|definedName)$/.test(g.local)
          ? [{ from: g.from, to: g.to, instead: "" }]
          : PROPERTIES.has(name) && g
            ? wholeProperty(m, g)
            : texts.map((t) => ({ from: t.from, to: t.to, instead: "" })),
    };
  for (const e of m.elements)
    for (const a of e.attrs) {
      if (a.name.startsWith("xmlns") || a.to - a.from < 2) continue;
      const local = a.name.slice(a.name.indexOf(":") + 1);
      // The number a cell of a sheet shows, which is found by its address as its text is.
      if (
        format === "ods" &&
        name === "content.xml" &&
        /table-cell$/.test(e.local) &&
        /^(?:value|date-value|time-value|boolean-value)$/.test(local)
      )
        continue;
      if (WORD_ATTRIBUTES[e.local]?.includes(local) && known.has(`${path(e)}@`)) continue;
      const says = expand(m.source.slice(a.from, a.to));
      if (!visible(says) || FORMAT_WORDS.has(says.toLowerCase())) continue;
      // A colour's six digits may spell a word.
      if (/^#?[0-9a-f]{6,8}$/i.test(says) && !ownFigures(e, a, local)) continue;
      // A sheet's name is what its cells are found by, and has no place to be marked by.
      const needed =
        local === "name" && (e.local === "sheet" || (e.local === "table" && e.parent?.local === "spreadsheet"));
      const refers =
        /name|id$/i.test(local) || (local === "val" && /style$|^(?:name|basedOn|next|link)$/i.test(e.local));
      yield {
        says,
        figures: ownFigures(e, a, local),
        ...(needed ? { needed } : {}),
        at: () => [{ from: a.from, to: a.to, instead: refers ? named(says) : "" }],
      };
    }
  for (const x of m.asides)
    yield { says: m.source.slice(x.from, x.to), at: () => [{ from: x.from, to: x.to, instead: "" }] };
}

// A property goes with its element, since an empty date or number is malformed; the lists of titles and of their counts
// go together.
function wholeProperty(m: Markup, g: Element): ReturnType<Hidden["at"]> {
  let e = g;
  while (e.parent?.parent) e = e.parent;
  const both = /^(?:TitlesOfParts|HeadingPairs)$/.test(e.local)
    ? m.elements.filter((x) => /^(?:TitlesOfParts|HeadingPairs)$/.test(x.local))
    : [e];
  return both.map((x) => ({ from: x.from, to: x.to, instead: "" }));
}

// ---- the proof ----

// Reads the copy as any file is read, and holds every element of it against the original's.
async function proveOffice(
  copy: Uint8Array,
  bytes: Uint8Array,
  format: OfficeFormat,
  original: Reading,
  cut: ReadonlyMap<number, readonly Stretch[]>,
  cells: readonly CellRange[],
  passages: Passages,
  allow: boolean,
  yieldNow: (() => unknown) | undefined,
): Promise<{ readonly stillShown: readonly Extent[]; readonly read: Reading }> {
  const read = await readWhole(copy, format, null, yieldNow).catch(() => {
    throw unproven("copy_differs");
  });
  const emptied = cells.length > 0;
  const sheets = new Set(cells.map((c) => c.sheet));
  // A sheet with cells removed is held cell by cell, and its charts have lost what they kept of them.
  const kept = (p: Piece): boolean =>
    !(emptied && (p.kind === "graphic-text" || (p.place.kind === "sheet-range" && sheets.has(p.place.sheet))));
  const was = original.pieces.map((p, i) => ({ p, i })).filter(({ p }) => kept(p));
  const now = read.pieces.filter(kept);
  if (was.length !== now.length) throw unproven("copy_differs");
  was.forEach(({ p, i }, k) => {
    const n = now[k]!;
    if (n.kind !== p.kind) throw unproven("copy_differs");
    const list = cut.get(i);
    if (list ? !isWithout(p.text, list, n.text) : n.text !== p.text) throw unproven("copy_differs");
  });
  if (emptied) await proveCells(copy, bytes, cells);

  const shownAt = read.pieces.filter((p) => passages.inShown(p.text)).map((p) => p.place);
  const again = await openParts(copy);
  const words = wordsOf(format, again);
  const made = await probe(format, again, words, read, yieldNow);
  const known = knownIn(words, new Set(made.pieces.flat().map((m) => m.word)));
  for (const part of again.values()) {
    if (passages.inHidden(ownWords(part.name), false)) throw unproven("still_hidden");
    if (part.markup)
      for (const h of hiddenOf(format, part.name, part.markup, known.get(part.name) ?? new Set(), (s) => s))
        if (passages.inHidden(h.says, h.figures ?? true)) throw unproven("still_hidden");
  }
  provePictures(again, passages);
  return { stillShown: shownOr(shownAt, allow), read };
}

// Every cell of every sheet named, as the original had it, but for those removed.
async function proveCells(copy: Uint8Array, bytes: Uint8Array, cells: readonly CellRange[]): Promise<void> {
  const names = [...new Set(cells.map((c) => c.sheet))];
  const asked = names.map((sheet) => ({ sheet, range: null }));
  const [was, now] = [await readSheets(bytes, asked), await readSheets(copy, asked)];
  names.forEach((sheet, i) => {
    const [a, b] = [was[i]!, now[i]!];
    if (!a.ok || !b.ok) throw unproven("copy_differs");
    const at = (r: typeof a): Map<string, string> => {
      const all = new Map<string, string>();
      r.rows.forEach((row, y) => {
        row.forEach((text, x) => {
          if (text !== null) all.set(`${r.rowNumbers[y]}:${r.firstColumn + x}`, text);
        });
      });
      return all;
    };
    const [before, after] = [at(a), at(b)];
    for (const [key, text] of before) {
      const [row, column] = key.split(":").map(Number) as [number, number];
      const removed = cells.some(
        (c) => c.sheet === sheet && row >= c.top && row <= c.bottom && column >= c.left && column <= c.right,
      );
      const left = after.get(key) ?? "";
      if (removed ? !left.startsWith(MARK) : left !== text) throw unproven("copy_differs");
    }
    if (before.size !== after.size) throw unproven("copy_differs");
  });
}
