// The contract of `substrate/norm-binding`: whom a norm binds, and what is proposed. Adoptions, impositions and
// benchmark declarations; whether a norm binds a body, and everyone it binds, with commitments made under contracts; a
// norm read with all of that; and proposals of every kind, for a norm, a force or a relation too.
//
// The norm itself, its words, its forces and relations, and when it was in force are `substrate/norms`'s. For now this
// contract only passes items on from `substrate/norms`: each is declared, explained, bound and started in that package,
// and this one keeps and starts nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Norms as NormBindings } from "@civicsmith/substrate-norms";

// ---- the kind of work its proposals are made by ----

export { NORMS_WORK_KIND } from "@civicsmith/substrate-norms";

// ---- the slot the core declares: commitments made under contracts ----

export type { Commitment, CommitmentsReader } from "@civicsmith/substrate-norms";
export { registerCommitmentsReader } from "@civicsmith/substrate-norms";

// ---- whether a norm binds a body ----

export type {
  AdoptingActRefused,
  Adoption,
  AdoptionHeld,
  BenchmarkDeclaration,
  Binding,
  BindingBasis,
  BindingUndetermined,
  Imposition,
  NotAnImposer,
  WhomItBinds,
} from "@civicsmith/substrate-norms";
export {
  adoptionsOf,
  binds,
  bindsAt,
  declareBenchmark,
  recordAdoption,
  recordImposition,
  whomItBinds,
} from "@civicsmith/substrate-norms";

// ---- proposals ----

export type {
  HeldProposal,
  NormsProposal,
  ProposalAdopted,
  ProposalAside,
  ProposalUnknown,
  TextUnnamed,
} from "@civicsmith/substrate-norms";
export {
  acceptNormsProposal,
  proposals,
  proposeToNorms,
  readProposal,
  setAsideNormsProposal,
} from "@civicsmith/substrate-norms";

// ---- reads ----

export type { NormRead } from "@civicsmith/substrate-norms";
export { readNorm } from "@civicsmith/substrate-norms";
