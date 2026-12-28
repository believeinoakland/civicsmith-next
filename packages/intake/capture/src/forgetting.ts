// A document removed, with all that is held of it here, in the record and by provenance, and what others keep of it.
import { letFilesGo } from "@civicsmith/intake-captured-files";
import { expungeDocument } from "@civicsmith/kernel-provenance";
import { deleteBundle, expungeHistory, readBundle } from "@civicsmith/kernel-record";
import { expunge, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { keepForOthers } from "./below.ts";
import { Hold, heldRow, runIn } from "./state.ts";
import {
  ABOVE,
  ARRIVAL,
  CHANGED,
  COURSE,
  DOCUMENT,
  DUE,
  GAVE_WAY,
  GONE,
  HOLDING,
  NOTE,
  NOTED,
  PURPOSE,
  SOURCE_TOLD,
} from "./tables.ts";
import { must } from "./values.ts";

/** Everything held here of one document, but the names its arrivals had and whose material it was (`MATERIAL`). */
const OF_A_DOCUMENT: readonly TableDeclaration[] = [
  ARRIVAL,
  NOTE,
  NOTED,
  PURPOSE,
  COURSE,
  HOLDING,
  ABOVE,
  CHANGED,
  DUE,
  SOURCE_TOLD,
  GAVE_WAY,
  DOCUMENT,
];

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const forgetCaptured: typeof C.forgetCaptured = (hold, open, ctx, asked, ground, reason, answer) => {
  const state = Hold.of(hold);
  const { record, provenance, fileHold } = state.given;
  const { capture } = heldRow(state, asked);
  const document = asked as C.InformationId;
  const tx = state.join(open);
  keepForOthers(state, tx, document);

  const { version } = must(readBundle(record, ctx, document), "the bundle of a document to be removed");
  must(deleteBundle(record, tx, ctx, { bundle: document, base: version, reason }), "a document's removal");
  const every = { bundle: document, versions: "every", ground, hold: answer } as const;
  must(expungeHistory(record, tx, ctx, every), "the removal of a document's history");
  // A source cited holds no bytes, so provenance has nothing of it.
  const removed =
    capture === null
      ? { cutFrom: [], removals: [] }
      : must(expungeDocument(provenance, tx, ctx, { document, ground, hold: answer }), "the removal of a provenance");
  letFilesGo(fileHold, tx, { document, as: "document" }, null);

  runIn(
    tx,
    sql`INSERT INTO ${GONE} (arrival, document) SELECT arrival, document FROM ${ARRIVAL} WHERE document = ${document}`,
  );
  for (const table of OF_A_DOCUMENT) {
    const gone = expunge(tx, table, { document }, ground, ctx.caller, answer);
    if (!gone.ok && gone.code !== "nothing_to_expunge")
      throw new TypeError(`capture: what is held of a document could not be removed (${gone.code})`);
  }
  return { cutFrom: removed.cutFrom, removals: removed.removals };
};
