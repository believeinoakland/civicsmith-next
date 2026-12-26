// What analysis tells of a calculation that went with a letter's old file: which letter, and the day, on the line by which
// `staleSince` tells once that it went. `kernel/passages` says it. The calculation, when it was made and what stood behind
// it stay under its id, so no mark is kept.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type RemovedNote, readBefore, removedNotes } from "@civicsmith/kernel-passages";
import { sql } from "@civicsmith/kernel-store";
import type { Beneath } from "./behind.ts";
import { text } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { CALCULATION, EXPUNGED } from "./tables.ts";

/** What the call is told of the file that a calculation went with, given one that the call may be told went
 *  (`couldSee`): nothing where it went with a document that is expunged alone, nor where any word of a document so left
 *  is kept from the call. One behind it that the call doesn't see was never needed to see it, and isn't named. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function wentRemoved(
  state: AnalysisState,
  ctx: CallContext,
  beneath: Beneath,
  calculation: string,
): readonly RemovedNote[] {
  const [row] = state.rows(sql`SELECT made_at FROM ${CALCULATION} WHERE id = ${calculation}`);
  if (row === undefined) return [];
  const at = text(row.made_at) as Instant;
  const readIn = [...beneath.under(calculation)]
    .map((one) => one as Id<string>)
    .filter((one) => readBefore(state.record, one, at) && state.sees(ctx, one));
  const keptIn = state.keptFrom(ctx);
  if (readIn.some((document) => keptIn(document) !== null)) return [];
  const { store, record } = state;
  const place = { of: calculation as Id<string>, field: "calculation" };
  const rests = [{ readIn, seenBy: [], at }];
  return removedNotes({ store, record, tables: EXPUNGED }, ctx, place, { holds: "one", rests, about: "other" });
}
