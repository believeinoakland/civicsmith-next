// The contract of `intake/attestations`: what others can check a capture by. The timestamps and archive saves owed,
// asked for and held; whether captures ask a public archive; the team's own receipts and what they state; and the keys
// they are signed with.
//
// Which arrivals a capture had is `kernel/provenance`'s to say, read each time. Every request to an outside host is
// `intake/fetch`'s (`askAttestor`). Expunging a document and cutting an address back each have their one door here,
// `forgetDocument` and `cutAddress`, which reach `intake/fetch` and `intake/member-sign-ins` in the caller's one
// transaction. Every refusal is a code; the words are the edge's.

import type { NS_TEAM } from "@civicsmith/found-signatures";
import type {
  ActiveMemberReader,
  ArchiveSaveChoice,
  Fetching,
  HostHeld,
  PublicAddress,
  SourcePlace,
} from "@civicsmith/intake-fetch";
import type { MemberSignIns } from "@civicsmith/intake-member-sign-ins";
import type { ArgumentsMalformed, NotAnAdministrator, NotASession } from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, Outcome, Refused, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { CaptureUnseen, Provenance, Receipt } from "@civicsmith/kernel-provenance";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import {
  armAttestations as armAttestationsImpl,
  attestationsOf as attestationsOfImpl,
  forgetAttested as forgetAttestedImpl,
  forgetDocument as forgetDocumentImpl,
  keepArrivalPlace as keepArrivalPlaceImpl,
  oweAttestations as oweAttestationsImpl,
  oweDayEndTimestamp as oweDayEndTimestampImpl,
  retryAttestations as retryAttestationsImpl,
  timestampMade as timestampMadeImpl,
  timestampToken as timestampTokenImpl,
} from "./src/attest.ts";
import { cutAddress as cutAddressImpl } from "./src/cut.ts";
import {
  ATTESTATIONS_PACKAGE as ATTESTATIONS_PACKAGEImpl,
  archiveSaving as archiveSavingImpl,
  captureAttestations as captureAttestationsImpl,
  requestArchiveSave as requestArchiveSaveImpl,
  requestTimestamp as requestTimestampImpl,
  setArchiveSaving as setArchiveSavingImpl,
} from "./src/declare.ts";
import { ATTESTATIONS_READINGS as ATTESTATIONS_READINGSImpl } from "./src/readings.ts";
import {
  parseStatementKind as parseStatementKindImpl,
  signStatement as signStatementImpl,
  TEAM_NAMESPACE as TEAM_NAMESPACEImpl,
  teamKeys as teamKeysImpl,
} from "./src/signing.ts";
import { startAttestations as startAttestationsImpl } from "./src/start.ts";

// ---- binding ----

/** What this package is given at startup: its store handle; its holds on ops and the scheduler; provenance's handle,
 *  whose receipts say what the system took in; the handles of fetch, which asks the services, and of members' sign-ins,
 *  which keeps the places a document came through; the reader of active members; the team's signing key as bound from
 *  outside (an Ed25519 private key), absent where none is set; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type AttestationsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly provenance: Provenance;
  readonly fetching: Fetching;
  readonly signIns: MemberSignIns;
  readonly activeMember: ActiveMemberReader;
  readonly signingKey: unknown;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** What this package declares to the store, to ops and to the scheduler: its name, the corpus, its tables, no id kind,
 *  and its dependencies. The team's setting for archive saves, the public keys it signed with and the last number given
 *  to an asking are exempt from purge, so that a purge never turns the saves on again, leaves what was signed to be
 *  checked, and has no number given twice; that last number leaves for administrators only, so that a team's copy put
 *  back does not give it again. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const ATTESTATIONS_PACKAGE: PackageDeclaration<CorpusScope> = ATTESTATIONS_PACKAGEImpl;

/** What this package's exported rows name, for an export: nothing a check follows. The composition root registers it
 *  with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const ATTESTATIONS_READINGS: OwnerReadings = ATTESTATIONS_READINGSImpl;

/** This package's handle, given by the composition root to the packages that capture, expunge or cut back, that show or
 *  carry attestations, or that have the team sign or timestamp what it made. */
export type Attesting = Branded<object, "Attesting">;

/** This package's consumer could not be registered; the detail carries the scheduler's code. */
export type ConsumerUnregistered = "consumer_unregistered";

/** Takes what this package is given; provides every op below; registers the consumer `attest-captures`, which asks for
 *  what `oweAttestations` recorded as owed; and returns the handle, or refuses. A signing key that cannot be read is no
 *  key. Called once by the composition root, at startup, after `startFetch` and `startMemberSignIns`.
 *
 *  The consumer wakes when the next asking may be made: past a retry's delay or a host's hold, and never for what only
 *  waits for a signing key, which a start with a key finds. Where more is due than one batch, what has waited longest
 *  goes first, and what has waited alike, as the timestamps of a day's end have, in the order of its digest, so that no
 *  authority's numbering tells which came in first: this package cannot see what objective a capture serves, so it
 *  claims no other order. */
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const startAttestations: (
  start: AttestationsStart,
) => Outcome<Attesting, ConsumerUnregistered | OpNotOwned | OpNameTaken, { readonly schedulerCode?: string }> =
  startAttestationsImpl;

// ---- whether captures ask a public archive ----

/** The team's setting for archive saves: whether a capture asks a public archive to save its address where its member
 *  does not choose; and who set it and when, both `null` where nobody has, when it is on. */
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
export type ArchiveSaving = { readonly on: boolean; readonly setBy: Actor | null; readonly at: Instant | null };

/** Takes nothing, and answers the setting, so that whoever captures is shown whether the public will be told before
 *  they act, and may choose otherwise. Admitted to every member's session and to the assistant. */
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export const archiveSaving: Op<Record<never, never>, ArchiveSaving, ArgumentsMalformed, "look"> = archiveSavingImpl;

/** Takes on or off, sets it for the team, and answers it; every earlier setting is kept. Turned off, it ends every save
 *  still owed by the setting alone, and none of those a member asked for, and each capture's record says so from then on
 *  (`team_turned_off`); turned on, it asks for none of what was captured before. It stops no member asking for one
 *  capture (`requestArchiveSave`), and changes no timestamp. Admitted to an administrator's session. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
export const setArchiveSaving: Op<
  { readonly on: boolean },
  ArchiveSaving,
  ArgumentsMalformed | NotASession | NotAnAdministrator,
  "authored"
> = setArchiveSavingImpl;

// ---- timestamps and archive saves ----

/** Why asking for an attestation brought none. */
export type AttestFailure =
  /** The service was asked and did not answer. */
  | "not_reached"
  /** The service refused. */
  | "refused"
  /** Its answer could not be read. */
  | "unreadable"
  /** The timestamp it gave is over other bytes. */
  | "other_bytes"
  /** The timestamp it gave answers another request: it echoes another nonce than the one sent, or none. */
  | "other_request"
  /** The archive named no copy of the address made within an hour of the asking. */
  | "no_copy_named";

/** Whether an attestation was asked for as the capture came in; later by a member's act, when it shows only that the
 *  bytes, or the address, stood so by then; or, of a timestamp, as the one asked for at 03:00 UTC once the day the
 *  material came in had ended (`day_end`), which tells no hour of its coming in. It is recorded as the asking is owed
 *  and never judged from a date: a first request that failed may be answered the next day. */
// canon:a91wgz — Document
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
export type Asked = "at_capture" | "later" | "day_end";

/** Whose coming in a timestamp was asked for: `given`, that of material a person gave, whose hour it may tell; or
 *  `not_given`, that of a capture no person gave. A later try keeps what it was owed for. */
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
export type ArrivalStamped = "given" | "not_given";

/** A trusted timestamp held over a capture's digest: the authority; the instant the token itself states, `null` where
 *  it cannot be read; the token's digest, by which `timestampToken` answers it; when it was asked for and how; and for
 *  which arrival, `null` for one asked for by a member's own later act or at a day's end. It proves that the bytes
 *  existed then, and nothing of where they came from. */
// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
// canon:7bffs7 — Co-attestation's words state the question it answers: when these exact bytes existed
export type TimestampHeld = {
  readonly kind: "timestamp";
  readonly outcome: "held";
  readonly service: string;
  readonly states: Instant | null;
  readonly token: Sha256Hex;
  readonly asked: Asked;
  readonly arrival: ArrivalStamped | null;
  readonly at: Instant;
};

/** A copy a public archive made of the capture's address, and where anyone may see it. It is the archive's own fetch,
 *  and its bytes are not compared with the capture's. */
// canon:yevgcz — Co-attestation
export type ArchiveCopyHeld = {
  readonly kind: "archive_save";
  readonly outcome: "held";
  readonly service: string;
  readonly copy: string;
  readonly asked: Asked;
  readonly at: Instant;
};

/** An asking that brought nothing, kept beside those that did. */
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
export type AttestationFailed = {
  readonly kind: "timestamp" | "archive_save";
  readonly outcome: "failed";
  readonly service: string;
  readonly why: AttestFailure;
  readonly asked: Asked;
  readonly at: Instant;
};

/** Every service that could be asked is held by the team's own pace, or the team's browser could not carry the request,
 *  the first of them until the instant given; or another call or the consumer is asking for the same attestation, and
 *  is done by then at the latest. None was asked: it is no attempt and counts as no failure, and what was wanted is
 *  owed, for the consumer to ask for then. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export type AttestationPaced = {
  readonly kind: "timestamp" | "archive_save";
  readonly outcome: "paced";
  readonly until: Instant;
};

/** One asking and how it came out. */
export type AttestationAttempt = TimestampHeld | ArchiveCopyHeld | AttestationFailed;

/** Why no archive save is asked of a capture that could have one: its member declined at every act that captured it;
 *  or nobody asked for one, and an act that left it to the team's setting found it off (`team_off`); or the setting was
 *  on at the act and a save was owed by it, and it was turned off before an archive had made a copy, tried and failed or
 *  not yet asked (`team_turned_off`), so that whoever relies on that save learns it will not be made. Or why it can have
 *  none: it only ever was received, was fetched signed in, had the address it was fetched from cut back since, so that
 *  what is left is another page's (`address_cut`), came from an archive, was cut from a container, whose own
 *  save stands for it, came with a page, whose own save stands for it (`with_page`), is a redacted copy, which no
 *  outside source served (`redacted`), is the part kept of a public register's file, which no address serves as it was
 *  kept (`register_part`), or was made or obtained in person. */
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type NoArchiveSave =
  | "declined"
  | "team_off"
  | "team_turned_off"
  | "received"
  | "signed_in"
  | "address_cut"
  | "from_archive"
  | "unpacked"
  | "with_page"
  | "redacted"
  | "register_part"
  | "in_person";

/** The team's signature over a statement: the exact text signed, the signature as an armored SSH signature that
 *  `ssh-keygen -Y verify` checks in the namespace `TEAM_NAMESPACE`, and the public key. The text is `kernel/grammar`'s
 *  canonical JSON of a `TeamReceipt` or a `TeamStatement`, and a newline. */
// canon:n6erg1 — The formats: SHA-256, RFC 3161 timestamps, WARC or WACZ, public archives and documented plain JSON
// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
// canon:azw8qf — A trust primitive with no verification path outside Civicsmith is not adopted
export type TeamSignature = { readonly statement: string; readonly signature: string; readonly publicKey: string };

/** What the team's signed receipt of an archive's copy states: that at this instant the team fetched, from this
 *  address, which is the archive's own, bytes that hashed to this value. */
// canon:9s2frx — The team signs its own receipt for an archive-sourced capture
export type TeamReceipt = {
  readonly kind: "capture-receipt/1";
  readonly fetchedAt: Instant;
  readonly fetchedFrom: string;
  readonly sha256: Sha256Hex;
};

/** What the team signs for another package: a kind, and the digest of what it is about. */
export type TeamStatement = { readonly kind: StatementKind; readonly sha256: Sha256Hex };

/** What the record holds to show when a capture's bytes existed: every asking, oldest first; which are still owed, a
 *  timestamp of a day's end told apart from the others; why no archive save is asked, or `null`, as while one is owed
 *  or held; when the team's setting ended the save that was owed, `null` but for `team_turned_off`, and unmoved when
 *  the setting is turned on again; whether it is co-attested, which takes a timestamp, whenever asked for, and, where
 *  any arrival the context may see was from an address, an archive's copy too, held over the capture itself or over one
 *  container it was cut from; the team's signed receipts of a
 *  copy fetched from an archive; and, for a file cut from a captured archive, each container's own, which it carries
 *  unchanged, nearest first, with whether that container is co-attested.
 *
 *  One capture may arrive many times. An archive save may be asked of it when any one arrival allows it, of the address
 *  that arrival came from, the latest first; declining at one act does not bind the next; and only receipts the context
 *  may see are weighed. The same bytes may be held as several documents, one for each circle of readers: each is
 *  attested for itself, and what was asked, held, declined or signed for one the context may not see is not told. */
// canon:yevgcz — Co-attestation
// canon:jnt858 — A co-attested Grade B is sufficient to publish
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
export type Attestations = {
  readonly attempts: readonly AttestationAttempt[];
  readonly owed: readonly ("timestamp" | "day_end_timestamp" | "archive_save" | "signed_receipt")[];
  readonly noArchiveSave: NoArchiveSave | null;
  readonly archiveSaveEnded: Instant | null;
  readonly coAttested: boolean;
  readonly signedReceipts: readonly TeamSignature[];
  readonly carried: readonly {
    readonly container: Sha256Hex;
    readonly attempts: readonly AttestationAttempt[];
    readonly coAttested: boolean;
  }[];
};

/** What whoever captured something says of its coming in that no receipt does: whether a person gave it, by an upload
 *  they handed over or a knock a member pulled, a second sighting, a redacted copy made of such a document and the part
 *  kept of a register's file that is one among them, whether or not who gave it is withheld; and the place it was
 *  fetched signed in at, as the `Order` of `intake/fetch` named it, `null` where it was not. */
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
export type ArrivalStated = { readonly givenByPerson: boolean; readonly place: SourcePlace | null };

/** Takes the handle, the open transaction in which a capture's receipt was recorded, which it joins, the context
 *  that recorded it, the capture's digest, its document, what the act that captured it says of an archive save, and
 *  what it says of the arrival, and records what is owed over that arrival, the latest receipt of the capture at that
 *  document: a timestamp always; of material a person gave a second, asked for at 03:00 UTC after the day of the
 *  receipt has ended, one hour for every team and every file; an archive save where that act asks, or leaves it to the
 *  team's setting and that is on now, and this arrival allows one; and the team's signed receipt where an archive
 *  served it. Of a file cut from a container it records nothing: the container's stand for it, neither stronger nor
 *  weaker, and a member may still ask for a timestamp of its own. What is held already for that document is not owed
 *  again, and an archive is asked to save only an address that came at it. The two timestamps stand apart, and neither
 *  held spares the other. An arrival no person gave is owed one of its own where the only one held or owed was for a
 *  person's, since that one may never be shown.
 *
 *  A document fetched signed in is kept with the place it came through, so that its expunging forgets that place
 *  (`forgetDocument`). To state none of one the caller itself fetched signed in is a defect and throws. A document
 *  fetched from an address is kept with what the web archives' index says of that address (`keepIndexRows` of
 *  `intake/fetch`), in this transaction too, so whoever captures keeps neither itself.
 *
 *  It asks no one, so a slow service delays no capture. The consumer then asks, only over a capture provenance answers
 *  a receipt of; where every service asked failed it asks again an hour and a day later, and then leaves it as failed.
 *  A service held by the team's own pace was not asked, which spends none of those. A receipt waits for a signing key.
 *  A pause of unattended fetching does not stop the consumer: it finishes captures already made, and whether an archive
 *  is asked was settled at the act. The team's setting is read again before an archive is asked for its sake alone. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
// canon:yx50q3 — A timestamp is requested only over bytes the system took in, as its own receipt shows, or made itself
// canon:9s2frx — The team signs its own receipt for an archive-sourced capture
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export const oweAttestations: (
  attesting: Attesting,
  tx: Transaction,
  ctx: CallContext,
  capture: Sha256Hex,
  document: Id<string>,
  archiveSave: ArchiveSaveChoice,
  arrival: ArrivalStated,
) => void = oweAttestationsImpl;

/** How a document came, as far as the place it came through goes: by which route, the member it was fetched for, `null`
 *  for what was not fetched, and whether it was signed in. */
export type CameThrough = {
  readonly route: Receipt["route"];
  readonly member: Actor | null;
  readonly signedIn: boolean;
};

/** Takes the handle, the open transaction, which it joins, a document, how it came and the place it was signed in at,
 *  and keeps that place with it alone, as `oweAttestations` does with what it owes and by the same rule. It is for an
 *  arrival over which nothing is owed: of the bytes of a letter whose file gave way, or of the team's own copy of one
 *  (`TeamsOwnCopy`). */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const keepArrivalPlace: (
  attesting: Attesting,
  tx: Transaction,
  document: Id<string>,
  through: CameThrough,
  place: SourcePlace | null,
) => void = keepArrivalPlaceImpl;

/** Takes the handle, the context of a member's session and a capture, and owes it a timestamp asked for as one of a
 *  day's end, where the document it is at has none, or refuses: for a case that needs one of a document that was owed
 *  none, such as a file cut from an archive a person gave. It answers when it is asked for, the next 03:00 UTC that no
 *  arrival's own day still holds, or `null` where one is held, and over the team's own copy of a letter
 *  (`TeamsOwnCopy`), which is owed none. Only this and `oweAttestations` make such a
 *  timestamp. */
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
// canon:yx50q3 — A timestamp is requested only over bytes the system took in, as its own receipt shows, or made itself
export const oweDayEndTimestamp: (
  attesting: Attesting,
  ctx: CallContext,
  capture: Sha256Hex,
) => Promise<Outcome<{ readonly due: Instant | null }, NotASession | CaptureUnseen>> = oweDayEndTimestampImpl;

/** Takes the handle and leaves the alarm armed at the wake its consumer wants, and that of `intake/member-sign-ins`,
 *  returning the instant it is set for, or `null`. Called once the transaction that `oweAttestations` or
 *  `forgetDocument` joined has committed. What is owed and never armed for is still found at the next start, at the
 *  next firing, or at a request. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armAttestations: (attesting: Attesting) => Promise<Instant | null> = armAttestationsImpl;

/** Takes the handle, the open transaction of the package that expunges a document, which it joins, and the document,
 *  and removes everything held of its captures, here and, in the same transaction, in the two packages this one rests
 *  on: what is owed, every asking and token, the team's receipts, and the archives' index rows that would leave with it
 *  (`forgetIndexRows` of `intake/fetch`). A key the team signed with stays. Where it came signed in, what is remembered
 *  for the member at each place it came through goes too (`forgetPlacesOf` of `intake/member-sign-ins`), since the
 *  source may keep the document's words there and nobody else could open it to look: it is used no more from the commit
 *  on, and the consumer destroys it (`armAttestations`). The member signs in there again. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetDocument: (attesting: Attesting, tx: Transaction, document: Id<string>) => void = forgetDocumentImpl;

/** Takes the handle, the open transaction, which it joins, and a document that stays, and removes everything that is
 *  attested or owed of its captures, as `forgetDocument` does; but what is remembered for a member at the places it came
 *  through stays. For a document whose first file gave way and whose fingerprint may be kept no more (`coverCame` of
 *  `intake/capture`): a token is made over that fingerprint, and states it. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const forgetAttested: (attesting: Attesting, tx: Transaction, document: Id<string>) => void = forgetAttestedImpl;

/** Takes the handle, the caller's open transaction, which it joins, an address and the shorter one it is kept as from
 *  now on, and drops the longer, in that transaction, from everything held here and in the two packages this one rests
 *  on: attempts are kept under the shorter, without where they led; what asking the longer came to, the archives' index
 *  rows of it, its visits and its open hand-overs go; and so do an archive's copy and the team's signed receipt that
 *  name it, which cannot be told without it. Whoever cuts an address back calls this one and neither
 *  `cutFetchedAddress` nor `cutHandOvers`, its parts. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const cutAddress: (attesting: Attesting, tx: Transaction, address: PublicAddress, kept: PublicAddress) => void =
  cutAddressImpl;

/** Takes the handle, the call's context and a capture's digest, and returns its attestations, or refuses a capture
 *  of which the context may see no receipt, held or not. A container's are carried only where its own receipt may be
 *  seen. */
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
export const attestationsOf: (
  attesting: Attesting,
  ctx: CallContext,
  capture: Sha256Hex,
) => Outcome<Attestations, CaptureUnseen> = attestationsOfImpl;

/** Takes a capture, and answers the caller its attestations as `attestationsOf` returns them: every asking of a
 *  service, held or failed, each said to be made as the capture came in, at that day's end, or later; and what is still
 *  owed. A capture of which the caller may see no receipt is refused, held or not. Admitted to every member's
 *  session. */
// canon:a91wgz — Document
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
export const captureAttestations: Op<
  { readonly capture: Sha256Hex },
  Attestations,
  ArgumentsMalformed | CaptureUnseen,
  "look"
> = captureAttestationsImpl;

/** The capture holds no such token. */
export type TokenUnknown = "token_unknown";

/** Takes the handle, the call's context, a capture and the digest of a timestamp's token, and returns the token's
 *  own bytes, for anyone to check with a standard tool, or refuses. */
// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
// canon:n6erg1 — The formats: SHA-256, RFC 3161 timestamps, WARC or WACZ, public archives and documented plain JSON
export const timestampToken: (
  attesting: Attesting,
  ctx: CallContext,
  capture: Sha256Hex,
  token: Sha256Hex,
) => Outcome<Uint8Array, CaptureUnseen | TokenUnknown> = timestampTokenImpl;

/** Takes the handle, the context of a member's session and a capture, asks now for whichever of its attestations is
 *  not held, but never for a timestamp of a day's end, and returns its attestations as they then stand; for a cut file
 *  it asks for its containers', or, where the caller may see a receipt of none, as once each was expunged, for a
 *  timestamp of its own, since none stands for it. An archive is asked only where a member had asked for that save, at the capture or
 *  since, or where the team's setting asked for it then and is on now, so nothing is made public that neither a member
 *  nor the team chose; the act that calls this still says so to its member. Over the team's own copy of a letter it asks
 *  nothing (`TeamsOwnCopy`). It is for the retry before a case is signed. */
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:yx50q3 — A timestamp is requested only over bytes the system took in, as its own receipt shows, or made itself
export const retryAttestations: (
  attesting: Attesting,
  ctx: CallContext,
  capture: Sha256Hex,
) => Promise<Outcome<Attestations, NotASession | CaptureUnseen>> = retryAttestationsImpl;

/** The capture is the team's own copy of a letter, in the place of the letter as it was sent since a passage went from it
 *  (`isTeamsCopy` of `kernel/provenance`). It is no letter that was sent, and may give way to another, of which then
 *  nothing may stay: so no service is asked over it, and nothing is kept here by its digest. What is attested of the
 *  letter as it was sent stays. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export type TeamsOwnCopy = "teams_own_copy";

/** Takes a capture and asks now for a trusted timestamp over it, answering how that came out. The service is sent the
 *  digest alone. It is never one of a day's end. Admitted to a member's session. */
// canon:erg9nx — Get a trusted timestamp or co-attest a capture
// canon:yx50q3 — A timestamp is requested only over bytes the system took in, as its own receipt shows, or made itself
export const requestTimestamp: Op<
  { readonly capture: Sha256Hex },
  TimestampHeld | AttestationFailed | AttestationPaced,
  ArgumentsMalformed | NotASession | CaptureUnseen | TeamsOwnCopy,
  "authored"
> = requestTimestampImpl;

/** No archive save may be asked of the capture: no arrival of it the caller may see was fetched from the source itself
 *  without a login and keeps its address whole. `NoArchiveSave` says which it was. */
export type NotArchivable = "not_archivable";

/** Takes a capture and asks a public archive now to copy its address, answering how that came out. It publishes that
 *  someone is interested in the address, which cannot be taken back; the request says nothing of the team or the
 *  member. One declined at the capture, or not made because the team's setting was off or was turned off, may be asked
 *  here. Admitted to a member's session. */
// canon:a91wgz — Document
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export const requestArchiveSave: Op<
  { readonly capture: Sha256Hex },
  ArchiveCopyHeld | AttestationFailed | AttestationPaced,
  ArgumentsMalformed | NotASession | CaptureUnseen | NotArchivable,
  "authored"
> = requestArchiveSaveImpl;

/** Takes the handle and bytes the team itself made, such as a sealed summary, and asks for a trusted timestamp over
 *  them, returning the authority, the instant the token states (`null` where it cannot be read) and the token; or why
 *  none was given, `host_held` also where the team's browser could not carry the request. These bytes have no receipt,
 *  since they were made here and not taken in; the team vouches for them by having made them. It takes the bytes, never
 *  a digest, so none is asked over what was not seen; and it keeps nothing. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:yx50q3 — A timestamp is requested only over bytes the system took in, as its own receipt shows, or made itself
export const timestampMade: (
  attesting: Attesting,
  made: Uint8Array,
) => Promise<
  | Outcome<{ readonly service: string; readonly states: Instant | null; readonly token: Uint8Array }, AttestFailure>
  | Refused<HostHeld, { readonly until: Instant }>
> = timestampMadeImpl;

// ---- the team's own signature ----

/** The namespace every signature of the team's own key is made in, `found/signatures`' `NS_TEAM`, so that none is read
 *  as a member's or a release's. */
export const TEAM_NAMESPACE: typeof NS_TEAM = TEAM_NAMESPACEImpl;

/** What kind of statement the team signs for another package: lower-case words of `[a-z0-9]` joined by hyphens, a slash
 *  and a version. It is never a `TeamReceipt`'s own kind. Made by `parseStatementKind`. */
export type StatementKind = Branded<string, "StatementKind">;

/** The value is not a statement's kind, or is the receipt's. */
export type StatementKindMalformed = "statement_kind_malformed";

/** Takes a value and returns it as a statement's kind, or refuses it. */
export const parseStatementKind: (value: unknown) => Outcome<StatementKind, StatementKindMalformed> =
  parseStatementKindImpl;

/** No signing key is set, or the one set cannot be read. */
export type SigningKeyMissing = "signing_key_missing";

/** Takes the handle, a kind and a digest, and signs, with the team's key, the `TeamStatement` of the two; or
 *  refuses. Whether the statement may be made is its caller's to judge. */
export const signStatement: (
  attesting: Attesting,
  kind: StatementKind,
  digest: Sha256Hex,
) => Promise<Outcome<TeamSignature, SigningKeyMissing>> = signStatementImpl;

/** Takes the handle, and returns every public key the team has signed with and when it first did, oldest first, so
 *  that what was signed before a key was replaced can still be checked. The private key is never kept or answered. */
export const teamKeys: (
  attesting: Attesting,
) => readonly { readonly publicKey: string; readonly firstUsed: Instant }[] = teamKeysImpl;
