// Shared fixtures: well-formed steps of every kind, and a chain read from steps the test states.
import assert from "node:assert/strict";
import type { Extent } from "@civicsmith/found-passages";
import { type CapLetter, type Chain, readChain, type StepKind } from "../contract.ts";

export const letters: readonly CapLetter[] = ["A", "B", "C"];

export const kinds: readonly StepKind[] = [
  "layer",
  "pixels",
  "ocr",
  "ai",
  "ai_transcription",
  "convert",
  "typed",
  "attested",
];

/** A minimal well-formed stored step of each kind. */
export const ok: { readonly [K in StepKind]: { readonly step: K; readonly [field: string]: unknown } } = {
  layer: { step: "layer" },
  pixels: { step: "pixels" },
  ocr: { step: "ocr", engine: "eng", version: "1" },
  ai: { step: "ai", engine: "model", version: "2" },
  ai_transcription: { step: "ai_transcription", engine: "vision-model", version: "3" },
  convert: { step: "convert", engine: "host-export", format: "odt" },
  typed: { step: "typed", member: "m2" },
  attested: { step: "attested", member: "m1", at: "2026-01-01" },
};

export const L = (cap: CapLetter | null, extra: object = {}) => ({ step: "layer", cap, ...extra });
export const P = (cap: CapLetter | null, extra: object = {}) => ({ step: "pixels", cap, ...extra });
export const O = (cap: CapLetter | null, extra: object = {}) => ({ ...ok.ocr, cap, ...extra });
export const pages = (ps: readonly number[], part?: number) =>
  part === undefined ? { kind: "pages", pages: ps } : { kind: "pages", pages: ps, part };

/** The chain the stored steps read as; fails the test where they are refused. */
export function chain(...steps: readonly unknown[]): Chain {
  const read = readChain(steps);
  assert.equal(read.ok, true, JSON.stringify([steps, read]));
  return (read as { readonly chain: Chain }).chain;
}

/** A page of a PDF, as an extent. */
export const page = (n: number): Extent => ({ kind: "pdf-page", ref: `page ${n + 1}`, page: n });

/** The whole document, as an extent. */
export const whole: Extent = { kind: "document", ref: "the whole document" };

export const weakest = (...ls: readonly CapLetter[]): CapLetter =>
  letters[Math.max(...ls.map((l) => letters.indexOf(l)))] as CapLetter;
