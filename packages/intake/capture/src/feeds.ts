// The feeds of documents, each once at its last change; what puts one there; and the files taken in.
import { filesTaken } from "@civicsmith/intake-captured-files";
import type { TableDeclaration, Transaction } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { changing } from "./below.ts";
import { CAPTURE_PAGE_MAX } from "./declare.ts";
import { gradeHeld } from "./grade.ts";
import { Hold, heldRow, nextOf, putChanged, putDue, runIn, State } from "./state.ts";
import { CHANGED, COURSE, DOCUMENT, DUE } from "./tables.ts";
import { pageOf } from "./values.ts";

function feedAfter(state: State, feed: TableDeclaration, after: C.CaptureFeedPosition | null, limit: number) {
  const items = state
    .rows(
      sql`SELECT position, document FROM ${feed} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${pageOf(limit, CAPTURE_PAGE_MAX)}`,
    )
    .map((row) => ({
      position: Number(row.position) as C.CaptureFeedPosition,
      document: String(row.document) as C.InformationId,
    }));
  return { items, next: items.at(-1)?.position ?? after };
}
// canon:g38qjw — The change feed is emitted from the first version
export const factsChanged: typeof C.factsChanged = (capturing, after, limit) => {
  const { items, next } = feedAfter(State.of(capturing), CHANGED, after, limit);
  return { changed: items, next };
};
export const documentsDue: typeof C.documentsDue = (hold, after, limit) => {
  const { items, next } = feedAfter(Hold.of(hold), DUE, after, limit);
  return { due: items, next };
};

/** Joins the caller's transaction over a document that is held. */
function over(hold: C.CaptureHold, open: Transaction, document: string): readonly [State, Transaction] {
  const state = Hold.of(hold);
  heldRow(state, document);
  return [state, state.join(open)];
}
export const markDue: typeof C.markDue = (hold, open, document) => {
  const [, tx] = over(hold, open, document);
  putDue(tx, document);
};
export const markChanged: typeof C.markChanged = (hold, open, document) => {
  const [, tx] = over(hold, open, document);
  putChanged(tx, document);
};

// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export const markUnprotected: typeof C.markUnprotected = (hold, open, document) => {
  const [state, tx] = over(hold, open, document);
  const before = gradeHeld(state, null, document).letter;
  const tell = changing(state, document);
  runIn(tx, sql`UPDATE ${DOCUMENT} SET part_unprotected = 1 WHERE document = ${document}`);
  const { letter } = gradeHeld(state, null, document);
  if (letter !== before)
    runIn(
      tx,
      sql`INSERT INTO ${COURSE} (n, document, did, at, letter, because) VALUES (${nextOf(tx, COURSE)}, ${document}, 'graded', ${state.instant()}, ${letter}, 'part_unprotected')`,
    );
  tell(tx);
};

// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
export const filesArrived: typeof C.filesArrived = (capturing, after, limit) =>
  filesTaken(State.of(capturing).given.fileHold, after, limit);
