// What tests of one AI come to: the verdict of each part by Civicsmith's own newest test, and what counting tests found
// together. Pure: the gate measures, joins, compares and judges; which tests speak for a part is chosen here.
import {
  AI_PARTS,
  type AiPart,
  joinMeasures,
  type Measure,
  movedApart,
  type PartResult,
  type PartTried,
  type PassMarks,
  partResultsApart,
} from "@civicsmith/found-ai-gate";
import type { Test } from "./results.ts";

type Results = { readonly [P in AiPart]: PartResult };
type Tried = Pick<Test, "measure" | "day">;

export const NOT_TESTED: Results = partResultsApart({}, { version: "", gate: {}, matters: {} });

export const isPass = ({ verdict }: PartResult): boolean => verdict === "passes" || verdict === "passes_with_limits";
/** Whether a test rated a part, judged by it alone. An exploring pass did, though it stands only beside
 *  investigating's. */
// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
const rated = (part: AiPart, test: PartTried, marks: PassMarks): boolean => {
  const { verdict, because } = partResultsApart({ [part]: test }, marks)[part];
  return verdict !== "not_rated" || because === "after_investigating";
};

const of =
  (source: Measure["source"], part: AiPart) =>
  ({ measure }: Tried): boolean =>
    measure.source === source && measure.parts[part] !== undefined;

/** The test each part is judged by: of tests given newest first, the newest that rates it, or else the newest there is,
 *  since one cut short or answered by another model says nothing against what an earlier one found; with the newest on
 *  real public matters beside it. */
function chosen<T extends Tried>(
  tests: readonly T[],
  marks: PassMarks,
): { readonly [P in AiPart]?: PartTried & { readonly test: T } } {
  const pick = (part: AiPart) => {
    const matters = tests.find(of("public_matters", part))?.measure ?? null;
    const all = tests
      .filter(of("invented", part))
      .map((test) => ({ test, measure: test.measure, day: test.day, matters }));
    return all.find((one) => rated(part, one, marks)) ?? all[0];
  };
  return Object.fromEntries(
    AI_PARTS.flatMap((part) => {
      const one = pick(part);
      return one === undefined ? [] : [[part, one]];
    }),
  );
}

/** Each part's verdict by Civicsmith's own tests, the newest first. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
// canon:1rzmzs — The first test gate decides which AIs Civicsmith offers, and does not gate a member's work
export const ownVerdicts = (tests: readonly Tried[], marks: PassMarks): Results =>
  partResultsApart(chosen(tests, marks), marks);

/** The parts that passed by the tests before and are not suitable since, each with the newest test, by which they
 *  are not. */
// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
export function failedParts(
  tests: readonly Test[],
  marks: PassMarks,
): readonly { readonly part: AiPart; readonly by: Test }[] {
  const now = ownVerdicts(tests, marks);
  return AI_PARTS.filter((part) => now[part].verdict === "not_suitable").flatMap((part) => {
    // A test that rated nothing changed nothing, so it is neither the one that failed nor the one before.
    const spoke = tests.filter(
      (test) =>
        of("public_matters", part)(test) ||
        (of("invented", part)(test) && rated(part, { ...test, matters: null }, marks)),
    );
    const [by, before] = spoke;
    if (by === undefined || before === undefined) return [];
    const until = ownVerdicts(tests.slice(tests.indexOf(before)), marks);
    return isPass(until[part]) ? [{ part, by }] : [];
  });
}

/** What the tests together measured of one part, on the gate's own items, at the version its newest test was made at, or
 *  `null` where none tried it; the first given is the newest. */
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
function joined(tests: readonly Tried[], part: AiPart): Tried | null {
  const tried = tests.filter(of("invented", part));
  const [newest] = tried;
  if (newest === undefined) return null;
  const alike = tried.filter(({ measure }) => measure.version === newest.measure.version);
  const whole = alike.filter(({ measure }) => {
    const own = measure.parts[part];
    return own?.unfinished === 0 && own.otherModel === 0;
  });
  // The same set asked again is no new evidence, and joined twice it would stop the list from being made.
  const asked = new Set<string>();
  const measures = (whole.length > 0 ? whole : alike).flatMap(({ measure }) => {
    const own = measure.parts[part];
    if (own === undefined || own.sets.some(({ name }) => asked.has(name))) return [];
    for (const { name } of own.sets) asked.add(name);
    return [{ ...measure, parts: { [part]: own } }];
  });
  const all = joinMeasures(measures);
  if (!all.ok) throw new TypeError(`ai-list: results that should join do not (${all.code})`);
  return { measure: all.measure, day: newest.day };
}

/** What counting tests of one AI together come to, part by part. */
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
export function combinedVerdicts(tests: readonly Tried[], marks: PassMarks): Results {
  const tried = AI_PARTS.flatMap((part) => {
    const all = joined(tests, part);
    return all === null ? [] : [[part, { ...all, matters: null }]];
  });
  return partResultsApart(Object.fromEntries(tried), marks);
}

/** The parts in which what teams found lies wholly apart from Civicsmith's own test, at one version of the gate, each
 *  with that test. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export function apartFromTeams(
  own: readonly Test[],
  teams: readonly Test[],
  marks: PassMarks,
): readonly { readonly part: AiPart; readonly by: Test }[] {
  const mine = chosen(own, marks);
  return AI_PARTS.flatMap((part) => {
    const held = mine[part];
    if (held === undefined) return [];
    const { measure } = held;
    const theirs = joined(
      teams.filter((test) => test.measure.version === measure.version),
      part,
    );
    if (theirs === null) return [];
    const moved = movedApart(measure, theirs.measure);
    if (!moved.ok) throw new TypeError(`ai-list: results that should compare do not (${moved.code})`);
    return moved.moved.some((one) => one.part === part) ? [{ part, by: held.test }] : [];
  });
}
