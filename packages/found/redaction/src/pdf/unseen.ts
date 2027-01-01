// What a PDF holds and none of its pages shows: layers switched off, letters and pictures that can't be seen, notes that
// are shown nowhere or only once they are opened, links that name somebody, and its fonts' names.

import type { UnseenRead } from "../../contract.ts";
import { pause } from "../reading.ts";
import { Refused } from "../refusal.ts";
import { type Listing, namesSomebody } from "../unseen.ts";
import { Walk } from "./content.ts";
import { type Dict, Graph, ref, textOf } from "./graph.ts";
import { annotationsOf, contentOf, isUnseen, place, SEEN, sheetOf, sightOf, wordsOf } from "./redact.ts";
import { Sight } from "./sight.ts";

/** What lies on a page as a sign or a mark, whose words are read once it is opened. */
const OPENED =
  /^(?:Text|Highlight|Underline|Squiggly|StrikeOut|Caret|Stamp|Ink|Line|Square|Circle|Polygon|PolyLine|FileAttachment)$/;
const SAYS = new Set(["Contents", "RC"]);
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
  for (const [i, page] of g.pages.entries()) {
    await pause(yieldNow);
    try {
      await onPage(g, page, i, list, fonts);
    } catch (e) {
      // A page that is too much by itself, or can't be followed, is told as one of which it isn't known what it shows.
      if (!(e instanceof Refused)) throw e;
      g.release();
      list.cantTell("page", place(i));
    }
  }
  list.names("fonts", fonts);
  return list.read();
}

function layers<T>(g: Graph, list: Listing<T>): void {
  const all = g.array(g.dict(g.dict(ref(g.root))?.OCProperties)?.OCGs) ?? [];
  const sight = new Sight(g, [0, 0, 0, 0]);
  for (const layer of all)
    if (sight.layerOf(layer) === "no") list.add({ what: "layer", called: textOf(g.get(g.dict(layer)?.Name)) });
}

async function onPage<T>(g: Graph, page: number, i: number, list: Listing<T>, fonts: Set<string>): Promise<void> {
  const at = place(i);
  const plain = await contentOf(g, page);
  if (plain === null) list.cantTell("page", at);
  else {
    const walk = new Walk(g, null);
    const { words, letters, unsure, pictures, unsurePictures } = (await sightOf(g, page, plain, [], walk)).unshown();
    if (letters > 0) list.add({ what: "hidden_words", at, many: letters, words });
    if (pictures > 0) list.add({ what: "hidden_picture", at, many: pictures });
    if (walk.partial) list.cantTell("page", at);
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
    const leads = textOf(g.get(g.dict(d.A)?.URI));
    if (leads !== null && (namesSomebody(leads) || list.looks(leads))) list.add({ what: "link", at, words: leads });
  }
}
