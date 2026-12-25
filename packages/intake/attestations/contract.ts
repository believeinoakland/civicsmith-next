// The contract of `intake/attestations`: what others can check a capture by. The timestamps and archive saves owed,
// asked for and held; whether captures ask a public archive; the team's own receipts and what they state; and the keys
// they are signed with.
//
// Every request to an outside host is `intake/fetch`'s. This package has its declaration, its start and its handle; for
// now every other item is passed on from `intake/fetch`, where it is declared, explained, bound and provided. Whoever
// needs one of these items takes it from here, and calls it with this package's handle.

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

/** What this package declares to the store, to ops and to the scheduler: its name, the corpus, no table and no id kind
 *  yet, and its dependencies. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const ATTESTATIONS_PACKAGE: PackageDeclaration<CorpusScope> = ATTESTATIONS_PACKAGEImpl;

/** This package's handle, given by the composition root to the packages that capture, expunge or cut back, that show or
 *  carry attestations, or that have the team sign or timestamp what it made. For now it is fetch's own. */
export type { Fetching as Attesting } from "@civicsmith/intake-fetch";

/** Takes what this package is given, and returns the handle; for now it provides and registers nothing, and refuses
 *  nothing. Called once by the composition root, at startup, after `startFetch` and `startMemberSignIns`. */
export const startAttestations: (start: AttestationsStart) => Outcome<Fetching, never> = startAttestationsImpl;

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
