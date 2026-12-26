// A document whose file gives way to a copy of its text without a passage, and which keeps its id; and what is told of the
// file as it came.
import { letFilesGo, nameFile } from "@civicsmith/intake-captured-files";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { forgetFile, recordReceipt, registerBytes } from "@civicsmith/kernel-provenance";
import { cascade, replaceOriginal } from "@civicsmith/kernel-record";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { pathOf } from "./record.ts";
import { Hold, heldRow, ITSELF, putChanged, putDue, runIn, type State } from "./state.ts";
import { DOCUMENT, GAVE_WAY } from "./tables.ts";
import { must, textOrNull } from "./values.ts";

/** What the copy is: text of this program's own making. */
export const COPY_TYPE = "text/plain; charset=utf-8";

const cameGone = (state: State, document: string) =>
  state.rows(sql`SELECT capture, bytes FROM ${GAVE_WAY} WHERE document = ${document}`)[0];
/** Whether the file a document came as is held no more, and a copy without a passage stands in its place. */
export const gaveWay = (state: State, document: string): boolean => cameGone(state, document) !== undefined;
export const cameAs: typeof C.cameAs = (hold, document) => {
  const row = cameGone(Hold.of(hold), document);
  if (row === undefined) return null;
  return { capture: String(row.capture) as Sha256Hex, bytes: Number(row.bytes) };
};
/** The digest a document came as, by which its arrivals, their receipts and what is attested of them go; `null` for one
 *  that holds no file. */
export function captureCame(state: State, document: string): Sha256Hex | null {
  const row = cameGone(state, document);
  return row === undefined
    ? (textOrNull(heldRow(state, document).capture) as Sha256Hex | null)
    : (String(row.capture) as Sha256Hex);
}
export const capturesOf: typeof C.capturesOf = (hold, document) => {
  const state = Hold.of(hold);
  const now = state.rows(sql`SELECT capture FROM ${DOCUMENT} WHERE document = ${document} AND capture IS NOT NULL`);
  const gone = state.rows(sql`SELECT capture FROM ${GAVE_WAY} WHERE document = ${document}`);
  return [...gone, ...now].map((row) => String(row.capture) as Sha256Hex);
};
/** Whether a file is the one a document came as, which gave way, so that the bytes it is known by are held no more. */
export const hasGivenWay = (state: State, document: string, capture: string): boolean =>
  heldRow(state, document).capture !== capture &&
  state.rows(sql`SELECT 1 FROM ${GAVE_WAY} WHERE document = ${document} AND capture = ${capture}`).length > 0;

// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:tnxf4b — The removal of cited material is never silent
export const replaceFile: typeof C.replaceFile = (hold, open, ctx, asked, given) => {
  const state = Hold.of(hold);
  const { record, provenance, fileHold } = state.given;
  const { follows, file, evidence, removed, answer } = given;
  const row = heldRow(state, asked);
  const document = asked as C.InformationId;
  const was = textOrNull(row.capture) as Sha256Hex | null;
  if (was === null || was === file.capture)
    throw new TypeError("capture: a document gives way to a copy that is another file than its own");
  const came = captureCame(state, document) ?? was;
  const isFirst = !gaveWay(state, document);
  const tx = state.join(open);
  const at = state.instant();
  if (isFirst)
    runIn(
      tx,
      sql`INSERT INTO ${GAVE_WAY} (document, capture, bytes, at) VALUES (${document}, ${was}, ${row.bytes ?? 0}, ${at})`,
    );
  // The bundle is held to this row by the check of the file it holds, so the row comes first.
  runIn(
    tx,
    sql`UPDATE ${DOCUMENT} SET capture = ${file.capture}, bytes = ${file.bytes}, out_since = ${at}, content_of = NULL, content_digest = NULL WHERE document = ${document}`,
  );
  letFilesGo(fileHold, tx, { document, as: "document" }, null);
  nameFile(fileHold, tx, file.capture, { as: "document", document, name: null, mediaType: COPY_TYPE, fetched: false });
  must(
    replaceOriginal(record, tx, ctx, {
      ...{ bundle: document, follows, operation: state.filing, hold: answer },
      file: { held: "large", path: pathOf(file.capture), sha256: file.capture, bytes: file.bytes },
    }),
    "the file in the place of a document's own",
  );
  // The fingerprint of the letter as it was sent stays, and that of no copy of it.
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  if (!isFirst) forgetFile(provenance, tx, document, was, answer);
  const broughtBy = textOrNull(row.brought_by) as Actor | null;
  must(
    registerBytes(provenance, tx, ctx, file.capture, document, [], ...(broughtBy === null ? [] : [broughtBy])),
    "the registering of a copy that a document gave way to",
  );
  // Nobody who reads the copy is told by whose act the other document went.
  must(
    recordReceipt(provenance, tx, ctx, file.capture, document, evidence, {
      ...{ route: "redacted", original: came, originalDocument: document },
      ...{ made: "here", madeBy: ITSELF, madeAt: at, removed: [removed] },
    }),
    "the receipt of a copy that a document gave way to",
  );
  must(cascade(record, tx, ctx, { cause: "source_status", source: document }), "the flagging of what cites a document");
  putChanged(tx, document);
  putDue(tx, document);
};
