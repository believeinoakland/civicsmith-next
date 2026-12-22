// Pages, markers and producers as the readers give them.
import type { Marker, MarkerReason } from "@civicsmith/found-formats-pdf";
import type { LadderPage, OcrLine, PageProducer } from "../contract.ts";

/** A marker as `found/formats-pdf` writes it: a picture's covers no character. */
export const mark = (page: number, reason: MarkerReason, count = 0, more: Partial<Marker> = {}): Marker => ({
  page,
  reason,
  font: null,
  codes: "",
  count,
  ...more,
});

export const pg = (page: number, text: string, ...undetermined: readonly Marker[]): LadderPage => ({
  page,
  text,
  undetermined,
});

/** So many runs a font's map does not cover, one marker each. */
export const missing = (page: number, runs: number): readonly Marker[] =>
  Array.from({ length: runs }, () => mark(page, "no-tounicode", 14));

export const line = (page: number, text: string, value: number | null): OcrLine => ({
  text,
  confidence: value === null ? "none" : { basis: "engine", value },
  source: { kind: "pdf-page", page, rect: [0, 0, 100, 20], space: "pixels" },
});

export const by = (
  tier: PageProducer["tier"],
  program: PageProducer["program"],
  engine: string | null = null,
  version: string | null = null,
): PageProducer => ({ tier, program, build: "b1", engine, version });
