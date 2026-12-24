// What was done here, in order, for the packages above that act on it.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { FEED_MOST } from "./limits.ts";
import { UnderstandingState } from "./state.ts";
import { CHANGED } from "./tables.ts";
import { limitOf, textOrNull } from "./values.ts";

// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export function understandingChangedAfter(
  understanding: C.Understanding,
  after: C.UnderstandingPosition | null,
  limit: number,
) {
  const rows = UnderstandingState.of(understanding).rows(
    sql`SELECT * FROM ${CHANGED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const changes = rows.map((row) => ({
    position: Number(row.position) as C.UnderstandingPosition,
    did: String(row.did) as C.UnderstandingChanged["did"],
    by: textOrNull<Actor>(row.by_actor),
    at: String(row.at) as Instant,
    project: textOrNull<Id<string>>(row.project),
    question: textOrNull(row.question) as C.UnderstandingChanged["question"],
    of: textOrNull(row.of) as C.UnderstandingChanged["of"],
  }));
  return { changes, next: changes.at(-1)?.position ?? after };
}
