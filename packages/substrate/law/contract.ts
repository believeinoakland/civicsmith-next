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
import type { RemovedNote } from "@civicsmith/kernel-passages";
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
  CitationRefused,
  Claimed,
  DateMalformed,
  DetailNotTaken,
  EffectiveMissing,
  EventUnknown,
  InForceAnswer,
  InForceUndone,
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
import { ADDRESSES_MAX as ADDRESSES_MAXImpl, addresses as addressesImpl } from "./src/addresses.ts";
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

/** A force law's validator refuses: not one a law's provision holds (requires, recommends, allows). The core answers
 *  it as `detail_refused`, carrying this code as its `layerCode` where its answer carries a detail. */
// canon:efsctg — Force, of a provision
export type ForceNotLaws = "force_not_laws";

/** The codes law's force validator answers the core: a force not a law's, or a detail given with a law's force
 *  (`DetailNotTaken`, as the core names a detail its layer takes none of). */
export type LawForceRefusal = ForceNotLaws | DetailNotTaken;

/** The registration with the core was refused; the detail carries the core's code (`kernelCode`, the name every start
 *  item's detail uses). */
export type RegistrationRefused = "registration_refused";

/** Takes law's ops hold, the core's handle and the jurisdiction reader; registers with the core law's kinds and roles
 *  and its detail validators (a law's force is requires, recommends or allows, with no detail, its refusals a
 *  `LawForceRefusal`; a law takes no norm, relation or adoption detail); provides every op below; and returns the
 *  handle, or refuses. Called once, at startup, after `startNorms` and before `openNorms`. */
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
  | CitationRefused
  | EffectiveMissing,
  "authored"
> = relateLawImpl;

/** Takes the handle, and answers the name `kernel/dimension` gave each role law claims. */
export const lawKinds: (law: Law) => Readonly<Record<LawRole, RelationshipKindName>> = lawKindsImpl;

// ---- following a provision across addresses ----

/** One address a provision has been held under: the instrument's key and the portion's path, the norm that held it,
 *  and the renumbering or recodification that moved it there with its effective date or event (`null` for the
 *  address asked from).
 *
 *  `holds`: what lies there, by how the numbers of what was moved and of what was asked stand to each other
 *  (`portionRelation` of `found/passages`). `provision`: the provision itself. `more`: a section, or a whole law, that it
 *  lay in when that was moved; the provision's own number there isn't stated. `part`: a part of the provision, at least.
 *  `undetermined`: it can't be told that any of it was held there: the numbering doesn't say so; a part of what was moved
 *  had a move of its own that may have been the provision's; or the number may have been another provision's then: the
 *  provision had left it, or hadn't come to it, or may not have, by the days and the versions that the record states. */
// canon:psn3md — Recodification is followed across addresses, and a provision answers every key and portion it was held under
export type Address = {
  readonly instrument: InstrumentKey | null;
  readonly path: PortionPath | null;
  readonly norm: NormId;
  readonly movedBy: Relation | null;
  readonly holds: "provision" | "more" | "part" | "undetermined";
};

/** The addresses a provision has been held under, the one asked from first, at most `ADDRESSES_MAX`, and whether the
 *  walk stopped there with addresses unread (`truncated`). Those of which it can't be told come last. */
// canon:psn3md — Recodification is followed across addresses, and a provision answers every key and portion it was held under
// canon:gqk82v — Relations between norms are cited, graded claims, walked only in the one bounded exploration
export type Addresses = { readonly addresses: readonly Address[]; readonly truncated: boolean };

/** The most addresses one read answers. */
export const ADDRESSES_MAX: 50 = ADDRESSES_MAXImpl;

/** Takes a norm and a portion's path (or `null` for the whole), and answers every key and portion the provision has
 *  been held under, following renumbering and recodification both ways, each with the relation that moved it, up to
 *  the bound. A move of what the provision lies in moves it too, and one of a part of it that part. A notice that cited
 *  law changed follows the provision across these addresses. */
// canon:psn3md — Recodification is followed across addresses, and a provision answers every key and portion it was held under
// canon:m2e783 — A notice that cited law changed follows the provision across addresses
export const addressesOf: Op<
  { readonly norm: string; readonly path: string | null },
  Addresses,
  ArgumentsMalformed | NormUnknown | PortionUnknown,
  "look"
> = addressesOfImpl;

/** Takes the handle, the call's context, a norm and a path, and answers its addresses, for the packages above. */
export const addresses: (
  law: Law,
  ctx: CallContext,
  norm: NormId,
  path: PortionPath | null,
) => Outcome<Addresses, NormUnknown | PortionUnknown> = addressesImpl;

// ---- rank ----

/** A law's rank among kinds of law as the active profiles state it, read afresh from them: the level of the source
 *  its citation matches now (federal, state, county, city), and the rank the profiles' `law_ranks` give its kind at
 *  that level (1 the highest), with that rank fact's basis; or undetermined with why: no profile active, no source
 *  matches, the source states no level, no rank is stated for the kind at the level, or the profiles disagree on the
 *  source, its level or the rank. Never a default. */
// canon:edkds0 — Rank among kinds of law is profile data, and a proposal of which conflicting norm governs never picks a side
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
export type Rank =
  | { readonly norm: NormId; readonly level: string; readonly rank: number; readonly basis: string }
  | {
      readonly norm: NormId;
      readonly undetermined:
        | "no_source_matches"
        | "level_unstated"
        | "rank_unstated"
        | "profiles_withheld"
        | "no_profile_active";
    };

/** Takes two to 200 laws, and answers each one's rank as the profiles state it, side by side. It never says which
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
 *  force" (versions not held, codifier lag, two versions covering the date); no definition is linked to it
 *  (`law_defines`; the record does not hold which terms a provision uses, so it cannot tell a term undefined); or
 *  something read with it may not apply, or not to all of it: an exception or a definition that lies in a provision not
 *  answered in force at its own version on the date (undetermined, or another version of its instrument in force; of one
 *  recorded of a whole law, what was done to a part of that counts), or one recorded on a part of the provision, or any
 *  relation whose place the numbering doesn't tell. An exception or a definition whose provision is answered not in
 *  force, or overridden, on the date is not read with it. */
// canon:z7mmxa — A machine's explanation of a rule quotes the provision, states its limits, and is legal information, not legal advice
export type ReadingLimit = "not_in_force_answered" | "no_definition_linked" | "related_undetermined";

/** A provision as read on a date: the norm and path, the version in force and its answer, the provision's quoted
 *  requirements, and, each read with it, its exceptions (`law_excepts` to it) and the definitions that apply to it
 *  (`law_defines` to it) from provisions not answered out of force on the date, its cross-references (`law_refers_to`
 *  from the version read, part of its words), and the limits on the reading. What is recorded on the whole law, on the
 *  provision or on one that it lies in is read with it, and so is what is recorded on a part of it, or where the numbering
 *  doesn't tell (`portionRelation` of `found/passages`); each relation names its place. The record's words only: never
 *  "the law is", a member's rights, a likely outcome, or what to file.
 *
 *  `relatedRemoved` tells whoever may see a letter, or could see a document since gone, that something read there was removed, and the day, that bore on
 *  whether an exception or a definition was in force on the date (`InForceAnswer.removed`), as its repeal: so one may
 *  be read here, or left out, by what is left. Of the provision itself `inForce` tells it. It is this call's alone, and
 *  empty wherever nothing went.
 *
 *  `undone`, and `relatedUndone` of the exceptions and definitions, absent where there is none, tell which later events
 *  that had borne on those answers count no more (`InForceUndone` of `substrate/norms`). */
// canon:tnxf4b — The removal of cited material is never silent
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
  readonly relatedRemoved: readonly RemovedNote[];
  readonly undone?: InForceUndone;
  readonly relatedUndone?: InForceUndone;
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
 *  answers a page of laws the viewer may see, in the order they were declared. */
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
