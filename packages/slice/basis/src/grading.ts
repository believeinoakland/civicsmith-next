// The grading method by its versions, a strength as an edition freezes it, and how it stands to a project's bar.

import { gradeRank, type Outcome } from "@civicsmith/kernel-grammar";
import type {
  AgainstBar,
  Axis,
  Bar,
  ChainFacts,
  FindingNotGiven,
  FrozenStrength,
  GradingVersion,
  GradingVersionUnknown,
  LegFacts,
  Strength,
  Support,
} from "../contract.ts";
import { strengthReader } from "./method-1.ts";
import { AXES, accept, refuse } from "./values.ts";

export { DEPTH_BOUND } from "./method-1.ts";

// Every version ever published, oldest first, each with its own arithmetic. None is ever taken out.
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
const METHODS: Readonly<
  Record<
    GradingVersion,
    (
      facts: ChainFacts,
      findings: readonly string[],
    ) => (finding: string, legs: readonly LegFacts[]) => Omit<Strength, "version">
  >
> = { "civicsmith-grading/1": strengthReader };

export const GRADING_VERSION: GradingVersion = "civicsmith-grading/1";
export const GRADING_VERSIONS: readonly GradingVersion[] = Object.freeze(Object.keys(METHODS) as GradingVersion[]);

const versionOf = (version: string): GradingVersion | undefined => GRADING_VERSIONS.find((one) => one === version);

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export function gradeFinding(
  version: string,
  facts: ChainFacts,
  finding: string,
): Outcome<Strength, GradingVersionUnknown | FindingNotGiven> {
  const named = versionOf(version);
  if (named === undefined) return refuse("grading_version_unknown");
  const legs = facts.get(finding);
  if (legs === undefined) return refuse("finding_not_given");
  return accept({ version: named, ...METHODS[named](facts, [finding])(finding, legs) });
}

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export function gradeChain(
  version: string,
  facts: ChainFacts,
): Outcome<ReadonlyMap<string, Strength>, GradingVersionUnknown> {
  const named = versionOf(version);
  if (named === undefined) return refuse("grading_version_unknown");
  const read = METHODS[named](facts, [...facts.keys()]);
  return accept(new Map([...facts].map(([finding, legs]) => [finding, { version: named, ...read(finding, legs) }])));
}

// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
export function freezeStrength(strength: Strength): FrozenStrength {
  const freeze = (axis: Axis): FrozenStrength[Axis] => {
    const reading = strength.axes[axis];
    return reading.state === "graded"
      ? { state: "graded", letter: reading.letter, sourceWithheld: reading.sourceWithheld }
      : { state: reading.state, letter: null };
  };
  return { capture: freeze("capture"), connection: freeze("connection"), testimony: freeze("testimony") };
}

// canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
export function supportOf({ axes }: Pick<Strength, "axes">): Support {
  const onAll = AXES.flatMap((axis) => axes[axis].legs.filter(({ role }) => role === "supports"));
  const placesOf = (all: typeof onAll): readonly number[] =>
    [...new Set(all.map(({ leg }) => leg))].sort((one, other) => one - other);
  const counting = placesOf(onAll.filter(({ state }) => state === "counted"));
  if (counting.length > 0) return { state: "counts", legs: counting };
  const open = placesOf(onAll.filter(({ state }) => state === "undetermined"));
  return open.length > 0 ? { state: "undetermined", legs: open } : { state: "none_counts", legs: placesOf(onAll) };
}

// canon:qf0mbd — A project's bar is a grade for capture and one for connection, with testimony shown beside them
export function againstBar(bar: Bar | null, strength: FrozenStrength): AgainstBar {
  if (bar === null) return { stands: "no_bar" };
  const on = (["capture", "connection"] as const).filter((axis) => {
    const asked = bar[axis];
    if (asked === null) return false;
    const reached = strength[axis];
    if (reached.state !== "graded") return true;
    return gradeRank({ scale: axis, letter: reached.letter }) < gradeRank({ scale: axis, letter: asked });
  });
  return on.length > 0 ? { stands: "short", on } : { stands: "meets" };
}
