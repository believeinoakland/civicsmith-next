// What a reading comes to so far: its chain, its counts, its words and how far it has come, each made from the pages
// and parts the state holds, so that a page read later changes them without a count being kept by hand.

import type { Producer } from "@civicsmith/found-formats-pdf";
import { type Step, stepCovers, stepKinds } from "@civicsmith/found-text-chain";
import type { Counters, LadderPage, PageProducer, PageRecord, ReadPart, Tier } from "../../contract.ts";
import { composeChain } from "../rules/chain.ts";
import { unreadStands } from "../rules/completeness.ts";
import { needsPdfWorker } from "../rules/tiers.ts";
import { chainFrom, type PageLine, type Reading, type StoredChain, storedChain, type Way } from "./state.ts";

/** The item's place in the list, with the list that holds it. */
export function placed<T>(list: readonly T[], item: T): { readonly list: readonly T[]; readonly at: number } {
  const key = JSON.stringify(item);
  const at = list.findIndex((held) => JSON.stringify(held) === key);
  return at >= 0 ? { list, at } : { list: [...list, item], at: list.length };
}

// ---- the chain ----

/** The order parts stand in, whatever order their pages were read in: the document's own text, what an earlier reading
 *  gave, then what was read from pictures. */
const rank = (way: Way): number =>
  way.by === "layer" ? way.tier : { "held-layer": 3, held: 4, ocr: 5, model: 6 }[way.by];

const partOf = (way: Way, pages: readonly number[], maker: Producer | null): ReadPart => {
  switch (way.by) {
    case "layer":
      // Of what is read by pages, only a PDF has a text layer.
      return { by: "layer", tier: way.tier, container: "pdf", producer: maker, pages };
    case "held-layer":
    case "held":
      return { by: "held", chain: chainFrom(way.chain), pages };
    default:
      return { ...way, pages };
  }
};

/** The document's chain through what is read so far, or `null` where no text is. What an engine, a calibration, a model
 *  and a conversion say of themselves is checked as each is taken, so parts that make no chain are a defect, and never
 *  told as text with no chain. */
// canon:33jd38 — A document that never reached a text surface carries no chain
export function chainOf(reading: Reading): StoredChain | null {
  const { document, ways, pages, layerMaker, tally, told } = reading;
  const parts: ReadPart[] = [];
  if (document !== null) {
    if (tally.written > 0)
      parts.push({
        by: "layer",
        // The layer's rung is 1 or none here: no worker reads a document that has no pages.
        tier: document.tier === 1 ? 1 : null,
        container: document.format,
        producer: null,
        pages: [],
      });
  } else {
    const order = ways.map((way, at) => ({ way, at })).sort((a, b) => rank(a.way) - rank(b.way));
    for (const { way, at } of order) {
      const of = pages.filter((page) => page.ways.includes(at)).map((page) => page.page);
      if (of.length > 0) parts.push(partOf(way, of, layerMaker));
    }
  }
  const made = composeChain(parts, told.conversion);
  if (!made.ok) throw new Error(`a reading's chain is refused: ${made.why.code}`);
  return made.chain === null ? null : storedChain(made.chain);
}

const isConversion = (step: Step): boolean => stepKinds[step.step].place === "first";

/** The conversion that heads the document's chain: the one told, else the one an earlier reading's chain holds. */
export const conversionOf = (reading: Reading): Step | null => {
  if (reading.told.conversion !== null) return reading.told.conversion;
  for (const way of reading.ways) {
    const head = way.by === "held" ? chainFrom(way.chain).find(isConversion) : undefined;
    if (head !== undefined) return head;
  }
  return null;
};

/** The parts of a held chain that gave pages their own text, where another part read their pictures: a page keeps that
 *  text when its picture is read again. The chain is read once for all the pages asked about. Gives a page's part by
 *  its place among the chain's steps, `null` where the chain names none. */
// canon:322252 — Each later merge composes from the per-page statement the earlier merge made
export function layerPartsOf(
  chain: StoredChain,
): (page: number) => { readonly at: number; readonly chain: StoredChain } | null {
  const steps = chainFrom(chain);
  const stamps = steps.map((step) => JSON.stringify(step.extent ?? null));
  const parts = new Map<number, StoredChain>();
  return (page) => {
    const at = steps.findIndex((step) => step.step === "layer" && stepCovers(step, page) === true);
    if (at < 0) return null;
    const own = (step: Step, index: number): boolean => isConversion(step) || stamps[index] === stamps[at];
    const part = parts.get(at) ?? steps.flatMap((step, index) => (own(step, index) ? [chain[index]] : []));
    parts.set(at, part);
    return { at, chain: part };
  };
}

// ---- pages ----

/** Whether a mark says that characters are there and were not read. A mark of a picture says nothing of characters, and
 *  one of a doubtful word gap says every character was read. */
export const isUndecoded = (mark: LadderPage["undetermined"][number]): boolean =>
  mark.reason !== "word-gap-undetermined" && needsPdfWorker([{ page: 0, text: "", undetermined: [mark] }]);

/** The producers at these places of the list, in the places' order. */
export const producersAt = (list: readonly PageProducer[], places: readonly number[]): readonly PageProducer[] =>
  places.flatMap((at) => list[at] ?? []);

/** This program, as the producer of text it read on this tier. */
export const mainProducer = ({ told }: Reading, tier: Tier | null): PageProducer => ({
  tier,
  program: "main",
  build: told.build,
  engine: null,
  version: null,
});

/** A page's record without its marks, its pictures and who was asked for it, as the provenance needs it. */
export const recordOf = (reading: Reading, line: PageLine): PageRecord => ({
  page: line.page,
  producers: producersAt(reading.producers, line.by),
  chars: line.chars,
  glyphs: line.glyphs,
  textSha256: line.sha,
  triedBy: null,
  marks: [],
  unread: line.unread,
  refusal: null,
  pictures: null,
  unreadPictures: line.pictures,
  legible: null,
  partlyLegible: false,
});

/** The pages with these in the place of their earlier lines, ascending. */
export function withLines(pages: readonly PageLine[], lines: readonly PageLine[]): readonly PageLine[] {
  const replaced = new Set(lines.map((line) => line.page));
  return [...pages.filter((line) => !replaced.has(line.page)), ...lines].sort((a, b) => a.page - b.page);
}

// ---- the counts ----

export function countersOf({ pages, tally }: Reading): Counters {
  let { written, skipped, owed } = tally;
  for (const page of pages) {
    written += page.units;
    owed += page.pictures;
    if (page.unread === null && !page.noPdfWorker) {
      // The same reader would list its pictures no better.
      if (page.unlisted) skipped++;
      continue;
    }
    if (page.noPdfWorker || page.unread === null || unreadStands[page.unread] === "owed") owed++;
    else skipped++;
  }
  return { written, skipped, owed, failed: tally.failed };
}

/** The words read, and the document's where every word not read was counted: those the confidence floor discarded are,
 *  those of a page or a part unread are not. */
export function wordsOf(reading: Reading): { readonly read: number; readonly total: number | null } {
  const { pages, tally, totals, document } = reading;
  if (document !== null) {
    const missing = tally.skipped + tally.owed + tally.failed;
    return { read: tally.words, total: missing === 0 ? (totals?.words ?? null) : null };
  }
  const read = pages.reduce((n, page) => n + page.words, 0);
  const counted =
    tally.skipped === 0 &&
    pages.every(
      (page) =>
        !page.gap && page.pictures === 0 && !page.unlisted && (page.unread === null || page.unread === "below-floor"),
    );
  return { read, total: counted ? pages.reduce((n, page) => n + page.discarded, read) : null };
}

/** The highest tier that contributed. */
// canon:xjzmzk — A reading's document-level tier is a floor, and the chain answers per page
export function tierOf(reading: Reading): Tier | null {
  if (reading.document !== null) return reading.tally.written > 0 ? reading.document.tier : null;
  let highest: Tier | null = null;
  for (const page of reading.pages)
    for (const at of page.by) {
      const tier = reading.producers[at]?.tier ?? null;
      if (tier !== null && (highest === null || tier > highest)) highest = tier;
    }
  return highest;
}

/** How far a reading of pages has come: a picture still to be asked for is not yet read. */
// canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
export function pagesProgress(reading: Reading): {
  readonly of: "pages";
  readonly read: number;
  readonly total: number;
} {
  const total = reading.purpose === "whole" ? (reading.pageCount ?? 0) : reading.asked;
  const reached = reading.purpose === "whole" ? reading.pages.length : reading.asked;
  return { of: "pages", read: reached - reading.pictures.length, total };
}
