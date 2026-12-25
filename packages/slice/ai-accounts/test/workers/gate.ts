// What the first test gate found of a listed AI, and marks of the tests' own.
import {
  AI_PARTS,
  type AiPart,
  type Mark,
  PART_NEEDS,
  type PartResult,
  type PassMarks,
} from "@civicsmith/found-ai-gate";

const AT_EIGHTY: Mark = { atLeast: 80, by: "share" };
const marksOf = (parts: readonly AiPart[]): PassMarks => ({
  version: "marks of the tests",
  gate: Object.fromEntries(
    parts.map((part) => [
      part,
      Object.fromEntries(Object.keys(PART_NEEDS[part]).map((ability) => [ability, AT_EIGHTY])),
    ]),
  ),
  matters: {},
});
export const MARKS: PassMarks = marksOf(AI_PARTS);
/** A part's result as a list or a test has it. */
export const result = (verdict: PartResult["verdict"], change: Partial<PartResult> = {}): PartResult => ({
  verdict,
  limits: [],
  below: [],
  because: null,
  figures: { restraint: { met: 10, of: 10, low: 0.72, high: 1 } },
  matters: {},
  tested: { version: "gate-1", marks: "marks-1", day: "2026-11-15" },
  ...change,
});
