// A declared step and the passages attached to it, which a walk gives as hops of their own, joined into the one step they
// are: of the kind that was declared, graded as its source is, and told as the reading of the member who attached it.

import { codeWord } from "@civicsmith/edge-words";
import { type Ask, look, type Phrase, type Reading } from "@civicsmith/ui-shell";
import { type Hop, type Path, type Step, type StepStated, stepWord, type Walked } from "./explore-kinds.ts";
import { type Answer, OPS } from "./ops.ts";
import { asText } from "./parts.ts";

/** What tells the sources of a walk's declared steps. */
export type Stated = Answer<"stepSources">;

const DECLARED_BY = "@civicsmith/substrate-entities";
/** The kind and the owner of a hop that is a source of a declared one. */
const SOURCE = { kind: "step_source", owner: "@civicsmith/substrate-ties" } as unknown as Pick<Hop, "kind" | "owner">;
/** The step that a source states, as a walk gives one that was declared. */
const declaredOf = (source: Hop, { relation, kind }: StepStated): Hop => ({
  ...source,
  ...({ id: relation, kind, owner: DECLARED_BY } as unknown as Pick<Hop, "id" | "kind" | "owner">),
  cites: [],
  presented: { presented: "declared", letter: "D" },
  undetermined: false,
});
/** The most steps asked about at once. */
const AT_ONCE = 500;

/** A step before its sources were joined to it. */
function walkedOf({ states, untold: _untold, alone: _alone, ...hop }: Step): Hop {
  return states?.walked ?? hop;
}

/** The ids by which the sources of steps are asked for: each declared relation's, and each source's own. */
const idsAsked = (steps: readonly Step[]): readonly string[] => [
  ...new Set(
    steps
      .map(walkedOf)
      .filter(
        ({ kind, owner, presented }) =>
          kind === SOURCE.kind || (presented.presented === "declared" && asText(owner) === DECLARED_BY),
      )
      .map(({ id }) => asText(id)),
  ),
];
/** The asks for the sources of steps, none where no step is declared. */
export const statedAsks = (steps: readonly Step[]): readonly Ask<Stated>[] => {
  const ids = idsAsked(steps);
  return Array.from({ length: Math.ceil(ids.length / AT_ONCE) }, (_, at) =>
    look(OPS.stepSources, { of: ids.slice(at * AT_ONCE, (at + 1) * AT_ONCE) }),
  );
};

/** What is told of the sources of steps, and why it may lack some: it is still awaited, or couldn't be read. */
type Told = { readonly steps: readonly StepStated[]; readonly lacks: Step["untold"] };
const toldBy = (readings: readonly Reading<Stated>[]): Told => ({
  steps: readings.flatMap((one) => (one.is === "read" ? one.value.steps : [])),
  lacks: readings.some(({ is }) => is === "waiting")
    ? "waiting"
    : readings.some(({ is }) => is !== "read")
      ? "unread"
      : undefined,
});

/** One step with its sources, by the relation it is of or the source it is. */
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
// canon:77x9wk — The member attaches a source to a declared step to make it evidence
function joinedStep(step: Step, { steps, lacks }: Told): Step {
  const walked = walkedOf(step);
  const declared = walked.presented.presented === "declared";
  if (!declared && walked.kind !== SOURCE.kind) return walked;
  const id = asText(walked.id);
  const told = steps.find(
    (one) => asText(one.relation) === id || one.sources.some((source) => asText(source.id) === id),
  );
  const source = told?.sources[0];
  if (told === undefined || source === undefined)
    return declared && lacks !== undefined ? { ...walked, untold: lacks } : walked;
  if (!declared && told.kind === null) return { ...walked, alone: true };
  // Kept as declared, so that a chain built of it falls back to what was declared once its last source is taken back.
  const bare = declared ? walked : declaredOf(walked, told);
  return {
    ...walked,
    ...SOURCE,
    id: source.id,
    cites: [...new Set(told.sources.flatMap(({ cites }) => cites.map(({ document }) => document)))],
    presented: { presented: "graded", grade: source.grade, ends: null },
    // The relation is of no date, and so holds on any day.
    undetermined: false,
    derivation: null,
    states: { walked: bare, told },
    ...(told.kind === null && { alone: true }),
  };
}

/** The steps of a chain that a member built, each with its sources: as they were read before, while they are read anew. */
export const joinedSteps = (steps: readonly Step[], reading: Reading<Stated> | undefined): readonly Step[] =>
  reading === undefined || reading.is === "waiting" ? steps : steps.map((step) => joinedStep(step, toldBy([reading])));

/** The declared relation a step is of: one joined to its sources, or one that has none. */
export const relationOf = ({ id, states }: Step): string => asText(states?.told.relation ?? id);
export const keyOf = ({ hops }: Pick<Path, "hops">): string => hops.map(relationOf).join(" ");

/** What a step says: one that is joined to its sources, what was declared. */
export const wordOf = (step: Step): Phrase => {
  const kind = step.states?.told.kind;
  return kind ? codeWord("entities", kind) : stepWord(step.states?.walked ?? step);
};

/** The letter a step stands at, `null` where it has none. */
export const letterOf = ({ presented }: Step) =>
  presented.presented === "graded" ? presented.grade.letter : presented.presented === "declared" ? "D" : null;

const LETTERS = ["D", "C", "B", "A"] as const;
/** A chain put together here, weighed as every chain is: by its weakest step, and a lead where one has nothing behind
 *  it. */
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
export function weigh(hops: readonly Step[]): Path {
  const letters = hops.map(letterOf);
  const worst = LETTERS.find((letter) => letters.includes(letter)) ?? null;
  return {
    hops,
    grade: letters.includes(null) || worst === null ? null : { scale: "connection", letter: worst },
    lead: hops.some(({ presented }) => presented.presented !== "graded"),
    undetermined: hops.some((hop) => hop.undetermined),
  };
}
const strengthOf = ({ grade }: Path): number => LETTERS.findIndex((letter) => letter === grade?.letter);

/** A walk with each declared step joined to its sources: chains that are then the same are one, and one that holds such a
 *  step is weighed again and stands by its steps and its strength, and among its equals where the walk had it. */
// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
export function joinedWalk({
  given,
  each,
}: {
  readonly given: Walked;
  readonly each: readonly Reading<unknown>[];
}): Walked {
  const hops = given.paths.flatMap((path) => path.hops);
  const told = toldBy(each.slice(0, statedAsks(hops).length).filter(isStated));
  const chains = new Map<string, Path>();
  for (const path of given.paths) {
    const steps = path.hops.map((hop) => joinedStep(hop, told));
    const chain = steps.some(({ states }) => states !== undefined) ? weigh(steps) : { ...path, hops: steps };
    const key = keyOf(chain);
    if (!chains.has(key)) chains.set(key, chain);
  }
  const paths = [...chains.values()].sort((a, b) => a.hops.length - b.hops.length || strengthOf(b) - strengthOf(a));
  return { ...given, paths };
}
/** The asks for sources are the first asked of a walk, before those for names (`statedAsks`). */
const isStated = (one: Reading<unknown>): one is Reading<Stated> =>
  one.is !== "read" || (typeof one.value === "object" && one.value !== null && "steps" in one.value);
