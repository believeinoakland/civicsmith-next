// Readings as the ladder of `found/reading` ends them, made by hand of a few words: a document of pages, some of them
// read by an engine, missing, or showing a picture; one of paragraphs; and one of rows.
import type { Unit } from "@civicsmith/found-formats";
import type { ContainerKind, Extent } from "@civicsmith/found-passages";
import {
  composeChain,
  type FinishedReading,
  type PageProducer,
  type PageRecord,
  type ReadingPiece,
  type ReadPart,
} from "@civicsmith/found-reading";
import { sha256 } from "@civicsmith/kernel-grammar";

export type Format = "text" | "html" | "delimited" | "pdf" | "docx" | "xlsx";
/** What else is so of a reading: which pages an engine read, which gave no text, and which show a picture nobody read;
 *  the build of the program that read it; and why it was refused whole. */
export type How = {
  readonly machine?: readonly number[];
  /** Whether that engine was measured, so that its step carries a letter. */
  readonly measured?: boolean;
  readonly missing?: readonly number[];
  /** Which pages gave some of their text alone, the rest being undecoded. */
  readonly partly?: readonly number[];
  readonly pictures?: readonly number[];
  /** The lines that engine read, each with where it stands on its page. */
  readonly lines?: ReadingPiece["lines"];
  readonly build?: string;
  readonly refused?: FinishedReading["stated"];
  /** The units as a reader of the file gave them, in place of those made here of each text. */
  readonly units?: readonly Unit[];
  /** What the file holds beside its text; nothing, where it isn't given. */
  readonly structure?: ReadingPiece["structure"];
};
const NONE_BESIDE: ReadingPiece["structure"] = {
  ok: true,
  lists: { tables: [], named: [], images: [], links: [], envelope: [], active: [], unread: [] },
  end: { facts: null as never, properties: null as never, imagesWhy: null, unestablished: [] },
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
  if (isSheet(format))
    return {
      kind: "sheet-range",
      ref: `row ${n + 1}`,
      sheet: format === "xlsx" ? SHEET : "csv",
      range: `A${n + 1}:H${n + 1}`,
    };
  return { kind: "doc-para", ref: `¶${n + 1}`, para: n };
};
/** The sheet of a workbook. */
export const SHEET = "Budget";
const CONTAINER = {
  pdf: "pdf",
  delimited: "delimited",
  html: "html",
  text: "text",
  docx: "docx",
  xlsx: "xlsx",
} as const;
/** What a place in a document of each format is judged against. */
const JUDGED: Readonly<Record<Format, ContainerKind>> = {
  pdf: "pdf",
  delimited: "spreadsheet",
  html: "web-page",
  text: "plain-text",
  docx: "word-processing",
  xlsx: "spreadsheet",
};
const NO_GRID = { formatRows: null, formatColumns: null, usedRange: null } as const;
const isSheet = (format: Format): boolean => format === "delimited" || format === "xlsx";

export function readingOf(format: Format, texts: readonly string[], how: How = {}) {
  const { machine = [], missing = [], pictures = [], build = "b1", refused = null, partly = [] } = how;
  const isPaged = format === "pdf";
  const given = texts.map((text, n) => ({ n, text, isRead: text.trim() !== "" && !missing.includes(n) }));
  const read = given.filter(({ isRead }) => isRead);
  const layer = { by: "layer", tier: isPaged ? 1 : null, container: CONTAINER[format], producer: null } as const;
  const engine = { by: "ocr", engine: ENGINE.name, version: ENGINE.version, cap: how.measured ? "B" : null } as const;
  const parts: readonly ReadPart[] = isPaged
    ? [
        { ...layer, pages: read.filter(({ n }) => !machine.includes(n)).map(({ n }) => n) },
        {
          ...engine,
          measuredBy: how.measured ? "CAL-1" : "none",
          calibration: how.measured ? "CAL-1" : null,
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
          triedBy: [producerOf(machine.includes(n), build)],
          marks: (pictures.includes(n) ? [PICTURED] : []).map((rect) => ({
            page: n,
            reason: "image-unread",
            font: null,
            codes: "",
            count: 1,
            rect,
            areaShare: null,
          })),
          unread: missing.includes(n) ? "page-unreadable" : partly.includes(n) ? "undecoded" : null,
          refusal: null,
          pictures: pictures.includes(n) ? [PICTURED] : [],
          unreadPictures: pictures.includes(n) ? 1 : 0,
          legible: null,
          partlyLegible: false,
        }),
      )
    : [];
  const counters = { written: read.length, skipped: 0, owed: 0, failed: missing.length };
  const made = read.map(
    ({ n, text }): Unit => ({
      seq: n,
      kind: isSheet(format) ? "sheet-rows" : "body",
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
  const units = how.units ?? made;
  const piece: ReadingPiece = {
    n: 0,
    units,
    pages,
    kept: [],
    stood: [],
    lines: how.lines ?? [],
    chain: composed.chain,
    unread: [],
    notes: [],
    structure: how.structure ?? NONE_BESIDE,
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
    completeness:
      refused !== null ? "stated" : missing.length + partly.length + pictures.length > 0 ? "partial" : "whole",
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
            container: JUDGED[format],
            pages: isPaged ? texts.length : null,
            pageBoxes: new Map(isPaged ? texts.map((_, n) => [n, [0, 0, 612, 792] as const]) : []),
            paragraphs: isPaged || isSheet(format) ? null : texts.length,
            slides: null,
            shapes: null,
            tables: format === "docx" ? new Set(units.flatMap(({ cell }) => cell?.table ?? [])).size : null,
            sheets:
              format === "xlsx" ? new Map([[SHEET, NO_GRID]]) : isSheet(format) ? new Map([["csv", NO_GRID]]) : null,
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
