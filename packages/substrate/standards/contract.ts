// The contract of `substrate/standards`: standards, codes conduct is measured against (a building code, a fire code,
// accounting, audit and accreditation codes, an accreditor's requirements), a thin layer over the norms core. It
// registers the kind standard with the core, claims the referential relation incorporates (from a law to a standard,
// with the edition), and validates a standard's own detail (its designation as its issuer writes it, its edition, never
// defaulted, and its access) and a body's adoption of an edition (which edition, its local amendments, its mode). Its
// own read answers which edition was in force for a body on a date. A body's own measurable target is not a standard:
// it is a policy. It owns no table: everything it writes is the core's.

import type { PortionPath } from "@civicsmith/found-passages";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Branded, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { MeaningScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type { CitedPassage, EntityId, Page, PositionMalformed } from "@civicsmith/substrate-entities";
import type { Adoption, BindingFactId, BodyAbove, NormBindings } from "@civicsmith/substrate-norm-binding";
import type {
  ArgumentsMalformed,
  CitationRefused,
  Claimed,
  DateMalformed,
  DetailRefused,
  EntityUnknown,
  KindsClosed,
  Norm,
  NormId,
  Norms,
  NormUnknown,
  NotAMember,
  PortionUnknown,
  RegistrationMalformed,
  Relation,
  RelationEndsRefused,
  RelationSelf,
  RelationUncited,
  Target,
  TextMalformed,
} from "@civicsmith/substrate-norms";
import {
  DESIGNATION_MAX as DESIGNATION_MAXImpl,
  EDITION_MAX as EDITION_MAXImpl,
  editionInForce as editionInForceImpl,
  incorporate as incorporateImpl,
  readStandard as readStandardImpl,
  STANDARDS_PACKAGE as STANDARDS_PACKAGEImpl,
  standardsByDesignation as standardsByDesignationImpl,
} from "./src/declare.ts";
import { AMENDMENTS_MAX as AMENDMENTS_MAXImpl } from "./src/detail.ts";
import { adoptionDetail as adoptionDetailImpl, editionAt as editionAtImpl } from "./src/reads.ts";
import { incorporatesKind as incorporatesKindImpl, startStandards as startStandardsImpl } from "./src/start.ts";

// ---- binding ----

/** What standards declares to the store and to ops: its name, the meaning scope, no table and no id kind (what it
 *  writes is the core's), and its dependencies. */
export const STANDARDS_PACKAGE: PackageDeclaration<MeaningScope> = STANDARDS_PACKAGEImpl;

/** Standards' handle: given by the composition root to the packages that read its own reads (`slice/action`'s
 *  filings read the edition in force). */
export type Standards = Branded<object, "Standards">;

/** The registration with the core was refused; the detail carries the core's code (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Takes standards' ops hold, the core's handle and that of `substrate/norm-binding`; registers with the core the
 *  kind `standard` (whether it binds a body that nothing recorded puts it in force for is undetermined; never imposing; never restrictable; its text
 *  kept inside the team when its access is reading room or paywalled), the role `incorporates` from a statute,
 *  regulation or ordinance to a standard, and its detail validators (below); fills the slot `registerEditionsReader` of
 *  `substrate/norm-binding` with the comparison of two standards' designations, whether an incorporation is of the
 *  whole, and whether an adoption names local amendments; provides every op below; and returns the
 *  handle, or refuses. Called once, at startup, after `startNormBinding` and before `openNorms`. */
// canon:pcme27 — A standard that binds no body here is still held, as a benchmark
// canon:thhz5q — Standards keep team-wide sight
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const startStandards: (
  ops: PackageOps,
  norms: Norms,
  bindings: NormBindings,
) => Outcome<
  Standards,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernelCode?: KindsClosed | Claimed | RegistrationMalformed }
> = startStandardsImpl;

// ---- a standard's own detail ----

/** How a standard's text may be read: free, in a reading room, or behind a paywall; `null` when not recorded, which
 *  reads undetermined. */
// canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
export type Access = "free" | "reading_room" | "paywalled" | null;

/** The longest designation, in characters. */
export const DESIGNATION_MAX: 200 = DESIGNATION_MAXImpl;
/** The longest edition, in characters. */
export const EDITION_MAX: 50 = EDITION_MAXImpl;

/** A standard's detail, which the core holds as its one value: its designation as its issuer writes it, its edition
 *  as written (never defaulted), the edition's own date with the passage that states it (`null` where none is
 *  stated), its access, and a target set by its issuer, which stays with the standard, or `null`. Held whatever is held
 *  of the text. Each edition is its own norm, and this is the one home of its edition: an incorporation's or an
 *  adoption's edition must be the same. */
// canon:4xfetv — A standard is held at its edition, with its designation as its issuer writes it, and an edition is never defaulted
// canon:b0cqe7 — Edition, citation, adoption and access are held whatever is held of the text
// canon:javr9r — A target set by another, such as an accreditor's or a code's, stays with that standard
// canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
export type StandardDetail = {
  readonly designation: string;
  readonly edition: string;
  readonly editionDate: { readonly date: string; readonly cites: CitedPassage } | null;
  readonly access: Access;
  readonly target: Target | null;
};

/** A detail is not an object of its fields, or names a field beyond them (a force's detail, which is none, included);
 *  an incorporation's doesn't say whether it is of the whole;
 *  or an adoption's local amendments are not a list of at most `AMENDMENTS_MAX`. */
export type DetailMalformed = "detail_malformed";
/** A designation is missing, blank or past `DESIGNATION_MAX`. */
export type DesignationMalformed = "designation_malformed";
/** A standard's or an adoption's edition is missing, blank or past `EDITION_MAX`: an edition is never defaulted. */
// canon:4xfetv — A standard is held at its edition, with its designation as its issuer writes it, and an edition is never defaulted
export type EditionMissing = "edition_missing";
/** An edition's date is not a calendar date, or its passage is not within the standard's held text. */
export type EditionDateMalformed = "edition_date_malformed";
/** An incorporation's or an adoption's edition is not the edition of the standard it names. */
export type EditionMismatched = "edition_mismatched";
/** The access is not free, reading room, paywalled or `null`. */
// canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
export type AccessUnknown = "access_unknown";
/** A target is malformed, or a passage of it is not within the standard's held text. */
export type TargetMalformed = "target_malformed";
/** A force is not requires, recommends or allows. */
// canon:9qgwr6 — A clause's force is requires, recommends or allows, read from the text and cited
export type ForceNotAClauseForce = "force_not_a_clause_force";
/** An incorporation names no edition. */
// canon:qbpx3e — Incorporation is a referential relation from a law to a standard carrying the edition, and one with no edition is refused
export type IncorporationWithoutEdition = "incorporation_without_edition";
/** An adoption's mode is not one of the three. */
export type ModeUnknown = "mode_unknown";
/** A local amendment is not a portion the adopting act holds; an event holds none. */
// canon:xy4gby — Local amendments are portions of the adopting act that amend the adopted edition
export type AmendmentNotInAct = "amendment_not_in_act";
/** The adopting act is an event of a contract's signing. */
// canon:kxdy96 — A contract's signing is not an adopting act, and a contract's commitment to a standard never puts it in force for the body
export type SigningNotAdoption = "signing_not_adoption";

/** The codes standards' validators refuse with, which the core carries as `detail_refused`'s detail. */
export type StandardsDetailCode =
  | DetailMalformed
  | DesignationMalformed
  | EditionMissing
  | EditionDateMalformed
  | EditionMismatched
  | AccessUnknown
  | TargetMalformed
  | ForceNotAClauseForce
  | IncorporationWithoutEdition
  | ModeUnknown
  | AmendmentNotInAct
  | SigningNotAdoption;

// ---- adoption, the standards' detail ----

/** The mode of a body's adoption: by reference (a law or rule adopts it), voluntary, or by accreditation. */
// canon:4w31cw — An adoption records who adopted which edition, by what act, from when, with which local amendments, and in which mode
export type AdoptionMode = "by_reference" | "voluntary" | "by_accreditation";

/** The most local amendments one adoption names. */
export const AMENDMENTS_MAX: 200 = AMENDMENTS_MAXImpl;

/** An adoption's detail, which the core holds as its one value: the edition adopted, its local amendments (portions
 *  of the adopting act that amend the adopted edition, each once, in the order first given) and the mode. Given to
 *  `recordAdoption` as its detail. Which clauses an amendment changes isn't said, so by an adoption that names one it can't be
 *  told of any whether it binds the body as it stands. */
// canon:4w31cw — An adoption records who adopted which edition, by what act, from when, with which local amendments, and in which mode
// canon:xy4gby — Local amendments are portions of the adopting act that amend the adopted edition
// canon:7z5tac — Adoption, of a standard
export type AdoptionDetail = {
  readonly edition: string;
  readonly localAmendments: readonly PortionPath[];
  readonly mode: AdoptionMode;
};

// ---- incorporation ----

/** Takes the incorporating law and its portion (or `null`), the standard, the edition incorporated, how much of it the law
 *  takes in (`PartTaken`, a part being one that the standard holds), the passage of the law that makes it and the member's
 *  reason, and records `law_incorporates` through the core, as the caller's act: to the part named, or to the standard, its
 *  detail the edition and, as `whole`, whether the law takes in the whole. Of a relation that names a part, that part is
 *  meant whatever its detail says. What a binding norm so incorporates of a standard binds the body, and no more of it
 *  (`binds` of `substrate/norm-binding`). */
// canon:7b2ck1 — Incorporation, of a standard
// canon:qbpx3e — Incorporation is a referential relation from a law to a standard carrying the edition, and one with no edition is refused
// canon:bfd6v7 — Relations, forces, adoptions, impositions and treatments are each recorded by a member's act
export const incorporate: Op<
  {
    readonly law: { readonly norm: string; readonly path: string | null };
    readonly standard: string;
    readonly edition: string;
    readonly takes: unknown;
    readonly cites: unknown;
    readonly reason: string;
  },
  Relation,
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | NormUnknown
  | PortionUnknown
  | RelationEndsRefused
  | RelationSelf
  | RelationUncited
  | CitationRefused
  | DetailRefused,
  "authored"
> = incorporateImpl;

/** Takes the handle, and answers the name `kernel/dimension` gave `law_incorporates`. */
export const incorporatesKind: (standards: Standards) => RelationshipKindName = incorporatesKindImpl;

// ---- reads ----

/** A standard as standards reads it: the core's norm and its detail, its access answered as a code that the edge
 *  words. The detail is answered as the core answers the norm: an edition's date or a target resting on a passage
 *  that the call may not read in the norm's text (one in a document it may not see, or any passage of a text kept
 *  inside the team, to a caller that is not a member) is `null`, a target being the standard's own words; the
 *  designation, edition and access are answered to every caller. The edition in force reads the detail so. */
// canon:qczjb6 — What members read of a norm
export type StandardRead = { readonly norm: Norm; readonly detail: StandardDetail };

/** The norm is not a standard. */
export type NotAStandard = "not_a_standard";

/** Takes a standard, and answers it with its detail. Its text, and its target, when reading room or paywalled, are
 *  answered to no caller that is not a member. */
export const readStandard: Op<
  { readonly standard: string },
  StandardRead,
  ArgumentsMalformed | NormUnknown | NotAStandard,
  "look"
> = readStandardImpl;

/** Takes a designation as its issuer writes it (or `null`), an edition (or `null`), a position and a limit (at most
 *  200), and answers a page of the standards held, every edition its own norm, in the order they were declared. */
export const standardsByDesignation: Op<
  {
    readonly designation: string | null;
    readonly edition: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<StandardRead>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = standardsByDesignationImpl;

/** Which edition of a standard was in force for a body on a date: the edition, the adoption it rests on, whose that is
 *  (`through`: the body above by whose adoption it holds, with the lines that lead there; `null` for the body's own), and the lag
 *  between the edition's own date (`StandardDetail.editionDate`) and the adoption's start (in days; `null` where the
 *  edition's date is not stated, or the adoption's start is an event dated as a band of days); or undetermined,
 *  naming the adoptions when none decides (naming none), two decide, a start is undetermined, the one that started last
 *  may have ended (`end_undetermined`; one that had ended decides nothing), or it can't be told whether
 *  the body was then part of the one that adopted another edition than the rest give (`part_undetermined`). The body's own
 *  adoptions, and those of each body above it, are each read by themselves; where they give different editions, two
 *  decide. */
// canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
export type EditionInForce =
  | {
      readonly answer: "edition";
      readonly standard: NormId;
      readonly edition: string;
      readonly adoption: BindingFactId;
      readonly through: BodyAbove | null;
      readonly lagDays: number | null;
    }
  | {
      readonly answer: "undetermined";
      readonly why: "none_decides" | "two_decide" | "start_undetermined" | "end_undetermined" | "part_undetermined";
      readonly adoptions: readonly BindingFactId[];
    };

/** The edition in force as a call reads it: the answer by what is left, and `removed`, that something read in a document was
 *  removed, and the day, which told whether one of the editions the call may see binds the body (`BindingRead`), as its
 *  adoption: so an older edition may be answered, or none, for want of what went. It is told to whom `binds` tells it, is
 *  this call's alone, and is empty for anybody else and wherever nothing went. */
// canon:tnxf4b — The removal of cited material is never silent
export type EditionRead = EditionInForce & { readonly removed: readonly RemovedNote[] };

/** Takes a standard's designation or one of its editions' norms (one of the two, never both), a body and a date, and
 *  answers which edition was in force for that body then, from the adoptions, by the body and by each it is part of
 *  (`adoptionsFor` of `substrate/norm-binding`), of every edition held under that designation, one adopted in part
 *  among them; writes nothing. An office that was corrected and the one read in its place are one body (the rule of
 *  that name in `substrate/norm-binding`'s contract), so an adoption by either is. An adoption whose act, or an edition, is a
 *  norm the call may not see is neither read, named nor counted (the core's `NormUnknown`). */
// canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
export const editionInForce: Op<
  {
    readonly designation: string | null;
    readonly standard: string | null;
    readonly body: string;
    readonly date: string;
  },
  EditionRead,
  ArgumentsMalformed | NormUnknown | NotAStandard | EntityUnknown | DateMalformed,
  "look"
> = editionInForceImpl;

/** Takes the handle, the call's context, a designation (trimmed, as the op trims it), a body and a date, and answers
 *  the edition in force, for the packages above. With no edition of the designation held that the call may see, none
 *  decides, and the body is not checked. */
export const editionAt: (
  standards: Standards,
  ctx: CallContext,
  ask: { readonly designation: string; readonly body: EntityId; readonly date: string },
) => Outcome<EditionRead, EntityUnknown | DateMalformed> = editionAtImpl;

/** Takes the handle, the call's context and an adoption the core holds, and answers its detail as standards
 *  validated it, or `null` when the adopted norm is not a standard, or the adoption is not one the core's
 *  `adoptionsOf` lists to the call (withdrawn, or its act, its passage or its start one the call may not see). */
export const adoptionDetail: (standards: Standards, ctx: CallContext, adoption: Adoption) => AdoptionDetail | null =
  adoptionDetailImpl;
