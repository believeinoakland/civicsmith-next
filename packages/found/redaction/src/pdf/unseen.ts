// What a PDF holds and none of its pages shows: layers switched off, letters and pictures that can't be seen, notes that
// are shown nowhere or only once they are opened, links that name somebody, and its fonts' names.

import type { UnseenRead } from "../../contract.ts";
import { latin1 } from "../platform.ts";
import { pause } from "../reading.ts";
import { Refused } from "../refusal.ts";
import { type Listing, namesSomebody } from "../unseen.ts";
import { Shown, Walk, walkContent } from "./content.ts";
import { type Dict, Graph, isStream, type PdfValue, ref, refOf, textOf } from "./graph.ts";
import { STANDARD } from "./names.ts";
import { annotationsOf, contentOf, drawnBy, isUnseen, place, SEEN, sheetOf, sightOf, wordsOf } from "./redact.ts";
import { Sight } from "./sight.ts";

/** What lies on a page as a sign or a mark, whose words are read once it is opened. */
const OPENED =
  /^(?:Text|Highlight|Underline|Squiggly|StrikeOut|Caret|Stamp|Ink|Line|Square|Circle|Polygon|PolyLine|FileAttachment|Popup|Redact)$/;
const SAYS = new Set(["Contents", "RC"]);
/** The kinds of a structure's parts that the format or a program of its makers' gives, beside `STANDARD`. */
const OWN_KIND =
  /^(?:P|H\d*|L|LI|Lbl|LBody|T[RHD]|TOCI?|Div|R[BTP]|W[TP]|Em|Strong|Sub|Title|Aside|FENote|DocumentFragment|BibEntry|Reference|Footnote|Endnote|Textbox|Header|Footer|Normal|Chart|Diagram|InlineShape|Annotation|Artifact|Workbook|Worksheet|Chartsheet|Dialogsheet|Macrosheet|Slide|Story|StyleSpan|ParagraphSpan)$/;
/** What a font's name begins with where the file holds a part of it. */
const PART_OF = /^[A-Z]{6}\+/;

export async function unseenInPdf<T>(
  bytes: Uint8Array,
  list: Listing<T>,
  yieldNow: (() => unknown) | undefined,
): Promise<UnseenRead<T>> {
  const g = await Graph.open(bytes);
  g.release();
  layers(g, list);
  const fonts = new Set<string>();
  const painted = new Set<number>();
  let isWhole = true;
  for (const [i, page] of g.pages.entries()) {
    await pause(yieldNow);
    try {
      isWhole = (await onPage(g, page, i, list, fonts, painted)) && isWhole;
    } catch (e) {
      // A page that is too much by itself, or can't be followed, is told as one of which it isn't known what it shows.
      if (!(e instanceof Refused)) throw e;
      g.release();
      list.cantTell("page", place(i));
      isWhole = false;
    }
  }
  await onNone(g, painted, isWhole, list, yieldNow);
  const kinds = Object.keys(g.dict(g.dict(g.dict(ref(g.root))?.StructTreeRoot)?.RoleMap) ?? {});
  list.names("styles", new Set(kinds.filter((one) => !STANDARD.has(one) && !OWN_KIND.test(one))));
  list.names("fonts", fonts);
  return list.read();
}

function layers<T>(g: Graph, list: Listing<T>): void {
  const all = g.array(g.dict(g.dict(ref(g.root))?.OCProperties)?.OCGs) ?? [];
  const sight = new Sight(g, [0, 0, 0, 0]);
  for (const layer of all)
    if (sight.layerOf(layer) === "no") list.add({ what: "layer", called: textOf(g.get(g.dict(layer)?.Name)) });
}

/** Lists the pictures and drawings that the file keeps and none of its pages paints, as a page cut out of a longer file
 *  brings along those of the others. Where a page wasn't read whole it can't be told which they are. */
async function onNone<T>(
  g: Graph,
  painted: Set<number>,
  isWhole: boolean,
  list: Listing<T>,
  yieldNow: (() => unknown) | undefined,
): Promise<void> {
  // What a note or a field draws, in whichever of its states, is shown with it, or told with it where that is hidden.
  const drawn: PdfValue[] = [];
  for (const page of g.pages) for (const a of annotationsOf(g, page)) drawn.push(...drawnBy(g, g.dict(a) ?? {}));
  const met = new Set<number>();
  for (let v = drawn.pop(); v !== undefined; v = drawn.pop()) {
    const n = refOf(v);
    if (n === null || met.has(n)) continue;
    met.add(n);
    painted.add(n);
    drawn.push(...Object.values(g.dict(g.dict(g.dict(v)?.Resources)?.XObject) ?? {}));
  }
  const [drawings, masks]: [Map<number, "Image" | "Form">, Set<number>] = [new Map(), new Set()];
  for (const [n, s] of g.objects) {
    if (!isStream(s)) continue;
    const kind = g.name(s.dict.Subtype);
    if (kind !== "Image" && kind !== "Form") continue;
    // A mask goes with its picture, whether that is painted or not.
    for (const mask of [s.dict.SMask, s.dict.Mask]) masks.add(refOf(mask) ?? -1);
    if (!painted.has(n)) drawings.set(n, kind);
  }
  for (const n of masks) drawings.delete(n);
  if (drawings.size === 0) return;
  if (!isWhole) return list.cantTell("pictures");
  let pictures = 0;
  let letters = 0;
  const words: string[] = [];
  for (const [n, kind] of drawings) {
    await pause(yieldNow);
    const s = g.get(ref(n));
    if (kind === "Image" || !isStream(s)) {
      pictures++;
      continue;
    }
    try {
      const plain = await g.plain(s);
      const walk = new Walk(g, null);
      const shown = new Shown();
      if (plain === null) walk.partial = true;
      else await walkContent(walk, plain, s.dict.Resources, [1, 0, 0, 1, 0, 0], [], shown);
      if (walk.partial) list.cantTell("part");
      const says = shown.text.trim();
      letters += says.replace(/\s+/g, "").length;
      if (says !== "") words.push(says);
      // One that holds pictures is told by those, and an empty one by nothing.
      else if (walk.pictures === 0 && plain !== null && /\b(?:[fFSsBb]|sh)\b/.test(latin1(plain))) pictures++;
    } catch (e) {
      if (!(e instanceof Refused)) throw e;
      g.release();
      list.cantTell("part");
    }
  }
  if (words.length > 0) list.add({ what: "hidden_words", many: letters, words: words.join("\n") });
  if (pictures > 0) list.add({ what: "hidden_picture", many: pictures });
}

/** Lists what one page holds unseen, adds what it paints to `painted`, and answers whether all of that is known. */
async function onPage<T>(
  g: Graph,
  page: number,
  i: number,
  list: Listing<T>,
  fonts: Set<string>,
  painted: Set<number>,
): Promise<boolean> {
  const at = place(i);
  let isWhole = false;
  const plain = await contentOf(g, page);
  if (plain === null) list.cantTell("page", at);
  else {
    const walk = new Walk(g, null);
    const { words, letters, unsure, pictures, unsurePictures } = (await sightOf(g, page, plain, [], walk)).unshown();
    if (letters > 0) list.add({ what: "hidden_words", at, many: letters, words });
    if (pictures > 0) list.add({ what: "hidden_picture", at, many: pictures });
    isWhole = !walk.partial;
    for (const n of walk.painted) painted.add(n);
    if (!isWhole) list.cantTell("page", at);
    if (unsure > 0) list.cantTell("letters", at);
    if (unsurePictures > 0) list.cantTell("pictures", at);
    for (const { font } of walk.fonts.values()) {
      const called = g.name((await font()).dict.BaseFont);
      if (called !== null) fonts.add(called.replace(PART_OF, ""));
    }
  }
  const { box } = sheetOf(g, page);
  for (const one of annotationsOf(g, page)) {
    const d = g.dict(one);
    if (d === null) continue;
    const kind = g.name(d.Subtype) ?? "";
    const isHidden = kind !== "Link" && isUnseen(g, d, box);
    if (isHidden || OPENED.test(kind)) {
      const words = [...new Set(await wordsOf(g, d as Dict, isHidden ? SEEN : SAYS))].join("\n").trim();
      if (isHidden) list.add({ what: "hidden_note", at, words });
      else if (words !== "") list.add({ what: "comment", at, words });
    }
    // All that a field offers to choose from, of which its page shows no more than what was chosen.
    const offers: PdfValue | undefined = d.Opt ?? g.dict(d.Parent)?.Opt;
    if (kind === "Widget" && !isHidden && offers !== undefined) {
      const choices = [...new Set(await wordsOf(g, { Opt: offers }, new Set(["Opt"])))];
      if (choices.length > 0) list.add({ what: "choices", at, many: choices.length, words: choices.join("\n") });
    }
    const leads = textOf(g.get(g.dict(d.A)?.URI));
    if (leads !== null && (namesSomebody(leads) || list.looks(leads))) list.add({ what: "link", at, words: leads });
  }
  return isWhole;
}
