// A document removed, with all that is held of it here, in the record and by provenance, and what others keep of it.
import { letFilesGo } from "@civicsmith/intake-captured-files";
import { expungeDocument } from "@civicsmith/kernel-provenance";
import { deleteBundle, expungeHistory, readBundle } from "@civicsmith/kernel-record";
import { expunge, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { arrivalOf, cutFromCopy } from "./arrivals.ts";
import { gradeOfArrival } from "./grade.ts";
import { isPublic } from "./holding.ts";
import { Hold, heldRow, runIn, type State } from "./state.ts";
import { ARRIVAL, CHANGED, COURSE, DOCUMENT, DUE, GONE, HOLDING, NOTE, PURPOSE, UNTOLD } from "./tables.ts";
import { must } from "./values.ts";
import { untoldOf } from "./ways.ts";

/** Everything held here of one document, but the names its arrivals had. */
const OF_A_DOCUMENT: readonly TableDeclaration[] = [
  ARRIVAL,
  NOTE,
  PURPOSE,
  COURSE,
  HOLDING,
  UNTOLD,
  CHANGED,
  DUE,
  DOCUMENT,
];

/** Writes to what was cut or made from a document what it has of that one, as it stands now. */
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
function keepForOthers(state: State, tx: Transaction, document: C.InformationId): void {
  const wasPublic = Number(isPublic(state, document));
  for (const row of state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE from_document = ${document}`)) {
    const one = arrivalOf(row);
    runIn(tx, sql`UPDATE ${ARRIVAL} SET public = max(public, ${wasPublic}) WHERE arrival = ${one.arrival}`);
    // A copy, and the part of a register's file, have the letter that this one had as they were made.
    if (one.came !== "unpacked" && one.came !== "with_page") continue;
    const graded = gradeOfArrival(state, one);
    if (graded === null) continue;
    const { letter, by, lowered, unprotected } = graded;
    const fromCopy = one.came === "unpacked" ? Number(cutFromCopy(state, one)) : null;
    runIn(
      tx,
      sql`UPDATE ${ARRIVAL} SET letter = ${letter}, letter_by = ${by}, lowered = ${Number(lowered)}, unprotected = ${Number(unprotected)}, from_copy = ${fromCopy} WHERE arrival = ${one.arrival}`,
    );
  }
  // What brought this one in brought in too what was cut from it, and what it brought in so itself.
  const reached = state.rows(
    sql`SELECT document FROM ${ARRIVAL} WHERE from_document = ${document} AND came = 'unpacked' UNION SELECT document FROM ${UNTOLD} WHERE source = ${document}`,
  );
  const sources = untoldOf(state, document);
  for (const { document: other } of reached)
    for (const source of sources)
      if (source !== other && other !== document)
        runIn(
          tx,
          sql`INSERT INTO ${UNTOLD} (document, source) VALUES (${other ?? null}, ${source}) ON CONFLICT DO NOTHING`,
        );
}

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
