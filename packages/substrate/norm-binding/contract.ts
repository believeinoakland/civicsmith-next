// The contract of `substrate/norm-binding`: whom a norm binds, and what is proposed. Adoptions, impositions and
// benchmark declarations; whether a norm binds a body, and everyone it binds, with commitments made under contracts; a
// norm read with all of that; and proposals of every kind, for a norm, a force or a relation too.
//
// The norm itself, its words, its forces and relations, and when it was in force are `substrate/norms`'s. For now this
// package declares itself and is started, and has nothing of its own beyond that: every other item is passed on from
// `substrate/norms`, where it is declared, explained and bound, and where what it holds is kept. Whoever needs one of
// these items takes it from here, by this package's own handle.

import type { Outcome } from "@civicsmith/kernel-grammar";
import type { DryRunMismatch, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { Clock, MeaningScope, OwnerReadings, PackageDeclaration, PackageStore } from "@civicsmith/kernel-store";
import type { Entities } from "@civicsmith/substrate-entities";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Time } from "@civicsmith/substrate-time";
import { NORM_BINDING_PACKAGE as NORM_BINDING_PACKAGEImpl } from "./src/declare.ts";
import { NORM_BINDING_READINGS as NORM_BINDING_READINGSImpl } from "./src/readings.ts";
import { startNormBinding as startNormBindingImpl } from "./src/start.ts";

// ---- ids ----

/** The id of an adoption, an imposition or a benchmark declaration. For now it is that of any fact of
 *  `substrate/norms`'. */
export type { FactId as BindingFactId } from "@civicsmith/substrate-norms";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope and its dependencies. It has no
 *  table and no id kind yet: what the items below hold is in `substrate/norms`'. */
export const NORM_BINDING_PACKAGE: PackageDeclaration<MeaningScope> = NORM_BINDING_PACKAGEImpl;

/** What this package's rows name, for an export: no table yet, since it has none. The composition root registers it with
 *  the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const NORM_BINDING_READINGS: OwnerReadings = NORM_BINDING_READINGSImpl;

/** This package's handle: given by the composition root to the packages that ask whom a norm binds, and through which
 *  the slot below is filled. For now it is `substrate/norms`' own. */
export type NormBindings = Norms;

/** What this package is given at startup: its store handle; its holds on ops and the record; the handles of norms,
 *  entities and time; and the clock. It has no hold on work yet: `proposeToNorms`, which receives `NORMS_WORK_KIND`, is
 *  an op of `substrate/norms`, and `kernel/work` binds a kind only to the package whose op receives it. */
export type NormBindingStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly norms: Norms;
  readonly entities: Entities;
  readonly time: Time;
  readonly clock: Clock;
};

/** A registration with a kernel package, or in `substrate/norms`' slot, was refused; the detail names which package
 *  (`kernel`) and carries its code (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given, and returns the handle, or refuses. It registers nothing and provides no op yet, so
 *  it refuses nothing: `substrate/norms`' `startNorms` does both for the items below. Called once, at startup, after
 *  `startNorms` and before the layers start. */
export const startNormBinding: (
  start: NormBindingStart,
) => Outcome<
  NormBindings,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startNormBindingImpl;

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
