// Pieces of readings as the ladder of `found/reading` gives them, made by hand: a document of pages, whose words say
// which page and which reading they are of, and one of paragraphs.
import type { Unit } from "@civicsmith/found-formats";
import type { Rect } from "@civicsmith/found-passages";
import {
  composeChain,
  type FinishedReading,
  type PageProducer,
  type PageRecord,
  type PageUnread,
  type ReadingPiece,
} from "@civicsmith/found-reading";
import type { Chain } from "@civicsmith/found-text-chain";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { DocumentProfile, PieceGiven } from "../../contract.ts";
import { START } from "./world.ts";

/** A digest as `found/reading` names its type. */
const digestOf = (text: string) => sha256(text) as string as NonNullable<PageRecord["textSha256"]>;

export const PROFILE: DocumentProfile = {
  at: new Date(START).toISOString() as DocumentProfile["at"],
  stack: null,
  format: { format: "pdf", unread: null, variant: null, by: null, declared: null },
  kind: {
    type: null,
    version: null,
    confidence: "none",
    signals: [],
    also: [],
    watching: "substance",
    why: "no_type_recognised",
  } as unknown as DocumentProfile["kind"],
};
export const MAIN: PageProducer = { tier: 1, program: "main", build: "b1", engine: null, version: null };
export const OCR: PageProducer = {
  tier: 3,
  program: "ocr-worker",
  build: "o1",
  engine: "tesseract",
  version: "5",
};

/** One page as a reading has it: its words, in one unit or in several runs, or why it has none; and who read it. */
export type PageMade = {
  readonly words?: readonly string[];
  readonly unread?: PageUnread;
  readonly by?: PageProducer;
  readonly kept?: true;
  /** Where the page paints pictures beside its text, whose words nobody read. */
  readonly pictures?: readonly Rect[];
  /** What else its account says. */
  readonly more?: Partial<PageRecord>;
};
const unitsOf = (page: number, { words = [] }: PageMade): Unit[] =>
  words.map((text, run) => ({
    seq: page,
    kind: "body",
    place: { kind: "pdf-page", ref: `p. ${page + 1}`, page, ...(words.length > 1 ? { run } : {}) },
    text,
    lead: "",
    words: text.split(" ").length,
    hidden: false,
    level: null,
    cell: null,
    anchor: null,
    lineRows: null,
  }));
const recordOf = (page: number, made: PageMade): PageRecord => {
  const text = (made.words ?? []).join("");
  return {
    page,
    producers: text === "" ? [] : [made.by ?? MAIN],
    chars: text.length,
    glyphs: text.replace(/\s/g, "").length,
    textSha256: text === "" ? null : digestOf(text),
    triedBy: [made.by ?? MAIN],
    marks: (made.pictures ?? []).map((rect) => ({
      page,
      reason: "image-unread",
      font: null,
      codes: "",
      count: 1,
      rect,
      areaShare: null,
    })),
    unread: made.unread ?? null,
    refusal: null,
    pictures: made.pictures ?? [],
    unreadPictures: (made.pictures ?? []).length,
    legible: null,
    partlyLegible: false,
    ...made.more,
  };
};
const LAYER = { by: "layer", tier: 1, container: "pdf", producer: null } as const;
const ENGINE = {
  by: "ocr",
  engine: "tesseract",
  version: "5",
  cap: null,
  measuredBy: "none",
  calibration: null,
} as const;
function made(parts: Parameters<typeof composeChain>[0]): Chain {
  const composed = composeChain(parts, null);
  if (!composed.ok || composed.chain === null) throw new Error(`no chain: ${JSON.stringify(composed)}`);
  return composed.chain;
}
/** The chain of a picture's words read by an engine. */
export const PICTURE_CHAIN: Chain = made([{ ...ENGINE, pages: [0] }]);
/** The chain of the pages read so far. */
export function chainOf(pages: ReadonlyMap<number, PageMade>): Chain | null {
  const read = [...pages].filter(([, { words }]) => (words ?? []).length > 0);
  const by = (program: string) =>
    read.filter(([, { by: who = MAIN }]) => who.program === program).map(([page]) => page);
  const composed = composeChain(
    [
      { ...LAYER, pages: by("main") },
      { ...ENGINE, pages: by("ocr-worker") },
    ],
    null,
  );
  if (!composed.ok) throw new Error(`no chain: ${JSON.stringify(composed)}`);
  return composed.chain;
}

/** A reading of a document of pages as its ladder goes: `piece` gives the next piece, and `finished` the end. One of
 *  some pages alone is given those held. */
export function reading(total: number, held: Readonly<Record<number, PageMade>> | null = null) {
  const so = new Map(Object.entries(held ?? {}).map(([page, made]) => [Number(page), made]));
  let n = 0;
  const written = () => [...so.values()].reduce((sum, { words = [] }) => sum + words.length, 0);
  const counters = () => ({ written: written(), skipped: 0, owed: 0, failed: 0 });
  return {
    piece(pages: Readonly<Record<number, PageMade>>): PieceGiven {
      const given = Object.entries(pages).map(([page, made]) => [Number(page), made] as const);
      for (const [page, made] of given) so.set(page, made);
      const spoken = given.filter(([, { kept }]) => !kept);
      const piece: ReadingPiece = {
        n,
        units: spoken.flatMap(([page, made]) => unitsOf(page, made)),
        pages: spoken.map(([page, made]) => recordOf(page, made)),
        kept: given.filter(([, { kept }]) => kept).map(([page]) => page),
        stood: [],
        lines: [],
        chain: chainOf(so),
        unread: [],
        notes: [],
        structure: null,
        counters: counters(),
        progress: { of: "pages", read: so.size, total },
        first:
          n > 0 || held !== null
            ? null
            : {
                detection: { ok: true, format: "pdf", variant: null, by: "signature", declared: "agrees" } as never,
                title: "Minutes",
                head: null,
                pageCount: total,
                notes: [],
              },
        classify: null,
      };
      n += 1;
      return { piece, profile: piece.n === 0 ? PROFILE : null, digestChecked: true };
    },
    finished(more: Partial<FinishedReading> = {}): FinishedReading {
      const pages = [...so].sort(([a], [b]) => a - b).map(([page, made]) => recordOf(page, made));
      const chain = chainOf(so);
      return {
        completeness: "whole",
        stated: null,
        chain,
        tier: chain === null ? null : 1,
        provenance: {
          scheme: "reading-provenance/1",
          textSha256: digestOf(pages.map(({ textSha256 }) => textSha256).join()),
          noDigest: null,
          chars: pages.reduce((sum, { chars }) => sum + chars, 0),
          scope: null,
          producers: [{ producer: MAIN, pages: pages.map(({ page }) => page) }],
          pages: pages.map(({ page, producers, chars, textSha256 }) => ({ page, producers, chars, textSha256 })),
        },
        facts:
          held === null
            ? {
                container: "pdf",
                pages: total,
                pageBoxes: new Map([[0, [0, 0, 612, 792]]]),
                paragraphs: null,
                slides: null,
                shapes: null,
                tables: null,
                sheets: null,
                parts: null,
              }
            : null,
        counters: counters(),
        words: { read: written(), total: written() },
        totals: null,
        owed: [],
        cut: null,
        ...more,
      };
    },
  };
}

/** A piece of a document of paragraphs, from one to another, with how far into its bytes it read. */
export function paragraphs(n: number, words: readonly string[], from: number, read: number): PieceGiven {
  const units = words.map(
    (text, i): Unit => ({
      seq: from + i,
      kind: "body",
      place: { kind: "doc-para", ref: `¶${from + i + 1}`, para: from + i },
      text,
      lead: "",
      words: 1,
      hidden: false,
      level: null,
      cell: null,
      anchor: null,
      lineRows: null,
    }),
  );
  const { piece } = reading(0).piece({});
  return {
    piece: {
      ...piece,
      n,
      units,
      chain: made([{ ...LAYER, tier: null, container: "docx", pages: [] }]),
      progress: { of: "bytes", read, total: 1000 },
      first: n === 0 && piece.first !== null ? { ...piece.first, pageCount: null } : null,
    },
    profile: n === 0 ? { ...PROFILE, format: { ...PROFILE.format, format: "docx" } } : null,
    digestChecked: true,
  };
}
