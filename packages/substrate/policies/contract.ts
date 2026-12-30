// The contract of `substrate/policies`: policies, the principles an administration must follow (adopted policies and
// public commitments, a body's own measurable targets among them), a thin layer over the norms core. It registers the
// kinds policy and commitment with the core, claims the referential relation implements, and validates a policy's own
// detail: its family (series, issuer and number), the source of its force, its owner and its target; a provision's
// mandatory or discretionary force, with who holds the discretion and its criteria; and a commitment's text, refused
// when it is only a member's account of what was heard or the team's own sending. It records overrides until an event
// and releases a policy captured from confidential material, each through the core. An exercise of discretion and a
// waiver are events in `substrate/time`, never a store here. It owns no table: everything it writes is the core's.

import type { Figure } from "@civicsmith/found-calc";
import type { PortionPath } from "@civicsmith/found-passages";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Branded, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { ProjectsUnreadable, ReleaseNotOwner, ReleaseUnrestricted } from "@civicsmith/kernel-record";
import type { Actor, MeaningScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type {
  AsJson,
  CitedPassage,
  DocumentId,
  DocumentSight,
  Entities,
  EntityId,
  JurisdictionReader,
  Page,
  PositionMalformed,
} from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  CitationRefused,
  Claimed,
  DeclarationJudged,
  EntityUnknown,
  EventUnknown,
  ForceJudged,
  Issuer,
  KindsClosed,
  Norm,
  NormId,
  Norms,
  NormUnknown,
  NotAMember,
  Override,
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
  POLICIES_PACKAGE as POLICIES_PACKAGEImpl,
  policiesInFamily as policiesInFamilyImpl,
  readPolicy as readPolicyImpl,
  recordImplements as recordImplementsImpl,
  recordOverride as recordOverrideImpl,
  releasePolicy as releasePolicyImpl,
} from "./src/declare.ts";
import { judgeDetail as judgeDetailImpl, judgeForce as judgeForceImpl } from "./src/detail.ts";
import {
  discretionOf as discretionOfImpl,
  implementsKind as implementsKindImpl,
  policyDetail as policyDetailImpl,
  SCAN_MAX as SCAN_MAXImpl,
  targetsOf as targetsOfImpl,
} from "./src/reads.ts";
import {
  registerTextOriginCheck as registerTextOriginCheckImpl,
  startPolicies as startPoliciesImpl,
} from "./src/start.ts";

// ---- binding ----

/** What policies declares to the store and to ops: its name, the meaning scope, no table and no id kind (what it
 *  writes is the core's), and its dependencies. */
export const POLICIES_PACKAGE: PackageDeclaration<MeaningScope> = POLICIES_PACKAGEImpl;

/** Policies' handle: given by the composition root to the packages that read its own reads, and through which the
 *  slot below is filled. */
export type Policies = Branded<object, "Policies">;

/** The registration with the core was refused; the detail carries the core's code. */
export type RegistrationRefused = "registration_refused";

/** Takes policies' ops hold, the core's handle, the jurisdiction reader, entities' handle (through which its validators
 *  and `targetsOf` read whether an entity is held and its kind: a force source's contract, an owner, a discretion's
 *  holder, a body), and the document sight (through which its validators judge that a passage a detail names lies in a
 *  document the caller may see); registers with the core the kinds `policy` and `commitment` (each binds its issuer;
 *  whether one holds for a department or an office that is part of its issuer is judged by `substrate/norm-binding`;
 *  whether it binds any other body is undetermined where nothing recorded says; never imposing; restrictable to the
 *  sight of the confidential material its text was captured from), the role `implements` from a policy or a commitment
 *  to any registered kind, and its detail validators (below); provides every op below; and returns the handle, or
 *  refuses; the detail carries the core's code (`kernelCode`). Called once, at startup, after `startNorms` and before
 *  `openNorms`. */
// canon:nyrt0k — A policy holds for the whole of the body that issued it, its departments included
// canon:jkdhqp — Otherwise whether a policy or a standard binds the body is undetermined, and it is a benchmark only where the record shows that or a member declared it one
// canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
export const startPolicies: (
  ops: PackageOps,
  norms: Norms,
  jurisdiction: JurisdictionReader,
  entities: Entities,
  sight: DocumentSight,
) => Outcome<
  Policies,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernelCode?: KindsClosed | Claimed | RegistrationMalformed }
> = startPoliciesImpl;

// ---- the slot policies declares: where a commitment's text came from ----

/** Where a document a commitment's text lies in came from, as its owner judges it: the body's own words (written or
 *  stated publicly), the team's own sending (its confirming letter among them), or a member's own account of what
 *  they heard; `null` when the check does not know the document. */
// canon:fdzy70 — An official's spoken commitment becomes a norm only once the body confirms it in writing or states it publicly
export type TextOrigin = "body" | "team_sending" | "member_account" | null;

/** A check of where a document came from: takes the call's context and a document, and answers its origin. */
export type TextOriginCheck = (ctx: CallContext, document: DocumentId) => TextOrigin;

/** The two origin checks a commitment needs: the team's own sending, and members' own accounts of what they heard. */
export type TextOriginCheckName = "team_sending" | "member_account";

/** A check of that name is already registered, or policies has served its first call. */
export type SlotClosed = "slot_closed";

/** Takes the handle, a check's name and the check, and registers it; one per name. Filled at startup by the composition
 *  root with `slice/action`'s check of the team's own sending (`team_sending`) and with `slice/content`'s check of
 *  members' own accounts, which are content they authored (`member_account`); policies imports neither. A commitment
 *  whose every text passage lies in a document a check answers `team_sending` or `member_account` is refused; until
 *  both checks are registered, every commitment is refused `text_origin_unreadable`. */
// canon:a78c7q — A commitment whose only text is a member's own account of what they heard is refused
// canon:xjcen7 — The team's own confirming letter is not the body's confirmation
export const registerTextOriginCheck: (
  policies: Policies,
  name: TextOriginCheckName,
  check: TextOriginCheck,
) => Outcome<true, SlotClosed> = registerTextOriginCheckImpl;

// ---- a policy's own detail ----

/** A policy's family: its series, with the issuer and the number, as the profiles' series recognize its citation. */
// canon:rdrym3 — A policy is held in its family, its series with issuer and number, provision by provision
export type Family = { readonly series: string; readonly issuer: string; readonly number: string };

/** Where a policy's force comes from: a delegation, a resolution, an oversight body's approval, a court order or a
 *  contract, with the passage that says so. A contract so cited is held in the contracts dimension, named here by its
 *  entity, never as a norm. */
// canon:06pbe4 — Where a policy's force comes from is recorded and cited
// canon:n9nhe6 — A contract is not a norm; it is held in its own dimension
export type ForceSource =
  | {
      readonly source: "delegation" | "resolution" | "oversight_approval" | "court_order";
      readonly cites: CitedPassage;
    }
  | { readonly source: "contract"; readonly contract: EntityId; readonly cites: CitedPassage };

/** A policy's detail, which the core holds as its one value: its family (`null` when the profiles recognize none, or
 *  for a commitment outside a series), the source of its force (`null` when not recorded), its owner (`null` when its
 *  issuer is its owner), and its target (`null` for none). A detail given holds all four fields; a detail of `null`
 *  holds the family read and nothing else. Every passage it names lies within the policy's held text, and the core
 *  holds each to that text's sight: a read answers `forceSource` and `target` as `null` to a caller who may not see a
 *  passage they rest on, as it answers none held. */
// canon:rdrym3 — A policy is held in its family, its series with issuer and number, provision by provision
// canon:2kvt3h — A policy is always shown with its owner
// canon:vnbvjn — A body's own measurable target is a policy, a commitment, carrying its metric, threshold and period
// canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
export type PolicyDetail = {
  readonly family: Family | null;
  readonly forceSource: ForceSource | null;
  readonly owner: Issuer | null;
  readonly target: Target | null;
};

/** A discretionary provision's detail on its force: the office, body or institution that holds the discretion, and
 *  its stated criteria as cited passages of the provision's own words, or "no criteria stated"; a read leaves out a
 *  criterion the caller may not see. A mandatory provision carries `null`. */
// canon:d0epzv — A policy provision is mandatory or discretionary, and a discretionary one names who holds the discretion and its criteria
export type DiscretionDetail = {
  readonly holder: EntityId;
  readonly criteria: readonly CitedPassage[] | { readonly stated: false };
};

/** A declared family is not the one the citation's series reads as (a family is read from the citation; one given
 *  must be that one). */
// canon:rdrym3 — A policy is held in its family, its series with issuer and number, provision by provision
export type FamilyMismatched = "family_mismatched";

/** A force source is not one of the five, does not cite a passage of the policy's held text, or names a contract
 *  that is not a held entity of kind contract. */
// canon:06pbe4 — Where a policy's force comes from is recorded and cited
// canon:n9nhe6 — A contract is not a norm; it is held in its own dimension
export type ForceSourceMalformed = "force_source_malformed";

/** The owner named is not an entity the caller may read. */
export type OwnerUnknown = "owner_unknown";

/** A target's metric, threshold or period is not cited in the policy's held text, its definition is neither a passage
 *  of that text nor "no definition stated", or its figure is not one (a range for `within`, a single figure
 *  otherwise). */
// canon:re06jy — A target is a norm with a metric, a threshold, a period and the body's own definition of the metric
export type TargetMalformed = "target_malformed";

/** A provision's force is other than mandatory or discretionary. */
// canon:d0epzv — A policy provision is mandatory or discretionary, and a discretionary one names who holds the discretion and its criteria
export type ForceNotAPolicyForce = "force_not_a_policy_force";

/** A discretionary force names no holder, or one that is not an entity the caller may read of kind office, body or
 *  institution. */
// canon:d0epzv — A policy provision is mandatory or discretionary, and a discretionary one names who holds the discretion and its criteria
export type HolderMissing = "holder_missing";

/** A commitment whose every text passage, or, held cited, whose citing passage, lies in a member's own account of what
 *  they heard. */
// canon:a78c7q — A commitment whose only text is a member's own account of what they heard is refused
export type HeardOnly = "heard_only";

/** A commitment whose every text passage, or, held cited, whose citing passage, lies in a member's account or the
 *  team's own sending, one at least in the latter. */
// canon:xjcen7 — The team's own confirming letter is not the body's confirmation
export type OwnSendingOnly = "own_sending_only";

/** Where a commitment's text came from cannot be read: the two origin checks are not both registered yet. */
// canon:a78c7q — A commitment whose only text is a member's own account of what they heard is refused
export type TextOriginUnreadable = "text_origin_unreadable";

/** A detail of another shape: a policy's not of its four fields, a mandatory force's not `null`, or a discretion's
 *  criteria neither passages of the provision's own words the caller may see nor "no criteria stated". */
export type DetailMalformed = "detail_malformed";

/** The codes policies' validators refuse with, which the core carries as `detail_refused`'s detail, and which
 *  `judgeDetail` and `judgeForce` answer. */
export type PoliciesDetailCode =
  | FamilyMismatched
  | ForceSourceMalformed
  | OwnerUnknown
  | TargetMalformed
  | ForceNotAPolicyForce
  | HolderMissing
  | HeardOnly
  | OwnSendingOnly
  | TextOriginUnreadable
  | DetailMalformed;

/** Takes the handle, the call's context and a declaration of a policy or a commitment as the core shows it to
 *  policies' validator, and answers the detail the core would hold, or the code the validator refuses with, which the
 *  core's `declareNorm` tells as the reason of its `detail_refused`. Writes nothing. A kind not policies' is refused
 *  `not_a_policy`. */
export const judgeDetail: (
  policies: Policies,
  ctx: CallContext,
  judged: DeclarationJudged,
) => Outcome<PolicyDetail, PoliciesDetailCode | NotAPolicy> = judgeDetailImpl;

/** Takes the handle, the call's context and a provision's force as the core shows it to policies' validator (the norm's
 *  kind, the force, the provision's own passage and the detail given), and answers the detail the core would hold
 *  (`null` for a mandatory force), or the code the validator refuses with, which the core's `recordForce` tells as the
 *  reason of its `detail_refused`. Writes nothing. A kind not policies' is refused `not_a_policy`. */
// canon:d0epzv — A policy provision is mandatory or discretionary, and a discretionary one names who holds the discretion and its criteria
export const judgeForce: (
  policies: Policies,
  ctx: CallContext,
  judged: ForceJudged,
) => Outcome<DiscretionDetail | null, PoliciesDetailCode | NotAPolicy> = judgeForceImpl;

// ---- implementing a norm ----

/** Takes a policy or commitment and its portion (or `null`), the norm it implements and its portion (or `null`), the
 *  passage of the policy that says so and the member's reason, and records `law_implements` through the core, as the
 *  caller's act. */
// canon:y9gv9v — The referential set: refers to, defines, excepts, implements, incorporates
// canon:bfd6v7 — Relations, forces, adoptions, impositions and treatments are each recorded by a member's act
export const recordImplements: Op<
  {
    readonly policy: { readonly norm: string; readonly path: string | null };
    readonly implemented: { readonly norm: string; readonly path: string | null };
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
  | CitationRefused,
  "authored"
> = recordImplementsImpl;

/** Takes the handle, and answers the name `kernel/dimension` gave `law_implements`. */
export const implementsKind: (policies: Policies) => RelationshipKindName = implementsKindImpl;

// ---- overrides ----

/** The two ends of an override are two portions of one policy: of the same norm, or of versions of one instrument. */
// canon:nx4h7x — A portion may override another policy's portion until an event, and an undated event leaves the answer undetermined
export type SamePolicy = "same_policy";

/** Takes a portion of a policy, the portion of another policy it overrides, until when (an event, or a later revision
 *  of the overriding policy's own key), the passage that says so and the member's reason, and records the override
 *  through the core, as the caller's act. Where the event has no date, the in-force answer is undetermined, never in
 *  force. */
// canon:nx4h7x — A portion may override another policy's portion until an event, and an undated event leaves the answer undetermined
export const recordOverride: Op<
  {
    readonly by: { readonly norm: string; readonly path: string };
    readonly target: { readonly norm: string; readonly path: string };
    readonly until: unknown;
    readonly cites: unknown;
    readonly reason: string;
  },
  Override,
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | NormUnknown
  | NotAPolicy
  | SamePolicy
  | PortionUnknown
  | RelationSelf
  | RelationUncited
  | CitationRefused
  | EventUnknown,
  "authored"
> = recordOverrideImpl;

// ---- release from confidential material ----

/** Takes a policy captured from confidential material and a reason, one sentence, and releases it to the team through
 *  the core, as the act of an owner of one of its projects. A release is never undone: what the policy was drawn from
 *  can't be limited afterward while others see the policy, as `releaseNorm` of `substrate/norms` says. To any other
 *  caller the policy is answered as absent, so this refuses with `norm_unknown` there. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const releasePolicy: Op<
  { readonly policy: string; readonly reason: string },
  { readonly norm: NormId; readonly by: Actor; readonly at: Instant },
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | NormUnknown
  | NotAPolicy
  | ReleaseUnrestricted
  | ReleaseNotOwner
  | ProjectsUnreadable,
  "authored"
> = releasePolicyImpl;

// ---- reads ----

/** The norm is not a policy or a commitment. */
export type NotAPolicy = "not_a_policy";

/** A policy as policies reads it: the core's norm (its owner shown with it: the detail's owner, else its issuer) and
 *  its detail. A restricted one carries the core's "not public" with whose it is to release. */
// canon:2kvt3h — A policy is always shown with its owner
// canon:dcpr8s — Members' words for such a policy are "Not public", with whose it is to release, never "confidential"
export type PolicyRead = { readonly norm: Norm; readonly detail: PolicyDetail; readonly owner: Issuer };

/** Takes a policy or commitment, and answers it with its detail. */
export const readPolicy: Op<
  { readonly policy: string },
  PolicyRead,
  ArgumentsMalformed | NormUnknown | NotAPolicy,
  "look"
> = readPolicyImpl;

/** Takes a series and an issuer (or `null`), a number (or `null`), a position and a limit (at most 200), and answers a
 *  page of the policies held in that family the viewer may see, every version its own norm; a restricted one the
 *  viewer may not see is neither listed nor counted; in the order they were declared. One call reads at most
 *  `SCAN_MAX` policies and commitments, so a page may hold fewer than its limit and still name a next position. */
// canon:rdrym3 — A policy is held in its family, its series with issuer and number, provision by provision
export const policiesInFamily: Op<
  {
    readonly series: string;
    readonly issuer: string | null;
    readonly number: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<PolicyRead>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = policiesInFamilyImpl;

/** The most policies and commitments one call of `policiesInFamily` or `targetsOf` reads. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const SCAN_MAX: 1000 = SCAN_MAXImpl;

/** A target held on a norm as a read gives it, for `substrate/analysis`, which computes whether it was met: the norm,
 *  the target, and its threshold's figure. Never "met" or "not met". */
// canon:xxjdjy — Whether a target was met is a calculation, and the norm holds the target and never computes it
export type HeldTarget = { readonly norm: NormId; readonly target: Target; readonly figure: AsJson<Figure> };

/** Takes the handle, the call's context, a body (or `null` for every body), a position and a limit (at most 200), and
 *  answers a page of the targets held on policies and commitments the context may see, whose issuer or owner is that
 *  body, every version its own norm, in the order they were declared. Like `policiesInFamily`, one call reads at most
 *  `SCAN_MAX` of them, so a page may hold fewer than its limit and still name a next position. */
export const targetsOf: (
  policies: Policies,
  ctx: CallContext,
  body: EntityId | null,
  after: string | null,
  limit: number,
) => Outcome<Page<HeldTarget>, EntityUnknown | ArgumentsMalformed | PositionMalformed> = targetsOfImpl;

/** Takes the handle, the call's context and a norm, and answers its policy detail, or `null` when it is not a policy
 *  or a commitment. */
export const policyDetail: (
  policies: Policies,
  ctx: CallContext,
  norm: NormId,
) => Outcome<PolicyDetail | null, NormUnknown> = policyDetailImpl;

/** A provision's discretion, or `null`, and `removed`, what the call is told went from the norm with a letter's file or a document
 *  (`Norm.removed` of `substrate/norms`), which a confirmed force may be among. */
// canon:tnxf4b — The removal of cited material is never silent
export type DiscretionRead = {
  readonly discretion: DiscretionDetail | null;
  readonly removed: readonly RemovedNote[];
};

/** Takes the handle, the call's context, a norm and a portion's path, and answers that provision's discretion: its
 *  holder and criteria (each criterion the context may not see left out by the core's read), or `null` when its
 *  confirmed force is mandatory or none is confirmed, or the norm is not a policy or a commitment. It is answered
 *  whatever the call's class, a member's who is away included. An exercise of it is an event in time, read there over
 *  the policy. */
// canon:d0epzv — A policy provision is mandatory or discretionary, and a discretionary one names who holds the discretion and its criteria
// canon:ka8qc0 — Each exercise of discretion and each waiver a team can see is an event of the power used
export const discretionOf: (
  policies: Policies,
  ctx: CallContext,
  norm: NormId,
  path: PortionPath,
) => Promise<Outcome<DiscretionRead, NormUnknown | PortionUnknown>> = discretionOfImpl;
