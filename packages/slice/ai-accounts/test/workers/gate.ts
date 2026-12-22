// What a tester says it found, measured and judged as the first test gate does, by marks of the tests' own.
import type { AiTester, TestFound, TestState } from "@civicsmith/fleet-ai-tester";
import {
  AI_PARTS,
  type AiPart,
  type Mark,
  type Measure,
  PART_NEEDS,
  type PartResult,
  type PassMarks,
  partResults,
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
/** No part's mark set yet. */
export const NO_MARKS: PassMarks = marksOf([]);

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
export const UNTESTED: PartResult = result("not_tested", { figures: {}, tested: null });

/** What a test measured: each part tried, by how many of ten it met in every ability it needs. */
export const measured = (tried: { readonly [P in AiPart]?: number }, unfinished = 0): Measure => ({
  version: "gate-1",
  source: "invented",
  partial: false,
  parts: Object.fromEntries(
    Object.entries(tried).map(([part, met]) => [
      part,
      {
        sets: [{ name: "a set of its own", each: 10 }],
        figures: Object.fromEntries(
          Object.keys(PART_NEEDS[part as AiPart]).map((ability) => [ability, { met, of: 10, low: 0, high: 1 }]),
        ),
        ...{ asked: 10, unfinished, otherModel: 0, handedBack: 0 },
        took: { over: 0, calls: null, tokens: null, ms: null },
      },
    ]),
  ),
});

export const spent: TestFound["spent"] = {
  ...{ calls: 4, tokens: 900, callsWithoutTokens: 0, callsWithoutMoney: 0 },
  money: [{ amount: "0.4", currency: "USD" }],
};

/** What the tester answers of a test that is over. */
export const found = (measure: Measure, change: Partial<TestFound> = {}): TestState => ({
  state: "found",
  found: {
    parts: partResults(measure, MARKS, "2026-12-22", null),
    measure,
    day: "2026-12-22",
    endedEarly: null,
    spent,
    disclosure: null,
    sealed: "sealed-bytes",
    unsealed: null,
    holds: { questions: 12 } as never,
    ...change,
  },
});
export type Reads = Awaited<ReturnType<AiTester["read"]>>;
