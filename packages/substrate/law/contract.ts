// The contract of `substrate/law`: laws and regulations, a thin layer over the norms core. It registers the kinds
// statute, regulation and ordinance with the core, claims the temporal relations (amends, repeals, renumbers,
// recodifies) and the referential refers to, defines and excepts, and writes them through the core as `law_*`
// relationship kinds. Its own reads follow a provision across recodification, give the ranks the profiles state, and
// read a provision with its exceptions and definitions. Charters, codes, resolutions and budgets are law; an agency's
// rules of general application are law or standards. It owns no table: everything it writes is the core's.

import type { InstrumentKey, PortionPath } from "@civicsmith/found-passages";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Branded, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { MeaningScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type {
  CitedPassage,
  EntityId,
  JurisdictionReader,
  Page,
  PositionMalformed,
} from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  Claimed,
  DateMalformed,
  DetailNotTaken,
  DetailRefused,
  EffectiveMissing,
  EventUnknown,
  InForceAnswer,
  KindsClosed,
  NormId,
  NormKind,
  Norms,
  NormUnknown,
  NotAMember,
  PortionUnknown,
  RegistrationMalformed,
  Relation,
  RelationEndsRefused,
  RelationSelf,
  RelationUncited,
  TemporalRole,
  TextMalformed,
} from "@civicsmith/substrate-norms";
import { addresses as addressesImpl } from "./src/addresses.ts";
import {
  addressesOf as addressesOfImpl,
  LAW_KINDS as LAW_KINDSImpl,
  LAW_PACKAGE as LAW_PACKAGEImpl,
  laws as lawsImpl,
  ranks as ranksImpl,
  readProvision as readProvisionImpl,
  relateLaw as relateLawImpl,
} from "./src/declare.ts";
import { lawKinds as lawKindsImpl, startLaw as startLawImpl } from "./src/start.ts";

// ---- binding ----

/** What law declares to the store and to ops: its name, the meaning scope, no table and no id kind (what it writes is
 *  the core's), and its dependencies. */
export const LAW_PACKAGE: PackageDeclaration<MeaningScope> = LAW_PACKAGEImpl;

/** Law's handle: given by the composition root to the packages that read law's own reads. */
export type Law = Branded<object, "Law">;

/** The kinds law registers, in this order: statute, regulation, ordinance. Each reads undetermined for a body
 *  nothing puts it in force for, never a benchmark; a held one may impose a norm on a body; none is restrictable. */
// canon:4fjp4h — Law
// canon:pb1xbd — Otherwise a law's binding is undetermined, and a law is never a benchmark by default
export const LAW_KINDS: readonly NormKind[] = LAW_KINDSImpl;

/** The referential roles law claims, beside the whole temporal set: refers to, defines, excepts. Implementation is
 *  policies', incorporation standards'. */
// canon:9s14ee — Definitions, cross-references and exceptions are referential relations, so a requirement is read with its exceptions
export type LawReferentialRole = "refers_to" | "defines" | "excepts";

/** Every role law claims: the temporal set, from a law to a law; refers to, defines and excepts, from a law to any
 *  registered kind. */
// canon:61zmpc — Amendment, repeal, renumbering and recodification are relations from captured enactments, adopted by a member where they change an answer
export type LawRole = TemporalRole | LawReferentialRole;

/** The registration with the core was refused; the detail carries the core's code (`kernelCode`, the name every start
 *  item's detail uses). */
export type RegistrationRefused = "registration_refused";

/** Takes law's ops hold, the core's handle and the jurisdiction reader; registers with the core law's kinds and roles
 *  and its detail validators (a law's force is requires, recommends or allows; a law takes no norm, relation or
 *  adoption detail); provides every op below; and returns the handle, or refuses. Called once, at startup, after
 *  `startNorms` and before `openNorms`. */
export const startLaw: (
  ops: PackageOps,
  norms: Norms,
  jurisdiction: JurisdictionReader,
) => Outcome<
  Law,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernelCode?: KindsClosed | Claimed | RegistrationMalformed }
> = startLawImpl;

// ---- relating laws ----

/** The role is not one law claims. */
export type RoleNotLaws = "role_not_laws";

/** Takes a role law claims, the two ends (a norm and a portion's path, or `null` for the whole), the passage of the
 *  "from" norm that makes it, for a temporal role its effective date or enactment event, and the member's reason, and
 *  records the relation through the core, as the caller's act. A relation that changes an in-force answer is recorded
 *  only so: a machine's reading of one is a proposal (`proposeToNorms`). */
// canon:61zmpc — Amendment, repeal, renumbering and recodification are relations from captured enactments, adopted by a member where they change an answer
// canon:ntvmxy — Whole-norm supersession is never the only model of a law's version
// canon:9s14ee — Definitions, cross-references and exceptions are referential relations, so a requirement is read with its exceptions
export const relateLaw: Op<
  {
    readonly role: string;
    readonly from: { readonly norm: string; readonly path: string | null };
    readonly to: { readonly norm: string; readonly path: string | null };
    readonly cites: unknown;
    readonly effective: unknown;
    readonly reason: string;
  },
  Relation,
  | ArgumentsMalformed
  | TextMalformed
  | DateMalformed
  | NotAMember
  | RoleNotLaws
  | NormUnknown
  | PortionUnknown
  | EventUnknown
  | RelationEndsRefused
  | RelationSelf
  | RelationUncited
  | EffectiveMissing
  | DetailRefused
  | DetailNotTaken,
  "authored"
> = relateLawImpl;

/** Takes the handle, and answers the name `kernel/dimension` gave each role law claims. */
export const lawKinds: (law: Law) => Readonly<Record<LawRole, RelationshipKindName>> = lawKindsImpl;

// ---- following a provision across addresses ----

/** One address a provision has been held under: the instrument's key and the portion's path, the norm that held it,
 *  and the renumbering or recodification that moved it there with its effective date or event (`null` for the
 *  address asked from). */
// canon:psn3md — Recodification is followed across addresses, and a provision answers every key and portion it was held under
export type Address = {
  readonly instrument: InstrumentKey | null;
  readonly path: PortionPath | null;
  readonly norm: NormId;
  readonly movedBy: Relation | null;
};

/** Takes a norm and a portion's path (or `null` for the whole), and answers every key and portion the provision has
 *  been held under, following renumbering and recodification both ways, each with the relation that moved it. A
 *  notice that cited law changed follows the provision across these addresses. */
// canon:psn3md — Recodification is followed across addresses, and a provision answers every key and portion it was held under
// canon:m2e783 — A notice that cited law changed follows the provision across addresses
export const addressesOf: Op<
  { readonly norm: string; readonly path: string | null },
  readonly Address[],
  ArgumentsMalformed | NormUnknown | PortionUnknown,
  "look"
> = addressesOfImpl;

/** Takes the handle, the call's context, a norm and a path, and answers its addresses, for the packages above. */
export const addresses: (
  law: Law,
  ctx: CallContext,
  norm: NormId,
  path: PortionPath | null,
) => Outcome<readonly Address[], NormUnknown | PortionUnknown> = addressesImpl;

// ---- rank ----

/** A law's rank among kinds of law as the active profiles state it: the level its source matched (federal, state,
 *  county, city), with the profile fact's basis; or undetermined with why. Never a default. */
// canon:edkds0 — Rank among kinds of law is profile data, and a proposal of which conflicting norm governs never picks a side
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
export type Rank =
  | { readonly norm: NormId; readonly level: string; readonly basis: string }
  | {
      readonly norm: NormId;
      readonly undetermined: "no_source_matches" | "level_unstated" | "profiles_withheld" | "no_profile_active";
    };

/** Takes two or more laws, and answers each one's rank as the profiles state it, side by side. It never says which
 *  governs: a proposal of which conflicting norm governs is labeled and never picks a side. */
// canon:edkds0 — Rank among kinds of law is profile data, and a proposal of which conflicting norm governs never picks a side
// canon:jpe774 — No place is named in the product's behavior or wording; ranks, series, issuers and citation forms are profile data
export const ranks: Op<
  { readonly norms: readonly string[] },
  readonly Rank[],
  ArgumentsMalformed | NormUnknown | NotALaw,
  "look"
> = ranksImpl;

// ---- reading a provision ----

/** What may limit a reading of a provision, which a machine's explanation states: the in-force answer is not "in
 *  force" (versions not held, codifier lag, two versions covering the date); a term the provision uses has no held
 *  definition the record links (`law_defines`); or an exception to it lies in a norm the reader may not see. */
// canon:z7mmxa — A machine's explanation of a rule quotes the provision, states its limits, and is legal information, not legal advice
export type ReadingLimit = "not_in_force_answered" | "no_definition_linked" | "exception_unseen";

/** A provision as read on a date: the norm and path, the version in force and its answer, the provision's quoted
 *  requirements, and, each read with it, its exceptions (`law_excepts` to it), the definitions that apply to it
 *  (`law_defines` to it) and its cross-references (`law_refers_to` from it), and the limits on the reading. The
 *  record's words only: never "the law is", a member's rights, a likely outcome, or what to file. */
// canon:9s14ee — Definitions, cross-references and exceptions are referential relations, so a requirement is read with its exceptions
// canon:s6q2d5 — Law is held at the version in force on the date of an act, at section level, with the standing of the copy
// canon:z7mmxa — A machine's explanation of a rule quotes the provision, states its limits, and is legal information, not legal advice
export type ProvisionReading = {
  readonly norm: NormId;
  readonly path: PortionPath;
  readonly inForce: InForceAnswer;
  readonly requires: readonly CitedPassage[];
  readonly exceptions: readonly Relation[];
  readonly definitions: readonly Relation[];
  readonly references: readonly Relation[];
  readonly limits: readonly ReadingLimit[];
};

/** The norm is not of a kind law registered. */
export type NotALaw = "not_a_law";

/** Takes a law, a portion's path and a date, and answers the provision as read on that date. */
// canon:9s14ee — Definitions, cross-references and exceptions are referential relations, so a requirement is read with its exceptions
// canon:b3280c — The machine proposes laws with their captured text, and never states the law
export const readProvision: Op<
  { readonly norm: string; readonly path: string; readonly date: string },
  ProvisionReading,
  ArgumentsMalformed | NormUnknown | NotALaw | PortionUnknown | DateMalformed,
  "look"
> = readProvisionImpl;

// ---- listing ----

/** The kind named is not one of law's. */
export type KindNotLaw = "kind_not_law";

/** Takes a kind of law (or `null` for all three), an issuer (or `null`), a position and a limit (at most 200), and
 *  answers a page of laws the viewer may see, in id order. */
export const laws: Op<
  {
    readonly kind: string | null;
    readonly issuer: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<{
    readonly norm: NormId;
    readonly kind: NormKind;
    readonly citation: string;
    readonly issuer: EntityId | string;
  }>,
  ArgumentsMalformed | KindNotLaw | PositionMalformed,
  "look"
> = lawsImpl;
