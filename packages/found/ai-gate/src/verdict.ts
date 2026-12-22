// The verdict for each part, from its figures and the marks and nothing else.

import type {
  Ability,
  AiPart,
  Figure,
  Mark,
  Measure,
  NotRated,
  PartMeasure,
  PartResult,
  PassMarks,
} from "../contract.ts";
import { AI_PARTS, PART_NEEDS } from "./needs.ts";
import { FULL_SET } from "./set.ts";

/** The share is compared in whole numbers, so that 8 of 10 reaches a mark of 80. */
const reaches = (figure: Figure | undefined, { atLeast, by }: Mark): boolean =>
  figure !== undefined &&
  figure.of > 0 &&
  (by === "share" ? figure.met * 100 >= atLeast * figure.of : figure.low * 100 >= atLeast);

type Rated = Pick<PartResult, "verdict" | "limits" | "below" | "because">;
const unrated = (because: NotRated): Rated => ({ verdict: "not_rated", limits: [], below: [], because });

/** Why a part cannot be judged by a measure, if it cannot. */
function unfit(whole: Measure, { otherModel, unfinished }: PartMeasure, source: Measure["source"]): NotRated | null {
  if (whole.source !== source) return "other_items";
  if (whole.partial) return "partial";
  if (otherModel > 0) return "other_model";
  return unfinished > 0 ? "unfinished" : null;
}

function rate(part: AiPart, measured: PartMeasure, whole: Measure, marks: PassMarks, real: Measure | null): Rated {
  const there = real?.parts[part];
  // The real matters bear on a part only where they tried it and a mark is set for it there.
  const judgedThere = there !== undefined && Object.keys(marks.matters[part] ?? {}).length > 0;
  const off =
    unfit(whole, measured, "invented") ??
    (real !== null && judgedThere
      ? real.version === whole.version
        ? unfit(real, there, "public_matters")
        : "other_items"
      : null);
  if (off !== null) return unrated(off);
  if (measured.sets.reduce((sum, { each }) => sum + each, 0) < FULL_SET) return unrated("short_set");
  const set = marks.gate[part] ?? {};
  const needs = Object.entries(PART_NEEDS[part]) as [Ability, "must" | "limit"][];
  if (needs.some(([ability]) => set[ability] === undefined)) return unrated("no_mark");
  const short = (need: "must" | "limit"): Ability[] =>
    needs
      .filter(([ability, own]) => own === need && !reaches(measured.figures[ability], set[ability] as Mark))
      .map(([ability]) => ability);
  // Nothing is asked of a part here that the set of real matters did not try, since it may not try them all.
  const belowThere = (Object.entries(marks.matters[part] ?? {}) as [Ability, Mark][])
    .filter(([ability, mark]) => there?.figures[ability] !== undefined && !reaches(there.figures[ability], mark))
    .map(([ability]) => ability);
  const below = [...new Set([...short("must"), ...belowThere])];
  if (below.length > 0) return { verdict: "not_suitable", limits: [], below, because: null };
  const limits = short("limit");
  return { verdict: limits.length > 0 ? "passes_with_limits" : "passes", limits, below, because: null };
}

export function partResults(
  measured: Measure,
  marks: PassMarks,
  day: string,
  matters: Measure | null,
): { readonly [P in AiPart]: PartResult } {
  const judge = (part: AiPart): PartResult => {
    const own = measured.parts[part];
    // Figures of invented items are never shown as those of real matters.
    const there = (matters?.source === "public_matters" ? matters.parts[part]?.figures : undefined) ?? {};
    if (own === undefined)
      return {
        verdict: "not_tested",
        limits: [],
        below: [],
        because: null,
        figures: {},
        matters: there,
        tested: null,
      };
    return {
      ...rate(part, own, measured, marks, matters),
      figures: own.figures,
      matters: there,
      tested: { version: measured.version, marks: marks.version, day },
    };
  };
  const results = Object.fromEntries(AI_PARTS.map((part) => [part, judge(part)])) as { [P in AiPart]: PartResult };
  // canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
  const cleared = results.investigate.verdict === "passes" || results.investigate.verdict === "passes_with_limits";
  if (!cleared && (results.explore.verdict === "passes" || results.explore.verdict === "passes_with_limits"))
    results.explore = { ...results.explore, ...unrated("after_investigating") };
  return results;
}
