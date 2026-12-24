// A signed entry placed, by the call that signed it and by the consumer that goes on with it.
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
  allocateId,
  type FileUpload,
  parseFileUpload,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import { readCopy } from "@civicsmith/slice-content";
import { entryMoved, grantEnded, type Weighed, weigh } from "@civicsmith/slice-docket";
import {
  abandonCarrying,
  appendDocketEntry,
  beginCarrying,
  type ClearedEntry,
  carryFile,
  carryPart,
  clearEntry,
  dropCarried,
  type EntryCapture,
  filesOwed,
  finishCarrying,
  readyEntry,
  verifyDocketEntry,
} from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { aroundDeletion } from "./deleting.ts";
import { PLACING_ID } from "./ids.ts";
import { WHOLE_MAX } from "./order.ts";
import { dayIn, isAtOnce, isOfCounsel, prepare, refusedAs } from "./prepare.ts";
import { caseOf, isMade } from "./record.ts";
import { addTo, isSession, keep, maybe, ownerRefused, owns, PHASE, type Run, runIn, type State } from "./state.ts";
import { PLACED, SESSION, UNDER_WAY, VISIBLE_REASON } from "./tables.ts";
import {
  addressLeft,
  askedDigest,
  bodyOf,
  type Going,
  goingOf,
  type Keeps,
  type Place,
  placedRow,
  publicSince,
  rowOf,
  stopIn,
  type Why,
} from "./underway.ts";
import { accept, digestOf, must, refuse } from "./values.ts";
import { goesOut, publishedAs, type WeighAgain } from "./weighing.ts";

// ---- finishing one ----

/** Runs the commit of an entry, once all that is waited for is done; what `beside` writes lands with the entry's row. */
export type Around = <R>(
  commit: (beside: (tx: Transaction, placing: C.PlacingId) => void) => R,
) => Promise<R | Refused<C.DeletionMoved>>;
const PLAIN: Around = async (commit) => commit(() => undefined);

/** How a turn at a placing ended. One that is not done `later` is tried again; `moved` says that it got further. */
type Ended = { readonly is: "placed"; readonly at: Instant } | { readonly is: "deletion_moved" } | NotPlaced;
type NotPlaced =
  | { readonly is: "stopped"; readonly why: Why }
  | { readonly is: "later"; readonly why: Why; readonly moved: boolean }
  | { readonly is: "weigh_again"; readonly moved: boolean };
const later = (why: Why, moved = false): NotPlaced => ({ is: "later", why, moved });
const stopped = (why: Why): NotPlaced => ({ is: "stopped", why });

const captureOf = (one: Going): EntryCapture | null => {
  const body = bodyOf(one);
  return "captured" in body ? body.captured : null;
};
/** What a filing, or a document of the owner's own, is refused as while something keeps it back. Of an order brought by a
 *  filing its copy alone is judged. */
const barredAs = ({ filing, place }: Going) =>
  filing !== null && !isAtOnce(place) ? ("filing_barred" as const) : ("document_barred" as const);
/** What stands against a placing now that was judged as it was signed, or why it was stopped meanwhile: asked in the turn
 *  that acts on the answer. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
function standsAgainst(state: State, ctx: CallContext, one: Going, its: Weighed | null): Why | WeighAgain | null {
  const row = rowOf(state, one.placing);
  if (row === undefined) return "entry_stale";
  if (row.stopped !== null) return row.stopped as Why;
  const of = caseOf(state, one.case);
  if (of === null) return "case_unknown";
  if (!owns(state, one.signer, of.project)) return "not_an_owner";
  if (isOfCounsel(state, one.place, of.project)) return "counsel_matter";
  if (its === null) return null;
  const now = publishedAs(state, ctx, its, barredAs(one));
  if (!now.ok) return now.code;
  const { captured, file } = now.value;
  const signed = captureOf(one);
  // That an archive has a copy since makes nothing that was signed untrue.
  const isSame =
    digestOf(captured !== null && signed?.archived === null ? { ...captured, archived: null } : captured) ===
    digestOf(signed);
  return isSame && (file?.sha256 ?? null) === one.keeps.carried ? null : "entry_differs";
}
type Against = () => ReturnType<typeof standsAgainst>;
const refusedBy = (against: NonNullable<ReturnType<Against>>, moved = false): NotPlaced =>
  against === "weigh_again" ? { is: "weigh_again", moved } : stopped(against);
/** Whether what never waits is under way on the same docket: it goes first, and this one stops as its number is taken, or
 *  goes on where that one was refused. */
const yields = (state: State, one: Going): boolean =>
  !isAtOnce(one.place) &&
  state.rows(
    sql`SELECT n FROM ${UNDER_WAY} WHERE case_id = ${one.case} AND stopped IS NULL AND place IN ('withdrawal', 'court_order', 'deletion')`,
  ).length > 0;

const AGAIN: ReadonlySet<string> = new Set(["files_unavailable", "file_being_destroyed"]);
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
  "material_unlawful",
  "cause_unknown",
  "words_under_order",
  "signer_not_owner",
]);
/** What a refusal of the signature, the key or the clearing means for a placing. A code no contract here names is
 *  another package's trouble, and says nothing of the entry. */
function endedBy(place: Place, refused: { readonly code: string; readonly why?: unknown }) {
  const { code } = refused;
  if (code === "signature_refused" && refused.why === "not_judged") return later("signature_refused") as Judged;
  if (AGAIN.has(code)) return later(code as Why) as Judged;
  if (FINAL.has(code)) return stopped(refusedAs(place, refused as Parameters<typeof refusedAs>[1])) as Judged;
  if (code === "signature_refused" || code === "key_not_accepted" || code === "team_differs" || code === "case_unknown")
    return stopped(code) as Judged;
  return later(code as Why) as Judged;
}
type Judged = Exclude<NotPlaced, { is: "weigh_again" }>;

/** The parts of one file that a turn puts at most, so that a firing is bounded. */
const PARTS_A_TURN = 4;
/** Carries the copy an entry states, or as much of it as a turn may: `null` once it is held whole. What stands against it
 *  is asked before each part is put. */
async function carried(
  state: State,
  ctx: CallContext,
  one: Going,
  cleared: ClearedEntry,
  against: Against,
  inParts: boolean,
): Promise<NotPlaced | null> {
  const [owed] = filesOwed(cleared);
  if (owed === undefined) return null;
  const { publication, safety, contents } = state.given;
  const copy = captureOf(one)?.copy ?? null;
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
    const read = isMade(copy)
      ? await readCopy(contents, ctx, document, owed.sha256, range)
      : await readForUse(safety, ctx, document, owed.sha256, range);
    if (!read.ok) {
      if (read.code === "files_unavailable") return later(read.code, hasMoved);
      // It was made anew, or can't be any more: the entry is signed again over what there is now.
      if (read.code === "copy_unknown") return stopped("entry_differs");
      return stopped(read.code === "file_absent" ? "file_not_carried" : barredAs(one));
    }
    const stands = against();
    if (stands !== null) return refusedBy(stands, hasMoved);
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

/** Writes that an entry is public, with what follows of it here and with its filing, and answers since when. Whatever else
 *  was under way on that docket is stopped: its entry's number is taken. */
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
  const { docket } = state.given;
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
    if (one.filing !== null) {
      const did = one.place === "receipt" ? "received" : "placed";
      const session = isSigners ? ctx.session : null;
      const moved = { placing, did, entry: one.entry, by: one.signer, session } as const;
      must(entryMoved(docket, tx, one.filing, moved), "that a filing's entry is public");
    }
    if (one.place === "standing_withdrawn")
      grantEnded(docket, tx, one.case, { grant: Number(refers.grant), by: one.entry });
    for (const other of state.rows(
      sql`SELECT placing FROM ${UNDER_WAY} WHERE case_id = ${one.case} AND stopped IS NULL`,
    ))
      stopIn(state, tx, String(other.placing) as C.PlacingId, "entry_stale");
    beside(tx, placing);
    return accept(true);
  });
  return { is: "placed", at };
}

/** How often what changed while it was weighed is weighed again within one turn. */
const WEIGHED_MOST = 5;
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
): Promise<Exclude<Ended, { is: "weigh_again" }>> {
  const { publication, docket } = state.given;
  const row = rowOf(state, placing);
  if (row === undefined) {
    const placed = placedRow(state, placing);
    if (placed === undefined) throw new TypeError(`docket signing: ${placing} is not held`);
    return { is: "placed", at: placed.at as Instant };
  }
  if (row.stopped !== null) return { is: "stopped", why: row.stopped as Why };
  const one = goingOf(row);
  const { deletion, goes } = one.keeps;
  const inIts = deletion === null ? PLAIN : aroundDeletion(state, one.signer, deletion.asked, deletion.seen);
  const around = async (commit: Parameters<typeof inIts<Ended>>[0]): Promise<Ended> => {
    const ended = await inIts(commit);
    return "ok" in ended ? { is: "deletion_moved" } : ended;
  };

  const attempt = async (): Promise<Ended> => {
    // What was weighed holds for one call, so a later run weighs anew.
    const weighed = goes === null ? accept(null) : await weigh(docket, ctx, goes);
    if (!weighed.ok) return stopped(weighed.code);
    const against: Against = () => standsAgainst(state, ctx, one, weighed.value);
    const before = against();
    if (before !== null) return refusedBy(before);
    let clear = cleared;
    if (clear === null) {
      const verified = await verifyDocketEntry(publication, ctx, one.signed, one.signer);
      if (!verified.ok) return endedBy(one.place, verified);
      const now = clearEntry(publication, verified.value, "by_signer", factsOf(one));
      if (!now.ok) return endedBy(one.place, now);
      clear = now.value;
    }
    const upload = maybe(rowOf(state, placing)?.upload);
    const held = await carried(state, ctx, { ...one, upload }, clear, against, inParts);
    if (held !== null) return held;
    const ready = await readyEntry(publication, ctx, clear);
    if (!ready.ok) return endedBy(one.place, ready);
    return around((beside) => {
      const barred = against();
      if (barred !== null) return refusedBy(barred);
      if (yields(state, one)) return later("placing_goes_on");
      const placed = appendDocketEntry(publication, ready.value);
      return placed.ok ? isPlaced(state, ctx, one, placed.value.publishedAt, beside) : endedBy(one.place, placed);
    });
  };
  const taken = async (at: Instant) => {
    await around((beside) => isPlaced(state, ctx, one, at, beside));
    return { is: "placed", at } as const;
  };
  const before = publicSince(state, one);
  if (before !== null) return taken(before);
  let how = await attempt();
  for (let time = 1; how.is === "weigh_again" && time < WEIGHED_MOST; time++) how = await attempt();
  if (how.is === "placed") return how;
  // Asked again before anything is said of it: another run may have placed it.
  const since = publicSince(state, one);
  if (since !== null) return taken(since);
  if (how.is === "deletion_moved" && mustEnd) {
    // Its signer is told now what a stopped one would tell them later.
    state.transact(null, (tx) => accept(runIn(tx, sql`DELETE FROM ${UNDER_WAY} WHERE placing = ${placing}`)));
    return how;
  }
  const ended: Judged | { readonly is: "deletion_moved" } =
    how.is === "weigh_again" ? { is: "later", why: barredAs(one), moved: how.moved } : how;
  if (ended.is === "later" && !mustEnd) return ended;
  const why = ended.is === "deletion_moved" ? "entry_differs" : ended.why;
  state.transact(null, (tx) => {
    stopIn(state, tx, placing, why);
    // Another run may have stopped it, and its file been dropped, while this one was carrying that.
    runIn(
      tx,
      sql`UPDATE ${UNDER_WAY} SET leaves = ${one.keeps.carried} WHERE placing = ${placing} AND stopped IS NOT NULL`,
    );
    return accept(true);
  });
  return { is: "stopped", why };
}
/** What the entry's text doesn't say, for the published record to judge by. */
const factsOf = ({ document, keeps }: Pick<Going, "document"> & { readonly keeps: Pick<Keeps, "cause"> }) => ({
  brings: document,
  unlawful: keeps.cause ?? [],
});

// ---- the call that signed it ----

/** A placing of this very text, asked with the same: under way, or in public. Why an address was left visible is
 *  compared with what is held of it, and once that is expunged no more. */
function sentBefore(state: State, asked: C.EntryAsked, digest: Sha256Hex): Row | null {
  const printed =
    asked.place === "court_order" ? asked.printed : asked.place === "disclosure" ? asked.document?.printed : null;
  const why = printed?.is === "left_visible" ? state.words(printed.reason, "reason") : null;
  const its = askedDigest(asked);
  const rows = [
    sql`SELECT * FROM ${PLACED} WHERE sha256 = ${digest} AND asked_sha256 = ${its}`,
    sql`SELECT * FROM ${UNDER_WAY} WHERE sha256 = ${digest} AND asked_sha256 = ${its} AND stopped IS NULL`,
  ].flatMap((one) => state.rows(one));
  return rows.find(({ placing }) => (addressLeft(state, String(placing))?.reason ?? why) === why) ?? null;
}
type Placing = Promise<
  Outcome<C.Placed, "not_a_session" | "not_an_owner" | C.PlaceRefused | C.DeletionMoved, OffendingItems>
>;
async function place(state: State, ctx: CallContext, signed: C.Signed<C.EntryAsked>, seen = ""): Placing {
  const { asked } = signed;
  if (!isSession(ctx)) return refuse("not_a_session");
  const digest = sha256(signed.text);
  const mustEnd = isAtOnce(asked.place);
  const answered = async (row: Row, cleared: ClearedEntry | null): Placing => {
    const placing = String(row.placing) as C.PlacingId;
    const its = { placing, case: String(row.case_id) as Id<"CASE">, entry: Number(row.entry) };
    // However it ends, or is cut off, the consumers have what is left of it, what was put of another that it stopped, and
    // the cited passages that an order moves.
    const how = await finish(state, ctx, placing, { cleared, inParts: false, mustEnd }).finally(() =>
      arm(state.given.scheduler),
    );
    if (how.is === "placed") return accept({ ...its, state: "placed", at: how.at });
    if (how.is === "stopped") return refuse(how.why);
    if (how.is === "deletion_moved") return refuse(how.is);
    return accept({ ...its, state: "going_on" });
  };

  const asItStands = (sent: Row): Placing | Refused<"case_unknown" | "not_a_session" | "not_an_owner"> => {
    const of = caseOf(state, String(sent.case_id));
    const refused = of === null ? "case_unknown" : ownerRefused(state, ctx, of.project);
    return refused === null ? answered(sent, null) : refuse(refused);
  };
  const sent = sentBefore(state, asked, digest);
  if (sent !== null) return asItStands(sent);
  const begun = await begin(state, ctx, signed, digest, seen);
  if (begun.ok) return answered(begun.value.row, begun.value.cleared);
  // The same may have been sent twice at once, and the other been taken up while this one was judged, which refuses it.
  const since = sentBefore(state, asked, digest);
  return since === null ? begun : asItStands(since);
}
/** Judges what an owner signed, and takes it up as a placing under way, or answers the one that is of it already. */
async function begin(
  state: State,
  ctx: CallContext,
  { asked, text, signature }: C.Signed<C.EntryAsked>,
  digest: Sha256Hex,
  seen: string,
): Promise<
  Outcome<{ row: Row; cleared: ClearedEntry }, "not_a_session" | "not_an_owner" | C.PlaceRefused, OffendingItems>
> {
  const prepared = await prepare(state, ctx, asked, (of) => dayIn(state, of, text));
  if (!prepared.ok) return prepared;
  const { document, cause } = prepared.value;
  if (prepared.value.text !== text) return refuse("entry_differs");
  const { publication, docket } = state.given;
  const verified = await verifyDocketEntry(publication, ctx, { text, signature }, ctx.caller);
  if (!verified.ok) return refuse(endedBy(asked.place, verified).why);
  const facts = factsOf({ document, keeps: { cause } });
  const cleared = clearEntry(publication, verified.value, "by_signer", facts);
  if (!cleared.ok) return refuse(endedBy(asked.place, cleared).why);

  // Judged once more in the turn that writes, and before its transaction, since a fingerprint may have to be sealed.
  const now = prepared.value.again();
  if (!now.ok) return now;
  // What is judged of the entry apart from its text was cleared with it.
  if (now.value.text !== text || now.value.document !== document) return refuse("entry_differs");
  const { entry, filing, drafted, answers, refers, cause: unlawful, named, carried: copy, printed } = now.value;
  const begun = state.transact(ctx, (tx) => {
    const twice = sentBefore(state, asked, digest);
    if (twice !== null) return accept(twice);
    const placing: C.PlacingId = must(allocateId(tx, PLACING_ID, state.year(), null), "a placing's id");
    const at = laterThanAll(state, entry.case);
    const deletion = asked.place === "deletion" ? { asked, seen } : null;
    const keeps: Keeps = {
      answers,
      refers,
      cause: unlawful,
      named,
      carried: copy,
      printed,
      goes: goesOut(asked),
      deletion,
    };
    const mark = drafted === null ? null : JSON.stringify(drafted);
    runIn(
      tx,
      sql`INSERT INTO ${UNDER_WAY} (placing, case_id, entry, place, filing, document, keeps, asked_sha256, entry_text, sha256, signature, signer, drafted, at) VALUES (${placing}, ${entry.case}, ${entry.entry}, ${asked.place}, ${filing?.filing ?? null}, ${document}, ${JSON.stringify(keeps)}, ${askedDigest(asked)}, ${text}, ${digest}, ${signature}, ${ctx.caller}, ${mark}, ${at})`,
    );
    if (filing !== null) {
      const goesOn = entryMoved(docket, tx, filing.filing, { placing, did: "going_on", seen: filing.seen });
      if (!goesOn.ok) return refuse(goesOn.code === "filing_moved" ? "entry_differs" : goesOn.code);
    }
    if (ctx.session !== null) addTo(tx, SESSION, { act: placing, session: ctx.session });
    keep(tx, NEXT_TURN, at);
    return accept(rowOf(state, placing) as Row);
  });
  return begun.ok ? accept({ row: begun.value, cleared: cleared.value }) : begun;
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
export const withdrawEditionsRun: Run<typeof C.withdrawEditions> = (state, ctx, signed) =>
  placeAs<C.PlacedAtOnce, never>(state, ctx, signed);
export const enterCourtOrderRun: Run<typeof C.enterCourtOrder> = (state, ctx, signed) =>
  placeAs<C.PlacedAtOnce, never>(state, ctx, signed);
/** Places a deletion as its owner was told of it (`seen`). The same signed again is answered as it stands. */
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
  const change = (statement: Parameters<typeof runIn>[1]) => state.transact(null, (tx) => accept(runIn(tx, statement)));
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
        const turn = { cleared: null, inParts: true, mustEnd: false };
        const how = await finish(state, ctx, String(placing) as C.PlacingId, turn);
        hasMoved = hasMoved || how.is !== "later" || how.moved;
      }
      const dropped = state.rows(
        sql`SELECT placing, upload FROM ${UNDER_WAY} WHERE stopped IS NOT NULL AND upload IS NOT NULL ORDER BY n LIMIT ${BATCH}`,
      );
      for (const { placing, upload } of dropped) {
        const its = must(parseFileUpload(JSON.parse(String(upload))), "an upload that was kept");
        if (!(await abandonCarrying(state.given.publication, its)).ok) continue;
        change(sql`UPDATE ${UNDER_WAY} SET upload = NULL WHERE placing = ${String(placing)}`);
        hasMoved = true;
      }
      // One that another placing under way carries too goes with that one.
      const left = state.rows(
        sql`SELECT leaves FROM ${UNDER_WAY} WHERE leaves IS NOT NULL AND upload IS NULL AND leaves NOT IN (SELECT json_extract(keeps, '$.carried') FROM ${UNDER_WAY} WHERE stopped IS NULL AND json_extract(keeps, '$.carried') IS NOT NULL) GROUP BY leaves ORDER BY min(n) LIMIT ${BATCH}`,
      );
      for (const { leaves } of left) {
        if (!(await dropCarried(state.given.publication, String(leaves) as Sha256Hex)).ok) continue;
        change(sql`UPDATE ${UNDER_WAY} SET leaves = NULL WHERE leaves = ${String(leaves)}`);
        hasMoved = true;
      }
      const now = state.given.clock.now();
      const at = instantAt(hasMoved ? now : now + WAITS, "millisecond");
      state.transact(null, (tx) => accept(keep(tx, NEXT_TURN, at)));
      return { endedRows: hasMoved };
    },
  };
};
