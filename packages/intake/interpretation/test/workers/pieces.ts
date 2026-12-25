// Readings as the ladder of `found/reading` ends them, made by hand of a few words: a document of pages, some of them
// read by an engine, missing, or showing a picture; one of paragraphs; and one of rows.
import type { Unit } from "@civicsmith/found-formats";
import type { Extent } from "@civicsmith/found-passages";
import {
  composeChain,
  type FinishedReading,
  type PageProducer,
  type PageRecord,
  type ReadingPiece,
  type ReadPart,
} from "@civicsmith/found-reading";
import { sha256 } from "@civicsmith/kernel-grammar";

export type Format = "text" | "html" | "delimited" | "pdf";
/** What else is so of a reading: which pages an engine read, which gave no text, and which show a picture nobody read;
 *  the build of the program that read it; and why it was refused whole. */
export type How = {
  readonly machine?: readonly number[];
  readonly missing?: readonly number[];
  readonly pictures?: readonly number[];
  readonly build?: string;
  readonly refused?: FinishedReading["stated"];
};
/** Where a page shows its picture. */
export const PICTURED = [10, 10, 60, 60] as const;
export const pictureOf = (page: number): Extent => ({
  kind: "image",
  ref: `picture on p. ${page + 1}`,
  page,
  rect: PICTURED,
  citedAs: "text",
});

const digestOf = (text: string) => sha256(text) as string as NonNullable<PageRecord["textSha256"]>;
const ENGINE = { name: "tesseract", version: "5" } as const;
const producerOf = (isMachine: boolean, build: string): PageProducer =>
  isMachine
    ? { tier: 3, program: "ocr-worker", build: "o1", engine: ENGINE.name, version: ENGINE.version }
    : { tier: 1, program: "main", build, engine: null, version: null };

const placeOf = (format: Format, n: number): Extent => {
  if (format === "pdf") return { kind: "pdf-page", ref: `p. ${n + 1}`, page: n };
  if (format === "delimited")
    return { kind: "sheet-range", ref: `row ${n + 1}`, sheet: "", range: `A${n + 1}:H${n + 1}` };
  return { kind: "doc-para", ref: `¶${n + 1}`, para: n };
};
const CONTAINER = { pdf: "pdf", delimited: "delimited", html: "html", text: "text" } as const;

export function readingOf(format: Format, texts: readonly string[], how: How = {}) {
  const { machine = [], missing = [], pictures = [], build = "b1", refused = null } = how;
  const isPaged = format === "pdf";
  const given = texts.map((text, n) => ({ n, text, isRead: text.trim() !== "" && !missing.includes(n) }));
  const read = given.filter(({ isRead }) => isRead);
  const layer = { by: "layer", tier: isPaged ? 1 : null, container: CONTAINER[format], producer: null } as const;
  const engine = { by: "ocr", engine: ENGINE.name, version: ENGINE.version, cap: null } as const;
  const parts: readonly ReadPart[] = isPaged
    ? [
        { ...layer, pages: read.filter(({ n }) => !machine.includes(n)).map(({ n }) => n) },
        {
          ...engine,
          measuredBy: "none",
          calibration: null,
          pages: read.filter(({ n }) => machine.includes(n)).map(({ n }) => n),
        },
      ]
    : [{ ...layer, pages: [] }];
  const composed = composeChain(parts, null);
  if (!composed.ok) throw new Error(`no chain: ${JSON.stringify(composed)}`);
  const pages = isPaged
    ? given.map(
        ({ n, text, isRead }): PageRecord => ({
          page: n,
          producers: isRead ? [producerOf(machine.includes(n), build)] : [],
          chars: isRead ? text.length : 0,
          glyphs: isRead ? text.replace(/\s/g, "").length : 0,
          textSha256: isRead ? digestOf(text) : null,
          marks: (pictures.includes(n) ? [PICTURED] : []).map((rect) => ({
            page: n,
            reason: "image-unread",
            font: null,
            codes: "",
            count: 1,
            rect,
            areaShare: null,
          })),
          unread: missing.includes(n) ? "page-unreadable" : null,
          refusal: null,
          pictures: pictures.includes(n) ? [PICTURED] : [],
          unreadPictures: pictures.includes(n) ? 1 : 0,
          legible: null,
          partlyLegible: false,
        }),
      )
    : [];
  const counters = { written: read.length, skipped: 0, owed: 0, failed: missing.length };
  const units = read.map(
    ({ n, text }): Unit => ({
      seq: n,
      kind: format === "delimited" ? "sheet-rows" : "body",
      place: placeOf(format, n),
      text,
      lead: "",
      words: text.split(/\s+/).length,
      hidden: false,
      level: null,
      cell: null,
      anchor: null,
      lineRows: null,
    }),
  );
  const piece: ReadingPiece = {
    n: 0,
    units,
    pages,
    kept: [],
    lines: [],
    chain: composed.chain,
    unread: [],
    notes: [],
    structure: null,
    counters,
    progress: { of: isPaged ? "pages" : "bytes", read: 1, total: 1 },
    first: {
      detection: { ok: true, format, variant: null, by: "content", declared: "none" } as never,
      title: null,
      head: null,
      pageCount: isPaged ? texts.length : null,
      notes: [],
    },
    classify: null,
  };
  const finished: FinishedReading = {
    completeness: refused !== null ? "stated" : missing.length + pictures.length > 0 ? "partial" : "whole",
    stated: refused,
    chain: refused === null ? composed.chain : null,
    tier: isPaged && refused === null && read.length > 0 ? 1 : null,
    provenance: {
      scheme: "reading-provenance/1",
      textSha256: digestOf(texts.join("\n")),
      noDigest: null,
      chars: texts.join("\n").length,
      scope: null,
      producers: [{ producer: producerOf(false, build), pages: isPaged ? read.map(({ n }) => n) : null }],
      pages: isPaged
        ? pages.map(({ page, producers, chars, textSha256 }) => ({ page, producers, chars, textSha256 }))
        : null,
    },
    facts:
      refused === null
        ? {
            container: CONTAINER[format] as never,
            pages: isPaged ? texts.length : null,
            pageBoxes: new Map(isPaged ? texts.map((_, n) => [n, [0, 0, 612, 792] as const]) : []),
            paragraphs: format === "text" || format === "html" ? texts.length : null,
            slides: null,
            shapes: null,
            tables: null,
            sheets: null,
            parts: null,
          }
        : null,
    counters,
    words: { read: read.length, total: read.length },
    totals: null,
    owed: [],
    cut: null,
  };
  return { piece, finished, build };
}
