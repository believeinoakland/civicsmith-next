// What others can check a capture by: what is owed over each, asked for after the capture's own commit; what was
// brought; and why no archive is asked. Which arrivals a capture had is `kernel/provenance`'s to say, read each time.

import {
  type ArchiveSaveChoice,
  forgetIndexRows,
  type HostHeld,
  keepBrowser,
  keepIndexRows,
  type PublicAddress,
} from "@civicsmith/intake-fetch";
import { armMemberSignIns, forgetPlacesOf, keepDocumentPlace } from "@civicsmith/intake-member-sign-ins";
import type { NotASession } from "@civicsmith/kernel-authority";
import {
  type Accepted,
  type Id,
  type Instant,
  instantAt,
  type Outcome,
  parseSha256,
  type Refused,
  type Sha256Hex,
  sha256,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type CaptureUnseen, isTeamsCopy, type Receipt, receiptsOf } from "@civicsmith/kernel-provenance";
import { arm, type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  acquireClaim,
  joinTransaction,
  type Row,
  releaseClaim,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type {
  ArchiveCopyHeld,
  ArrivalStamped,
  ArrivalStated,
  Asked,
  AttestationAttempt,
  AttestationFailed,
  AttestationPaced,
  Attestations,
  AttestFailure,
  Attesting,
  CameThrough,
  NotArchivable,
  TeamReceipt,
  TeamSignature,
  TeamsOwnCopy,
  TimestampHeld,
  TokenUnknown,
} from "../contract.ts";
import { type Asking, askArchiveSave, askTimestamp } from "./asking.ts";
import { nextAsking } from "./numbers.ts";
import { accept, must, refuse } from "./outcome.ts";
import {
  answerSave,
  askedByMember,
  isChosen,
  isOwed,
  leaveCut,
  oweSavesPaced,
  savable,
  savesHeld,
  savesOf,
  whyNoSave,
} from "./saves.ts";
import { endSavesOfSetting } from "./saving.ts";
import { keySet, RECEIPT_KIND, signed } from "./signing.ts";
import { AttestationsState, ownSession, runIn } from "./state.ts";
import { ATTESTATION, TEAM_RECEIPT, WANTED } from "./tables.ts";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/** How long after each failed asking the next is made; after the last there is none. */
const RETRIES = [HOUR, 24 * HOUR];
/** How many askings one run makes. */
const BATCH = 10;
/** How long one asking is held for the run making it: longer than every service may take to answer. */
const CLAIM_MS = 10 * MINUTE;
/** The least the consumer waits before it asks again for what was not asked. */
const REST_MS = MINUTE;

/** What is wanted. A timestamp is one of three, each wanted for itself: over the coming in of material a person gave;
 *  at the end of that day; and over any other arrival, or by a member's own later act. */
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
type Stamp = "given_timestamp" | "day_end_timestamp" | "timestamp";
type Kind = Stamp | "archive_save";

/** What an asking of each kind is kept as. */
const ASKED_AS = {
  given_timestamp: "timestamp",
  day_end_timestamp: "timestamp",
  timestamp: "timestamp",
  archive_save: "archive_save",
} as const satisfies Record<Kind, AttestationAttempt["kind"]>;

const DAY = 24 * HOUR;
/** The hour after a day has ended at which its timestamps are asked for: one for every team and every file. */
const DAY_END_MS = 3 * HOUR;

/** When the timestamp of a day's end is asked for: at that hour after the day of the last arrival given, and after
 *  now. */
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
function dayEndAfter(arrived: number, now: number): number {
  const due = (Math.floor(arrived / DAY) + 1) * DAY + DAY_END_MS;
  return due > now ? due : due + Math.ceil((now - due + 1) / DAY) * DAY;
}

// ---- a capture's arrivals ----

/** The containers a file was cut from, nearest first, by the chain its receipt carries: every hop after the file's own
 *  asserts the bytes of the container it is of, but one that was removed or that the caller may not see. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
function containersOf(receipts: readonly Receipt[]): readonly Sha256Hex[] {
  const found = new Set<Sha256Hex>();
  for (const { route, capture, hops } of receipts)
    if (route === "unpacked")
      for (const { asserts } of hops)
        if (asserts.sha256 !== null && asserts.sha256 !== capture) found.add(asserts.sha256);
  return [...found];
}

// ---- what is owed ----

/** The documents a capture's receipts are at. Everything kept here is kept by document, and read by those whose receipts
 *  the caller may see, so that nothing tells of another home of the same bytes. */
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
const documentsOf = (receipts: readonly Receipt[]): string =>
  JSON.stringify([...new Set(receipts.map(({ document }) => document))]);

/** The row of a timestamp wanted at a document. */
const wantedRow = (state: AttestationsState, capture: Sha256Hex, kind: Stamp, document: string): Row | null =>
  state.row(sql`SELECT * FROM ${WANTED} WHERE capture = ${capture} AND kind = ${kind} AND document = ${document}`);

/** Whether a timestamp is owed at any document of the receipts given. */
const isStampOwed = (
  state: AttestationsState,
  capture: Sha256Hex,
  kind: Stamp,
  receipts: readonly Receipt[],
): boolean =>
  state.row(
    sql`SELECT 1 AS owed FROM ${WANTED} WHERE capture = ${capture} AND kind = ${kind} AND state = 'owed' AND document IN (SELECT value FROM json_each(${documentsOf(receipts)})) LIMIT 1`,
  ) !== null;

/** Owes a timestamp of a capture at a document, unless one is held there. */
function owe(
  state: AttestationsState,
  tx: Transaction,
  capture: Sha256Hex,
  document: string,
  kind: Stamp,
  asked: Asked = "at_capture",
  due: number = state.now(),
  /** From when it is counted as waiting. */
  now: number = state.now(),
): void {
  runIn(
    tx,
    sql`INSERT INTO ${WANTED} (capture, kind, document, arrival, because, asked, state, since, due, tries, ended) VALUES (${capture}, ${kind}, ${document}, '', 'always', ${asked}, 'owed', ${now}, ${due}, 0, NULL) ON CONFLICT (capture, kind, document, arrival) DO UPDATE SET asked = CASE WHEN state = 'owed' THEN asked ELSE excluded.asked END, since = CASE WHEN state = 'owed' THEN since ELSE excluded.since END, due = CASE WHEN state = 'owed' AND ${asked} = 'day_end' THEN MAX(due, excluded.due) WHEN state = 'owed' AND ${asked} = 'at_capture' THEN due ELSE excluded.due END, tries = CASE WHEN state = 'owed' THEN tries ELSE 0 END, state = 'owed' WHERE state <> 'held'`,
  );
}

// canon:yx50q3 — A timestamp is requested only over bytes the system took in, as its own receipt shows, or made itself
// canon:9s2frx — The team signs its own receipt for an archive-sourced capture
// canon:rmtktn — The consequences of a change are written before the record of the change
export function oweAttestations(
  attesting: Attesting,
  tx: Transaction,
  ctx: CallContext,
  capture: Sha256Hex,
  document: Id<string>,
  archiveSave: ArchiveSaveChoice,
  stated: ArrivalStated,
): void {
  const state = AttestationsState.of(attesting);
  const own = joinTransaction(tx, state.store);
  const receipts = receiptsOf(state.provenance, ctx, capture).filter((receipt) => receipt.document === document);
  const arrival = receipts.at(-1);
  if (arrival === undefined) throw new TypeError("attestations: they are owed only over a capture with a receipt");
  const locator = arrival.hops[0]?.asserts.locator;
  if (locator?.locator === "address" && arrival.fetched && arrival.route !== "unpacked")
    keepIndexRows(state.fetching, tx, document, locator.address);
  const { route, fetch } = arrival;
  const through = { route, member: fetch?.onBehalfOf ?? null, signedIn: (fetch?.signedInAs ?? null) !== null };
  keepArrivalPlace(attesting, tx, document, through, stated.place);
  if (arrival.route === "unpacked") return;
  if (stated.givenByPerson) {
    // One over an arrival no person gave shows as much, and more may be shown of it.
    const wanted = wantedRow(state, capture, "timestamp", document)?.state;
    if (wanted !== "owed" && wanted !== "held") owe(state, own, capture, document, "given_timestamp", "at_capture");
    const due = dayEndAfter(Date.parse(arrival.at), state.now());
    // Those of one day wait alike, whenever each came in, so that only their digests order them.
    owe(state, own, capture, document, "day_end_timestamp", "day_end", due, due);
  } else {
    // One a member asked for by themselves before this shows less than one asked for from now on, where a person gave it
    // too.
    if (wantedRow(state, capture, "given_timestamp", document) !== null && !stampedForNoPerson(own, capture, document))
      runIn(
        own,
        sql`UPDATE ${WANTED} SET state = 'left' WHERE capture = ${capture} AND kind = 'timestamp' AND document = ${document} AND state = 'held'`,
      );
    owe(state, own, capture, document, "timestamp");
  }
  if (arrival.route === "archive" && arrival.fetch !== null)
    runIn(
      own,
      sql`INSERT INTO ${TEAM_RECEIPT} (capture, document, fetched_at, fetched_from) VALUES (${capture}, ${document}, ${arrival.at}, ${arrival.fetch.retrievedFrom}) ON CONFLICT DO NOTHING`,
    );
  answerSave(state, own, capture, receipts, archiveSave);
}

/** Whether a timestamp is held over an arrival no person gave. */
const stampedForNoPerson = (tx: Transaction, capture: Sha256Hex, document: string): boolean =>
  runIn(
    tx,
    sql`SELECT 1 AS held FROM ${ATTESTATION} WHERE capture = ${capture} AND document = ${document} AND token_digest IS NOT NULL AND arrival = 'not_given' LIMIT 1`,
  ).length > 0;

// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export function keepArrivalPlace(
  attesting: Attesting,
  tx: Transaction,
  document: Id<string>,
  { route, member, signedIn }: CameThrough,
  place: ArrivalStated["place"],
): void {
  if (member === null || !signedIn) return;
  const { signIns } = AttestationsState.of(attesting);
  if (place !== null) return keepDocumentPlace(signIns, tx, document, { member, place });
  if (route === "direct" || route === "with_page")
    throw new TypeError("attestations: a capture fetched signed in states the place it was signed in at");
}

export async function armAttestations(attesting: Attesting): Promise<Instant | null> {
  const { scheduler, signIns } = AttestationsState.of(attesting);
  await armMemberSignIns(signIns);
  // It answers what the alarm is set for once both have been weighed.
  return arm(scheduler);
}

// ---- what was brought ----

const textOrNull = (value: Row[string] | undefined): string | null =>
  value === null || value === undefined ? null : String(value);

function attemptOf(row: Row): AttestationAttempt {
  const shared = {
    kind: String(row.kind) as AttestationAttempt["kind"],
    service: String(row.service),
    asked: String(row.asked) as Asked,
    at: String(row.at) as Instant,
  };
  const why = textOrNull(row.why);
  if (why !== null) return { ...shared, outcome: "failed", why: why as AttestFailure };
  if (shared.kind === "timestamp")
    return {
      ...shared,
      kind: "timestamp",
      outcome: "held",
      states: textOrNull(row.states) as Instant | null,
      token: String(row.token_digest) as Sha256Hex,
      arrival: textOrNull(row.arrival) as ArrivalStamped | null,
    };
  return { ...shared, kind: "archive_save", outcome: "held", copy: String(row.copy) };
}

const attemptsOf = (
  state: AttestationsState,
  capture: Sha256Hex,
  receipts: readonly Receipt[],
): readonly AttestationAttempt[] =>
  state
    .rows(
      sql`SELECT kind, service, why, states, token_digest, copy, asked, arrival, at FROM ${ATTESTATION} WHERE capture = ${capture} AND document IN (SELECT value FROM json_each(${documentsOf(receipts)})) ORDER BY attestation`,
    )
    .map(attemptOf);

const holds = (attempts: readonly AttestationAttempt[], kind: AttestationAttempt["kind"]): boolean =>
  attempts.some((attempt) => attempt.kind === kind && attempt.outcome === "held");

/** Whether a timestamp is held that is not one of a day's end, which stands in for no other. */
const holdsStamp = (attempts: readonly AttestationAttempt[]): boolean =>
  attempts.some(({ kind, outcome, asked }) => kind === "timestamp" && outcome === "held" && asked !== "day_end");

/** Whether a capture, by its receipts and what was asked over it, holds every attestation it could be given: one that
 *  came from no address, by any arrival, has nothing an archive could hold a copy of. */
// canon:yevgcz — Co-attestation
const coAttested = (receipts: readonly Receipt[], attempts: readonly AttestationAttempt[]): boolean =>
  holds(attempts, "timestamp") &&
  (holds(attempts, "archive_save") ||
    !receipts.some(({ hops }) => hops.some(({ asserts }) => asserts.locator.locator === "address")));

export const attestationsOf = (
  attesting: Attesting,
  ctx: CallContext,
  capture: Sha256Hex,
): Outcome<Attestations, CaptureUnseen> => standingOf(AttestationsState.of(attesting), ctx, capture);

// canon:a91wgz — Document
export async function captureAttestationsRun(
  state: AttestationsState,
  ctx: CallContext,
  given: string,
): Promise<Outcome<Attestations, CaptureUnseen>> {
  const capture = parseSha256(given);
  return capture.ok ? standingOf(state, ctx, capture.value) : refuse("capture_unseen");
}

// canon:jnt858 — A co-attested Grade B is sufficient to publish
function standingOf(
  state: AttestationsState,
  ctx: CallContext,
  capture: Sha256Hex,
): Outcome<Attestations, CaptureUnseen> {
  const receipts = receiptsOf(state.provenance, ctx, capture);
  if (receipts.length === 0) return refuse("capture_unseen");
  const attempts = attemptsOf(state, capture, receipts);
  const signatures = state.rows(
    sql`SELECT * FROM ${TEAM_RECEIPT} WHERE capture = ${capture} AND document IN (SELECT value FROM json_each(${documentsOf(receipts)})) ORDER BY fetched_at`,
  );
  const carried = containersOf(receipts).flatMap((container) => {
    const its = receiptsOf(state.provenance, ctx, container);
    if (its.length === 0) return [];
    const held = attemptsOf(state, container, its);
    return [{ container, attempts: held, coAttested: coAttested(its, held) }];
  });
  const saves = savesOf(state, capture, receipts);
  return accept({
    attempts,
    owed: [
      ...((["timestamp", "given_timestamp"] as const).some((kind) => isStampOwed(state, capture, kind, receipts))
        ? (["timestamp"] as const)
        : []),
      ...(isStampOwed(state, capture, "day_end_timestamp", receipts) ? (["day_end_timestamp"] as const) : []),
      ...(saves.some(isOwed) ? (["archive_save"] as const) : []),
      ...(signatures.some((row) => row.signature === null) ? (["signed_receipt"] as const) : []),
    ],
    ...whyNoSave(receipts, saves, holds(attempts, "archive_save")),
    coAttested: coAttested(receipts, attempts) || carried.some((container) => container.coAttested),
    signedReceipts: signatures
      .filter((row) => row.signature !== null)
      .map(
        (row): TeamSignature => ({
          statement: String(row.statement),
          signature: String(row.signature),
          publicKey: String(row.public_key),
        }),
      ),
    carried,
  });
}

export function timestampToken(
  attesting: Attesting,
  ctx: CallContext,
  capture: Sha256Hex,
  token: Sha256Hex,
): Outcome<Uint8Array, CaptureUnseen | TokenUnknown> {
  const state = AttestationsState.of(attesting);
  const receipts = receiptsOf(state.provenance, ctx, capture);
  if (receipts.length === 0) return refuse("capture_unseen");
  const row = state.row(
    sql`SELECT token FROM ${ATTESTATION} WHERE capture = ${capture} AND token_digest = ${token} AND document IN (SELECT value FROM json_each(${documentsOf(receipts)})) LIMIT 1`,
  );
  if (row === null) return refuse("token_unknown");
  return accept(new Uint8Array(row.token as Uint8Array));
}

// ---- asking ----

type Brought = TimestampHeld | ArchiveCopyHeld | AttestationFailed | AttestationPaced;

/** What became of an asking whose document was expunged, or whose address was cut back, before its answer came. */
type Gone = { readonly outcome: "gone" };

/** Whose asking it is: the consumer's, for what is owed, or a member's now. `ctx` is the call's. */
type For = {
  readonly asked: Asked;
  readonly actor: Actor | null;
  readonly document: string;
  readonly ctx: CallContext;
  /** Whether a member asks for a timestamp of their own accord, for no arrival. */
  readonly ownAct?: boolean;
};

type GivenRow = {
  readonly states: Instant | null;
  readonly token: Uint8Array | null;
  readonly copy: string | null;
};

const isWanted = (state: AttestationsState, capture: Sha256Hex, kind: Kind, document: string): boolean =>
  state.row(
    sql`SELECT 1 AS wanted FROM ${WANTED} WHERE capture = ${capture} AND kind = ${kind} AND document = ${document} LIMIT 1`,
  ) !== null;

/** Whether a capture is still what it was when it was asked for: wanted and received at the same document. An expunging
 *  meanwhile took both, and nothing of the capture is written back. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const stillThere = (state: AttestationsState, capture: Sha256Hex, kind: Kind, { ctx, document }: For): boolean =>
  isWanted(state, capture, kind, document) &&
  receiptsOf(state.provenance, ctx, capture).some((receipt) => receipt.document === document);

/** Whether an archive's copy is still of an address an arrival at the document has: one cut back meanwhile took every
 *  copy that names it, and none is written back. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
const stillWhole = (
  state: AttestationsState,
  capture: Sha256Hex,
  address: PublicAddress,
  { ctx, document }: For,
): boolean =>
  receiptsOf(state.provenance, ctx, capture).some(
    (receipt) => receipt.document === document && savable(receipt) === address,
  );

/** Whose coming in a timestamp asked for now is for, by what it was owed for: a later try keeps that. */
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
function arrivalOf(state: AttestationsState, capture: Sha256Hex, kind: Kind, whose: For): ArrivalStamped | null {
  if (kind === "given_timestamp") return "given";
  if (kind !== "timestamp" || whose.ownAct === true) return null;
  return wantedRow(state, capture, kind, whose.document)?.asked === "at_capture" ? "not_given" : null;
}

/** Keeps every asking a call made and, where one brought what was wanted, that it is held. Answers the last. */
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
// canon:18rb1g — The marker that says a piece of work is complete is written last
function keepAskings(
  state: AttestationsState,
  capture: Sha256Hex,
  kind: Kind,
  whose: For,
  got: Asking<{ readonly service: string; readonly at: Instant } & GivenRow>,
): Brought | Gone {
  const { given, failures, until } = got;
  const { asked, actor, document } = whose;
  if (!stillThere(state, capture, kind, whose)) return { outcome: "gone" };
  const askedAs = ASKED_AS[kind];
  if (given === null && failures.length === 0)
    return { kind: askedAs, outcome: "paced", until: until ?? state.instant() };
  const arrival = askedAs === "timestamp" ? arrivalOf(state, capture, kind, whose) : null;
  const last = state.write(actor, (tx) => {
    const add = (service: string, at: Instant, why: AttestFailure | null, held: GivenRow | null): Row | undefined =>
      runIn(
        tx,
        sql`INSERT INTO ${ATTESTATION} (attestation, capture, document, kind, service, why, states, token_digest, token, copy, asked, arrival, at) VALUES (${nextAsking(tx)}, ${capture}, ${document}, ${askedAs}, ${service}, ${why}, ${held?.states ?? null}, ${held?.token ? sha256(held.token) : null}, ${held?.token ?? null}, ${held?.copy ?? null}, ${asked}, ${arrival}, ${at}) RETURNING *`,
      )[0];
    let row: Row | undefined;
    for (const failure of failures) row = add(failure.service, failure.at, failure.why, null);
    if (given !== null) {
      row = add(given.service, given.at, null, given);
      if (kind === "archive_save") savesHeld(tx, capture, document);
      else
        runIn(
          tx,
          sql`UPDATE ${WANTED} SET state = 'held' WHERE capture = ${capture} AND document = ${document} AND (kind = ${kind} OR (${kind} = 'timestamp' AND kind = 'given_timestamp'))`,
        );
    }
    return row;
  });
  if (last === undefined) throw new TypeError("attestations: an asking was not kept");
  return attemptOf(last);
}

/** Asks for one attestation of a capture, where a row says it is wanted, and keeps what came. Where another run or
 *  call is asking for the same it asks nothing, and answers when that one's claim ends. `unless` says, once the claim is
 *  taken, that there is nothing left to ask for. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
async function attest(
  state: AttestationsState,
  capture: Sha256Hex,
  kind: Kind,
  address: PublicAddress | null,
  whose: For,
  unless: () => boolean = () => false,
): Promise<Brought | Gone> {
  const claim = acquireClaim(state.store, `attest:${kind}:${capture}:${whose.document}`, whose.ctx.caller, CLAIM_MS);
  if (!claim.ok) {
    if (claim.code !== "claim_held")
      throw new TypeError(`attestations: an asking could not be claimed (${claim.code})`);
    return { kind: ASKED_AS[kind], outcome: "paced", until: claim.until ?? state.instant() };
  }
  try {
    if (!isWanted(state, capture, kind, whose.document) || unless()) return { outcome: "gone" };
    if (ASKED_AS[kind] === "timestamp" || address === null) {
      const got = await askTimestamp(state, capture);
      const given = got.given === null ? null : { ...got.given, copy: null };
      return keepAskings(state, capture, kind, whose, { ...got, given });
    }
    const got = await askArchiveSave(state, address);
    // A failure names no address, and is kept as every asking is.
    const isFailure = got.given === null && got.failures.length > 0;
    if (!isFailure && !stillWhole(state, capture, address, whose)) return { outcome: "gone" };
    const given = got.given === null ? null : { ...got.given, states: null, token: null };
    return keepAskings(state, capture, kind, whose, { ...got, given });
  } finally {
    releaseClaim(state.store, claim.value);
  }
}

/** Signs the receipts of a capture's archive copies that no key has signed yet, as far as one is set. */
// canon:9s2frx — The team signs its own receipt for an archive-sourced capture
async function signReceipts(state: AttestationsState, rows: readonly Row[]): Promise<boolean> {
  let any = false;
  for (const row of rows) {
    const stated: TeamReceipt = {
      kind: RECEIPT_KIND,
      fetchedAt: String(row.fetched_at) as Instant,
      fetchedFrom: String(row.fetched_from),
      sha256: String(row.capture) as Sha256Hex,
    };
    const made = await signed(state, stated);
    if (!made.ok) return any;
    const { statement, signature, publicKey } = made.value;
    state.put(
      sql`UPDATE ${TEAM_RECEIPT} SET statement = ${statement}, signature = ${signature}, public_key = ${publicKey} WHERE capture = ${stated.sha256} AND document = ${row.document ?? null} AND fetched_at = ${stated.fetchedAt} AND fetched_from = ${stated.fetchedFrom} AND signature IS NULL`,
    );
    any = true;
  }
  return any;
}

// ---- a member's own asking ----

/** The document at which one more asking over a capture is kept: that of its latest receipt, but none where the capture is
 *  the team's own copy of a letter; `null` where it is that at each. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
const homeOf = ({ provenance }: AttestationsState, receipts: readonly Receipt[]): string | null =>
  receipts.findLast(({ document, capture }) => !isTeamsCopy(provenance, document, capture))?.document ?? null;

/** A digest from outside whose receipts the caller may see. */
function seen(
  state: AttestationsState,
  ctx: CallContext,
  given: string,
): Outcome<{ readonly capture: Sha256Hex; readonly receipts: readonly Receipt[] }, CaptureUnseen> {
  const capture = parseSha256(given);
  const receipts = capture.ok ? receiptsOf(state.provenance, ctx, capture.value) : [];
  return capture.ok && receipts.length > 0 ? accept({ capture: capture.value, receipts }) : refuse("capture_unseen");
}

/** Keeps that a member asks for a timestamp, which every asking needs a row to be for. */
const stampAskedFor = (state: AttestationsState, capture: Sha256Hex, document: string, by: Actor): void =>
  state.put(
    sql`INSERT INTO ${WANTED} (capture, kind, document, arrival, because, asked, state, since, due, tries, ended) VALUES (${capture}, 'timestamp', ${document}, '', 'always', 'later', 'left', ${state.now()}, 0, 0, NULL) ON CONFLICT DO NOTHING`,
    by,
  );

/** A timestamp wanted and not asked for is owed, for the consumer to ask for then. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
async function oweWhenPaced(
  state: AttestationsState,
  capture: Sha256Hex,
  document: string,
  brought: Brought | Gone,
  { actor, ownAct }: Pick<For, "actor" | "ownAct">,
  kind: Stamp,
): Promise<void> {
  if (brought.outcome !== "paced") return;
  const wanted = wantedRow(state, capture, kind, document);
  // One left after its last try is owed again for the arrival it was for, which this word alone says of a timestamp.
  // canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
  const isForArrival =
    kind === "timestamp" && ownAct !== true && wanted?.state === "left" && wanted.asked === "at_capture";
  const due = Date.parse(brought.until);
  state.write(actor, (tx) => owe(state, tx, capture, document, kind, isForArrival ? "at_capture" : "later", due));
  await arm(state.scheduler);
}

// canon:erg9nx — Get a trusted timestamp or co-attest a capture
export async function requestTimestampRun(
  state: AttestationsState,
  ctx: CallContext,
  given: string,
): Promise<Outcome<TimestampHeld | AttestationFailed | AttestationPaced, CaptureUnseen | TeamsOwnCopy>> {
  const found = seen(state, ctx, given);
  if (!found.ok) return found;
  const { capture, receipts } = found.value;
  const document = homeOf(state, receipts);
  if (document === null) return refuse("teams_own_copy");
  keepBrowser(state.fetching, ctx);
  stampAskedFor(state, capture, document, ctx.caller);
  const whose: For = { asked: "later", actor: ctx.caller, document, ctx, ownAct: true };
  const brought = await attest(state, capture, "timestamp", null, whose);
  if (brought.outcome === "gone") return refuse("capture_unseen");
  await oweWhenPaced(state, capture, document, brought, whose, "timestamp");
  return accept(brought as TimestampHeld | AttestationFailed | AttestationPaced);
}

// canon:a91wgz — Document
export async function requestArchiveSaveRun(
  state: AttestationsState,
  ctx: CallContext,
  given: string,
): Promise<Outcome<ArchiveCopyHeld | AttestationFailed | AttestationPaced, CaptureUnseen | NotArchivable>> {
  for (;;) {
    const found = seen(state, ctx, given);
    if (!found.ok) return found;
    const { capture, receipts } = found.value;
    const latest = receipts.findLast((receipt) => savable(receipt) !== null);
    const address = latest === undefined ? null : savable(latest);
    if (latest === undefined || address === null) return refuse("not_archivable");
    const { document } = latest;
    keepBrowser(state.fetching, ctx);
    const there = receipts.filter((receipt) => receipt.document === document);
    askedByMember(state, capture, there, address, ctx.caller);
    const whose: For = { asked: "later", actor: ctx.caller, document, ctx };
    const brought = await attest(state, capture, "archive_save", address, whose);
    // The address went while the archive was asked: that of another arrival, which may be at another home, is asked for.
    if (brought.outcome === "gone") continue;
    if (brought.outcome === "paced") {
      const paced = savesOf(state, capture, there).filter((save) => save.address === address);
      oweSavesPaced(state, capture, paced, Date.parse(brought.until), ctx.caller);
      await arm(state.scheduler);
    }
    return accept(brought as ArchiveCopyHeld | AttestationFailed | AttestationPaced);
  }
}

// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
export async function oweDayEndTimestamp(
  attesting: Attesting,
  ctx: CallContext,
  given: Sha256Hex,
): Promise<Outcome<{ readonly due: Instant | null }, NotASession | CaptureUnseen>> {
  const state = AttestationsState.of(attesting);
  if (!ownSession(state, ctx)) return refuse("not_a_session");
  const found = seen(state, ctx, given);
  if (!found.ok) return found;
  const { capture, receipts } = found.value;
  const document = homeOf(state, receipts);
  if (document === null) return accept({ due: null });
  const kind = "day_end_timestamp";
  if (wantedRow(state, capture, kind, document)?.state !== "held") {
    const last = Math.max(...receipts.filter((one) => one.document === document).map(({ at }) => Date.parse(at)));
    const due = dayEndAfter(last, state.now());
    state.write(ctx.caller, (tx) => owe(state, tx, capture, document, kind, "day_end", due, due));
    await arm(state.scheduler);
  }
  const wanted = wantedRow(state, capture, kind, document);
  return accept({ due: wanted?.state === "owed" ? instantAt(Number(wanted.due), "millisecond") : null });
}

// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export async function retryAttestations(
  attesting: Attesting,
  ctx: CallContext,
  capture: Sha256Hex,
): Promise<Outcome<Attestations, NotASession | CaptureUnseen>> {
  const state = AttestationsState.of(attesting);
  if (!ownSession(state, ctx)) return refuse("not_a_session");
  const found = seen(state, ctx, capture);
  if (!found.ok) return found;
  // A cut file's containers stand for it, unless it also came by itself, or none is left that the call may see.
  const containers = containersOf(found.value.receipts).filter(
    (one) => receiptsOf(state.provenance, ctx, one).length > 0,
  );
  const alone = containers.length === 0 || found.value.receipts.some(({ route }) => route !== "unpacked");
  for (const one of [...(alone ? [capture] : []), ...containers]) {
    const receipts = receiptsOf(state.provenance, ctx, one);
    const document = homeOf(state, receipts);
    if (document === null) continue;
    const whose: For = { asked: "later", actor: ctx.caller, document, ctx };
    // Another call may have brought it since this one began.
    // One owed over an arrival no person gave is wanted though a person's is held.
    const wants = (): string | undefined => wantedRow(state, one, "timestamp", document)?.state as string | undefined;
    const stamped = (): boolean => holdsStamp(attemptsOf(state, one, receipts)) && (wants() ?? "held") === "held";
    const saved = (): boolean => holds(attemptsOf(state, one, receipts), "archive_save");
    if (!stamped()) {
      // What was owed for a person's coming in stays that: a try of it, however late, is never shown for theirs.
      const given =
        wantedRow(state, one, "timestamp", document) === null &&
        wantedRow(state, one, "given_timestamp", document) !== null;
      const kind = given ? "given_timestamp" : "timestamp";
      if (!given) stampAskedFor(state, one, document, ctx.caller);
      const brought = await attest(state, one, kind, null, whose, stamped);
      await oweWhenPaced(state, one, document, brought, whose, kind);
    }
    while (!saved()) {
      // Read again after one whose address went while the archive was asked.
      const chosen = savesOf(state, one, receiptsOf(state.provenance, ctx, one)).filter(
        (save) => save.address !== null && isChosen(state, save),
      );
      const from = chosen.at(-1);
      if (from === undefined) break;
      const saving: For = { ...whose, document: from.document };
      const brought = await attest(state, one, "archive_save", from.address, saving, saved);
      if (brought.outcome === "paced") {
        const paced = chosen.filter(({ document, address }) => document === from.document && address === from.address);
        oweSavesPaced(state, one, paced, Date.parse(brought.until), ctx.caller);
      }
      if (brought.outcome !== "gone") break;
    }
    await signReceipts(
      state,
      state.rows(
        sql`SELECT * FROM ${TEAM_RECEIPT} WHERE capture = ${one} AND signature IS NULL AND document IN (SELECT value FROM json_each(${documentsOf(receipts)}))`,
      ),
    );
  }
  await arm(state.scheduler);
  return standingOf(state, ctx, capture);
}

// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
export async function timestampMade(
  attesting: Attesting,
  made: Uint8Array,
): Promise<
  | Accepted<{ readonly service: string; readonly states: Instant | null; readonly token: Uint8Array }>
  | Refused<AttestFailure>
  | Refused<HostHeld, { readonly until: Instant }>
> {
  const state = AttestationsState.of(attesting);
  const { given, failures, until } = await askTimestamp(state, sha256(made));
  if (given !== null) return accept({ service: given.service, states: given.states, token: given.token });
  const last = failures.at(-1);
  return last === undefined ? refuse("host_held", { until: until ?? state.instant() }) : refuse(last.why);
}

// ---- the consumer ----

const unsignedRows = (state: AttestationsState, limit: number): readonly Row[] =>
  keySet(state)
    ? state.rows(sql`SELECT * FROM ${TEAM_RECEIPT} WHERE signature IS NULL ORDER BY fetched_at LIMIT ${limit}`)
    : [];

/** When the consumer next has something to ask for: a receipt to sign now, or the earliest asking due. */
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
function nextDue(state: AttestationsState, now: Instant): Instant | null {
  if (unsignedRows(state, 1).length > 0) return now;
  const row = state.row(sql`SELECT MIN(due) AS due FROM ${WANTED} WHERE state = 'owed'`);
  return row === null || row.due === null || row.due === undefined
    ? null
    : (new Date(Number(row.due)).toISOString() as Instant);
}

/** What one asking the consumer made says of the next: that there is none, since it was brought, went or failed for the
 *  last time; or when it is, and whether this one spent a try. */
type Next = { readonly state: "done" } | { readonly state: "left" } | { readonly due: number; readonly tried: 0 | 1 };

function nextAfter(state: AttestationsState, brought: Brought | Gone, tries: number): Next {
  if (brought.outcome === "held" || brought.outcome === "gone") return { state: "done" };
  if (brought.outcome === "paced") return { due: Math.max(state.now() + REST_MS, Date.parse(brought.until)), tried: 0 };
  const rest = RETRIES[tries];
  return rest === undefined ? { state: "left" } : { due: state.now() + rest, tried: 1 };
}

/** Keeps what is next of what is owed at a document, each by its arrival. */
function keepNext(state: AttestationsState, row: Row, arrivals: readonly string[], next: Next): void {
  if ("state" in next && next.state === "done") return;
  const { due, tried } = "due" in next ? next : { due: null, tried: 0 };
  state.put(
    sql`UPDATE ${WANTED} SET state = ${due === null ? "left" : "owed"}, due = COALESCE(${due}, due), tries = tries + ${tried} WHERE capture = ${row.capture ?? null} AND kind = ${row.kind ?? null} AND document = ${row.document ?? null} AND state = 'owed' AND arrival IN (SELECT value FROM json_each(${JSON.stringify(arrivals)}))`,
  );
}

/** Asks for one attestation owed, and says whether anything ended. */
async function work(state: AttestationsState, ctx: CallContext, row: Row): Promise<boolean> {
  const capture = String(row.capture) as Sha256Hex;
  const kind = String(row.kind) as Kind;
  const document = String(row.document);
  // An archive is asked only for an address that came at this document, never for one another home's receipt states.
  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  const receipts = () => receiptsOf(state.provenance, ctx, capture).filter((receipt) => receipt.document === document);
  const drop = () =>
    state.put(
      sql`DELETE FROM ${WANTED} WHERE capture = ${capture} AND kind = ${kind} AND document = ${document} AND arrival = ${row.arrival ?? null}`,
    );
  const whose = (asked: Asked): For => ({ asked, actor: null, document, ctx });
  if (kind !== "archive_save") {
    // What the capture was is gone from the record, and nothing is asked over what no receipt shows.
    if (receipts().length === 0) {
      drop();
      return true;
    }
    const isDone = () => wantedRow(state, capture, kind, document)?.state !== "owed";
    const brought = await attest(state, capture, kind, null, whose(String(row.asked) as Asked), isDone);
    const next = nextAfter(state, brought, Number(row.tries));
    keepNext(state, row, [""], next);
    return "state" in next;
  }
  const saves = () => savesOf(state, capture, receipts());
  const own = saves().find(({ arrival }) => arrival === row.arrival);
  if (own === undefined) {
    // Its arrival is gone from the record.
    drop();
    return true;
  }
  if (own.address === null) {
    leaveCut(state, capture, own);
    return true;
  }
  if (own.state === "owed" && !isChosen(state, own)) {
    state.write(null, (tx) => endSavesOfSetting(tx, state.instant()));
    return true;
  }
  // The latest of the document's goes first; the others are asked for in their own turn, unless it is held by then.
  const from = saves().findLast((save) => isOwed(save) && save.due <= state.now() && isChosen(state, save));
  if (from === undefined) return false;
  const brought = await attest(state, capture, kind, from.address, whose(from.asked));
  const next = nextAfter(state, brought, from.tries);
  const alike = saves().filter((save) => isOwed(save) && save.address === from.address);
  keepNext(
    state,
    row,
    alike.map(({ arrival }) => arrival),
    next,
  );
  return "state" in next;
}

// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const attestConsumer = (state: AttestationsState): ConsumerSpec => ({
  name: "attest-captures",
  phase: must(parsePhase(2), "the consumer's phase"),
  wake: (now) => nextDue(state, now),
  due: (now) => nextDue(state, now),
  holdsItself: false,
  run: async (ctx) => {
    let ended = await signReceipts(state, unsignedRows(state, BATCH));
    const due = state.rows(
      sql`SELECT * FROM ${WANTED} WHERE state = 'owed' AND due <= ${state.now()} ORDER BY since, capture, kind DESC LIMIT ${BATCH}`,
    );
    for (const row of due) ended = (await work(state, ctx, row)) || ended;
    return { endedRows: ended };
  },
});

// ---- when a document goes ----

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function forgetDocument(attesting: Attesting, tx: Transaction, document: Id<string>): void {
  forgetPlacesOf(AttestationsState.of(attesting).signIns, tx, document);
  forgetAttested(attesting, tx, document);
}
/** All that is attested or owed of a document; what is remembered of where it was signed in stays. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function forgetAttested(attesting: Attesting, tx: Transaction, document: Id<string>): void {
  const state = AttestationsState.of(attesting);
  forgetIndexRows(state.fetching, tx, document);
  const own = joinTransaction(tx, state.store);
  for (const table of [WANTED, ATTESTATION, TEAM_RECEIPT])
    runIn(own, sql`DELETE FROM ${table} WHERE document = ${document}`);
}
