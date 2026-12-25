// Removing a document for good: its bundle and history, what the register holds of it, everything here and everything
// other packages keep of it, in one commit; and what is told of it while something still holds its bytes.
import { armAttestations, forgetDocument } from "@civicsmith/intake-attestations";
import type { Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { expungeDocument, type RemovalNumber, removalHolders } from "@civicsmith/kernel-provenance";
import { deleteBundle, expungeHistory } from "@civicsmith/kernel-record";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type PackageName,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type {
  CaptureFeedPosition,
  Capturing,
  DocumentExpunged,
  DocumentForgetter,
  DocumentForgetterRegistered,
  DocumentForgetterUnexpected,
  DocumentUnknown,
  HolderTold,
  InformationId,
} from "../contract.ts";
import { viewOf } from "./bundle.ts";
import { strongest } from "./grade.ts";
import { forRequest, loosen, unname } from "./keep.ts";
import { nextNumber } from "./numbers.ts";
import { isPublished } from "./origins.ts";
import { accept, refuse } from "./outcome.ts";
import { documentRow, holderOf, limitedTo, seenId } from "./sight.ts";
import { CaptureState, idOf, runIn } from "./state.ts";
import {
  ARRIVAL,
  COMPANION,
  DOCUMENT,
  ENTRY,
  GONE,
  HELD_FILE,
  OF_DOCUMENT,
  PART,
  REMAINS,
  REQUEST,
  STILL_HELD,
  STILL_HOLDER,
  WAITING_FILE,
} from "./tables.ts";
import { json, jsonOrNull, textOrNull, written } from "./values.ts";

/** What a removal came to, whoever may see what it names. */
export type Expunged = {
  readonly cutFrom: readonly Id<string>[];
  readonly stillHeld: readonly string[];
};

type Removing = {
  readonly document: string;
  readonly ground: ExpungeGround;
  readonly reason: string;
  readonly hold: HoldAnswer;
};

/** The forgetters every package named has registered, in the order named: while one is missing nothing is removed. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function forgettersOf(state: CaptureState): readonly DocumentForgetter[] {
  return state.given.forgetters.map((owner) => {
    const forget = state.forgetters.get(owner);
    if (forget === undefined)
      throw new TypeError(`capture: no document is removed while ${owner} has registered no forgetter`);
    return forget;
  });
}

/** Removes a document in the caller's transaction, under the answer its litigation hold gave. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function expungeIn(
  state: CaptureState,
  tx: Transaction,
  ctx: CallContext,
  removing: Removing,
): Outcome<Expunged, DocumentUnknown | GroundIncomplete | HoldInPlace | HoldUnknown> {
  const { document, ground, reason, hold } = removing;
  const forget = forgettersOf(state);
  const bundle = document as Id<string>;
  const { record, provenance, attesting } = state.given;
  if (ground.ground === "confidential" && hold.stands !== false)
    return refuse(hold.stands === true ? "hold_in_place" : "hold_unknown");
  const row = documentRow(state, document);
  const view = viewOf(state, ctx, document);
  // Another call may have removed it while this one waited for the hold to be asked.
  if (row === null || view === null) return refuse("document_unknown");
  const capture = textOrNull<Sha256Hex>(row.capture);
  const limits = limitedTo(state, document);

  // What was cut from it keeps the letter it was cut at.
  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  const { letter, by, lowered, unprotected } = strongest(state, document);
  runIn(
    tx,
    sql`UPDATE ${ARRIVAL} SET letter = ${letter}, letter_by = ${by}, lowered = ${lowered ? 1 : 0}, unprotected = ${unprotected ? 1 : 0} WHERE rests = 'container' AND from_document = ${document}`,
  );
  // And what was cut or made from it stays public material.
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  if (isPublished(state, document))
    runIn(tx, sql`UPDATE ${ARRIVAL} SET published = 1 WHERE from_document = ${document}`);

  const deleted = deleteBundle(record, tx, ctx, { bundle, base: view.version, reason });
  if (!deleted.ok) throw new TypeError(`capture: a document's deletion was refused (${deleted.code})`);
  const history = expungeHistory(record, tx, ctx, { bundle, versions: "every", ground, hold });
  if (!history.ok) return refusedExpunging(history.code);
  let cutFrom: readonly Id<string>[] = [];
  let removals: readonly RemovalNumber[] = [];
  if (capture !== null) {
    const registered = expungeDocument(provenance, tx, ctx, { document: bundle, ground, hold });
    if (!registered.ok) return refusedExpunging(registered.code);
    ({ cutFrom, removals } = registered.value);
  }

  // The packages above may still ask here what the document was, so its own rows go after theirs.
  forgetDocument(attesting, tx, bundle);
  for (const each of forget) each(tx, bundle, ground, ctx.caller, hold);

  for (const file of runIn(tx, sql`SELECT capture FROM ${HELD_FILE} WHERE document = ${document}`))
    loosen(tx, String(file.capture));
  for (const file of runIn(tx, sql`SELECT digest FROM ${COMPANION} WHERE document = ${document}`))
    loosen(tx, String(file.digest), "derived");
  // Its tombstone would tell that what is removed now held bytes removed before, so its rows go without one.
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  runIn(tx, sql`DELETE FROM ${STILL_HOLDER} WHERE document = ${document}`);
  for (const table of OF_DOCUMENT) {
    const [held] = runIn(tx, sql`SELECT 1 AS held FROM ${table} WHERE document = ${document} LIMIT 1`);
    if (held === undefined) continue;
    const removed = expunge(tx, table, { document }, ground, ctx.caller, hold);
    if (!removed.ok) return refusedExpunging(removed.code);
  }
  for (const request of runIn(
    tx,
    sql`UPDATE ${REQUEST} SET work = NULL, outstanding = 0, due = NULL, mark = NULL WHERE document = ${document} RETURNING request`,
  ))
    unname(tx, forRequest(String(request.request)));

  const holders = capture === null ? [] : holding(state, tx, capture);
  const waits =
    capture !== null && runIn(tx, sql`SELECT capture FROM ${WAITING_FILE} WHERE capture = ${capture}`).length > 0;
  const stood = hold.stands === true ? "in_place" : hold.stands === null ? "unknown" : "none";
  const position = nextNumber(tx, GONE);
  runIn(
    tx,
    sql`INSERT INTO ${GONE} (position, document, ground, by_member, at, hold, reason) VALUES (${position}, ${document}, ${written(ground)}, ${ctx.caller}, ${state.instant()}, ${stood}, ${reason})`,
  );
  if (holders.length > 0 || waits || removals.length > 0)
    runIn(
      tx,
      sql`INSERT INTO ${REMAINS} (position, limited_to, waits, holders, removals) VALUES (${position}, ${limits === null ? null : written(limits)}, ${waits ? capture : null}, ${written(holders)}, ${written(removals)})`,
    );
  if (ground.ground !== "confidential" && (holders.length > 0 || removals.length > 0)) {
    const [told] = runIn(
      tx,
      sql`INSERT INTO ${STILL_HELD} (ground, day, removals) VALUES (${ground.ground}, ${state.instant().slice(0, 10)}, ${written(removals)}) RETURNING still`,
    );
    for (const holder of holders)
      runIn(tx, sql`INSERT INTO ${STILL_HOLDER} (still, document) VALUES (${Number(told?.still)}, ${holder})`);
  }
  return accept({ cutFrom, stillHeld: holders });
}

function refusedExpunging(code: string) {
  if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown") return refuse(code);
  throw new TypeError(`capture: an expunging was refused (${code})`);
}

/** The documents that hold a file's bytes: those of the same bytes, the pages they are a part of, and the archives a
 *  file of them lies in, at any depth. */
export function holding(state: CaptureState, tx: Transaction | null, capture: string): readonly string[] {
  const rows = (statement: Parameters<typeof runIn>[1]): readonly Row[] =>
    tx === null ? state.rows(statement) : runIn(tx, statement);
  const found: string[] = [];
  const seen = new Set<string>();
  const look = (digest: string): void => {
    if (seen.has(digest)) return;
    seen.add(digest);
    const each = rows(
      sql`SELECT document FROM ${DOCUMENT} WHERE capture = ${digest} UNION SELECT document FROM ${PART} WHERE capture = ${digest}`,
    );
    const archives = rows(
      sql`SELECT DISTINCT e.document, d.capture FROM ${ENTRY} e JOIN ${DOCUMENT} d ON d.document = e.document WHERE e.capture = ${digest}`,
    );
    for (const { document } of [...(digest === capture ? each : []), ...archives])
      if (!found.includes(String(document))) found.push(String(document));
    for (const archive of archives) look(String(archive.capture));
  };
  look(capture);
  return found;
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeOne(
  state: CaptureState,
  ctx: CallContext,
  document: string,
  ground: ExpungeGround,
  reason: string,
): Promise<Outcome<DocumentExpunged, DocumentUnknown | GroundIncomplete | HoldInPlace | HoldUnknown>> {
  const over = { form: "bundle", bundle: document as Id<string> } as const;
  let stood = false;
  const done = await askHold(state.given.store, over, (hold) => {
    stood = hold.stands !== false;
    return state.commit(ctx.caller, (tx) => expungeIn(state, tx, ctx, { document, ground, reason, hold }));
  });
  if (!done.ok) return done;
  await armAttestations(state.given.attesting);
  const seen = (ids: readonly string[]): readonly InformationId[] => ids.flatMap((id) => seenId(state, ctx, id) ?? []);
  return accept({
    expunged: idOf<"INFO">(document),
    ground,
    underHold: stood,
    cutFrom: seen(done.value.cutFrom),
    stillHeld: seen(done.value.stillHeld),
  });
}

export function registerDocumentForgetter(
  capturing: Capturing,
  owner: PackageName,
  forget: DocumentForgetter,
): Outcome<true, DocumentForgetterRegistered | DocumentForgetterUnexpected> {
  const state = CaptureState.of(capturing);
  if (!state.given.forgetters.includes(owner)) return refuse("document_forgetter_unexpected");
  if (state.forgetters.has(owner)) return refuse("document_forgetter_registered");
  state.forgetters.set(owner, forget);
  return accept(true);
}

// ---- what is told of what is gone ----

const feedLimit = (limit: number): number => (Number.isInteger(limit) && limit > 0 ? Math.min(limit, 1000) : 1);

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function expungedUnderHold(capturing: Capturing, after: CaptureFeedPosition | null, limit: number) {
  const rows = CaptureState.of(capturing).rows(
    sql`SELECT * FROM ${GONE} WHERE hold <> 'none' AND position > ${after ?? 0} ORDER BY position LIMIT ${feedLimit(limit)}`,
  );
  const expunged = rows.map((row) => ({
    position: Number(row.position) as CaptureFeedPosition,
    document: idOf<"INFO">(row.document),
    ground: json<ExpungeGround>(row.ground).ground,
    by: String(row.by_member) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
}

/** What is kept of a removed document, or `null` once nothing holds its bytes. */
export type Remaining = {
  readonly limitedTo: readonly Id<string>[] | null;
  readonly waits: Sha256Hex | null;
  /** The archives, pages and documents that hold the bytes still. */
  readonly holders: readonly string[];
};

/** What is told of each removal on any ground but the confidential, the first first, with the archives and pages that
 *  held the bytes then and are held still, as JSON. */
export const stillHeld = (state: CaptureState, limit: number): readonly Row[] =>
  state.rows(
    sql`SELECT s.still, s.ground, s.day, s.removals, (SELECT json_group_array(h.document) FROM ${STILL_HOLDER} h WHERE h.still = s.still) AS holders FROM ${STILL_HELD} s ORDER BY s.still LIMIT ${limit}`,
  );

/** The documents that hold the bytes of a removed one still, of those kept beside its removal. */
export function holdersLeft(state: CaptureState, { removals, holders }: Row): readonly string[] {
  const homes = json<RemovalNumber[]>(removals).flatMap((number) => removalHolders(state.given.provenance, number));
  const others = json<string[]>(holders).filter((holder) => documentRow(state, holder) !== null);
  return [...new Set([...others, ...homes.map(String)])];
}

export function remainingOf(state: CaptureState, position: number): Remaining | null {
  const row = state.row(sql`SELECT * FROM ${REMAINS} WHERE position = ${position}`);
  if (row === null) return null;
  const waiting = textOrNull<Sha256Hex>(row.waits);
  const waits =
    waiting !== null && state.row(sql`SELECT capture FROM ${WAITING_FILE} WHERE capture = ${waiting}`) !== null
      ? waiting
      : null;
  const holders = holdersLeft(state, row);
  if (waits === null && holders.length === 0) return null;
  return { limitedTo: jsonOrNull<Id<string>[]>(row.limited_to), waits, holders };
}

// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function documentsGone(capturing: Capturing, after: CaptureFeedPosition | null, limit: number) {
  const state = CaptureState.of(capturing);
  const rows = state.rows(
    sql`SELECT * FROM ${GONE} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${feedLimit(limit)}`,
  );
  const gone = rows.map((row) => {
    const position = Number(row.position);
    const remaining = remainingOf(state, position);
    return {
      position: position as CaptureFeedPosition,
      document: idOf<"INFO">(row.document),
      ground: json<ExpungeGround>(row.ground),
      by: String(row.by_member) as Actor,
      at: String(row.at) as Instant,
      remains: remaining === null ? null : { limitedTo: remaining.limitedTo, waits: remaining.waits },
    };
  });
  return { gone, next: gone.at(-1)?.position ?? after };
}

/** Who is told that a document holds bytes removed elsewhere: whoever holds a limited one, or brought in an open one;
 *  or once they have left, the owners of the projects it is limited to, and for an open one the administrators. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export function toldOf(state: CaptureState, row: Row): HolderTold {
  const limits = limitedTo(state, String(row.document));
  const member = limits === null ? (String(row.brought_by) as Actor) : holderOf(row);
  if (state.given.activeMember(member) !== false) return { member };
  return limits === null ? "administrators" : { ownersOf: limits };
}

export function holdersOf(capturing: Capturing, capture: Sha256Hex) {
  const state = CaptureState.of(capturing);
  return holding(state, null, capture).flatMap((document) => {
    const row = documentRow(state, document);
    return row === null ? [] : [{ document: idOf<"INFO">(document), tell: toldOf(state, row) }];
  });
}
