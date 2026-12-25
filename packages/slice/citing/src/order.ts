// The order in which a consumer takes more work than one firing does.

import { servesNow } from "@civicsmith/slice-inquiry";
import { type QuestionId } from "@civicsmith/slice-question-keeping";
import type { State } from "./state.ts";

/** The cadence of both consumers, in milliseconds: a day. */
export const CADENCE = 24 * 60 * 60_000;
/** How much of what waits longest is weighed at one firing. */
export const WEIGHED_MAX = 500;

const RANK = { objective_gap: 1, aspiration: 2 } as const;

/** Work that waits, given longest waiting first, in the order it is taken: what has waited longer than a whole cadence,
 *  then by what its question serves, and of those alike the longest waiting. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export function inOrder<W extends { readonly question: string; readonly since: number }>(
  state: State,
  waiting: readonly W[],
): readonly W[] {
  const now = state.ms();
  const ranks = new Map<string, number>();
  const rankOf = ({ question, since }: W): number => {
    if (now - since > CADENCE) return 0;
    const known = ranks.get(question);
    if (known !== undefined) return known;
    const serves = servesNow(state.given.inquiries, question as QuestionId);
    const rank = serves === null ? 3 : RANK[serves];
    ranks.set(question, rank);
    return rank;
  };
  return waiting
    .map((one) => ({ one, rank: rankOf(one) }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ one }) => one);
}
