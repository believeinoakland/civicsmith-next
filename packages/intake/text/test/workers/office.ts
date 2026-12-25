// A file without pages, landed from the units and the lists its reader would give.
import type { StructureEnd, StructureLists, Unit, Unread } from "@civicsmith/found-formats";
import type { DocumentFacts, Extent } from "@civicsmith/found-passages";
import type { FinishedReading } from "@civicsmith/found-reading";
import type { DocumentProfile, PieceGiven } from "../../contract.ts";
import type { one } from "./one.ts";
import { PROFILE, paragraphs, reading } from "./pieces.ts";
import { value } from "./world.ts";

export const para = (at: number, run?: number): Extent => ({
  kind: "doc-para",
  ref: `¶${at + 1}`,
  para: at,
  ...(run === undefined ? {} : { run }),
});
export const part = (element: string, name = "word/footnotes.xml"): Extent => ({
  kind: "doc-part",
  ref: element,
  part: name,
  element,
});
export const cells = (range: string, sheet = "Fees"): Extent => ({ kind: "sheet-range", ref: range, sheet, range });
export const cell = (at: string, sheet = "Fees"): Extent => ({ kind: "sheet-cell", ref: at, sheet, cell: at });
export const slide = (number: number, shape?: number): Extent => ({
  kind: "slide-shape",
  ref: `slide ${number}`,
  slide: number,
  ...(shape === undefined ? {} : { shape }),
});
/** A unit of the document, `seq` being its element's. */
export const unit = (seq: number, place: Extent, text: string, more: Partial<Unit> = {}): Unit => ({
  seq,
  kind: "body",
  place,
  text,
  lead: "",
  words: 1,
  hidden: false,
  level: null,
  cell: null,
  anchor: null,
  lineRows: null,
  ...more,
});
export const unread = (more: Partial<Unread>): Unread => ({
  code: "part-not-opened",
  textLost: true,
  apart: true,
  misses: [],
  part: null,
  at: null,
  detail: null,
  count: null,
  ...more,
});

type Given = {
  readonly units: readonly Unit[];
  readonly lists?: { readonly [L in keyof StructureLists]?: readonly unknown[] };
  readonly end?: Partial<StructureEnd>;
  readonly facts?: Partial<DocumentFacts>;
};
/** Has the document read whole from what its reader gave. */
export function landed(
  { begin, whole, end }: Awaited<ReturnType<typeof one>>,
  format: DocumentProfile["format"]["format"],
  given: Given,
): void {
  const id = value(begin("first"));
  const { piece, finished } = madeOf(format, given);
  whole(id, piece);
  value(end(id, finished));
}
/** The one piece of such a file, and what the ladder says as it ends. */
export function madeOf(
  format: DocumentProfile["format"]["format"],
  { units, lists = {}, end: ends = {}, facts = {} }: Given,
): { readonly piece: PieceGiven; readonly finished: FinishedReading } {
  const { piece } = paragraphs(0, [], 0, 1000);
  const none = { tables: [], named: [], images: [], links: [], envelope: [], active: [], unread: [] };
  const structure = {
    ok: true,
    lists: { ...none, ...lists },
    end: { facts: null, imagesWhy: null, properties: null, unestablished: [], ...ends },
  } as never;
  const profile = { ...PROFILE, format: { ...PROFILE.format, format } };
  const known = {
    container: null,
    pages: null,
    pageBoxes: null,
    paragraphs: null,
    slides: null,
    shapes: null,
    tables: null,
    sheets: null,
    parts: null,
    ...facts,
  };
  return {
    piece: { piece: { ...piece, units, structure }, profile, digestChecked: true },
    finished: reading(0).finished({ chain: piece.chain, facts: known }),
  };
}
