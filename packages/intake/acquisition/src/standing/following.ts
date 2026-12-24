// Following whether documents are in use. A change is only a word to look: what is done turns on how the document stands
// now, so that a withdrawal and a release that came between two runs, or one told twice, does no harm.
import { type SafetyFeedPosition, type UseChange, useChangesAfter } from "@civicsmith/intake-file-safety";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { bytesOf } from "../bytes.ts";
import { documentRow, takeUp } from "../documents.ts";
import { fileCame } from "../parts/index.ts";
import { disownAll, owe, wakeDocument } from "../queue.ts";
import { workOf } from "../requests.ts";
import { isRegister, standing } from "../standing.ts";
import { keep, type State } from "../state.ts";
import { searched } from "../units.ts";
import { accept } from "../values.ts";
import { judgeAgain, startAnew } from "./anew.ts";

const FEED = "use changes";
const CHANGES_AT_ONCE = 50;
const after = (state: State): SafetyFeedPosition | null => {
  const held = state.kept(FEED);
  return held === null ? null : (Number(held) as SafetyFeedPosition);
};
/** Whether a change waits to be followed. */
export const useWaits = (state: State): boolean =>
  useChangesAfter(state.given.safety, after(state), 1).changes.length > 0;
/** Follows a batch of changes, each with its position in one commit, and answers whether there were any. A document that
 *  came into use has its first reading owed, or gone on with; one read before is searched again and not read again, but for
 *  one whose bytes were altered (`startAnew`); one that went out of use leaves the index, and its text, its state and its
 *  work stay as they are. */
export function followUse(state: State, ctx: CallContext): boolean {
  const { changes } = useChangesAfter(state.given.safety, after(state), CHANGES_AT_ONCE);
  for (const change of changes)
    state.transact(null, (tx) => {
      // The parts of a page, and copies that wait, are files of a document too, and nothing is read of them.
      if (change.own) stand(state, tx, ctx, change);
      keep(tx, FEED, change.position);
      return accept(true);
    });
  return changes.length > 0;
}
function stand(state: State, tx: Transaction, ctx: CallContext, change: UseChange): void {
  const { document } = change;
  // By what the change says and not by how the document stands now: bytes altered and mended between two runs were read
  // all the same, it may be.
  if (change.use === "withdrawn" && change.why === "file_altered") startAnew(state, tx, document, change.at);
  if (change.use === "released" && bytesOf(state, document).altered !== null) judgeAgain(state, tx, document);
  cameBack(state, tx, ctx, change);
}
/** Does what is due as a document stands now: one in use is read, gone on with or searched again, and one that is held
 *  leaves the index. */
export function cameBack(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { document, file }: Pick<UseChange, "document" | "file">,
): void {
  const now = standing(state, ctx, document);
  if (now.is === "unknown") return disownAll(tx, document);
  if (now.is === "no_capture") return;
  const row = documentRow(state, document);
  if (now.is === "held") {
    if (row !== null && row.reading !== null) searched(state, tx, document, null);
    return;
  }
  if (isRegister(state, document)) {
    if (row !== null) owe(state, tx, { document, kind: "leaving" });
    return;
  }
  if (row === null) takeUp(tx, document, file);
  const isBegun = row !== null && row.body !== null && row.reading !== null;
  if (isBegun) searched(state, tx, document, row.reading);
  if (row === null || row.state === "waiting" || row.state === "reading")
    owe(state, tx, { document, kind: workOf(state, document), since: now.since });
  // A request to read it again, and the parts that waited with it, go on.
  wakeDocument(state, tx, document);
  fileCame(state, tx, document);
}
