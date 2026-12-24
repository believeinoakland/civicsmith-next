// A signed entry placed, by the call that signed it and by the consumer that goes on with it.
import type { InformationId } from "@civicsmith/intake-capture";
import { readForUse } from "@civicsmith/intake-file-safety";
import {
  type Id,
  type Instant,
  instantAt,
  type Outcome,
  type Refused,
  type Sha256Hex,
  sha256,
} from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { arm, type ConsumerSpec } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  allocateId,
  type FileUpload,
  parseFileUpload,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import { carriageLapsed, readCopy } from "@civicsmith/slice-content";
import {
  abandonCarrying,
  appendDocketEntry,
  beginCarrying,
  type ClearedEntry,
  carryFile,
  carryPart,
  clearEntry,
  dropCarried,
  type EntryBody,
  type EntryCopy,
  filesOwed,
  finishCarrying,
  readyEntry,
  verifyDocketEntry,
} from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { aroundDeletion, destroyed } from "./deleting.ts";
import { actOn, barsWhilePlacing, callerOf, documentBars, filingHeld, filingSeen, sawOf } from "./filing.ts";
import { isUnderOrder } from "./forms.ts";
import { PLACING_ID } from "./ids.ts";
import { DOCKET_PAGE_MAX } from "./limits.ts";
import { barsPlace, dayIn, isAtOnce, isOfCounsel, type Prepared, prepare, refusedAs, WHOLE_MAX } from "./prepare.ts";
import { caseOf, entryAt } from "./record.ts";
import {
  addTo,
  isSession,
  keep,
  maybe,
  orderAfter,
  ownerRefused,
  owns,
  PHASE,
  positionAt,
  type Run,
  runIn,
  type State,
} from "./state.ts";
import { PLACED, SESSION, UNDER_WAY, VISIBLE_REASON } from "./tables.ts";
import { accept, digestOf, limitOf, must, refuse } from "./values.ts";

type Why = C.PlaceRefused | "not_an_owner";
type Place = C.EntryAsked["place"];

// ---- as its rows hold it ----

/** What a placing's row in `PLACED` will keep, as `UNDER_WAY.asked` holds it meanwhile. */
type Keeps = Pick<Prepared, "answers" | "refers" | "cause" | "named" | "carried" | "asOf"> & {
  readonly printed: C.PlacingShown["printed"];
  /** What `aroundDeletion` is given again, for a deletion alone. */
  readonly deletion: { readonly asked: C.DeletionAsked; readonly seen: string } | null;
};
type Going = {
  readonly placing: C.PlacingId;
  readonly case: Id<"CASE">;
  readonly entry: number;
  readonly place: Place;
  readonly filing: C.FilingId | null;
  readonly document: Id<string> | null;
  readonly keeps: Keeps;
  readonly signed: { readonly text: string; readonly signature: string };
  readonly sha256: Sha256Hex;
  readonly signer: Actor;
  readonly upload: string | null;
  readonly row: Row;
};
function goingOf(row: Row): Going {
  return {
    placing: String(row.placing) as C.PlacingId,
    case: String(row.case_id) as Id<"CASE">,
    entry: Number(row.entry),
    place: row.place as Place,
    filing: maybe(row.filing) as C.FilingId | null,
    document: maybe(row.document) as Id<string> | null,
    keeps: JSON.parse(String(row.asked)) as Keeps,
    signed: { text: String(row.entry_text), signature: String(row.signature) },
    sha256: String(row.sha256) as Sha256Hex,
    signer: String(row.signer) as Actor,
    upload: maybe(row.upload),
    row,
  };
}
const rowOf = (state: State, placing: string): Row | undefined =>
  state.rows(sql`SELECT * FROM ${UNDER_WAY} WHERE placing = ${placing}`)[0];
const placedRow = (state: State, placing: string): Row | undefined =>
  state.rows(sql`SELECT * FROM ${PLACED} WHERE placing = ${placing}`)[0];

/** When the public docket took a placing's own entry, `null` where it has not. */
function publicSince(
  state: State,
  one: { readonly case: Id<"CASE">; readonly entry: number; readonly sha256: string },
) {
  const held = entryAt(state, one.case, one.entry);
  return held !== null && held.sha256 === one.sha256 ? held.publishedAt : null;
}

/** Stops a placing under way, in the open transaction, and empties what it holds but the digest of its file, which the
 *  consumer drops; none that is in public already. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export function stopIn(state: State, tx: Transaction, placing: C.PlacingId, why: Why): void {
  const row = rowOf(state, placing);
  if (row === undefined || row.stopped !== null || publicSince(state, goingOf(row)) !== null) return;
  runIn(
    tx,
    sql`UPDATE ${UNDER_WAY} SET stopped = ${why}, stopped_at = ${state.instant()}, leaves = json_extract(asked, '$.carried'), asked = NULL, entry_text = NULL, signature = NULL WHERE placing = ${placing}`,
  );
}

/** Why a home address was left visible, as a placing keeps it: with its document, and whether it is still under way. */
export function addressLeft(state: State, placing: string) {
  const [held] = state.rows(sql`SELECT document, words FROM ${VISIBLE_REASON} WHERE placing = ${placing}`);
  if (held !== undefined)
    return { document: String(held.document) as InformationId, reason: String(held.words), isUnderWay: false };
  const row = rowOf(state, placing);
  if (row === undefined || row.stopped !== null) return null;
  const { document, keeps } = goingOf(row);
  const reason = keeps.printed?.is === "left_visible" ? keeps.printed.reason : null;
  return document === null || reason === null
    ? null
    : { document: document as InformationId, reason, isUnderWay: true };
}
/** Stops a placing whose reason is to be expunged, and puts that where an expunging takes it from. One that is in public
 *  already, and only not written so here, keeps the rest. */
export function takeAddressLeft(state: State, tx: Transaction, placing: C.PlacingId): void {
  const row = rowOf(state, placing);
  const left = addressLeft(state, placing);
  if (row === undefined || left === null || !left.isUnderWay) return;
  const { printed: _, ...others } = goingOf(row).keeps;
  const keeps: Keeps = { ...others, printed: { is: "left_visible", reason: null } };
  runIn(tx, sql`UPDATE ${UNDER_WAY} SET asked = ${JSON.stringify(keeps)} WHERE placing = ${placing}`);
  stopIn(state, tx, placing, "document_barred");
  addTo(tx, VISIBLE_REASON, { placing, document: left.document, words: left.reason });
}

// ---- finishing one ----

/** Runs the commit of an entry, once all that is waited for is done; what `beside` writes lands with the entry's row. */
export type Around = <R>(
  commit: (beside: (tx: Transaction, placing: C.PlacingId) => void) => R,
) => Promise<R | Refused<C.DeletionMoved>>;
const PLAIN: Around = async (commit) => commit(() => undefined);

/** How a turn at a placing ended. One that is not done `later` is tried again; `moved` says that it got further. */
type Ended = { readonly is: "placed"; readonly at: Instant } | { readonly is: "deletion_moved" } | NotPlaced;
type NotPlaced =
  { readonly is: "stopped"; readonly why: Why } | { readonly is: "later"; readonly why: Why; readonly moved: boolean };
const later = (why: Why, moved = false): NotPlaced => ({ is: "later", why, moved });
const stopped = (why: Why): NotPlaced => ({ is: "stopped", why });

const bodyOf = ({ signed }: Going): EntryBody => JSON.parse(signed.text).body;
const copyOf = (one: Going): EntryCopy | null => {
  const body = bodyOf(one);
  return "captured" in body ? (body.captured?.copy ?? null) : null;
};
/** Whether another file of its document would be chosen now than was signed, or would have been since. What others sent
 *  goes as it was sent. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
function hasLapsed(state: State, one: Going): boolean {
  const { document, keeps } = one;
  if (keeps.carried === null || document === null) return false;
  if (["response", "statement"].includes(bodyOf(one).kind)) return false;
  const stated = { document, copy: copyOf(one)?.copy ?? null, container: null };
  return carriageLapsed(state.given.contents, [stated], keeps.asOf).length > 0;
}

/** What stands against a placing now that was judged as it was signed, or why it was stopped meanwhile: asked in the turn
 *  that acts on the answer. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
function standsAgainst(state: State, ctx: CallContext, one: Going): Why | null {
  const row = rowOf(state, one.placing);
  if (row === undefined) return "entry_stale";
  if (row.stopped !== null) return row.stopped as Why;
  const of = caseOf(state, one.case);
  if (of === null) return "case_unknown";
  if (!owns(state, one.signer, of.project)) return "not_an_owner";
  if (isOfCounsel(state, one.place, of.project)) return "counsel_matter";
  const isShown = !isAtOnce(one.place) || one.keeps.carried !== null;
  if (isShown && one.document !== null && isUnderOrder(state, one.document)) return "material_under_order";
  if (one.filing !== null && !isAtOnce(one.place)) {
    const filing = filingHeld(state, one.filing);
    const isBarred = filing === null || barsPlace(one.place, barsWhilePlacing(state, ctx, filing));
    return isBarred ? "filing_barred" : hasLapsed(state, one) ? "entry_differs" : null;
  }
  // Of an order its copy alone is judged, whatever stands against the filing it was brought by.
  const { document, keeps } = one;
  const isBarred = keeps.carried !== null && document !== null && documentBars(state, ctx, document, false).length > 0;
  return isBarred ? "document_barred" : hasLapsed(state, one) ? "entry_differs" : null;
}
/** Whether what never waits is under way on the same docket: it goes first, and this one stops as its number is taken, or
 *  goes on where that one was refused. */
const yields = (state: State, one: Going): boolean =>
  !isAtOnce(one.place) &&
  state.rows(
    sql`SELECT n FROM ${UNDER_WAY} WHERE case_id = ${one.case} AND stopped IS NULL AND place IN ('withdrawal', 'court_order', 'deletion')`,
  ).length > 0;

const AGAIN: ReadonlySet<string> = new Set(["files_unavailable", "file_being_destroyed"]);
/** What a refusal of the signature, the key or the clearing means for a placing. A code no contract here names is
 *  another package's trouble, and says nothing of the entry. */
function endedBy(place: Place, refused: { readonly code: string; readonly why?: unknown }): NotPlaced {
  const { code } = refused;
  if (code === "signature_refused" && refused.why === "not_judged") return later("signature_refused");
  if (AGAIN.has(code)) return later(code as Why);
  if (FINAL.has(code)) return stopped(refusedAs(place, refused as Parameters<typeof refusedAs>[1]));
  if (code === "signature_refused" || code === "key_not_accepted" || code === "team_differs" || code === "case_unknown")
    return stopped(code);
  return later(code as Why);
}
const FINAL: ReadonlySet<string> = new Set([
  "entry_malformed",
  "entry_stale",
  "entry_misdated",
  "edition_unknown",
  "quote_differs",
  "already_withdrawn",
  "already_deleted",
  "entry_unknown",
  "entry_final",
  "order_unmatched",
  "material_under_order",
  "words_under_order",
  "signer_not_owner",
]);

/** The parts of one file that a turn puts at most, so that a firing is bounded. */
const PARTS_A_TURN = 4;
/** Carries the copy an entry states, or as much of it as a turn may: `null` once it is held whole. Each part is judged
 *  before it is put, since what was carried whole is never removed. */
async function carried(
  state: State,
  ctx: CallContext,
  one: Going,
  cleared: ClearedEntry,
  inParts: boolean,
): Promise<NotPlaced | null> {
  const [owed] = filesOwed(cleared);
  if (owed === undefined) return null;
  const { publication, safety, contents } = state.given;
  const copy = copyOf(one);
  // A cleaned copy of a file with nothing to clean is that file.
  const isMade = copy !== null && !(copy.as === "cleaned_copy" && copy.nothingToClean);
  const keepUpload = (upload: FileUpload | null) => {
    const its = upload === null ? null : JSON.stringify(upload);
    state.transact(null, (tx) =>
      accept(runIn(tx, sql`UPDATE ${UNDER_WAY} SET upload = ${its} WHERE placing = ${one.placing}`)),
    );
  };
  let upload = one.upload === null ? null : must(parseFileUpload(JSON.parse(one.upload)), "an upload that was kept");
  for (let part = 0; ; part++) {
    const hasMoved = part > 0;
    if (part === PARTS_A_TURN) return later("files_unavailable", hasMoved);
    const range = { offset: upload?.size ?? 0, length: WHOLE_MAX };
    const document = one.document as Id<string>;
    const read = isMade
      ? await readCopy(contents, ctx, document, owed.sha256, range)
      : await readForUse(safety, ctx, document, owed.sha256, range);
    if (!read.ok) {
      if (read.code === "files_unavailable") return later(read.code, hasMoved);
      // It was made anew, or can't be any more: the entry is signed again over what there is now.
      if (read.code === "copy_unknown") return stopped("entry_differs");
      if (read.code === "file_absent") return stopped("file_not_carried");
      return stopped(one.filing !== null && !isAtOnce(one.place) ? "filing_barred" : "document_barred");
    }
    const against = standsAgainst(state, ctx, one);
    if (against !== null) return stopped(against);
    const { bytes, size } = read.value;
    if (upload === null) {
      if (size <= WHOLE_MAX) {
        const done = await carryFile(publication, cleared, owed.sha256, bytes);
        if (done.ok) return null;
        return done.code === "files_unavailable" ? later(done.code) : stopped("file_not_carried");
      }
      if (!inParts) return later("files_unavailable");
      const begun = await beginCarrying(publication, cleared, owed.sha256);
      if (!begun.ok) return begun.code === "files_unavailable" ? later(begun.code) : stopped("file_not_carried");
      if (begun.value === null) return null;
      upload = begun.value;
      keepUpload(upload);
    }
    const put = await carryPart(publication, upload, bytes);
    if (!put.ok) return lost(put.code, hasMoved);
    upload = put.value;
    if (upload.size < size) {
      keepUpload(upload);
      continue;
    }
    // The last part isn't kept: cut off here, a later run puts it again, and never reads past the end.
    const done = await finishCarrying(publication, cleared, upload);
    if (!done.ok) return lost(done.code, hasMoved);
    keepUpload(null);
    return null;
  }
  /** Parts that are gone are begun again; bytes that aren't those captured never can be. */
  function lost(code: string, hasMoved: boolean): NotPlaced {
    if (code === "files_unavailable") return later(code, hasMoved);
    keepUpload(null);
    return code === "upload_lost" ? later("files_unavailable", true) : stopped("file_not_carried");
  }
}

/** Writes that an entry is public, with what follows of it here, and answers since when. Whatever else was under way on
 *  that docket is stopped: its entry's number is taken. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
function isPlaced(
  state: State,
  ctx: CallContext,
  { placing, row, ...one }: Going,
  at: Instant,
  beside: Parameters<Parameters<Around>[0]>[0],
): Ended {
  // Another run may have written it since.
  if (placedRow(state, placing) !== undefined) return { is: "placed", at };
  const isSigners = isSession(ctx) && ctx.caller === one.signer;
  state.transact(isSigners ? ctx : null, (tx) => {
    const { answers, refers, cause, named, carried: copy, printed } = one.keeps;
    const json = (value: unknown) => (value === null ? null : JSON.stringify(value));
    addTo(tx, PLACED, {
      placing,
      case_id: one.case,
      entry: one.entry,
      place: one.place,
      filing: one.filing,
      document: one.document,
      named,
      carried: copy,
      printed: printed?.is ?? null,
      asked_sha256: row.asked_sha256 as string,
      sha256: one.sha256,
      signer: one.signer,
      signed_at: row.at as string,
      at,
      drafted: maybe(row.drafted),
      answers: json(answers),
      refers: json(refers),
      cause: json(cause),
    });
    if (one.document !== null && printed?.is === "left_visible" && printed.reason !== null)
      addTo(tx, VISIBLE_REASON, { placing, document: one.document, words: printed.reason });
    runIn(tx, sql`DELETE FROM ${UNDER_WAY} WHERE placing = ${placing}`);
    const filing = one.filing === null ? null : filingHeld(state, one.filing);
    if (filing !== null)
      actOn(state, tx, filing, isSigners ? callerOf(ctx) : { by: one.signer, session: null }, {
        did: one.place === "receipt" ? "received" : "placed",
        entry: one.entry,
      });
    for (const other of state.rows(
      sql`SELECT placing FROM ${UNDER_WAY} WHERE case_id = ${one.case} AND stopped IS NULL`,
    ))
      stopIn(state, tx, String(other.placing) as C.PlacingId, "entry_stale");
    beside(tx, placing);
    return accept(true);
  });
  return { is: "placed", at };
}

/** `cleared` is this run's own, where it has one; `inParts` lets a large file be carried; and `mustEnd` stops a placing
 *  that would have to wait. */
type Turn = { readonly cleared: ClearedEntry | null; readonly inParts: boolean; readonly mustEnd: boolean };
/** Goes on with a placing from wherever it stands: the one way an entry becomes public, in the call that signed it and in
 *  the consumer alike. It may be stopped at any instant and run twice. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
async function finish(
  state: State,
  ctx: CallContext,
  placing: C.PlacingId,
  { cleared, inParts, mustEnd }: Turn,
): Promise<Ended> {
  const { publication } = state.given;
  const row = rowOf(state, placing);
  if (row === undefined) {
    const placed = placedRow(state, placing);
    if (placed === undefined) throw new TypeError(`docket: ${placing} is not held`);
    return { is: "placed", at: placed.at as Instant };
  }
  if (row.stopped !== null) return stopped(row.stopped as Why);
  const one = goingOf(row);
  const { deletion } = one.keeps;
  const inIts = deletion === null ? PLAIN : aroundDeletion(state, one.signer, deletion.asked, deletion.seen);
  const around = async (commit: Parameters<typeof inIts<Ended>>[0]): Promise<Ended> => {
    const ended = await inIts(commit);
    return "ok" in ended ? { is: "deletion_moved" } : ended;
  };

  const attempt = async (): Promise<Ended> => {
    const against = standsAgainst(state, ctx, one);
    if (against !== null) return stopped(against);
    let clear = cleared;
    if (clear === null) {
      const verified = await verifyDocketEntry(publication, ctx, one.signed, one.signer);
      if (!verified.ok) return endedBy(one.place, verified);
      const now = clearEntry(publication, verified.value, "by_signer");
      if (!now.ok) return endedBy(one.place, now);
      clear = now.value;
    }
    const held = await carried(state, ctx, one, clear, inParts);
    if (held !== null) return held;
    const ready = await readyEntry(publication, ctx, clear);
    if (!ready.ok) return endedBy(one.place, ready);
    return around((beside) => {
      const barred = standsAgainst(state, ctx, one);
      if (barred !== null) return stopped(barred);
      if (yields(state, one)) return later("placing_goes_on");
      const placed = appendDocketEntry(publication, ready.value);
      return placed.ok ? isPlaced(state, ctx, one, placed.value.publishedAt, beside) : endedBy(one.place, placed);
    });
  };
  const taken = (at: Instant) => around((beside) => isPlaced(state, ctx, one, at, beside));
  const before = publicSince(state, one);
  if (before !== null) return taken(before);
  const how = await attempt();
  if (how.is === "placed") return how;
  // Asked again before anything is said of it: another run may have placed it.
  const since = publicSince(state, one);
  if (since !== null) return taken(since);
  if (how.is === "deletion_moved" && mustEnd) {
    // Its signer is told now what a stopped one would tell them later.
    state.transact(null, (tx) => accept(runIn(tx, sql`DELETE FROM ${UNDER_WAY} WHERE placing = ${placing}`)));
    return how;
  }
  if (how.is === "later" && !mustEnd) return how;
  const why = how.is === "deletion_moved" ? "entry_differs" : how.why;
  state.transact(null, (tx) => {
    stopIn(state, tx, placing, why);
    // Another run may have stopped it, and its file been dropped, while this one was carrying that.
    runIn(
      tx,
      sql`UPDATE ${UNDER_WAY} SET leaves = ${one.keeps.carried} WHERE placing = ${placing} AND stopped IS NOT NULL`,
    );
    return accept(true);
  });
  return stopped(why);
}

// ---- the call that signed it ----

/** A placing of this very text, asked with the same: under way, or in public. */
function sentBefore(state: State, digest: Sha256Hex, asked: string): Row | null {
  const [placed] = state.rows(sql`SELECT * FROM ${PLACED} WHERE sha256 = ${digest} AND asked_sha256 = ${asked}`);
  const [going] = state.rows(
    sql`SELECT * FROM ${UNDER_WAY} WHERE sha256 = ${digest} AND asked_sha256 = ${asked} AND stopped IS NULL`,
  );
  return placed ?? going ?? null;
}
type Placing = Promise<
  Outcome<C.Placed, "not_a_session" | "not_an_owner" | C.PlaceRefused | C.DeletionMoved, OffendingItems>
>;
async function place(
  state: State,
  ctx: CallContext,
  { asked, text, signature }: C.Signed<C.EntryAsked>,
  seen = "",
): Placing {
  if (!isSession(ctx)) return refuse("not_a_session");
  const digest = sha256(text);
  const askedDigest = digestOf(asked);
  const isListing = !isAtOnce(asked.place);
  const answered = async (row: Row, cleared: ClearedEntry | null): Placing => {
    const placing = String(row.placing) as C.PlacingId;
    const its = { placing, case: String(row.case_id) as Id<"CASE">, entry: Number(row.entry) };
    // However it ends, or is cut off, the consumers have what is left of it, what was put of another that it stopped, and
    // the cited passages that an order moves.
    const how = await finish(state, ctx, placing, { cleared, inParts: false, mustEnd: !isListing }).finally(() =>
      arm(state.given.scheduler),
    );
    if (how.is === "placed") return accept({ ...its, state: "placed", at: how.at });
    if (how.is === "stopped") return refuse(how.why);
    if (how.is === "deletion_moved") return refuse(how.is);
    return accept({ ...its, state: "going_on" });
  };

  const sent = sentBefore(state, digest, askedDigest);
  if (sent !== null) {
    const of = caseOf(state, String(sent.case_id));
    const refused = of === null ? "case_unknown" : ownerRefused(state, ctx, of.project);
    return refused === null ? answered(sent, null) : refuse(refused);
  }
  const prepared = await prepare(state, ctx, asked, (of) => dayIn(state, of, text));
  if (!prepared.ok) return prepared;
  if (prepared.value.text !== text) return refuse("entry_differs");
  const { publication } = state.given;
  const verified = await verifyDocketEntry(publication, ctx, { text, signature }, ctx.caller);
  if (!verified.ok) return refuse(endedBy(asked.place, verified).why);
  const cleared = clearEntry(publication, verified.value, "by_signer");
  if (!cleared.ok) return refuse(endedBy(asked.place, cleared).why);

  const begun = state.transact(ctx, (tx) => {
    const now = prepared.value.again();
    if (!now.ok) return now;
    if (now.value.text !== text) return refuse("entry_differs");
    const twice = sentBefore(state, digest, askedDigest);
    if (twice !== null) return accept(twice);
    const { entry, filing, document, drafted, answers, refers, cause, named, carried: copy, printed, asOf } = now.value;
    const placing: C.PlacingId = must(allocateId(tx, PLACING_ID, state.year(), null), "a placing's id");
    const at = laterThanAll(state, entry.case);
    const deletion = asked.place === "deletion" ? { asked, seen } : null;
    const keeps: Keeps = { answers, refers, cause, named, carried: copy, printed, asOf, deletion };
    const mark = drafted === null ? null : JSON.stringify(drafted);
    runIn(
      tx,
      sql`INSERT INTO ${UNDER_WAY} (placing, case_id, entry, place, filing, document, asked, asked_sha256, entry_text, sha256, signature, signer, drafted, at) VALUES (${placing}, ${entry.case}, ${entry.entry}, ${asked.place}, ${filing}, ${document}, ${JSON.stringify(keeps)}, ${askedDigest}, ${text}, ${digest}, ${signature}, ${ctx.caller}, ${mark}, ${at})`,
    );
    if (ctx.session !== null) addTo(tx, SESSION, { act: placing, session: ctx.session });
    keep(tx, NEXT_TURN, at);
    return accept(rowOf(state, placing) as Row);
  });
  return begun.ok ? answered(begun.value, cleared.value) : begun;
}
/** The instant of a signing: later than every other on that docket, by which they are ordered. */
function laterThanAll(state: State, of: Id<"CASE">): Instant {
  const [last] = state.rows(
    sql`SELECT max(at) AS at FROM (SELECT at FROM ${UNDER_WAY} WHERE case_id = ${of} UNION ALL SELECT signed_at AS at FROM ${PLACED} WHERE case_id = ${of})`,
  );
  const before = maybe(last?.at);
  const now = Date.parse(state.instant());
  return instantAt(before === null ? now : Math.max(now, Date.parse(before) + 1), "millisecond");
}

/** `place`, of what can't answer everything `place` can. */
const placeAs = place as unknown as <T, K extends string>(
  ...args: Parameters<typeof place>
) => Promise<Outcome<T, "not_a_session" | "not_an_owner" | C.PlaceRefused | K, OffendingItems>>;
export const placeEntryRun: Run<typeof C.placeEntry> = (state, ctx, signed) =>
  placeAs<C.Placed, never>(state, ctx, signed);
/** Places a withdrawal or an order, or a deletion as its owner was told of it (`seen`), which wait for nothing and stop
 *  whatever else is under way there. The same signed entry sent again is answered as it stands, before all else. */
export const placeAtOnce = (state: State, ctx: CallContext, signed: C.Signed<C.WithdrawalAsked | C.OrderAsked>) =>
  placeAs<C.PlacedAtOnce, never>(state, ctx, signed);
export const placeDeletion = (state: State, ctx: CallContext, signed: C.Signed<C.DeletionAsked>, seen: string) =>
  placeAs<C.PlacedAtOnce, C.DeletionMoved>(state, ctx, signed, seen);

// ---- the consumer ----

/** When what could not go further is tried again. */
const NEXT_TURN = "placing: next turn";
const WAITS = 10 * 60_000;
const BATCH = 20;
const isUnderWay = (state: State): boolean =>
  state.rows(sql`SELECT n FROM ${UNDER_WAY} WHERE stopped IS NULL OR upload IS NOT NULL OR leaves IS NOT NULL LIMIT 1`)
    .length > 0;

export const placingConsumer = (state: State): ConsumerSpec => {
  const next = (now: Instant): Instant | null => {
    if (!isUnderWay(state)) return null;
    const kept = state.kept(NEXT_TURN);
    return kept !== null && Date.parse(kept) > Date.parse(now) ? (kept as Instant) : now;
  };
  return {
    name: "docket-placing",
    phase: PHASE,
    wake: next,
    due: next,
    holdsItself: false,
    async run(ctx) {
      let hasMoved = false;
      const rows = state.rows(
        sql`SELECT placing FROM ${UNDER_WAY} WHERE stopped IS NULL ORDER BY place IN ('withdrawal', 'court_order', 'deletion') DESC, n LIMIT ${BATCH}`,
      );
      for (const { placing } of rows) {
        const how = await finish(state, ctx, String(placing) as C.PlacingId, {
          cleared: null,
          inParts: true,
          mustEnd: false,
        });
        hasMoved = hasMoved || how.is !== "later" || how.moved;
      }
      const dropped = state.rows(
        sql`SELECT placing, upload FROM ${UNDER_WAY} WHERE stopped IS NOT NULL AND upload IS NOT NULL ORDER BY n LIMIT ${BATCH}`,
      );
      for (const { placing, upload } of dropped) {
        const its = must(parseFileUpload(JSON.parse(String(upload))), "an upload that was kept");
        if (!(await abandonCarrying(state.given.publication, its)).ok) continue;
        state.transact(null, (tx) =>
          accept(runIn(tx, sql`UPDATE ${UNDER_WAY} SET upload = NULL WHERE placing = ${String(placing)}`)),
        );
        hasMoved = true;
      }
      // One that another placing under way carries too goes with that one.
      const left = state.rows(
        sql`SELECT DISTINCT leaves FROM ${UNDER_WAY} WHERE leaves IS NOT NULL AND upload IS NULL AND leaves NOT IN (SELECT json_extract(asked, '$.carried') FROM ${UNDER_WAY} WHERE stopped IS NULL AND json_extract(asked, '$.carried') IS NOT NULL) ORDER BY n LIMIT ${BATCH}`,
      );
      for (const { leaves } of left) {
        if (!(await dropCarried(state.given.publication, String(leaves) as Sha256Hex)).ok) continue;
        state.transact(null, (tx) =>
          accept(runIn(tx, sql`UPDATE ${UNDER_WAY} SET leaves = NULL WHERE leaves = ${String(leaves)}`)),
        );
        hasMoved = true;
      }
      const now = state.given.clock.now();
      const at = instantAt(hasMoved ? now : now + WAITS, "millisecond");
      state.transact(null, (tx) => accept(keep(tx, NEXT_TURN, at)));
      return { endedRows: hasMoved };
    },
  };
};

// ---- who signed what ----

// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export const placingsRun: Run<typeof C.placings> = async (state, ctx, { case: asked, after, limit }) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const of = caseOf(state, asked);
  if (of === null) return refuse("case_unknown");
  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  const goneAt = ({ place: its, entry }: Row) =>
    its === "deletion" ? destroyed(state, { case: of.case, entry: Number(entry) }) : null;
  const list = `placings\n${of.case}`;
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const going = state
    .rows(sql`SELECT *, at AS signed_at FROM ${UNDER_WAY} WHERE case_id = ${of.case}`)
    .filter(({ filing }) => filing === null || filingSeen(state, ctx, String(filing)) !== null)
    .map((row) => {
      const why = maybe(row.stopped) as Why | null;
      const stands: C.PlacingShown["stands"] =
        why === null ? { is: "going_on" } : { is: "stopped", why, at: row.stopped_at as Instant };
      return { row, stands };
    });
  const placed = state.rows(sql`SELECT * FROM ${PLACED} WHERE case_id = ${of.case}`).map((row) => {
    const stands = { is: "placed", at: row.at as Instant, destroyed: goneAt(row) } as const;
    return { row, stands };
  });
  const rows = [...going, ...placed]
    .map((one) => ({ ...one, n: Date.parse(String(one.row.signed_at)) }))
    .filter(({ n }) => n < from.value)
    .sort((a, b) => b.n - a.n);
  const page = rows.slice(0, limitOf(limit, DOCKET_PAGE_MAX));
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  const printedOf = (row: Row, is: string | null): C.PlacingShown["printed"] => {
    if (is !== "left_visible") return is === null ? null : { is: is as "none" | "covered" };
    const left = addressLeft(state, String(row.placing));
    return { is, reason: left !== null && sawOf(state, ctx, left.document) ? left.reason : null };
  };
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  const shownFiling = (filing: string | null) =>
    filing === null ? null : (filingSeen(state, ctx, filing)?.filing ?? null);
  const items = page.map(({ row, stands }): C.PlacingShown => {
    const drafted = maybe(row.drafted);
    // Until it is public a placing keeps them in `asked`, and one that stopped keeps nothing.
    const keeps = "asked" in row ? (JSON.parse(maybe(row.asked) ?? "{}") as Partial<Keeps>) : null;
    const cause = keeps === null ? row.cause : keeps.cause;
    return {
      placing: String(row.placing) as C.PlacingId,
      case: of.case,
      entry: Number(row.entry),
      place: row.place as Place,
      filing: shownFiling(maybe(row.filing)),
      drafted: drafted === null ? null : (JSON.parse(drafted) as DraftMark),
      printed: printedOf(row, keeps === null ? maybe(row.printed) : (keeps.printed?.is ?? null)),
      unlawful: typeof cause === "string" ? JSON.parse(cause) : (cause ?? null),
      by: String(row.signer) as Actor,
      signedAt: row.signed_at as Instant,
      stands,
    };
  });
  const last = page.at(-1);
  return accept({
    items,
    next: last === undefined || page.length === rows.length ? null : positionAt(state, list, last.n),
  });
};
