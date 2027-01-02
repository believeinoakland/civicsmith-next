// The contract of `substrate/judgments`: judgments, a thin layer over the norms core. A judgment is a decision, order
// or ruling a court makes, or a regulator, commission or agency makes in a proceeding, with the agency as the
// proceeding's forum. It registers the kinds court and agency with the core, adds two sets of relationship kinds of
// its own, the links from a judgment's passage to the law or policy it reads or requires and the treatments a later
// decision gives an earlier one, each `court_*` and written through the core, and validates a judgment's own detail.
// It owns the proceeding's facet: the forum, number, kind and neutral description of an entity of kind `proceeding`,
// whose parties are organisations' lines. Its reads answer whether a decision still stands on a date, and whether a
// court citation is verified. An agency's rules of general application are law or standards, an Attorney General's
// opinion is a persuasive reading, and an audit or a grand jury's report is evidence: none is a judgment. Its
// facet is the whole team's, in the meaning scope, but for what was read where its caption lies; everything else it writes is the core's.

import type { CourtCitation } from "@civicsmith/found-court-citations";
import type { PortionPath } from "@civicsmith/found-passages";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { despiteHold, RemovedNote } from "@civicsmith/kernel-passages";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
} from "@civicsmith/kernel-store";
import type {
  AsJson,
  CitedPassage,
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
  DateMalformed,
  DetailNotTaken,
  DetailRefused,
  EntityUnknown,
  EventUnknown,
  KindsClosed,
  Norm,
  NormId,
  NormKind,
  Norms,
  NormUnknown,
  NotAMember,
  PassageUnknown,
  PlaceUndetermined,
  PortionUnknown,
  RegistrationMalformed,
  Relation,
  RelationEndsRefused,
  RelationSelf,
  RelationUncited,
  TextMalformed,
} from "@civicsmith/substrate-norms";
import type { Organisations, ProceedingParties } from "@civicsmith/substrate-organisations";
import type { EventId, Time } from "@civicsmith/substrate-time";
import { judgeCitations as judgeCitationsImpl } from "./src/citations.ts";
import {
  CITED_TEXT_MAX as CITED_TEXT_MAXImpl,
  checkCitations as checkCitationsImpl,
  correctProceeding as correctProceedingImpl,
  DESCRIPTION_MAX as DESCRIPTION_MAXImpl,
  ENDING_TREATMENTS as ENDING_TREATMENTSImpl,
  JUDGMENT_FORMS as JUDGMENT_FORMSImpl,
  JUDGMENT_KINDS as JUDGMENT_KINDSImpl,
  JUDGMENTS_PACKAGE as JUDGMENTS_PACKAGEImpl,
  judgmentsIn as judgmentsInImpl,
  KIND_NOT_LISTED as KIND_NOT_LISTEDImpl,
  LINK_KINDS as LINK_KINDSImpl,
  linkJudgment as linkJudgmentImpl,
  NUMBER_MAX as NUMBER_MAXImpl,
  proceedingPutRight as proceedingPutRightImpl,
  proceedings as proceedingsImpl,
  REPORTERS_MAX as REPORTERS_MAXImpl,
  readJudgment as readJudgmentImpl,
  readProceeding as readProceedingImpl,
  recordTreatment as recordTreatmentImpl,
  registerProceeding as registerProceedingImpl,
  stillStanding as stillStandingImpl,
  TREATMENTS as TREATMENTSImpl,
  withdrawProceeding as withdrawProceedingImpl,
} from "./src/declare.ts";
import {
  judgmentsExpungedUnderHold as judgmentsExpungedUnderHoldImpl,
  judgmentsFollowExpunged as judgmentsFollowExpungedImpl,
} from "./src/expunged.ts";
import { proceedingOf as proceedingOfImpl, proceedingsResting as proceedingsRestingImpl } from "./src/proceedings.ts";
import { JUDGMENTS_READINGS as JUDGMENTS_READINGSImpl } from "./src/readings.ts";
import { judgmentDetail as judgmentDetailImpl, judgmentKinds as judgmentKindsImpl } from "./src/reads.ts";
import { standing as standingImpl } from "./src/standing.ts";
import { startJudgments as startJudgmentsImpl } from "./src/start.ts";

// ---- binding ----

/** What judgments declares to the store and to ops: its name, the meaning scope, its tables (the proceeding's
 *  facet, and those that follow a document expunged), no id kind (a facet is keyed by its proceeding's entity; what else it writes is the core's), and its
 *  dependencies. */
export const JUDGMENTS_PACKAGE: PackageDeclaration<MeaningScope> = JUDGMENTS_PACKAGEImpl;

/** What judgments' rows name, for an export, stated for each table: each proceeding's versions, as its history; and
 *  no file or text. The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const JUDGMENTS_READINGS: OwnerReadings = JUDGMENTS_READINGSImpl;

/** Judgments' handle: given by the composition root to the packages above that read its own reads, and to the
 *  composition root's reader that fills `substrate/obligations`' proceeding slot from `proceedingOf`. */
export type Judgments = Branded<object, "Judgments">;

/** What judgments is given at startup: its store handle and ops hold; the handles of the norms core, entities,
 *  organisations (a proceeding's parties) and time (the date of an event a decision's period or a stay rests on); the
 *  jurisdiction reader (the profiles' proceeding kinds); the document sight (a caption's passage); and the clock (when
 *  a facet was recorded). */
export type JudgmentsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly norms: Norms;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly time: Time;
  readonly jurisdiction: JurisdictionReader;
  readonly documents: DocumentSight;
  readonly clock: Clock;
};

/** The registration with the core, or with `kernel/scheduler`, was refused; the detail carries its code. */
export type RegistrationRefused = "registration_refused";

/** The kinds judgments registers, in this order: court, agency. Each reads undetermined for a body nothing puts it in
 *  force for, never a benchmark; none imposes a norm on a body or is restrictable; each is measured against as any
 *  norm is, once its text is held. */
// canon:4z0mxm — Judgment, a decision or order of a court, or of a regulator or agency in a proceeding, held as a norm
// canon:ztny68 — A regulator's or agency's decision in a proceeding is a judgment, with the agency as its forum
// canon:1tzka4 — A determination may be made against a regulator's or agency's decision held as a judgment
export const JUDGMENT_KINDS: readonly NormKind[] = JUDGMENT_KINDSImpl;

/** Takes what judgments is given; registers with the core the kinds `court` and `agency`, its two sets of its own
 *  (`court_link` and `court_treatment`, below, each kind with a hub bound of 1,000) and its detail validators (a
 *  judgment's detail; a relation's detail, judged as the core's `DetailValidators.relation` shows it, with its kind and
 *  both ends' kinds, details and held texts: a `StayUntil` on a stay, a dated end's passage within the later
 *  judgment's held text, `null` on every other treatment and on a link; and a
 *  provision's force: requires, recommends or allows, with no detail);
 *  provides every op below; and returns the handle, or refuses. Called once, at startup, after `startNorms` and
 *  before `openNorms`. */
// canon:q71nkk — `substrate/judgments`: court, regulator and agency judgments
// canon:ftvw91 — A judgment is held as a norm, with its text, its period, and passages cited to the paragraph
// canon:xwdc5d — The judgments dimension covers administrative and quasi-judicial proceedings
export const startJudgments: (
  start: JudgmentsStart,
) => Outcome<
  Judgments,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernelCode?: KindsClosed | Claimed | RegistrationMalformed }
> = startJudgmentsImpl;

/** Takes the handle and judgments' holds on the record and the scheduler, and registers what takes out of every version of a
 *  facet, once the document of its caption is expunged, the caption's passage with the number and the description read
 *  there; and out of each made before that document's file gave way, where the document stays. Until it is called,
 *  no facet can be read. Called once, at startup. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const judgmentsFollowExpunged: (
  judgments: Judgments,
  record: RecordHold,
  scheduler: SchedulerHold,
) => Outcome<true, RegistrationRefused, { readonly kernelCode?: string }> = judgmentsFollowExpungedImpl;

/** A position in what `judgmentsExpungedUnderHold` tells. */
export type JudgmentsUnderHold = Branded<number, "JudgmentsUnderHold">;

/** What so went though a hold stood, for the package that keeps the holds: `despiteHold` of `kernel/passages`. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const judgmentsExpungedUnderHold: (
  judgments: Judgments,
  after: JudgmentsUnderHold | null,
  limit: number,
) => ReturnType<typeof despiteHold<JudgmentsUnderHold>> = judgmentsExpungedUnderHoldImpl;

// ---- a judgment's own detail ----

/** What a judgment is: a decision, an order (a consent decree among them) or a ruling. A report, an audit, an opinion
 *  given as advice or a rule of general application is none of them. */
// canon:dq009p — An agency's rules of general application are law or standards, not judgments
// canon:xwg9nm — Audits, inspector-general reports and grand jury reports are evidence, not judgments
// canon:4z9qqd — An Attorney General opinion is advisory, and is supplied to law as a persuasive reading
export type JudgmentForm = "decision" | "order" | "ruling";

/** The forms, in the order above. */
export const JUDGMENT_FORMS: readonly JudgmentForm[] = JUDGMENT_FORMSImpl;

/** The proceeding a judgment was made in: a registered proceeding, or the passage of the judgment's own text that
 *  names it, until one is registered. An agency's judgment always names one; a court's may name none. */
// canon:ztny68 — A regulator's or agency's decision in a proceeding is a judgment, with the agency as its forum
// canon:dq009p — An agency's rules of general application are law or standards, not judgments
export type MadeIn = { readonly proceeding: EntityId } | { readonly statedBy: CitedPassage } | null;

/** One reporter citation a judgment is known by: the volume, the reporter and the edition (the series the volume is
 *  in) as `found/court-citations` reads them, so a citation to one series never matches another's, and the page; and
 *  the passage of the judgment's held text that states it, or `null` when the member enters it with none. One that such
 *  a passage states goes whole once that text's document is expunged. */
// canon:dnz3wt — A court citation is "verified" only when a held capture the viewer may see states it
export type ReporterCitation = {
  readonly volume: number;
  readonly reporter: string;
  readonly edition: string;
  readonly page: number;
  readonly statedBy: CitedPassage | null;
};

/** The most reporter citations one judgment holds. */
export const REPORTERS_MAX: 20 = REPORTERS_MAXImpl;

/** A judgment's own detail, as the core holds it: its form, the proceeding it was made in, its reporter citations,
 *  and, for an order approving an agreement, the contract entity that holds the agreement (`null` for none). The
 *  order, not the agreement, is the norm. */
// canon:ftvw91 — A judgment is held as a norm, with its text, its period, and passages cited to the paragraph
// canon:gkk30m — A consent decree is a court's order, so a judgment, and the agreement it approves may also be held as a contract
export type JudgmentDetail = {
  readonly form: JudgmentForm;
  readonly madeIn: MadeIn;
  readonly reporters: readonly ReporterCitation[];
  readonly approves: EntityId | null;
};

/** Why judgments' validators refuse a judgment's detail, a provision's force or a relation's detail; carried in the
 *  core's `detail_refused`. */
export type JudgmentsDetailCode =
  /** The detail is not an object of the four fields, or what it says the judgment was made in is of no shape. */
  | "detail_malformed"
  /** The form is not one of `JUDGMENT_FORMS`. */
  | "form_unknown"
  /** An agency's judgment names no proceeding it was made in. */
  | "proceeding_unstated"
  /** The proceeding named is no entity of kind `proceeding` with a registered facet. */
  | "proceeding_unknown"
  /** The issuer is a registered entity other than the forum of the proceeding named. */
  | "issuer_not_forum"
  /** A passage named is not part of the judgment's held text, or the judgment's text is not held; also a stay's dated
   *  end whose passage lies outside the later judgment's held text, as a stay proposed and taken up is judged. */
  | "passage_not_in_text"
  /** A reporter citation is malformed, its reporter and edition are none `found/court-citations` holds, one is given
   *  twice, or more than `REPORTERS_MAX` are given. */
  | "reporter_malformed"
  /** The agreement approved is no entity of kind `contract`, or the judgment is not an order. */
  | "approves_refused"
  /** A stay's end is malformed, or an end was given for a treatment that is not a stay. */
  | "until_malformed"
  /** A `requires` link runs from a judgment whose form is not `order` (a decree's paragraph is an order's). */
  | "requires_not_order"
  /** A provision's force is not one a judgment's provision holds (requires, recommends, allows). */
  | "force_not_judgments"
  /** A detail was given with a provision's force, or with a link. */
  | "detail_not_taken";

/** Takes the handle and a judgment, and answers its detail as held, each passage the call may not see withheld. */
export const judgmentDetail: (
  judgments: Judgments,
  ctx: CallContext,
  norm: NormId,
) => Outcome<JudgmentDetail, NormUnknown | NotAJudgment> = judgmentDetailImpl;

// ---- proceedings ----

/** A proceeding's facet as read: the proceeding's entity; its forum, an organisation; its number as the forum writes
 *  it; its kind, one of the active profiles' proceeding kinds, or `KIND_NOT_LISTED`; its neutral description; the
 *  caption as a citable passage, or `null`; that passage again where its place in its document could not be told when
 *  it was recorded, as the core states it (`PlaceUndetermined`; empty where no caption is answered); its label,
 *  composed on each read from the forum's current label (organisations'), the number and the description, and never
 *  stored; and who recorded it and when. The number and the description count as read where the caption lies. To a
 *  caller who may not see that document all three are answered as if there were none: the caption `null`, the number
 *  and the description empty and left out of the label, with nothing said of it. So they are to everybody once that
 *  document is expunged, or from when the file they were read in gave way while it stays, until a member corrects the
 *  facet. A number or a description recorded with no caption is everybody's; and one that the facet already gave, in
 *  the same words, before it was recorded with this caption stays, throughout, for whoever may see where it was read
 *  then. In either case `removed` tells whoever may see that document, or could as it was expunged, that something
 *  read there went, and the day, and nobody else (`removedNotes` of `kernel/passages`); it is empty otherwise. A
 *  caption may also be added as the entity's alias. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:tnxf4b — The removal of cited material is never silent
// canon:xmv4gf — Proceeding
// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
// canon:4w0qyr — A forum is an organization: a court, a commission, a grand jury, an auditor
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export type ProceedingFacet = {
  readonly proceeding: EntityId;
  readonly forum: EntityId;
  readonly number: string;
  readonly kind: string;
  readonly description: string;
  readonly caption: CitedPassage | null;
  readonly placeUndetermined: PlaceUndetermined;
  readonly removed: readonly RemovedNote[];
  readonly label: string;
  readonly by: Actor;
  readonly at: Instant;
};

/** The longest number, in characters. */
export const NUMBER_MAX: 100 = NUMBER_MAXImpl;
/** The longest description, in characters. */
export const DESCRIPTION_MAX: 300 = DESCRIPTION_MAXImpl;
/** The kind of a proceeding whose own kind the team's places don't list, or for which they list none: a member's
 *  statement of just that, never one taken where nothing was chosen. What it is stands in the description. */
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
export const KIND_NOT_LISTED: "kind_not_listed" = KIND_NOT_LISTEDImpl;

/** The entity is not of kind `proceeding`. */
export type NotAProceeding = "not_a_proceeding";
/** The forum is no entity of an organisation's kind (an institution, a body or an office). */
// canon:4w0qyr — A forum is an organization: a court, a commission, a grand jury, an auditor
export type ForumNotAnOrganisation = "forum_not_an_organisation";
/** The kind is none of the active profiles' proceeding kinds, nor `KIND_NOT_LISTED`, or the profiles disagree on it and
 *  it is withheld. */
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
export type ProceedingKindUnknown = "proceeding_kind_unknown";
/** The proceeding already has a facet; correct it instead. */
export type ProceedingHeld = "proceeding_held";
/** The proceeding has no facet. */
export type ProceedingAbsent = "proceeding_absent";

/** Takes a proceeding entity, its forum, number, kind, neutral description and caption (or `null`), and records its
 *  facet, as the caller's act. Its parties are recorded as organisations' `party_to` lines, never here. The caller
 *  gives their reason, which is kept, as a correction's is. Rung: reasoned. */
// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
export const registerProceeding: Op<
  {
    readonly proceeding: string;
    readonly forum: string;
    readonly number: string;
    readonly kind: string;
    readonly description: string;
    readonly caption: unknown;
    readonly reason: string;
  },
  ProceedingFacet,
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | EntityUnknown
  | NotAProceeding
  | ForumNotAnOrganisation
  | ProceedingKindUnknown
  | PassageUnknown
  | CitationRefused
  | ProceedingHeld,
  "authored"
> = registerProceedingImpl;

/** Takes a proceeding with a facet, the same fields and a reason, and records the corrected facet, as the caller's
 *  act; every earlier facet is kept with who recorded it, when and why it changed. What the caller isn't given of the
 *  facet is replaced like the rest, by what they state. One withdrawn as entered twice stands again. */
export const correctProceeding: Op<
  {
    readonly proceeding: string;
    readonly forum: string;
    readonly number: string;
    readonly kind: string;
    readonly description: string;
    readonly caption: unknown;
    readonly reason: string;
  },
  ProceedingFacet,
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | EntityUnknown
  | ForumNotAnOrganisation
  | ProceedingKindUnknown
  | PassageUnknown
  | CitationRefused
  | ProceedingAbsent,
  "authored"
> = correctProceedingImpl;

/** One of the two proceedings is withdrawn already. */
export type ProceedingWithdrawn = "proceeding_withdrawn";

/** What members put right of a proceeding: that it was withdrawn as entered twice, for which, by whom, when and why
 *  (`null` where it stands), and which others are withdrawn for it. */
export type ProceedingPutRight = {
  readonly withdrawn: {
    readonly stands: EntityId;
    readonly by: Actor;
    readonly at: Instant;
    readonly reason: string;
  } | null;
  readonly also: readonly EntityId[];
};

/** Takes a proceeding that was entered twice, the other one that stands and a reason, and withdraws it, as the caller's
 *  act. `proceedings` leaves it out from then on. Its parties, judgments and duties stay with it, and every other read
 *  answers it as before. `correctProceeding` takes this back. */
// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
export const withdrawProceeding: Op<
  { readonly proceeding: string; readonly stands: string; readonly reason: string },
  ProceedingPutRight,
  ArgumentsMalformed | NotAMember | TextMalformed | EntityUnknown | ProceedingAbsent | ProceedingWithdrawn,
  "authored"
> = withdrawProceedingImpl;

/** Takes a proceeding and answers that, for members alone. */
export const proceedingPutRight: Op<
  { readonly proceeding: string },
  ProceedingPutRight,
  ArgumentsMalformed | EntityUnknown | ProceedingAbsent,
  "look"
> = proceedingPutRightImpl;

/** A proceeding as read: its facet, its parties on the date asked (organisations' lines), and the judgments made in it
 *  that the viewer may see, in the order they were declared. Nothing of a register is stored or answered here: a
 *  register is a reading made by the slice that reads it. */
// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
export type ProceedingRead = {
  readonly facet: ProceedingFacet;
  readonly parties: ProceedingParties;
  readonly judgments: readonly NormId[];
};

/** Takes a proceeding and a date (or `null` for every party ever held), and answers it as read. A calendar date where
 *  the jurisdiction's profile holds no zone places no party on the day: every party ever held is answered undetermined,
 *  why `zone_unstated`. */
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
export const readProceeding: Op<
  { readonly proceeding: string; readonly at: string | null },
  ProceedingRead,
  ArgumentsMalformed | EntityUnknown | ProceedingAbsent | DateMalformed,
  "look"
> = readProceedingImpl;

/** Takes the handle, the call's context and a proceeding, and answers its facet, or refuses one not registered or not
 *  visible. The composition root fills `substrate/obligations`' `registerProceedingReader` with a reader over it
 *  (found and visible, or not), since obligations, beside judgments at level 4, imports it not: obligations holds a
 *  duty with the proceeding it arises in. */
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
export const proceedingOf: (
  judgments: Judgments,
  ctx: CallContext,
  proceeding: EntityId,
) => Outcome<ProceedingFacet, EntityUnknown | ProceedingAbsent> = proceedingOfImpl;

/** Takes a forum (or `null`), a kind (or `null`), a position (a proceeding listed) and a limit (at most 200), and
 *  answers a page of proceedings' facets, in the order their facets were registered, without those withdrawn. */
export const proceedings: Op<
  {
    readonly forum: string | null;
    readonly kind: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<ProceedingFacet>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = proceedingsImpl;

// ---- links from a judgment ----

/** What a judgment's passage does to what it reads: interprets, applies or holds invalid a portion of a held statute,
 *  regulation or ordinance; or requires a portion of a held policy. Each is registered in the set `court_link` as
 *  `court_<link>`, from a court or agency judgment to a portion of a norm of those kinds; `requires` only from an
 *  order (a consent decree's paragraph among them), any other form refused `detail_refused` (`requires_not_order`). */
// canon:s4mh9y — A court's link to the law it reads is interprets, applies or holds invalid, from its passage to a held law's portion
// canon:0n8ye2 — A fourth link, requires, runs from a decree paragraph or a court's or agency's order to a portion of a held policy
export type LinkKind = "interprets" | "applies" | "holds_invalid" | "requires";

/** The kinds, in the order above. */
export const LINK_KINDS: readonly LinkKind[] = LINK_KINDSImpl;

/** The link is not one of `LINK_KINDS`. */
export type LinkUnknown = "link_unknown";
/** The norm a link or a treatment starts from, or a treatment's earlier decision, or the decision asked of, is not a
 *  judgment; the detail names which. */
// canon:s4bj31 — A judgment's link is refused when its source is not a judgment
export type NotAJudgment = "not_a_judgment";
/** A link names the whole of the norm it reaches, not a portion of it. */
export type PortionRequired = "portion_required";

/** Takes a link, the judgment and its paragraph's path (or `null` for the whole), a norm and the path of its portion,
 *  the passage of the judgment that makes the link and the member's reason, and records it through the core, as the
 *  caller's act. A machine's reading of a link is a proposal (`proposeToNorms`). */
// canon:s4mh9y — A court's link to the law it reads is interprets, applies or holds invalid, from its passage to a held law's portion
// canon:s4bj31 — A judgment's link is refused when its source is not a judgment
// canon:bfd6v7 — Relations, forces, adoptions, impositions and treatments are each recorded by a member's act
// canon:13aqb8 — A relation cites a passage of the "from" norm the viewer may read, and a relation from a portion to itself is refused
export const linkJudgment: Op<
  {
    readonly link: string;
    readonly from: { readonly norm: string; readonly path: string | null };
    readonly to: { readonly norm: string; readonly path: string };
    readonly cites: unknown;
    readonly reason: string;
  },
  Relation,
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | LinkUnknown
  | NotAJudgment
  | NormUnknown
  | PortionUnknown
  | PortionRequired
  | RelationEndsRefused
  | RelationSelf
  | RelationUncited
  | CitationRefused
  | DetailRefused
  | DetailNotTaken,
  "authored"
> = linkJudgmentImpl;

// ---- treatment ----

/** What a later decision did to an earlier one. To any judgment: reversed, vacated, depublished, overruled, affirmed,
 *  stayed (a court's decision pending appeal, an agency's on review). To an agency's judgment also: rehearing granted,
 *  modified on petition, annulled or set aside on review. Each is registered in the set `court_treatment` as
 *  `court_<treatment>`, from the later judgment to the earlier, rehearing granted, modified, annulled and set aside
 *  only to a judgment of kind `agency`. */
// canon:t24bx4 — Treatment, of a decision
// canon:xh46j3 — A treatment records what a later decision did to an earlier one, citing its passage, effective at its stated start
export type Treatment =
  | "reversed"
  | "vacated"
  | "depublished"
  | "overruled"
  | "affirmed"
  | "rehearing_granted"
  | "modified"
  | "stayed"
  | "annulled"
  | "set_aside";

/** The treatments, in the order above. */
export const TREATMENTS: readonly Treatment[] = TREATMENTSImpl;

/** The treatments that end a decision's standing from their effective date: reversed, vacated, depublished,
 *  overruled, annulled, set aside. */
// canon:b8a7g7 — Whether a decision still stands on a date is answered standing, not standing or undetermined, never by default
export const ENDING_TREATMENTS: readonly Treatment[] = ENDING_TREATMENTSImpl;

/** Until when a stay holds: a date at day precision with the passage of the later judgment's held text that states it,
 *  an event whose date ends it (none while it is put off and its new day not known, or once it is canceled), or not
 *  stated, which reads "not stated in the record", never "until lifted". The stay holds on the days from its effective
 *  date to the day before its end. A treatment's detail is this for a stay and `null` for every other treatment.
 *  Judgments names the event, and the date and its passage, to the core (`NamedDetail`), so a treatment read by a
 *  viewer `eventOf` refuses the event answers `{ event: null }`, and one read by a viewer who may not read the passage
 *  `{ date: null, cites: null }`; such a stay's end is read as not stated. A stay proposed (`proposeToNorms`) is held
 *  to the same checks: a dated end's passage outside the later judgment's held text is refused `detail_refused`
 *  (`passage_not_in_text`) when proposed and again when taken up. */
// canon:qzdqd7 — Whether a decision still stands depends on the viewer
// canon:b8a7g7 — Whether a decision still stands on a date is answered standing, not standing or undetermined, never by default
export type StayUntil =
  { readonly date: string; readonly cites: CitedPassage } | { readonly event: EventId } | { readonly stated: false };

/** The treatment is not one of `TREATMENTS`. */
export type TreatmentUnknown = "treatment_unknown";
/** A path was given on the earlier decision for a treatment other than a modification, or none for a modification;
 *  the detail names which. */
export type TreatmentPathRefused = "treatment_path_refused";

/** Takes a treatment, the earlier judgment (with the path of the portion a modification changed, `null` otherwise),
 *  the later judgment, the passage of the later judgment that states it, for a stay its end, and the member's reason,
 *  and records it through the core, as the caller's act. It takes effect at the later judgment's stated start, read
 *  from its period and never stored. A machine's reading of a treatment is a proposal (`proposeToNorms`). */
// canon:xh46j3 — A treatment records what a later decision did to an earlier one, citing its passage, effective at its stated start
// canon:bfd6v7 — Relations, forces, adoptions, impositions and treatments are each recorded by a member's act
// canon:13aqb8 — A relation cites a passage of the "from" norm the viewer may read, and a relation from a portion to itself is refused
export const recordTreatment: Op<
  {
    readonly treatment: string;
    readonly decision: { readonly norm: string; readonly path: string | null };
    readonly by: string;
    readonly cites: unknown;
    readonly until: unknown;
    readonly reason: string;
  },
  Relation,
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | TreatmentUnknown
  | NotAJudgment
  | NormUnknown
  | PortionUnknown
  | TreatmentPathRefused
  | EventUnknown
  | DateMalformed
  | RelationEndsRefused
  | RelationSelf
  | RelationUncited
  | CitationRefused
  | DetailRefused
  | DetailNotTaken,
  "authored"
> = recordTreatmentImpl;

/** Takes the handle, and answers the name `kernel/dimension` gave each link and each treatment. */
export const judgmentKinds: (judgments: Judgments) => {
  readonly links: Readonly<Record<LinkKind, RelationshipKindName>>;
  readonly treatments: Readonly<Record<Treatment, RelationshipKindName>>;
} = judgmentKindsImpl;

// ---- whether a decision still stands ----

/** Why a standing answer is what it is. Not standing: a treatment of `ENDING_TREATMENTS` effective on or before the
 *  date; a stay in effect on the date; or, for a portion asked, a modification of that portion effective on or before
 *  the date. Standing: an affirmance effective on or before the date, with nothing that ends or stays it and no
 *  rehearing granted after it whose outcome is not held. Undetermined: no ending treatment or affirmance is held, so
 *  the later history is not read; for a portion asked, a modification by then of what it lies in, of which not all need
 *  have changed, of a part of it, or of one whose number doesn't tell whether one lies in the other
 *  (`may_be_modified`, by `portionRelation` of `found/passages`); a treatment that would decide rests on a later
 *  judgment whose start is not stated, or on an event with no date; a stay began on or before the date and its end is
 *  not stated; or a rehearing granted on or before the date has no outcome held, an affirmance or an ending treatment
 *  effective on or after it and on or before the date (a stay, a modification or another rehearing granted is none). */
// canon:b8a7g7 — Whether a decision still stands on a date is answered standing, not standing or undetermined, never by default
// canon:8ghvb1 — Undetermined is a first-class answer
export type StandingReason =
  | { readonly state: "not_standing"; readonly why: "ended" | "stayed" | "modified"; readonly by: readonly Relation[] }
  | { readonly state: "standing"; readonly why: "affirmed"; readonly by: readonly Relation[] }
  | {
      readonly state: "undetermined";
      readonly why: "history_unread" | "may_be_modified" | "start_unstated" | "stay_end_unstated" | "rehearing_pending";
      readonly by: readonly Relation[];
    };

/** One treatment as the standing read used it: the relation, and the date it took effect (the later judgment's
 *  stated start), or `null` when that start is not stated, or rests on an event with no date, put off or
 *  canceled. */
export type TreatmentRead = { readonly treatment: Relation; readonly effective: string | null };

/** "Does this decision still stand on this date?": the decision and the portion asked (`null` for the whole), the
 *  date, the answer with its reason, every treatment read, and, for the whole, the portions a modification effective
 *  on or before the date changed, which do not stand. A treatment withdrawn, or whose later judgment or passage the
 *  viewer may not read, is not read, so two viewers may be answered differently. `removed` is that of the decision
 *  (`Norm` of `substrate/norms`): something read of it, a treatment a later judgment gave it among this, was in a letter
 *  a passage of which was removed since, and the day. The answer is then what is left, and nobody who is told may take
 *  it for the whole. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:b8a7g7 — Whether a decision still stands on a date is answered standing, not standing or undetermined, never by default
// canon:qzdqd7 — Whether a decision still stands depends on the viewer
export type StandingAnswer = {
  readonly decision: NormId;
  readonly path: PortionPath | null;
  readonly date: string;
  readonly answer: StandingReason;
  readonly treatments: readonly TreatmentRead[];
  readonly changed: readonly PortionPath[];
  readonly removed: readonly RemovedNote[];
};

/** Takes the handle, the call's context, a judgment, a portion's path (or `null`) and a calendar date, and answers
 *  whether it still stands then; writes nothing. */
// canon:b8a7g7 — Whether a decision still stands on a date is answered standing, not standing or undetermined, never by default
// canon:qzdqd7 — Whether a decision still stands depends on the viewer
export const standing: (
  judgments: Judgments,
  ctx: CallContext,
  decision: NormId,
  path: PortionPath | null,
  date: string,
) => Outcome<StandingAnswer, NormUnknown | NotAJudgment | PortionUnknown | DateMalformed> = standingImpl;

/** Takes a judgment, a portion's path (or `null`) and a date, and answers whether it still stands then. */
// canon:b8a7g7 — Whether a decision still stands on a date is answered standing, not standing or undetermined, never by default
export const stillStanding: Op<
  { readonly decision: string; readonly path: string | null; readonly date: string },
  StandingAnswer,
  ArgumentsMalformed | NormUnknown | NotAJudgment | PortionUnknown | DateMalformed,
  "look"
> = stillStandingImpl;

// ---- court citations ----

/** A court citation in a text, judged: verified, naming the judgment and the passage of a held capture the viewer may
 *  see that states it; or not verified, naming the judgments the viewer may see that hold it with no such capture
 *  (none when it resolves to no held judgment). Nothing is refused for being not verified. */
// canon:dnz3wt — A court citation is "verified" only when a held capture the viewer may see states it
// canon:z24sfy — A citation in machine output that does not resolve to a held opinion is labeled "not verified"
export type CitationVerdict =
  | {
      readonly citation: AsJson<CourtCitation>;
      readonly verified: true;
      readonly judgment: NormId;
      readonly by: CitedPassage;
    }
  | { readonly citation: AsJson<CourtCitation>; readonly verified: false; readonly held: readonly NormId[] };

/** A text's court citations judged, in reading order, with the runs `found/court-citations` could not read as one
 *  citation, which are not verified either; and `removed`, what the call is told went of the judgments that an
 *  unverified one names, each letter once (`Norm.removed` of `substrate/norms`), since the passage that stated the
 *  citation may be among it. */
// canon:tnxf4b — The removal of cited material is never silent
export type CitationsJudged = {
  readonly verdicts: readonly CitationVerdict[];
  readonly unread: readonly { readonly start: number; readonly end: number }[];
  readonly removed: readonly RemovedNote[];
};

/** The longest text judged, in characters (Unicode code points). */
export const CITED_TEXT_MAX: 100_000 = CITED_TEXT_MAXImpl;

/** Takes the handle, the call's context and a text (a member's or the machine's), and judges each court citation it
 *  makes against the judgments held; writes nothing. */
// canon:dnz3wt — A court citation is "verified" only when a held capture the viewer may see states it
// canon:z24sfy — A citation in machine output that does not resolve to a held opinion is labeled "not verified"
export const judgeCitations: (
  judgments: Judgments,
  ctx: CallContext,
  text: string,
) => Outcome<CitationsJudged, TextMalformed> = judgeCitationsImpl;

/** Takes a text, and judges each court citation it makes. */
export const checkCitations: Op<
  { readonly text: string },
  CitationsJudged,
  ArgumentsMalformed | TextMalformed,
  "look"
> = checkCitationsImpl;

// ---- reads ----

/** A judgment as read: the norm, its detail, the facet of the proceeding it was made in (`null` when it names none
 *  registered), its links to what it reads or requires, the treatments later judgments gave it, and those it gave
 *  earlier ones, each standing relation the viewer may see both ends of, withdrawn ones left out. */
// canon:ftvw91 — A judgment is held as a norm, with its text, its period, and passages cited to the paragraph
// canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
export type JudgmentRead = {
  readonly norm: Norm;
  readonly detail: JudgmentDetail;
  readonly proceeding: ProceedingFacet | null;
  readonly links: readonly Relation[];
  readonly treatedBy: readonly Relation[];
  readonly treats: readonly Relation[];
};

/** Takes a judgment, and answers it as read. */
export const readJudgment: Op<
  { readonly norm: string },
  JudgmentRead,
  ArgumentsMalformed | NormUnknown | NotAJudgment,
  "look"
> = readJudgmentImpl;

/** The kind named is not one of judgments'. */
export type KindNotJudgments = "kind_not_judgments";

/** Takes a kind of judgment (or `null` for both), a proceeding (or `null`), an issuer (or `null`), a position and a
 *  limit (at most 200), and answers a page of judgments the viewer may see, in the order they were declared. */
export const judgmentsIn: Op<
  {
    readonly kind: string | null;
    readonly proceeding: string | null;
    readonly issuer: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<{
    readonly norm: NormId;
    readonly kind: NormKind;
    readonly form: JudgmentForm;
    readonly citation: string;
    readonly proceeding: EntityId | null;
  }>,
  ArgumentsMalformed | KindNotJudgments | PositionMalformed,
  "look"
> = judgmentsInImpl;

/** Takes the handle, and returns the reader by which is told what here rests on documents that are about to be limited to
 *  some projects, by no edge of the record: each proceeding whose caption, as its facet now stands, is in one of them. A
 *  facet is everybody's, so it is seen still once the document is not, without the caption that shows it, or the number and the description
 *  read there. A judgment is a
 *  norm, whose own reader tells of it and of all recorded of it. It applies no sight. The composition root gives the
 *  reader to `intake/withholding`'s `registerRestingReader`, and names this package among `WithholdingStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const proceedingsResting: (judgments: Judgments) => (documents: readonly Id<string>[]) => readonly Id<string>[] =
  proceedingsRestingImpl;
