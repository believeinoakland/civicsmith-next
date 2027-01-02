// Words laid over a page: a stamp, a typed note, a reviewer's comment, a filled field. They stand in the page's
// annotations and not in its content, so that no reader here gives them: the page is told to have some, and where.

import type { Marker, PdfDictMap, PdfStream, PdfValue, Rect } from "../contract.ts";
import { TEXT_SHOWING, TOKENIZE_COST, tokenize } from "./content.ts";
import type { PdfDoc } from "./document.ts";
import { textIn } from "./files.ts";
import { nameOfIn } from "./fonts.ts";
import { inheritedAttr, inheritedBox, rectArea, showsText, visibleBox } from "./pages.ts";
import type { Slicer } from "./text.ts";
import { isArr, isStr, isStream, newDict } from "./values.ts";

/** The annotations whose `/Contents` is a comment that a reader opens, or words that are shown. Of any other, such as a
 *  link or a field, it is a description for who can't see it. */
const COMMENTED = new Set([
  "Text",
  "FreeText",
  "Line",
  "Square",
  "Circle",
  "Polygon",
  "PolyLine",
  "Highlight",
  "Underline",
  "Squiggly",
  "StrikeOut",
  "Stamp",
  "Caret",
  "Ink",
  "Redact",
]);

const [HIDDEN, PRINTED, UNSEEN] = [2, 4, 32];

/** Whether a text says more than white space. Looking is counted as work: many annotations may name one long text. */
function hasWords(doc: PdfDoc, text: string | null): boolean {
  if (text === null) return false;
  const at = text.search(/[^\s\0]/u);
  doc.objs.spend(1 + (at < 0 ? text.length : at));
  return at >= 0;
}

/** What an annotation draws, with the value that names it. */
interface Look {
  readonly named: PdfValue;
  readonly drawn: PdfStream;
}

/** What an annotation draws in the state it is in; null for nothing, `lost` where something is there that can't be read. */
function lookOf(doc: PdfDoc, map: PdfDictMap): Look | "lost" | null {
  const looks = doc.dictOf(map.AP);
  if (looks === null) return doc.isLost(map.AP, doc.resolve(map.AP)) ? "lost" : null;
  let named: PdfValue | undefined = looks.N;
  let look = doc.resolve(named);
  if (look !== null && typeof look === "object" && look.t === "dict") {
    const state = nameOfIn(doc, map.AS);
    named = state === null ? undefined : look.map[state];
    look = doc.resolve(named);
  }
  if (named !== undefined && isStream(look)) return { named, drawn: look };
  return doc.isLost(named, look) ? "lost" : null;
}

/** Whether what is drawn shows words, or may: of it, or of a form in it, a part couldn't be read. */
async function drawsWords(doc: PdfDoc, { named, drawn }: Look): Promise<boolean> {
  const as = newDict();
  as.Contents = named;
  if (drawn.dict.Resources !== undefined) as.Resources = drawn.dict.Resources;
  return (await showsText(doc, as)) !== false;
}

/** Whether a field of text or of choice is filled: by its value, or, where it states none, by what it draws itself. An
 *  empty one may draw an empty string, or a space. */
async function isFilled(doc: PdfDoc, map: PdfDictMap): Promise<boolean> {
  const value = inheritedAttr(doc, map, "V") ?? null;
  if (isStream(value) || (isStr(value) && hasWords(doc, value.v))) return true;
  if (isArr(value)) {
    doc.objs.spend(value.items.length);
    if (value.items.some((one) => hasWords(doc, textIn(doc, one)))) return true;
  }
  const look = lookOf(doc, map);
  if (look === null) return false;
  const data = look === "lost" ? null : await doc.streamDecoded(look.drawn);
  if (data === null) return true;
  doc.objs.spendStream(data.length * TOKENIZE_COST);
  let isShown = false;
  for (const token of tokenize(data, true)) {
    if (token.t === "str") isShown ||= token.bytes.some((byte) => byte !== 0x20 && byte !== 0);
    else if (token.t === "op") {
      if (isShown && TEXT_SHOWING.has(token.v)) return true;
      isShown = false;
    }
  }
  return false;
}

/** Whether an annotation lays words over its page that are seen or printed, or may. */
async function laysWords(doc: PdfDoc, map: PdfDictMap): Promise<boolean> {
  const subtype = nameOfIn(doc, map.Subtype);
  if (subtype === "Link" || subtype === "Popup") return false;
  const flags = doc.resolve(map.F);
  const has = (flag: number): boolean => typeof flags === "number" && (flags & flag) !== 0;
  if (has(HIDDEN) || (has(UNSEEN) && !has(PRINTED))) return false;
  const isCommented = subtype !== null && COMMENTED.has(subtype) && hasWords(doc, textIn(doc, map.Contents));
  // A note's comment is opened from a list, whatever room its sign takes.
  if (subtype === "Text" && isCommented) return true;
  // A viewer shows nothing of one without width or height, as an unseen signature is written.
  const rect = inheritedBox(doc, map, "Rect");
  if (rect !== null && rectArea(rect) === 0) return false;
  if (isCommented) return true;
  if (subtype === "Widget") {
    const kind = nameOfIn(doc, inheritedAttr(doc, map, "FT"));
    if (kind === "Btn") return false;
    if (kind === "Tx" || kind === "Ch") return isFilled(doc, map);
  }
  const look = lookOf(doc, map);
  return look === "lost" || (look !== null && (await drawsWords(doc, look)));
}

/** The mark of a page that words are laid over, which nobody here reads, with the box around their places; null of one
 *  with none. One that can't be reached, or that the bound on the work kept from being looked at, is told: it can't be
 *  said that it has none. It notes nothing. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export async function laidWords(doc: PdfDoc, pageIdx: number, sl: Slicer | null): Promise<Marker | null> {
  let whole: Rect = [0, 0, 0, 0];
  const places: Rect[] = [];
  try {
    const page = doc.pageDict(pageIdx);
    if (page === null || page.Annots === undefined) return null;
    whole = visibleBox(doc, page) ?? whole;
    const annots = doc.resolve(page.Annots);
    if (!isArr(annots)) {
      if (doc.isLost(page.Annots, annots)) places.push(whole);
    } else
      for (const one of annots.items) {
        if (sl) await sl.add(1);
        const map = doc.dictOf(one);
        // `null` in the list itself is what a page cut out of its file has in their place (`pageSource`).
        if (map === null ? one === null || doc.isLost(one, doc.resolve(one)) : await laysWords(doc, map))
          places.push((map && inheritedBox(doc, map, "Rect")) ?? whole);
      }
  } catch {
    // The bound, or a failure nobody foresaw: the page's own words are read all the same.
    places.push(whole);
  }
  if (places.length === 0) return null;
  const rect = places.reduce<Rect>(
    (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])],
    places[0]!,
  );
  return { page: pageIdx, reason: "form-text-unread", font: null, codes: "", count: 0, rect };
}
