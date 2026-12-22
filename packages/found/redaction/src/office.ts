// An office or OpenDocument package's copy. Where a passage stands in the markup is not worked out here a second time:
// a probe is made of the file in which every word-bearing text is a name of its own, `found/formats` reads it, and the
// names it gives at each place say which texts that place is. A place can then never be taken for another by a count
// that differs from the reader's. Cells are found by their address (`cells.ts`).

import { readSheets } from "@civicsmith/found-formats";
import { corePropertiesPart, sha256Hasher } from "@civicsmith/found-formats-container";
import { coverAreas } from "@civicsmith/found-images";
import { type Extent, extentCovers } from "@civicsmith/found-passages";
import { type CellRange, cellsWithin, forgetUnused, readRange, removeCells, sheetsOf } from "./cells.ts";
import { dropParts } from "./office-parts.ts";
import { type OfficeFormat, openParts, type Parts, saysUtf8, setText, zipOf } from "./package.ts";
import type { Asked } from "./places.ts";
import { latin1, utf8 } from "./platform.ts";
import { isWithout, type Piece, type Reading, readWhole, type Stretch, stretchesOf } from "./reading.ts";
import { noPlace, unproven, unreadable } from "./refusal.ts";
import { type LeftOuts, MARK, type Passages, shownOr } from "./words.ts";
import { Edits, type Element, escapeXml, expand, type Markup, type Text, textOf, valueOf } from "./xml.ts";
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
    if (local === "v" && /^xl\/worksheets\//.test(part)) return "cell";
    if (part === "xl/sharedStrings.xml" || ancestor(t.in, (x) => x.local === "is")) return "cell";
    if (/^xl\/worksheets\//.test(part)) return "other";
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
          role: roleOf(format, name, t),
          whole: HEADER.test(t.in?.local ?? ""),
          deleted: t.in?.local === "delText",
        });
    }
    for (const e of m.elements) {
      const said = WORD_ATTRIBUTES[e.local];
      if (!said) continue;
      for (const a of e.attrs) {
        const says = expand(m.source.slice(a.from, a.to));
        if (said.includes(a.name.slice(a.name.indexOf(":") + 1)) && visible(says))
          out.push({ part: name, from: a.from, to: a.to, says, group: e, role: "word", whole: false, deleted: false });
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
): Promise<{ readonly pieces: readonly Made[]; readonly envelope: readonly (readonly number[])[] }> {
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
  const read = await readWhole(await writeZip(members), format, null, yieldNow);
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
  const envelope = read.structure.envelope.map((e) =>
    [...(e.text ?? "").matchAll(TOKEN)].map((m) => Number.parseInt(m[1]!, 36)),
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
): Promise<{ bytes: Uint8Array; stillShown: readonly Extent[] }> {
  const parts = await openParts(bytes);
  if (parts.get("META-INF/manifest.xml")?.markup?.elements.some((e) => e.local === "encryption-data"))
    throw unreadable("encrypted");
  const original = await readWhole(bytes, format, null, yieldNow);
  const words = wordsOf(format, parts);
  const made = await probe(format, parts, words, original, yieldNow);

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
      const at = original.structure.envelope.findIndex((e) => e.place && extentCovers(extent, e.place));
      if (at < 0) throw noPlace("place_absent", index);
      const text = original.structure.envelope[at]!.text ?? "";
      if (chars) throw noPlace("place_kind", index);
      const names = made.envelope[at] ?? [];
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
    if (chars) found = narrowed(found, chars, original.pieces, index);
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

  // What a changed paragraph said before goes with it: words deleted with changes tracked are still in the file.
  const groups = new Set([...cut.keys()].map((i) => words[i]!.group));
  words.forEach((w, i) => {
    if (!w.deleted || cut.has(i) || !groups.has(w.group)) return;
    cutWord(i, 0, w.says.length);
    leftOut.add("tracked_changes");
    made.pieces.forEach((p, piece) => {
      for (const m of p) if (m.word === i) stretch(cutPieces, piece, shownTo(original.pieces[piece]!.text, m));
    });
  });

  const edits = new Map<string, Edits>();
  removeWords(parts, words, cut, edits, leftOut);
  for (const [name, e] of edits) setText(parts.get(name)!, e.apply(parts.get(name)!.markup!.source));

  const sheets = cells.length ? sheetsOf(format, parts) : null;
  if (sheets) {
    for (const p of await cellsWithin(bytes, cells)) for (const text of p.texts) passages.add(p.place, text);
    await removeCells(bytes, format, parts, sheets, cells, leftOut);
  }
  if (!cells.length) forgetUnused(parts);
  for (const [part, index] of pictures) await blackPicture(parts, original, part, index, passages);
  removeProperties(parts, properties, passages);
  dropParts(format, parts, leftOut);
  clearHidden(format, parts, made.pieces.flat(), words, passages, leftOut);

  const out = await zipOf(parts);
  const stillShown = await proveOffice(out, bytes, format, original, cutPieces, cells, passages, allow, yieldNow);
  return { bytes: out, stillShown };
}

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
  index: number,
): Stretch[] {
  const s = found[0]!;
  if (found.length > 1) throw noPlace("place_kind", index);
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

// ---- pictures and properties ----

async function blackPicture(
  parts: Parts,
  original: Reading,
  sha256: string,
  index: number,
  passages: Passages,
): Promise<void> {
  if (!original.structure.images?.some((i) => i.part === sha256)) throw noPlace("place_absent", index);
  let found = false;
  for (const p of parts.values()) {
    if (p.markup) continue;
    const hasher = sha256Hasher();
    await hasher.update(p.bytes);
    if ((await hasher.finish()) !== sha256) continue;
    const black = await coverAreas(p.bytes, [[0, 0, 65_536, 65_536]]);
    if (!black.ok) throw unproven("picture_unread", index);
    p.bytes = black.bytes;
    found = true;
  }
  if (!found) throw noPlace("place_absent", index);
  passages.unread(index);
}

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
  told: Made,
  words: readonly Word[],
  passages: Passages,
  leftOut: LeftOuts,
): void {
  // The words the reader told of, by their part and their place among its words, which emptying them has not moved.
  const placed = new Set(told.map((t) => t.word));
  const known = new Map<string, Set<string>>();
  words.forEach((w, i) => {
    if (!placed.has(i)) return;
    const set = known.get(w.part) ?? new Set();
    set.add(pathOf(w.group));
    known.set(w.part, set);
  });
  for (const part of parts.values()) {
    const m = part.markup;
    if (!m) continue;
    const e = new Edits();
    for (const h of hiddenOf(format, part.name, m, known.get(part.name) ?? new Set())) {
      if (!passages.inHidden(h.says)) continue;
      if (h.needed) throw unproven("still_hidden");
      for (const r of h.at) e.put(r.from, r.to, r.instead);
      leftOut.add("hidden_words");
    }
    if (e.any) setText(part, e.apply(m.source));
  }
}

// An element's place in its part by the ordinals of its ancestors, which no edit here changes but by taking whole
// elements that hold no words.
const pathOf = (e: Element | null): string => {
  let out = "";
  for (let x = e; x; x = x.parent) out = `${x.name}.${x.parent ? wordSiblings(x).indexOf(x) : 0}/${out}`;
  return out;
};
const siblings = new WeakMap<Element, Map<string, Element[]>>();
function wordSiblings(e: Element): readonly Element[] {
  const parent = e.parent!;
  let byName = siblings.get(parent);
  if (!byName) {
    byName = new Map();
    for (const c of parent.children) byName.set(c.name, [...(byName.get(c.name) ?? []), c]);
    siblings.set(parent, byName);
  }
  return byName.get(e.name)!;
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
  readonly says: string;
  readonly at: readonly { readonly from: number; readonly to: number; readonly instead: string }[];
}

/** Every text and attribute of a part that no place names: texts joined by their paragraph, as a passage may be written
 *  in several. */
function* hiddenOf(format: OfficeFormat, name: string, m: Markup, known: ReadonlySet<string>): Generator<Hidden> {
  if (isPlumbing(name)) {
    for (const e of m.elements)
      for (const a of e.attrs)
        if (/^(?:Target|Id)$/.test(a.name) && valueOf(m, e, "TargetMode") === "External" && a.name === "Target")
          yield {
            says: expand(m.source.slice(a.from, a.to)),
            at: [{ from: a.from, to: a.to, instead: "about:blank" }],
          };
    return;
  }
  const groups = new Map<Element | null, Text[]>();
  for (const t of m.texts) {
    const g = groupOf(t.in);
    groups.set(g, [...(groups.get(g) ?? []), t]);
  }
  for (const [g, texts] of groups) {
    const role = roleOf(format, name, texts.find((t) => visible(textOf(m, t))) ?? texts[0]!);
    // A cell's text is found by its address, and a text left in a store of strings is one a cell still shows.
    if (role === "cell" || (known.size > 0 && known.has(pathOf(g)))) continue;
    yield {
      says: texts.map((t) => textOf(m, t)).join(""),
      // A formula or a named one is nothing without its text.
      at:
        g && /^(?:f|definedName)$/.test(g.local)
          ? [{ from: g.from, to: g.to, instead: "" }]
          : PROPERTIES.has(name) && g
            ? wholeProperty(m, g)
            : texts.map((t) => ({ from: t.from, to: t.to, instead: "" })),
    };
  }
  let n = 0;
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
      if (WORD_ATTRIBUTES[e.local]?.includes(local) && known.has(pathOf(e))) continue;
      const says = expand(m.source.slice(a.from, a.to));
      if (!visible(says) || FORMAT_WORDS.has(says.toLowerCase())) continue;
      // A sheet's name is what its cells are found by, and has no place to be marked by.
      const needed =
        local === "name" && (e.local === "sheet" || (e.local === "table" && e.parent?.local === "spreadsheet"));
      const at = [{ from: a.from, to: a.to, instead: /name|id$/i.test(local) ? `r${++n}` : "" }];
      yield needed ? { says, at, needed } : { says, at };
    }
  for (const x of m.asides) yield { says: m.source.slice(x.from, x.to), at: [{ from: x.from, to: x.to, instead: "" }] };
}

// A property goes with its element, since an empty date or number is malformed; the lists of titles and of their counts
// go together.
function wholeProperty(m: Markup, g: Element): Hidden["at"] {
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
): Promise<readonly Extent[]> {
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
  const placed = new Set(made.pieces.flat().map((m) => m.word));
  for (const part of again.values()) {
    const known = new Set<string>();
    words.forEach((w, i) => {
      if (w.part === part.name && placed.has(i)) known.add(pathOf(w.group));
    });
    if (part.markup) {
      for (const h of hiddenOf(format, part.name, part.markup, known))
        if (passages.inHidden(h.says)) throw unproven("still_hidden");
    } else if (/\.(?:emf|wmf)$/i.test(part.name)) {
      // A picture drawn by commands holds its words as text, in one byte a letter or two.
      const s = latin1(part.bytes);
      if (passages.inHidden(s) || passages.inHidden(s.replaceAll("\0", ""))) throw unproven("still_hidden");
    }
  }
  return shownOr(shownAt, allow);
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
