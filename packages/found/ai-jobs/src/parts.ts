// A matter made into jobs: the sizes of a part, how things are put into parts, and what came of each. What fits one message is one
// job, and only what doesn't is cut (item 1344).

import type { Finding, Job, JsonValue } from "@civicsmith/found-ai-exchange";
import type { Came, Made, Part, Quote } from "../contract.ts";
import { aiWords, faultOf, faultsOf } from "./found.ts";

/** The most of a matter that one message takes whole, beside the documents and characters that `laidOut` holds it to. Some of it is
 *  more than was ever tried. */
export const AT_ONCE = { points: 20, sentences: 120 } as const;
/** The most of a part, where a matter is cut: the sizes that were tried, but for the sentences of an edition. */
export const OF_A_PART = { documents: 28, text: 64_000, points: 8, sentences: 120 } as const;
/** The most characters of a matter in parts, so that nothing larger is read at all. */
export const TEXT_IN_PARTS = 40 * OF_A_PART.text;

/** Puts things into parts in their order: each goes into the part at hand while that is still one that `fits`, else a new one is
 *  begun, and none goes back into an earlier one. A thing that doesn't fit by itself has a part of its own: whether there is one,
 *  the caller asks first. */
export function inParts<One>(
  all: readonly One[],
  fits: (some: readonly One[]) => boolean,
): readonly (readonly One[])[] {
  const parts: (readonly One[])[] = [];
  for (const one of all) {
    const last = parts.at(-1);
    const more = [...(last ?? []), one];
    if (last !== undefined && fits(more)) parts[parts.length - 1] = more;
    else parts.push([one]);
  }
  return parts;
}

/** Whether each job of a list has come to its end. */
export const haveEnded = (jobs: readonly Job[], came: readonly Came[]): boolean =>
  jobs.every((_, n) => (came[n]?.ended ?? null) !== null);
/** A matter whose first list is all that is asked. */
export const inOneList = <Result>(
  jobs: readonly Job[],
  resultOf: (first: readonly Came[]) => Result,
): Made<Result> => ({
  ...{ ok: true, jobs, mostMore: 0 },
  more: (first) => (haveEnded(jobs, first) ? [] : null),
  resultOf: (first) => resultOf(first),
});

/** What came to one element of a job. */
export type Answer = {
  readonly value: JsonValue;
  readonly open: string | null;
  readonly findings: readonly Omit<Finding, "says">[];
  /** `false` where the job asks about it and no reply came. */
  readonly isReached: boolean;
};
const NOTHING = { value: null, open: null, findings: [] } as const;
/** What came to each element of a job, by its id. Of what the job doesn't ask about, or where there is no job, nothing came and
 *  nothing is said. */
export function answersOf(job: Job | undefined, came: Came | undefined): (id: string) => Answer {
  const asked = new Set(job?.elements.map(({ id }) => id));
  const answers = new Map((came?.elements ?? []).map((one) => [one.id, one] as const));
  return (id) => {
    if (!asked.has(id)) return { ...NOTHING, isReached: true };
    const one = answers.get(id);
    return one === undefined ? { ...NOTHING, isReached: false } : { ...one, isReached: true };
  };
}
/** What stands in a result beside an answer: what the exchange found of it, or that nothing came, and what it leaves open. */
export const besideOf = (
  { open, findings, isReached }: Answer,
  quoteOf: (at: string) => Quote | null,
  idOf: (element: string) => string,
): Part => ({
  faults: isReached ? faultsOf(findings, quoteOf, idOf) : [faultOf("not_reached")],
  open: aiWords(open),
});
