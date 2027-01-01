// The step a reading needs next, read off its state.

import { formatRows, type UnitsCursor } from "@civicsmith/found-formats";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { BytesNeeded, FinishedReading, ReadingPiece, ReadingState, ReadingStep } from "../../contract.ts";
import { placedLines } from "../rules/line-places.ts";
import { restDue } from "./beside.ts";
import {
  type At,
  chainFrom,
  classifiableOf,
  factsFrom,
  type OpenPicture,
  type Reading,
  type ReadPicture,
  type ReadTranscript,
  readingOf,
  type StoredFinished,
  type StoredPiece,
} from "./state.ts";

const { piece_units, piece_bytes, window_bytes, pdf_range_bytes, ocr_pages } = readBounds.reading;

const pieceBudget = { units: piece_units.standard, bytes: piece_bytes.standard } as const;

function pieceFrom(stored: StoredPiece): ReadingPiece {
  const { chain, structure, classify, places, ...rest } = stored;
  const textOf = new Map(places.length === 0 ? [] : stored.units.map(({ seq, text }) => [seq, text]));
  return {
    ...rest,
    lines: [...rest.lines, ...places.flatMap(([page, all]) => placedLines(page, textOf.get(page) ?? "", all))],
    chain: chain === null ? null : chainFrom(chain),
    structure: structure?.ok
      ? { ...structure, end: structure.end && { ...structure.end, facts: factsFrom(structure.end.facts) } }
      : structure,
    classify: classify && classifiableOf(stored.units, stored.pages, classify.scope),
  };
}

function finishedFrom(stored: StoredFinished): FinishedReading {
  let facts: FinishedReading["facts"] = null;
  if (stored.facts !== null) {
    const { pageImages: _, ...rest } = factsFrom(stored.facts);
    facts = rest;
  }
  return { ...stored, chain: stored.chain === null ? null : chainFrom(stored.chain), facts };
}

/** The picture asked for next. */
export const nextPicture = ({ pictures }: Reading): OpenPicture | undefined => pictures[0];

/** The pictures a model is asked for at once. */
export const nextPictures = ({ pictures }: Reading): readonly OpenPicture[] => pictures.slice(0, ocr_pages.standard);

const pieceNeeds = (reading: Reading, through: number): BytesNeeded => {
  const row = formatRows.find(({ format }) => format === reading.document?.format);
  if (row?.readBy !== "windows") return { bytes: "ranges" };
  const offset = Math.min(through, reading.told.size);
  return { bytes: "window", offset, length: Math.min(window_bytes.standard, reading.told.size - offset) };
};

const pieceStep = (reading: Reading, at: { readonly cursor: UnitsCursor | null; readonly through: number }) => {
  if (reading.document === null) throw new Error("a piece asked for of no document");
  return {
    ask: "piece",
    needs: pieceNeeds(reading, at.through),
    format: reading.document.format,
    charset: reading.told.charset,
    cursor: at.cursor,
    budget: pieceBudget,
  } as const;
};

/** The engine or the model, as its calibration is asked for. */
export const namedBy = (way: ReadPicture["way"] | ReadTranscript["way"]) => ({
  engine: way.by === "ocr" ? way.engine : way.model,
  version: way.version,
});

const pagesStep = ({ from, count }: { readonly from: number; readonly count: number }): ReadingStep => ({
  ask: "pages",
  needs: { bytes: "whole" },
  from,
  count,
  maxBytes: pdf_range_bytes.standard,
});

function askAt(reading: Reading, at: At): ReadingStep {
  switch (at.at) {
    case "format":
      return { ask: "format", needs: { bytes: "ranges" }, declaredType: reading.told.declaredType };
    case "piece":
      return pieceStep(reading, at);
    case "structure": {
      if (reading.document === null || at.cursor === null) throw new Error("no more of a structure to ask for");
      return {
        ask: "structure",
        needs: { bytes: "ranges" },
        format: reading.document.format,
        charset: reading.told.charset,
        cursor: at.cursor,
        budget: pieceBudget,
      };
    }
    case "pages":
      return pagesStep(at);
    case "pdf-worker":
      return { ask: "pdf-worker", from: at.from, count: at.count };
    case "pictures": {
      const picture = nextPicture(reading);
      if (picture === undefined) throw new Error("no picture is left to ask for");
      // canon:xn4v9a — The OCR worker reads one page, or one picture a member asked for, per call and answers in lines, each with its rectangle
      return { ask: "ocr-worker", page: picture.page };
    }
    case "calibration": {
      return { ask: "calibration", ...namedBy(at.read.way) };
    }
    case "transcriber":
      return { ask: "transcriber", pages: nextPictures(reading).map((picture) => picture.page) };
    case "finished":
      return { ask: "nothing", finished: finishedFrom(at.finished) };
  }
}

export function nextStep(state: ReadingState): ReadingStep {
  const reading = readingOf(state);
  if (reading.landing !== null) return { ask: "land", piece: pieceFrom(reading.landing) };
  const rest = restDue(reading);
  return rest === null ? askAt(reading, reading.at) : pagesStep(rest);
}
