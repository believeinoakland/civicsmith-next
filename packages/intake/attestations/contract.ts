// The contract of `intake/attestations`: what others can check a capture by. The timestamps and archive saves owed,
// asked for and held; whether captures ask a public archive; the team's own receipts and what they state; and the keys
// they are signed with.
//
// Every request to an outside host is `intake/fetch`'s. For now this contract only passes items on from `intake/fetch`:
// each is declared, explained, bound and started in that package, and this one keeps and starts nothing. Whoever needs
// one of these items takes it from here.

// ---- the handle ----

export type { Fetching as Attesting } from "@civicsmith/intake-fetch";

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
