// What analysis tells of a calculation that went with a letter's old file: which letter, and the day, on the line by which
// `staleSince` tells once that it went. `kernel/passages` says it. A letter behind a calculation isn't always what it went
// with: a table may be another document's too, and a workbook may be tied to the copy. So the files that it went with are
// kept as it goes, and no mark is.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type FileWent, type RemovedNote, removedNotes } from "@civicsmith/kernel-passages";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { keepNames } from "./behind.ts";
import { text } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { BEHIND, EXPUNGED } from "./tables.ts";

/** Keeps with the staling that tells that a calculation went the files that it went with: each letter, and when that file
 *  of it gave way. */
export const keepFiles = (tx: Transaction, staling: string, files: readonly FileWent[]): void => {
  if (files.length > 0)
    keepNames(
      tx,
      staling,
      files.map(({ document, until }) => `${document} ${until}`),
    );
};

/** What the call is told of the file that a calculation went with, given the staling that tells of one that the call may
 *  be told went (`couldSee`): of several, the one that gave way first; nothing where it went with a document that is expunged alone, nor where any word of a document so left
 *  is kept from the call. One behind it that the call doesn't see was never needed to see it, and isn't named. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function wentRemoved(
  state: AnalysisState,
  ctx: CallContext,
  { calculation, staling }: { readonly calculation: string; readonly staling: string },
): readonly RemovedNote[] {
  const files = state
    .rows(sql`SELECT ref FROM ${BEHIND} WHERE holder = ${staling} AND ref <> ''`)
    .map(({ ref }) => text(ref).split(" ") as [Id<string>, Instant])
    .filter(([document]) => state.sees(ctx, document))
    .sort(([, a], [, b]) => Date.parse(a) - Date.parse(b));
  const [first] = files;
  const keptIn = state.keptFrom(ctx);
  if (first === undefined || files.some(([document]) => keptIn(document) !== null)) return [];
  const { store, record } = state;
  const place = { of: calculation as Id<string>, field: "calculation" };
  const [document, at] = first;
  const rests = [{ readIn: [document], seenBy: [], at }];
  return removedNotes({ store, record, tables: EXPUNGED }, ctx, place, { holds: "one", rests, about: "other" });
}
