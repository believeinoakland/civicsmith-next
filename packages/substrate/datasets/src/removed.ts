// What datasets tells of what it read in a letter whose file gave way since, or in a document that is gone: that what a document said of how settled a
// table's data is went, or a table read of a letter, and the day. `kernel/passages` judges who is told and says it. Every
// row stays with its document and its time once what was read is taken out of it, so the rows themselves are handed over
// and no mark is kept.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { NotedField, ReadThen, RemovedNote } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type { ArgumentsMalformed, DocumentUnknown } from "../contract.ts";
import { usesOf } from "./datasets.ts";
import { parseTablesRemoved } from "./declare.ts";
import { toldOf } from "./notes.ts";
import { accept, refuse } from "./outcome.ts";
import { standingsGone } from "./said.ts";
import { text } from "./shapes.ts";
import type { DatasetsState } from "./state.ts";
import { lostOf } from "./stated.ts";
import { DATA_TABLE } from "./tables.ts";

/** What the call is told went from how settled the source of a declaration calls its data: what was said after the last
 *  that the call still sees, which governs again. On a money fact, which joins two parties, it is told of as on them. */
export const standingRemoved = (
  state: DatasetsState,
  ctx: CallContext,
  declaration: number,
  about: NotedField["about"] = "other",
): readonly RemovedNote[] => {
  if (bundlesGaveWay(state.record, ctx).size === 0) return [];
  const rests = standingsGone(state, ctx, declaration).map(
    ({ document, at }): ReadThen => ({ readIn: [document as Id<string>], seenBy: [], at }),
  );
  return toldOf(state, ctx, `declaration:${declaration}`, "standing", { holds: "one", rests, about });
};

/** What a document's tables were read in, of those whose project the call may be told of: each declaration of its file,
 *  and each frozen table of uses that the call would see but for what the document stated of it, with whatever else of it
 *  went. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function tablesRead(state: DatasetsState, ctx: CallContext, document: Id<string>): readonly ReadThen[] {
  if (!bundlesGaveWay(state.record, ctx).has(document)) return [];
  return state
    .rows(sql`SELECT * FROM ${DATA_TABLE} WHERE document = ${document} OR document IS NULL ORDER BY seq`)
    .filter((row) => state.open(ctx, row.focus))
    .flatMap((row): readonly ReadThen[] => {
      const at = text(row.made_at) as Instant;
      if (row.document !== null) return [{ readIn: [document], seenBy: [], at }];
      const lost = lostOf(state, ctx, usesOf(state, row), at);
      const others = lost.filter((one) => one !== document).map((one) => one as Id<string>);
      return lost.includes(document) ? [{ readIn: [document], seenBy: others, at }] : [];
    });
}

/** Answers what the call is told went from the tables read of a document. */
export async function tablesRemovedRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<{ readonly removed: readonly RemovedNote[] }, ArgumentsMalformed | DocumentUnknown, OffendingItems>
> {
  const args = parseTablesRemoved(given);
  if (!args.ok) return args;
  const document = args.value.document as Id<string>;
  if (!state.sees(ctx, document)) return refuse("document_unknown");
  const rests = tablesRead(state, ctx, document);
  return accept({ removed: toldOf(state, ctx, document, "tables", { holds: "several", rests, about: "other" }) });
}
