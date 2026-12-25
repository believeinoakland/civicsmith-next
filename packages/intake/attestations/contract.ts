// The contract of `intake/attestations`: what others can check a capture by. The timestamps and archive saves owed,
// asked for and held; whether captures ask a public archive; the team's own receipts and what they state; and the keys
// they are signed with.
//
// Every request to an outside host is `intake/fetch`'s. For now this contract has its own declaration, start and handle,
// and passes the rest on from `intake/fetch`: each of those items is declared, explained, bound and provided in that
// package, and this one keeps nothing. Whoever needs one of them takes it from here, and gives it this package's handle.

import type { ActiveMemberReader, Fetching } from "@civicsmith/intake-fetch";
import type { MemberSignIns } from "@civicsmith/intake-member-sign-ins";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type { Clock, CorpusScope, PackageDeclaration, PackageStore, Randomness } from "@civicsmith/kernel-store";
import { ATTESTATIONS_PACKAGE as ATTESTATIONS_PACKAGEImpl } from "./src/declare.ts";
import { startAttestations as startAttestationsImpl } from "./src/start.ts";

// ---- binding ----

/** What this package is given at startup: its store handle; its holds on ops and the scheduler; provenance's handle; the
 *  handles of fetch and of members' sign-ins; the reader of active members; the team's signing key as bound from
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

/** What this package declares to the store, to ops and to the scheduler: its name, the corpus, no table and no id kind,
 *  and its dependencies. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const ATTESTATIONS_PACKAGE: PackageDeclaration<CorpusScope> = ATTESTATIONS_PACKAGEImpl;

/** This package's handle, given by the composition root to the packages that capture, expunge or cut back, that show or
 *  carry attestations, or that have the team sign or timestamp what it made. */
export type Attesting = Fetching;

/** Takes what this package is given, and returns its handle, which is fetch's own, since every item passed on here reads
 *  what fetch keeps. It refuses nothing. Called once by the composition root, at startup, after `startFetch` and
 *  `startMemberSignIns`. */
export const startAttestations: (start: AttestationsStart) => Outcome<Attesting, never> = startAttestationsImpl;

// ---- whether captures ask a public archive ----

export type { ArchiveSaving } from "@civicsmith/intake-fetch";
export { archiveSaving, setArchiveSaving } from "@civicsmith/intake-fetch";

// ---- timestamps and archive saves ----

export type {
  ArchiveCopyHeld,
  ArrivalStamped,
  ArrivalStated,
  Asked,
  AttestationAttempt,
  AttestationFailed,
  AttestationPaced,
  Attestations,
  AttestFailure,
  NoArchiveSave,
  NotArchivable,
  TeamReceipt,
  TeamSignature,
  TeamStatement,
  TimestampHeld,
  TokenUnknown,
} from "@civicsmith/intake-fetch";
export {
  armAttestations,
  attestationsOf,
  cutAddress,
  forgetDocument,
  oweAttestations,
  oweDayEndTimestamp,
  requestArchiveSave,
  requestTimestamp,
  retryAttestations,
  timestampMade,
  timestampToken,
} from "@civicsmith/intake-fetch";

// ---- the team's own signature ----

export type { SigningKeyMissing, StatementKind, StatementKindMalformed } from "@civicsmith/intake-fetch";
export { parseStatementKind, signStatement, TEAM_NAMESPACE, teamKeys } from "@civicsmith/intake-fetch";
