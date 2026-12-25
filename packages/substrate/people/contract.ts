// The contract of `substrate/people`: what the record holds of a person beside the lines that lead from them. Identity
// claims, which link records of one person and never merge them; person facts, each read from one cited passage; a
// person as of a date; and the protected link from a source to a person.
//
// Posts, memberships and ties are lines, `substrate/organisations`'s. For now this contract only passes items on from
// `substrate/organisations`: each is declared, explained, bound and started in that package, and this one keeps and
// starts nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Organisations as People } from "@civicsmith/substrate-organisations";

// ---- ids ----

export type { IdentityClaimId, PersonFactId } from "@civicsmith/substrate-organisations";
export { IDENTITY_CLAIM_ID, PERSON_FACT_ID } from "@civicsmith/substrate-organisations";

// ---- the slots people declares ----

export type { Binding, BindingReader, SlotClosed, SourceReader } from "@civicsmith/substrate-organisations";
export { registerBindingReader, registerSourceReader } from "@civicsmith/substrate-organisations";

// ---- identity: one person, one record, never merged ----

export type {
  Candidate,
  ClaimBasis,
  ClaimEndsRefused,
  ClaimKind,
  ClaimUnknown,
  GradeAboveBasis,
  IdentityClaim,
  IdentityCluster,
} from "@civicsmith/substrate-organisations";
export {
  claimIdentity,
  identityOf,
  samePersonCandidates,
  withdrawIdentityClaim,
} from "@civicsmith/substrate-organisations";

// ---- person facts, and a person as of a date ----

export type {
  FactUnknown,
  ObligationsUnread,
  PersonAt,
  PersonFact,
  PersonFactKind,
} from "@civicsmith/substrate-organisations";
export {
  personAt,
  personFactsListed,
  personFactsOf,
  recordPersonFact,
  withdrawPersonFact,
} from "@civicsmith/substrate-organisations";

// ---- the protected link from a source to a person ----

export type { SourceLink, SourcesUnreadable, SourceUnknown } from "@civicsmith/substrate-organisations";
export { linkSourceToPerson, sourceLinksOf } from "@civicsmith/substrate-organisations";

// ---- what people answers to a search ----

export { IDENTITY_CLAIM_TYPE, PERSON_FACT_TYPE } from "@civicsmith/substrate-organisations";
