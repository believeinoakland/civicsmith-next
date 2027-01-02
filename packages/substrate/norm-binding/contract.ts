// The contract of `substrate/norm-binding`: whom a norm binds, and what is proposed of norms. It holds bodies'
// adoptions, held laws' impositions, offices' reliances, offices outside what else would hold for them, and members'
// benchmark declarations; answers whether a norm binds a body on a date,
// and everyone a norm binds, with the commitments made under contracts; reads a norm with all of that; and holds
// proposals of every kind, for a norm, a force or a relation too, until a member decides. The norm itself, its words,
// forces and relations, and when it was in force are `substrate/norms`', which this package reads through its contract
// and whose one slot it fills; `substrate/obligations`' read of commitments reaches it through the slot below.
// Everything it holds is team-wide, in the meaning scope, except what the rule below keeps from a call, and a proposal,
// which `readProposal` keeps from a viewer who may not fully see its project or may not see something it names.
//
// Rule: what the call may not see. An adoption, an imposition or a benchmark declaration names norms (the one it is
// of, the norm that adopts, the law that imposes), the first two a passage and events too, and an answer may rest on a
// relation. Where the call may not see one of them, a norm as `NormUnknown` of `substrate/norms` says and a relation as
// its `Relation` does, that adoption, imposition, declaration or relation is neither answered, named, counted nor
// applied, and each answer is worked out as if it were not held. The same holds for everybody of one that was read in a
// document since deleted, or in a file of it that has given way since to a copy without a passage (`readBefore` of
// `kernel/passages`), from the commit in which it was; what is read in the copy counts as any other. A reliance and an
// office recorded as outside go by the same rule, and so does a line by which one body is part of another.
//
// Rule: what holds for the parts of a body. A policy or a law that a body issued, and any norm that it adopted, holds
// for every body that is part of it then (rule: what a body is part of), from the day it holds for that body itself.
// What a court or an agency decided binds whom it names and nobody by this rule, a standard that a body only issued
// binds nobody by it, not the body itself either (rule: whose own), and neither what a law imposes on a body, nor what a
// body relied on, is carried to its parts.
//
// Rule: whose own. A law, a policy or a commitment binds the body that issued it. A decision, an order or a judgment binds
// whom it names, and a standard a body that has taken it on, or that a law or another norm holds to it: neither binds a
// body only because that body made it. While
// nothing else is recorded, that is `not_recorded`, for whoever made it as for anybody else, and never that it doesn't
// bind. By an adoption of its own a body is bound to a standard that it issued as to any other. The kind is the one that
// the norm was declared as.
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
//
// Rule: outside. An office recorded as outside a norm, or outside all, of the kinds recorded, that a body issues, passes
// and adopts, isn't bound by the rule before on the days recorded, and no more is a body that is part of the office, on
// every way that leads through it; by another way that norm still holds. A law or a policy that the office issued,
// what it adopted or relied on itself, what a law imposes on it, and what another norm that binds it incorporates, bind
// it as before. Where nothing binds it, or may, the record shows that the norm doesn't: that is a benchmark, of a law too,
// and whether the office is part of the body needs no telling then. That it is outside all of a body shows that of what the body issued, and of a
// standard that it adopted; never of a law or a policy that another issued and the body adopted, which its adoption then
// doesn't make bind, and of which nothing is recorded else (`not_recorded`, or a benchmark by a member's declaration alone).
// But whether one is part of that office does: where that isn't known, neither is whether it is outside with it
// (`part_undetermined`). A first or a last day that the passage states as a month or a year may be any of its days: on
// each on which the record may hold or not, whether the office is bound can't be told (`date_undetermined`), but where
// something else binds it, or shows it to be outside.
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
//
// Rule: reliance. An office that relied on a policy or a commitment to justify one of its decisions is held to that very
// version on every day on which it is in force, before the decision and after. While the decision has no date that the
// call may read, as once it is put off or canceled, that can't be told.
// canon:eznhp2 — An office that relied on a policy for one decision is held to it in its others
//
// Rule: by which section, and until when. A law imposes a norm, a norm takes another in, and a held norm adopts one, by
// the section that says so: the portion named, or, where none is, each portion held whose passage covers the one cited,
// the innermost, or each of two entered with one passage, though one lies within the other, and where these stand
// differently that isn't known; and where none does, by the whole, so that whatever was done to any part of it since
// bears. What a law imposes or a norm takes in holds by its section while that is in force, and not once it was repealed,
// though the law stands; once it was amended, displaced, or followed by a later version, or where that can't be told otherwise, neither
// can whether it holds: the new text may say the same still. Where the fact or the relation names no portion, one that
// nobody entered may stand in the passage cited too, and be what says so: that each found by the passage is over then
// leaves it open, of an adoption as well, and only the end of the whole norm ends it.
// An adoption ends with the act that made it: from the day on which that norm, or the section named that adopts, was
// repealed, or after its last day; what was done before is held to what was adopted. It can't be told whether it still
// holds (`adoption_undetermined`) from the first day on which its act may have ended, or been amended, moved, displaced or
// followed by a later version; nor from that on which the same body may have begun another edition by a later adoption
// (another version of the instrument, a norm that supersedes the one or is superseded by it, or what the slot
// `registerEditionsReader` calls one), though that one ended since; nor from that of an event that the record says reversed
// or amended an event by which it was made, at which it starts, or by which the norm that made it was enacted, but one that
// was canceled. That nothing states an end is no sign of one.
// From the day of such an event on it can't be told either whether any other norm still holds that it enacted, or that
// starts at it: the norm asked about itself, a law that imposes one or a norm that takes one in (`in_force_undetermined`,
// or `adoption_undetermined` of the last), but where that event enacted its next version, by which it is then told.
// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
//
// Rule: how much is taken in. An adoption, an imposition and a relation by which a norm is taken in each say how much of it
// they take in, unchanged (`PartTaken`), and whether the norm binds is asked of a portion of it, or of the whole. One that
// takes in the whole reaches every portion. One that takes in a part reaches that part and what lies within it, and says
// nothing of what is apart from it, by `portionRelation` of `found/passages`. Whether it reaches the rest can't be told
// (`portion_undetermined`): what holds that part, among it the whole; what the numbering doesn't settle; and all else than
// the very portion where the part is named by what more than one section may have, as "(a)", "paragraph 2" or "B". No more can it
// where the record says that a part was taken in and not which, or says nothing of how much, which is never read as the
// whole; nor of any portion where an adoption changes some of the clauses. A law or a policy that a body issued binds it
// whole, and so does a policy that it relied on. A norm that takes another in is itself asked at the portion that is
// recorded to do so, or whole where none is: a body that took on one chapter of a law isn't bound by what another chapter takes in.
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
// canon:xy4gby — Local amendments are portions of the adopting act that amend the adopted edition
//
// Rule: which reason. Where it can't be told whether a norm binds, `why` is that of the first ground which leaves it so:
// the norm's own first, in the order of `BindingBasis`, and then a norm that incorporates it, whose own reason would
// differ with the way it was reached by; `restsOn` names each.
//
// Rule: what a body is part of. It is told by the standing lines `part_of` that `NormBindingStart.partsOf` gives, at any
// remove. Of the lines from one body to another, each with all that are one body with it (rule: one body), on a day:
//
// | Of these lines | The one is |
// |---|---|
// | one has both its first and its last day recorded, and the day lies within them | part of the other |
// | one shows it on that very day; or one shows it on an earlier day and one, the same or another, on a later, and of them all none ends from the earlier day on and before the later, and none begins after the earlier and up to the later | part of the other |
// | the day lies, for each, before its first day or after its last | not part of it |
// | anything else, as where nothing shows it since | not known to be, by these lines |
//
// A line shows it on its first day, on its last day, and on the day that the document it was read in gives as its own
// (`PartLine.shownOn`), never on the day that was captured. So a line with no days, as a list of departments has it,
// shows it on the day of the list; but a document whose day may lie before the line's first day or after its last, as
// one that founds an office or tells of its end does, shows it on neither side. Of a first or last day that is known
// only as a month, a year or roughly, or is that of an event without a day, any day that it may be is taken against: the
// line shows it on none before the last that the first may be, or after the first that the last may be, and may begin or
// end on each between. One whose last day lies before its first shows nothing, and says of no day that it isn't so. Days
// are compared as they are written, each in the zone it is written in.
//
// That no end is recorded is never taken for its still being so: another team may hold the end, and the two would
// contradict each other. Nor does a line that begins later show it for the time before: an office may have left and come
// back. A member mends it once, by a later document that shows the two so. At several removes each step is judged by
// itself: one that isn't known leaves the whole way so, and one that doesn't hold ends it; and by whichever way a body is
// reached for certain, it is. A circle leads nobody to itself.
//
// Rule: one body. An office that an administrator corrected and the one read in its place are one body, as are two that
// read as the same one (`readAs` of `NormBindingStart`). What was issued by, adopted by, imposed on or declared of any of
// them counts for all, whichever is asked about, for as long as the correction stands. Nothing recorded is changed: an
// adoption, an imposition or a declaration goes on naming the body it was recorded for, where it is listed and in the
// feed, which tells of no correction. No correction is hidden from anybody, so an answer that rests on one tells nothing
// that its reader couldn't learn; what the call may not see (the rule before this) is no more seen under another id.

import type { Validity } from "@civicsmith/found-civil-time";
import type { PortionPath } from "@civicsmith/found-passages";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
} from "@civicsmith/kernel-ops";
import type { despiteHold, RemovedNote, RestingReader } from "@civicsmith/kernel-passages";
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
  Acceptance,
  FreeWords,
  OwnWordsRequired,
  ProposalSetAside,
  Proposed,
  SetAside,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkRequestId,
} from "@civicsmith/kernel-work";
import type { ContractInstrument } from "@civicsmith/substrate-contracts";
import type { CitedPassage, Entities, EntityId, Page, PositionMalformed } from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  CitationRefused,
  CorrectionRefused,
  DateMalformed,
  DetailNotTaken,
  DetailRefused,
  EffectiveMissing,
  EntityUnknown,
  EventUnknown,
  FactId,
  FactUnknown,
  FactWithdrawn,
  Force,
  ForceHeld,
  ForceUnknown,
  HeldMalformed,
  HeldPortion,
  InForceUndone,
  InquiryUnseen,
  Issuer,
  KindUnregistered,
  KnownThrough,
  LimitRead,
  Norm,
  NormId,
  NormKind,
  Norms,
  NormUnknown,
  NotAMember,
  Override,
  PassageUnknown,
  PeriodInverted,
  PlaceUndetermined,
  PortionNotInText,
  PortionUnknown,
  ProposalId,
  ProvisionForce,
  Relation,
  RelationEndsRefused,
  RelationKindUnregistered,
  RelationSelf,
  RelationUncited,
  RelationWrite,
  RestrictionRefused,
  SlotClosed,
  SupersessionRefused,
  TakenBack,
  TextMalformed,
  TextNotHeld,
  Withdrawal,
} from "@civicsmith/substrate-norms";
import type { ChangesSeen, EventId, Time } from "@civicsmith/substrate-time";
import {
  adoptionsBy as adoptionsByImpl,
  adoptionsFor as adoptionsForImpl,
  adoptionsOf as adoptionsOfImpl,
  bindingTurnsOn as bindingTurnsOnImpl,
  binds as bindsImpl,
  bindsWithout as bindsWithoutImpl,
  bodiesBound as bodiesBoundImpl,
  daysToAsk as daysToAskImpl,
  factEvents as factEventsImpl,
  outsideAll as outsideAllImpl,
} from "./src/binding.ts";
import { bodiesAbove as bodiesAboveImpl } from "./src/bodies-above.ts";
import { bindingChangesSeen as bindingChangesSeenImpl } from "./src/changes-seen.ts";
import {
  acceptNormsProposal as acceptNormsProposalImpl,
  BINDING_FACT_ID as BINDING_FACT_IDImpl,
  bindsAt as bindsAtImpl,
  declareBenchmark as declareBenchmarkImpl,
  NORM_BINDING_PACKAGE as NORM_BINDING_PACKAGEImpl,
  NORMS_FREE_WORDS as NORMS_FREE_WORDSImpl,
  NORMS_WORK_KIND as NORMS_WORK_KINDImpl,
  outsideOf as outsideOfImpl,
  proposals as proposalsImpl,
  proposeToNorms as proposeToNormsImpl,
  readNorm as readNormImpl,
  readProposal as readProposalImpl,
  recordAdoption as recordAdoptionImpl,
  recordImposition as recordImpositionImpl,
  recordOutside as recordOutsideImpl,
  recordReliance as recordRelianceImpl,
  setAsideNormsProposal as setAsideNormsProposalImpl,
  whomItBinds as whomItBindsImpl,
  withdrawBinding as withdrawBindingImpl,
} from "./src/declare.ts";
import {
  bindingsExpungedUnderHold as bindingsExpungedUnderHoldImpl,
  bindingsFollowExpunged as bindingsFollowExpungedImpl,
} from "./src/expunged.ts";
import { bindingsChangedAfter as bindingsChangedAfterImpl } from "./src/feed.ts";
import { mayEndBy as mayEndByImpl } from "./src/may-end.ts";
import { NORM_BINDING_READINGS as NORM_BINDING_READINGSImpl } from "./src/readings.ts";
import { bindingResting as bindingRestingImpl } from "./src/resting.ts";
import { partTaken as partTakenImpl } from "./src/shapes.ts";
import {
  registerCommitmentsReader as registerCommitmentsReaderImpl,
  registerEditionsReader as registerEditionsReaderImpl,
  startNormBinding as startNormBindingImpl,
} from "./src/start.ts";

// ---- ids ----

/** The id kind of a fact held here as a row (an adoption, an imposition, a reliance, an office recorded as outside, a
 *  benchmark declaration): prefix `NBF`, opaque. */
export const BINDING_FACT_ID: IdKind<"NBF"> = BINDING_FACT_IDImpl;

/** The id of one of these. */
export type BindingFactId = Id<"NBF">;

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its one id kind and its
 *  dependencies. */
export const NORM_BINDING_PACKAGE: PackageDeclaration<MeaningScope> = NORM_BINDING_PACKAGEImpl;

/** What this package's rows name, for an export: no file, text or history, stated for each table, since a passage names
 *  a document by its id and never by its bytes. The composition root registers it with the package that exports the
 *  record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const NORM_BINDING_READINGS: OwnerReadings = NORM_BINDING_READINGSImpl;

/** The one kind of work this package asks for, a proposal about norms that `proposeToNorms` receives: given by the
 *  composition root to `kernel/work`'s `bindWorkPackage` when it binds this package. Taking one up never has a member
 *  vouch for words not their own: the member's reason is asked of them apart, always in their own words. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const NORMS_WORK_KIND: WorkKind<JsonValue, NormsProposal> = NORMS_WORK_KINDImpl;

/** This package's handle: given by the composition root to the packages that ask whom a norm binds, and through which
 *  the slot below is filled. */
export type NormBindings = Branded<object, "NormBindings">;

/** A line by which a body is part of another, as it stands: its id, the body above, its days as recorded, a bound that is
 *  an event with the event's day, or `null` for that while it gives none; and the day that the document it was read in
 *  gives as its own (`ownDaysOf` of `substrate/time`), `null` where that can't be told or it was read in no document. */
// canon:bze10j — That an office is part of a body on a day is shown by the record, on that day or on both sides of it
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
export type PartLine = {
  readonly line: Id<string>;
  readonly of: EntityId;
  readonly valid: Validity;
  readonly shownOn: string | null;
};
/** Takes a call's context and a body, and answers at once every standing line `part_of` that the call may see from it, or
 *  from any that is one body with it (rule: one body), none left out; and what the call is told went from the lines at
 *  these, of whatever kind, since `substrate/organisations` tells no closer. The composition root makes it of
 *  `officesReadAlike` and `linesConcerning` of that package, page by page, which this one never imports, and of
 *  `ownDaysOf`. */
// canon:tnxf4b — The removal of cited material is never silent
export type PartsReader = (
  ctx: CallContext,
  body: EntityId,
) => { readonly lines: readonly PartLine[]; readonly removed: readonly RemovedNote[] };

/** What this package is given at startup: its store handle; its holds on ops, the record and work (bound with
 *  `NORMS_WORK_KIND`); the handles of norms, entities and time; `partsOf`, the reader of what a body is part of; `readAs`, which answers at once the body to read in a body's place, itself for one never
 *  corrected (rule: one body), bound by the composition root to `officeReadAs` of `substrate/organisations`; and the
 *  clock. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export type NormBindingStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly work: WorkHold;
  readonly norms: Norms;
  readonly entities: Entities;
  readonly time: Time;
  readonly partsOf: PartsReader;
  readonly readAs: (body: EntityId) => EntityId;
  readonly clock: Clock;
};

/** A registration with a kernel package, or in `substrate/norms`' slot, was refused; the detail names which package
 *  (`kernel`) and carries its code (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; registers `BINDING_FACT_ID` as a row kind with the record (each fact is held to a
 *  call only as the head's rule says) and fills `substrate/norms`' slot `registerBesideNorms`; provides every op
 *  below; and returns the handle, or refuses. Called once, at startup, after `startNorms` and before the first call is
 *  served. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const startNormBinding: (
  start: NormBindingStart,
) => Outcome<
  NormBindings,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startNormBindingImpl;

/** Takes the handle and this package's hold on the scheduler, and registers what takes out of it, once a document is
 *  expunged, or a file of it gave way, what was read from it, which nobody is shown by then: the passage of each
 *  adoption, imposition, reliance and office recorded as outside, the day and the detail an adoption states there, the
 *  days that an office is outside, and what a proposal that cites it says.
 *  `bindingsChangedAfter` tells once of each that stood as withdrawn. Called once, at startup. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const bindingsFollowExpunged: (
  bindings: NormBindings,
  scheduler: SchedulerHold,
) => Outcome<true, RegistrationRefused, { readonly kernel?: string; readonly kernelCode?: string }> =
  bindingsFollowExpungedImpl;

/** A position in what `bindingsExpungedUnderHold` tells. */
export type BindingsUnderHold = Branded<number, "BindingsUnderHold">;

/** What so went though a hold stood, and what went of a proposal's words, for the package that keeps the holds:
 *  `despiteHold` of `kernel/passages`. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const bindingsExpungedUnderHold: (
  bindings: NormBindings,
  after: BindingsUnderHold | null,
  limit: number,
) => ReturnType<typeof despiteHold<BindingsUnderHold>> = bindingsExpungedUnderHoldImpl;

// ---- the slot binding declares: commitments made under contracts ----

/** One commitment a contract's clause makes to a norm: the contract entity, the clause (its instrument, a key or the
 *  instrument unpublished at source naming its contract, the version and the section path), the party committed (`null`
 *  when none is recorded) and the clause's passage. Shown apart from adoptions and impositions, as a commitment under
 *  the contract, never as the norm binding the party. */
// canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
// canon:kxdy96 — A contract's signing is not an adopting act, and a contract's commitment to a standard never puts it in force for the body
export type Commitment = {
  readonly contract: EntityId;
  readonly clause: { readonly instrument: ContractInstrument; readonly version: number; readonly path: PortionPath };
  readonly party: EntityId | null;
  readonly cites: CitedPassage;
};

/** The commitments made to a norm, and `removed`, what the call is told went with a letter's file or a document: of one that is listed
 *  no more, or of the clause of one that is. */
// canon:tnxf4b — The removal of cited material is never silent
export type CommitmentsRead = {
  readonly commitments: readonly Commitment[];
  readonly removed: readonly RemovedNote[];
};

/** The read of commitments made to a norm under contracts, which `substrate/obligations` offers: takes the call's
 *  context and a norm, and answers them as the call's sight allows, or refuses with obligations' own code. */
export type CommitmentsReader = (ctx: CallContext, norm: NormId) => Outcome<CommitmentsRead, ForeignCode>;

/** Takes the handle and the reader, and registers it; there is one. Filled once at startup by the composition root with
 *  `substrate/obligations`' read; this package never imports obligations. Until it is filled, `whomItBinds` answers its
 *  commitments as unread, never as none. */
// canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
export const registerCommitmentsReader: (
  bindings: NormBindings,
  reader: CommitmentsReader,
) => Outcome<true, SlotClosed> = registerCommitmentsReaderImpl;

/** Tells at once what the layer of a kind of norm holds in its details: `areEditions`, of two norms that one body adopted,
 *  whether they are editions of the same; `takesWhole`, of a relation by which a norm is taken in and that names no portion
 *  of it, whether it takes in the whole; and `isAmended`, of an adoption's detail, whether some clauses hold for the body
 *  otherwise than the norm has them. */
// canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
// canon:xy4gby — Local amendments are portions of the adopting act that amend the adopted edition
export type EditionsReader = {
  readonly areEditions: (one: Norm, other: Norm) => boolean;
  readonly takesWhole: (relation: Relation) => boolean;
  readonly isAmended: (detail: JsonValue) => boolean;
};

/** Takes the handle and the reader, and registers it; there is one, filled by `startStandards` of `substrate/standards`.
 *  Until it is filled, only versions of one instrument, and norms of which one supersedes the other, are taken for editions
 *  of the same, and no relation is known to take in the whole of a norm. */
// canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
export const registerEditionsReader: (bindings: NormBindings, reader: EditionsReader) => Outcome<true, SlotClosed> =
  registerEditionsReaderImpl;

// ---- whether a norm binds a body ----

/** How much of a norm a law imposes, a body adopted or another norm takes in, as it stands there: the whole of it, with
 *  nothing left out or changed; or a part, by its path, or `null` where it isn't recorded which. What is more than one part
 *  is recorded as several (rule: how much is taken in). */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
export type PartTaken = { readonly whole: true } | { readonly whole: false; readonly path: PortionPath | null };

/** Takes a value from outside, and answers it as how much of a norm was taken in, or `null` where it doesn't say so. */
export const partTaken: (value: unknown) => PartTaken | null = partTakenImpl;

/** A body's adoption of a norm: its id, the body (the adopting act's issuer when the act is a norm), the adopting act
 *  (a held norm, with the portion of it that adopts where one was named, or a dated event), the passage of the act that states it, when it starts (a date or an event), how much of
 *  the norm it takes in (as not recorded, of one from before that was asked), its
 *  kind's detail (a standard's edition, local amendments and mode), the member, the instant, the reason, the proposal
 *  it takes up (`null` too to a viewer who may not see that proposal), and its withdrawal or `null`. Its act or its start is
 *  `withdrawn` where that is an event of which all that the call saw was withdrawn as another was joined into it
 *  (`eventLost` of `substrate/time`), which is named nowhere: whether the adoption had begun can't be told. */
// canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
// canon:nxfm3b — An adoption cites the passage of the adopting act that states it, and the adopting body is that act's issuer
export type Adoption = {
  readonly id: BindingFactId;
  readonly norm: NormId;
  readonly body: EntityId;
  readonly act:
    | { readonly norm: NormId; readonly path?: PortionPath | null }
    | { readonly event: EventId }
    | { readonly withdrawn: true };
  readonly cites: CitedPassage;
  readonly from: { readonly date: string } | { readonly event: EventId } | { readonly withdrawn: true };
  readonly takes: PartTaken;
  readonly detail: JsonValue;
  readonly proposal: ProposalId | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly placeUndetermined: PlaceUndetermined;
  readonly withdrawn: Withdrawal | null;
};

/** The adopting act is neither a held norm nor an event the record holds with a date, neither put off nor canceled, or
 *  its passage is not part of the act: of a norm's held text, or of the portion of it that is named, or of a document an
 *  event's attestations cite. */
export type AdoptingActRefused = "adopting_act_refused";

/** What `recordAdoption` takes in its fields of type `unknown`: the adopting act, its passage, how much of the norm it takes
 *  in, a part being one that the norm holds, and the start, a date being a plain day (`YYYY-MM-DD`). As the type after it, it only names what is taken: each act still judges what it
 *  is given. */
export type AdoptionGiven = Pick<Adoption, "act" | "cites" | "from" | "takes">;

/** Takes a norm, the adopting body (required when the act is an event; read from the act's issuer when it is a
 *  norm, and refused where it is given and isn't that one (rule: one body)), the adopting act, its passage, the start, how much
 *  of the norm it takes in, the kind's detail and a reason, and records the adoption, as the caller's act. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
// canon:nxfm3b — An adoption cites the passage of the adopting act that states it, and the adopting body is that act's issuer
export const recordAdoption: Op<
  {
    readonly norm: string;
    readonly body: string | null;
    readonly act: unknown;
    readonly cites: unknown;
    readonly from: unknown;
    readonly takes: unknown;
    readonly detail: JsonValue;
    readonly reason: string;
  },
  Adoption,
  | ArgumentsMalformed
  | TextMalformed
  | DateMalformed
  | NotAMember
  | NormUnknown
  | EntityUnknown
  | EventUnknown
  | PortionUnknown
  | PassageUnknown
  | CitationRefused
  | AdoptingActRefused
  | DetailRefused
  | DetailNotTaken,
  "authored"
> = recordAdoptionImpl;

/** A held law's imposition of a norm on a named body: its id, the norm, the body, the imposing law and portion, how
 *  much of the norm it imposes (as not recorded, of one from before that was asked), the passage that says so, the member, the instant, the reason, and its withdrawal or `null`. It binds from the imposing
 *  law's own in-force date, while the section that says so stands (rule: by which section, and until when). */
// canon:btmf2m — Imposition
// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
export type Imposition = {
  readonly id: BindingFactId;
  readonly norm: NormId;
  readonly body: EntityId;
  readonly by: { readonly norm: NormId; readonly path: PortionPath | null };
  readonly takes: PartTaken;
  readonly cites: CitedPassage;
  readonly author: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly placeUndetermined: PlaceUndetermined;
  readonly withdrawn: Withdrawal | null;
};

/** The imposing norm is not of a kind that imposes, or its text is not held. */
export type NotAnImposer = "not_an_imposer";

/** What `recordImposition` takes in its fields of type `unknown`: the imposing law with the portion, or `null`, how much
 *  of the norm it imposes, a part being one that the norm holds, and the passage. */
export type ImpositionGiven = Pick<Imposition, "by" | "takes" | "cites">;

/** Takes a norm, a body, the imposing law and portion, how much of the norm it imposes, the passage that says so (within the law's held text, and
 *  within the portion's passage where a portion is named) and a reason, and records the imposition, as the caller's
 *  act. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
export const recordImposition: Op<
  {
    readonly norm: string;
    readonly body: string;
    readonly by: unknown;
    readonly takes: unknown;
    readonly cites: unknown;
    readonly reason: string;
  },
  Imposition,
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | NormUnknown
  | EntityUnknown
  | PortionUnknown
  | PortionNotInText
  | PassageUnknown
  | CitationRefused
  | NotAnImposer,
  "authored"
> = recordImpositionImpl;

/** That an office relied on a policy or a commitment to justify one of its decisions: its id, the norm, the office, the
 *  decision, as an event, `null` for one that was lost to the call (`Adoption`), the passage in which the office does so, the member, the instant, the reason, and its withdrawal
 *  or `null`. */
// canon:eznhp2 — An office that relied on a policy for one decision is held to it in its others
export type Reliance = {
  readonly id: BindingFactId;
  readonly norm: NormId;
  readonly body: EntityId;
  readonly decision: EventId | null;
  readonly cites: CitedPassage;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly placeUndetermined: PlaceUndetermined;
  readonly withdrawn: Withdrawal | null;
};
/** This is no reliance by the office for a decision of its own; the refusal tells why not (`RelianceRefusedFor`). */
export type RelianceRefused = "reliance_refused";
/** Why a reliance is refused: `kind`, the norm is no policy or commitment, since a law, a standard or a court's decision is
 *  relied on by nobody in this sense; `decision`, the event has no date, or was put off or canceled; `office`, the event
 *  names the office (rule: one body) neither among who took part nor among what it concerns; or `passage`, the passage
 *  lies in no document that an attestation of the event cites. Each is judged by what the call may see. Told in `facts` as
 *  `reason`, with this package as its `owner`. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export type RelianceRefusedFor = "kind" | "decision" | "office" | "passage";
/** Takes a policy or a commitment, an office, the decision, the passage in which the office relied on it there, and a
 *  reason, and records the reliance, as the caller's act. Whether the passage's words are the office's own isn't judged:
 *  whoever shows a reliance shows the passage beside it. */
// canon:eznhp2 — An office that relied on a policy for one decision is held to it in its others
export const recordReliance: Op<
  {
    readonly norm: string;
    readonly body: string;
    readonly decision: string;
    readonly cites: unknown;
    readonly reason: string;
  },
  Reliance,
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | NormUnknown
  | EntityUnknown
  | EventUnknown
  | PassageUnknown
  | CitationRefused
  | RelianceRefused,
  "authored"
> = recordRelianceImpl;

/** That an office is outside a norm, or outside all that a body issues, passes and adopts, though it is part of the body:
 *  its id; of which, and with a body the kinds of norm that the passage names, `null` for every one, among which a court's
 *  or an agency's decision never counts; the office; the passage that shows it, of the norm's own text or of any document;
 *  the first and the last day it is so, each a day, a month or a year (`2023-03-01`, `2023-03`, `2023`) as the passage
 *  states it, or `null` where it states none, and then every day on that side counts, however long before or after the
 *  document; the member, the instant, the reason, and its withdrawal or `null`. */
// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
// canon:ynygee — Where a policy says whom it covers, that governs
export type Outside = {
  readonly id: BindingFactId;
  readonly of: { readonly norm: NormId } | { readonly allOf: EntityId; readonly kinds: readonly NormKind[] | null };
  readonly body: EntityId;
  readonly cites: CitedPassage;
  readonly from: string | null;
  readonly to: string | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly placeUndetermined: PlaceUndetermined;
  readonly withdrawn: Withdrawal | null;
};
/** An office can't be outside this; the refusal tells why not (`OutsideRefusedFor`). */
export type OutsideRefused = "outside_refused";
/** Why an office can't be outside it: `court`, it is a court's or an agency's decision, or such a kind is named, which
 *  holds for no parts; `own_issue`, the office issued the norm itself, one that binds it by that, so no standard; or
 *  `one_body`, the office and the body are one (rule: one body). Told in `facts` as `reason`, with this package as its `owner`. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export type OutsideRefusedFor = "court" | "own_issue" | "one_body";
/** What `recordOutside` takes in its fields of type `unknown`: of which, its kinds each once and at least one, or `null`;
 *  and the passage. */
export type OutsideGiven = Pick<Outside, "of" | "cites">;
/** Takes a norm or a body, the office, the passage that shows it, the days or `null` for each, and a reason, and records
 *  that the office is outside, as the caller's act. It needs no line between the two, which may be recorded later. */
// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
export const recordOutside: Op<
  {
    readonly of: unknown;
    readonly body: string;
    readonly cites: unknown;
    readonly from: string | null;
    readonly to: string | null;
    readonly reason: string;
  },
  Outside,
  | ArgumentsMalformed
  | TextMalformed
  | DateMalformed
  | PeriodInverted
  | NotAMember
  | NormUnknown
  | EntityUnknown
  | PassageUnknown
  | CitationRefused
  | OutsideRefused,
  "authored"
> = recordOutsideImpl;
/** Takes an office, and answers what it is standing recorded as outside of, oldest first, and what the call is told
 *  went of it, for the office's own page. */
// canon:tnxf4b — The removal of cited material is never silent
export const outsideOf: Op<
  { readonly body: string },
  { readonly outside: readonly Outside[]; readonly removed: readonly RemovedNote[] },
  ArgumentsMalformed | EntityUnknown,
  "look"
> = outsideOfImpl;

/** A member's declaration that a norm is a benchmark for a body: its id, the norm, the body, the member, the instant,
 *  the reason, and its withdrawal or `null`. It lets the norm be compared against, and settles nothing about whether it
 *  binds: it never makes it bind, nor shows that it doesn't. */
// canon:1ghqrf — Benchmark
// canon:0fxjfx — A member may declare a comparison a benchmark, and a declaration never makes a norm bind
// canon:6b43aw — A benchmark is held, shown and publishable, and the comparison is a fact, not a position on policy
export type BenchmarkDeclaration = {
  readonly id: BindingFactId;
  readonly norm: NormId;
  readonly body: EntityId;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly withdrawn: Withdrawal | null;
};

/** Takes a norm, a body and a reason, and declares the norm a benchmark for that body, as the caller's act. */
// canon:0fxjfx — A member may declare a comparison a benchmark, and a declaration never makes a norm bind
export const declareBenchmark: Op<
  { readonly norm: string; readonly body: string; readonly reason: string },
  BenchmarkDeclaration,
  ArgumentsMalformed | TextMalformed | NotAMember | NormUnknown | EntityUnknown,
  "authored"
> = declareBenchmarkImpl;

/** What a binding answer rests on: the body's issue of the norm, a law, a policy or a commitment (rule: whose own), an
 *  adoption, an incorporating norm, an imposition; its
 *  reliance on it; that it is part of a body, by these lines, which issued the norm or adopted it (`partOf`); that it, or
 *  a body it is part of by these lines, none for its own, is recorded as outside (`outside`), named only where the norm
 *  would else hold by the rule of the parts of a body, or where the answer is a benchmark by it, or can't be told since
 *  the body is only perhaps a part of that office, or the record only perhaps holds on that day. A benchmark names those
 *  alone that show it not to bind: never one that only keeps away another's law which the body above adopted; a
 *  benchmark declaration, or, as `kindDefault`, that nothing recorded puts it in force, whatever its kind. An incorporating norm carries, as
 *  `restsOn`, what its own answer for the body on the date rests on: its issue, adoptions, impositions, reliances,
 *  incorporations, what it is part of and what cuts that; and never a benchmark or `kindDefault`, by which nothing incorporated comes to bind, so that it
 *  may be empty. It carries that where the answer, read from its beginning, first names it for the portion of it that does so; named
 *  again for that one, as where two ways or a circle lead to it, it carries `null`, and so does the norm asked about, for the
 *  portion asked about, whose basis is the answer's own. An adoption, an imposition or a relation that says nothing of the
 *  portion asked about is not named. Nothing the call may not see is named, at any depth (the head's rule). */
export type BindingBasis =
  | { readonly issued: true }
  | { readonly adoption: BindingFactId }
  | {
      readonly incorporatedBy: {
        readonly relation: FactId;
        readonly norm: NormId;
        readonly restsOn: readonly BindingBasis[] | null;
      };
    }
  | { readonly imposition: BindingFactId }
  | { readonly reliance: BindingFactId }
  | {
      readonly partOf: {
        readonly body: EntityId;
        readonly lines: readonly Id<string>[];
        readonly by: { readonly issued: true } | { readonly adoption: BindingFactId };
      };
    }
  | { readonly outside: { readonly fact: BindingFactId; readonly lines: readonly Id<string>[] } }
  | { readonly benchmark: BindingFactId }
  | { readonly kindDefault: "undetermined" };

/** Why a binding answer is undetermined: nothing recorded puts the norm in force for the body on the date, whatever its
 *  kind, as where the body only issued it and it is a standard, an order or a judgment, or where it had ended by
 *  then, or an adoption had, or starts later, which `restsOn` still names; a date or an
 *  adoption needed to decide is undetermined, as where that one may have ended (`adoption_undetermined`), a day among them on which an office may be outside the norm or not; it can't be told whether the body was then part of one that issued or adopted it
 *  (`part_undetermined`), or of an office that is outside it, which `restsOn` names with the lines; or it can't be told whether the norm was in force on the
 *  date; or whether what was taken in reaches the portion asked about (`portion_undetermined`; rule: how much is taken in). */
// canon:jkdhqp — Otherwise whether a policy or a standard binds the body is undetermined, and it is a benchmark only where the record shows that or a member declared it one
// canon:pb1xbd — Otherwise a law's binding is undetermined, and a law is never a benchmark by default
export type BindingUndetermined =
  | "not_recorded"
  | "date_undetermined"
  | "adoption_undetermined"
  | "part_undetermined"
  | "in_force_undetermined"
  | "portion_undetermined";

/** Whether a norm binds a body on a date: binds, benchmark ("not binding on" the body) or undetermined, each naming
 *  what it rests on. A benchmark rests on a record that the office is outside, by which the norm doesn't bind it
 *  (rule: outside); or on a member's declaration alone; `restsOn` names which; and never on nothing being recorded: that
 *  is undetermined. A declaration lets the difference be shown and doesn't settle whether the
 *  norm binds the body, so a label that rests on one alone says so, and whoever states an outcome takes it for undetermined.
 *  Computed from the record on every read, never stored and never taken from a proposal. */
// canon:g6tgnw — Binds
// canon:0b5p2p — Whether a norm binds a body on a date is computed from the record, never stored and never taken from a proposal
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
export type Binding =
  | { readonly answer: "binds"; readonly restsOn: readonly BindingBasis[] }
  | { readonly answer: "benchmark"; readonly restsOn: readonly BindingBasis[] }
  | { readonly answer: "undetermined"; readonly why: BindingUndetermined; readonly restsOn: readonly BindingBasis[] };

/** Whether a norm binds a body on a date, as a call reads it: the answer as the rest of the record bears it out, and
 *  `removed`, what the call is told went of what was recorded of the body (`removedNotes` of `kernel/passages`): that
 *  an adoption, an imposition or a reliance of the norm, or, where it doesn't bind by a ground of its own, of one that
 *  leads to it; or an adoption of either by a body it is part of, or may be, or by one of these of another edition of
 *  either, by which one may have ended; or what recorded the office, or a body it is part of, as outside; or, where the answer names a body above
 *  or a line, any line at the bodies gone through (`PartsReader`), was read in a letter a passage of which was removed
 *  since, or in a document that was, and the day. Of the first three it is told till a later one of that same norm for
 *  the body, which the call may see and which takes in the whole or that same part, as it stands, stands; of an adoption above, till a later one above does; of an office as outside, till a later such record does. That one is outside all of
 *  a body which didn't issue the norm bears on it by that body's adoption: that either went is told to nobody from whom the
 *  other is hidden. Since it is asked of
 *  a body, what went as confidential is told only to whoever could see the document that was removed too. And that
 *  something which bore on whether the norm, one that leads to it or a law that imposes one of them was in force went so,
 *  as `InForceAnswer` of `substrate/norms` tells it: to whoever may see the letter, or could see the document, since it is
 *  of a law. Each is named once, with the last day. It is empty for anybody else, and wherever nothing went; what is
 *  answered as the premise of something else is handed on with it. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type BindingRead = Binding & { readonly removed: readonly RemovedNote[] };

/** Takes the handle, the call's context, a norm, the portion of it that something is judged by, or `null` for the whole, a
 *  body and a calendar date, and answers whether that binds the body on that date (rule: how much is taken in); writes
 *  nothing. A path that the norm doesn't hold is asked as any other. From the day an adoption is stated to start, it is undetermined while the event
 *  that adopts has no date the call may read, or is put off and its new day not known, or canceled. Where the norm
 *  itself was not in force on the date, nothing puts it in force for the body, and nothing left undetermined beside
 *  that is needed to decide. Each norm that leads to this one by incorporations is worked out once in an answer,
 *  however many ways lead from it, and counts on each of them; and a circle of norms that incorporate one another puts
 *  none of them in force, and leaves none undetermined, by itself. What the call may not see is neither read nor named
 *  (the head's rule). An office that was corrected and the one read in its place are answered alike (rule: one body).
 *  Read by obligations, analysis, the slices and the layers. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:pb1xbd — Otherwise a law's binding is undetermined, and a law is never a benchmark by default
// canon:jkdhqp — Otherwise whether a policy or a standard binds the body is undetermined, and it is a benchmark only where the record shows that or a member declared it one
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export const binds: (
  bindings: NormBindings,
  ctx: CallContext,
  ask: {
    readonly norm: NormId;
    readonly path: PortionPath | null;
    readonly body: EntityId;
    readonly date: string;
  },
) => Outcome<BindingRead, NormUnknown | EntityUnknown | DateMalformed> = bindsImpl;

/** What `bindsAt` answers: as `binds`; and, absent where there is none, `undone`, each later event that counts no more for
 *  the call (`InForceUndone` of `substrate/norms`) and had reversed or amended what an adoption rests on, or what a norm or
 *  a law does, by which that was answered. `binds` doesn't tell it. */
export type BindsAtTold = BindingRead & { readonly undone?: InForceUndone };

/** Takes a norm, a body and a date, and answers whether the norm, asked whole, binds the body then, as `binds` does. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
export const bindsAt: Op<
  { readonly norm: string; readonly body: string; readonly date: string },
  BindsAtTold,
  ArgumentsMalformed | NormUnknown | EntityUnknown | DateMalformed,
  "look"
> = bindsAtImpl;

/** Whom a norm binds, as its read lists it: each standing adoption, imposition, reliance and benchmark declaration,
 *  and each office recorded as outside it, or outside all, of its kind, of a body that issued it or, by an adoption
 *  listed here, so one the call sees, adopted it (rule: what is recorded and not counted); and, apart, the commitments
 *  made to it under contracts, or `unread` while obligations' reader is not registered. Each names the body it was
 *  recorded for, though that office was corrected since (rule: one body). What the call may not see is neither listed
 *  nor counted (the head's rule). `adoptionsRemoved`, `impositionsRemoved`, `reliancesRemoved`, `outsideRemoved` and,
 *  where they are read, `commitmentsRemoved` tell whoever may see a letter, or could see a document since gone, that
 *  something read in it went from that list, and the day (`removedNotes` of `kernel/passages`), whatever is read again
 *  since, and nothing of whom it was about. Whether one holds on a day, an adoption that ended among them, is `binds`' to tell. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:t780te — Every norm's read lists whom it binds: each adoption, imposition, reliance and benchmark declaration, and each office outside it
// canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
export type WhomItBinds = {
  readonly adoptions: readonly Adoption[];
  readonly impositions: readonly Imposition[];
  readonly reliances: readonly Reliance[];
  readonly outside: readonly Outside[];
  readonly benchmarks: readonly BenchmarkDeclaration[];
  readonly commitments: readonly Commitment[] | { readonly unread: true } | { readonly refused: ForeignCode };
  readonly adoptionsRemoved: readonly RemovedNote[];
  readonly impositionsRemoved: readonly RemovedNote[];
  readonly reliancesRemoved: readonly RemovedNote[];
  readonly outsideRemoved: readonly RemovedNote[];
  readonly commitmentsRemoved: readonly RemovedNote[];
};

/** A standing adoption as the layers read it: the adoption, and the local days it may have started (one day for a date,
 *  an event's band of days, each bound inclusive, one `null` where the band is open there), or `null` where the event
 *  it starts at, or the event that adopts, has no date the call may read, or is put off and its new day not known, or
 *  canceled. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export type AdoptionHeld = {
  readonly adoption: Adoption;
  readonly start: { readonly first: string | null; readonly last: string | null } | null;
};

/** Takes the handle, the call's context, a norm and, where one body's alone are asked for, that body (rule: one body);
 *  and answers its standing adoptions as `whomItBinds` lists them (the head's rule), oldest first, each with its start
 *  as `binds` reads it, for the layers' own reads (standards' edition in force). That one went is told by `binds` of that
 *  norm for the body (`BindingRead`), which whoever takes its place in the list as a premise asks and hands on. */
// canon:t780te — Every norm's read lists whom it binds: each adoption, imposition, reliance and benchmark declaration, and each office outside it
export const adoptionsOf: (
  bindings: NormBindings,
  ctx: CallContext,
  norm: NormId,
  body?: EntityId,
) => Outcome<readonly AdoptionHeld[], NormUnknown> = adoptionsOfImpl;

/** Takes the handle, the call's context and norms, and answers the ids of the standing adoptions that one of these made,
 *  whatever norm each adopts, oldest first, as far as the call may see each: for whoever leaves out all that a norm says,
 *  since another edition's adoption is named by nothing that was asked of the one adopted before. */
// canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
export const adoptionsBy: (
  bindings: NormBindings,
  ctx: CallContext,
  norms: readonly NormId[],
) => readonly BindingFactId[] = adoptionsByImpl;

/** A body that another is part of, as it is read today (rule: one body); `part`, whether it is so on the day asked about,
 *  or that can't be told; and `lines`: where it is so, those that show it, on every way of which each step is known; else
 *  every line of each step on a way there, but of one that doesn't hold on the day. */
// canon:bze10j — That an office is part of a body on a day is shown by the record, on that day or on both sides of it
export type BodyAbove = {
  readonly body: EntityId;
  readonly lines: readonly Id<string>[];
  readonly part: "yes" | "not_known";
};
/** Takes the handle, the call's context, a body and a day, and answers at once every body it is part of then, or may be,
 *  each once and never itself, those by the fewest steps first and then by id; and with `null` for the day, every body that
 *  a standing line leads to, whatever its days, each `not_known` and with every line on every way there, for a package
 *  that keeps an answer, or has to ask of each line whether it counts. `days` are those on which what these lines tell may
 *  turn, for `bindingTurnsOn`. `removed` is what `partsOf` tells of the body and of
 *  each above it. A line that the call may not see is as none, and nothing says so. The one place where these lines are
 *  walked for what holds for a body. */
// canon:bze10j — That an office is part of a body on a day is shown by the record, on that day or on both sides of it
// canon:nyrt0k — A policy holds for the whole of the body that issued it, its departments included
export const bodiesAbove: (
  bindings: NormBindings,
  ctx: CallContext,
  ask: { readonly body: EntityId; readonly date: string | null },
) => Outcome<
  {
    readonly above: readonly (BodyAbove & { readonly days: readonly string[] })[];
    readonly removed: readonly RemovedNote[];
  },
  EntityUnknown | DateMalformed
> = bodiesAboveImpl;

/** Takes the handle, the call's context, a norm, a body and a day, and answers the standing adoptions that may hold for
 *  the body then: its own, and those of each body above it (`through`, `null` for its own) but where a record of an office
 *  as outside cuts every way there, and none that had ended by then; each as `adoptionsOf` gives it, with whether it may
 *  have ended (`ended`). For the layers' own reads (standards' edition in
 *  force). */
// canon:kbbgga — A law that a body passed and a standard that it adopted hold for its departments too, on the same terms as its policies
export const adoptionsFor: (
  bindings: NormBindings,
  ctx: CallContext,
  ask: { readonly norm: NormId; readonly body: EntityId; readonly date: string },
) => Outcome<
  readonly (AdoptionHeld & { readonly through: BodyAbove | null; readonly ended: "no" | "not_known" })[],
  NormUnknown | EntityUnknown | DateMalformed
> = adoptionsForImpl;

/** A fact by which a norm may bind a body or not: what it is, the body it was recorded for, `allOf`, the body all of whose
 *  norms, or of some kinds, that one is outside of, else `null`; and the document it was read in, by which whoever counts
 *  by documents tells whether it counts. */
export type BindingFact = {
  readonly fact: BindingFactId;
  readonly is: "adoption" | "imposition" | "reliance" | "outside";
  readonly body: EntityId;
  readonly allOf: EntityId | null;
  readonly document: Id<string>;
};
/** What may move whether a norm binds a body by one of the norms that lead to that: `norm`, the one asked about or one
 *  that incorporates it; `facts`, the adoptions of it by the body and by each above it, its impositions on the body, the
 *  body's reliances on it, what records the body, or one above it, as outside, and the adoptions by a body that one is
 *  outside all of, since that record bears on the norm by these alone where the body didn't issue it, and the adoptions of
 *  another edition by which one of these may have ended; `lines`, each on a way to a body above
 *  that issued or adopted it, or to an office above that is outside it; `days`, in order, each
 *  on which whether it binds may turn by those lines, by the days of such records, by whether the norm, one of `laws` or
 *  one of `provisions` was in force, or by any other sign that an adoption may have ended, and the day before each: so
 *  between two of them the answer turns by none of these, and what an adoption
 *  begun meanwhile makes of it shows on the later (`daysToAsk`); `laws`, each that imposes it so, and each act by which an
 *  adoption named was made, on whose own force that rests; `provisions`, of each imposition, each adoption by a norm and
 *  each relation that takes the norm in, the portion by which it does, or may (rule: by which section), `null` where none held is
 *  known to, so that what was done to any part of that norm bears: ask of it `asRule`; `events`, each at which such an
 *  adoption starts or by which it was made, that is the decision of such a reliance, or by which one of `reversals` was
 *  done that has no `next`, or one that tells only once it has started; and `reversals`, each relation by which a later event reversed or amended one by which such an
 *  adoption was made or starts, or by which the norm or one of `laws` was enacted or ended, or an override of it, with that one's `next` version where the
 *  later event enacted it: a sign only for whoever leaves that version out. How a norm, a law, a line or an event stands is
 *  their owners' to tell, and nothing of it is said here. What takes in another part than the one judged is among these too.
 *  A day may tell of what others may not see: none is ever kept or shown, nor how many there are. By what one of these norms
 *  may have ended, moved or given way isn't told here: whoever leaves out what doesn't count asks `mayEndBy` too. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
export type BindingTurnsOn = {
  readonly norm: NormId;
  readonly facts: readonly BindingFact[];
  readonly lines: readonly Id<string>[];
  readonly days: readonly string[];
  readonly laws: readonly NormId[];
  readonly provisions: readonly { readonly norm: NormId; readonly path: PortionPath | null }[];
  readonly events: readonly EventId[];
  readonly reversals: readonly (TakenBack & { readonly next: NormId | null })[];
};

/** Takes the handle and the call's context, and answers at once each standing record that an office is outside all of a
 *  body: its id, the office, the body, and the kinds of norm it covers, `null` for every one. For a package that keeps an
 *  answer: once that body is corrected to one that issued or adopted a norm of such a kind, or a correction of either is
 *  taken back, the answer may be another (rule: one body), which no feed here tells. */
// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export const outsideAll: (
  bindings: NormBindings,
  ctx: CallContext,
) => readonly {
  readonly fact: BindingFactId;
  readonly body: EntityId;
  readonly allOf: EntityId;
  readonly kinds: readonly NormKind[] | null;
}[] = outsideAllImpl;

/** Takes the handle, the call's context, a norm and what tells whether a body is the one meant, which is asked of the body
 *  that something was recorded for, and, where that isn't it, of the one read in its place (rule: one body); and the
 *  bodies above that one, as `bodiesAbove` gives them for no day; and
 *  answers at once what it turns on whether the norm binds that body, on any date and whatever `binds` answers now: the
 *  norm first, then every one that leads to it by incorporations, however far, each once, by the facts that stand. For a package that keeps an answer and has to know that it may have been another for a while.
 *  The head's rule holds, so it is asked for what is so with a context that sees the whole record, as the scheduler's own
 *  calls do. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
export const bindingTurnsOn: (
  bindings: NormBindings,
  ctx: CallContext,
  norm: NormId,
  isBody: (body: EntityId) => boolean,
  above: readonly (BodyAbove & { readonly days: readonly string[] })[],
) => Outcome<readonly BindingTurnsOn[], NormUnknown> = bindingTurnsOnImpl;

/** Takes the handle and facts as `bindingTurnsOn` gives them, and answers at once the events that they name, by the ids
 *  they were kept by, each with when its fact was recorded, for who asks `knownBy` of `substrate/time` who knew the event
 *  then: an adoption's act and start, a reliance's decision, and of any other fact none. Internal: it applies no sight,
 *  and no id of it is named to anybody. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const factEvents: (
  bindings: NormBindings,
  facts: readonly Pick<BindingFact, "fact" | "is">[],
) => readonly { readonly event: EventId; readonly at: Instant }[] = factEventsImpl;

/** Takes the first and the last day that something may have been on, and what it turns on whether a norm binds the body; and
 *  answers the days, in order, on which `binds` is asked to tell whether it bound then: the two, and each between them on
 *  which that may turn. An office may be part of a body at both ends and not between, or be recorded as outside for a while,
 *  and of two laws that impose the norm one may have ended before the other began, so the two alone don't tell. Where the
 *  answers differ, it can't be told. */
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
export const daysToAsk: (
  span: { readonly first: string; readonly last: string },
  turns: readonly Pick<BindingTurnsOn, "days">[],
) => readonly string[] = daysToAskImpl;

/** A body on whose account `binds` may answer, as it was recorded; `binds`, whether by something that may put the norm in
 *  force for it, and not by a benchmark alone; or `null`, where all that is recorded of it is that it issued a standard,
 *  which settles neither whether that binds it nor that it doesn't (rule: whose own). */
export type BodyBound = { readonly body: EntityId; readonly binds: boolean | null };

/** Takes the handle, the call's context and a norm, and answers at once, each once, every body on whose account `binds`
 *  may answer of any: the issuer of the norm and of each that leads to it by incorporations, but of an order or a judgment,
 *  whom each of these was adopted by or imposed on, who relied on it, who is recorded as outside it or all of whose norms one is outside of, and
 *  for whom the norm itself was declared a benchmark. What is part of one of them isn't told: that is asked of the body in
 *  question, and of each `bodiesAbove` gives. For a package that keeps an answer:
 *  once one of them is corrected to the body asked about, or a correction of it is taken back, the answer may be another
 *  (rule: one body), which no feed here tells. The head's rule holds. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export const bodiesBound: (
  bindings: NormBindings,
  ctx: CallContext,
  norm: NormId,
) => Outcome<readonly BodyBound[], NormUnknown> = bodiesBoundImpl;

/** Answers as `binds` does, but as though each thing named in `without` put nothing in force for the body: an adoption,
 *  an imposition or a reliance; what records one as outside, a line, or one of `reversals`, each then as though it were not
 *  recorded; the `next` version of one, which then tells nothing of what that reversal did; an event, which then gives no day; a law or a norm that leads to the one asked about, which then says nothing;
 *  or a body, with all that was issued by it or recorded for it under that id. What it finds to bind is bound by the rest alone, so whoever names all that moved since a day
 *  learns whether something that stood unmoved bound the body all the while.
 *  A letter that isn't left out still tells what it does of an event or an act that is, and only when is not known: so by
 *  an adoption that starts at such an event or was made by such an event or norm, and by a reliance for such a decision, it
 *  can't be told whether the norm binds; a line that begins or ends at such an event may do so on any day; and an adoption of another edition, or a relation by which a vote was taken back,
 *  stays a sign, from any day where it is by such an event.
 *  `without` is asked of the norms' owner as `uncounted` of `InForceAsk` too, so a norm in it neither follows nor corrects
 *  another, and whether it overrides one isn't known, unless a paper that counts says that it wasn't in force. `silent`, absent for none: norms that say nothing themselves, as one in `without`, but count for how
 *  others stood. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
export const bindsWithout: (
  bindings: NormBindings,
  ctx: CallContext,
  ask: {
    readonly norm: NormId;
    readonly path: PortionPath | null;
    readonly body: EntityId;
    readonly date: string;
  },
  without: ReadonlySet<string>,
  silent?: ReadonlySet<string>,
) => Outcome<BindingRead, NormUnknown | EntityUnknown | DateMalformed> = bindsWithoutImpl;

/** Something by which a norm may have ended, moved or given way, by the id that `uncounted` of `InForceAsk` and `without` of
 *  `bindsWithout` take; and the documents that show it, every one of which has to count for it to count: `null` for an
 *  event, whose own are `substrate/time`'s to tell. `of`: where it only gives a day, the norms whose day, or whose act's,
 *  that is, so that whoever leaves all of those out needn't ask of it; empty for a thing that stands for itself. */
export type MayEnd = {
  readonly id: Id<string>;
  readonly documents: readonly Id<string>[] | null;
  readonly of: readonly NormId[];
};

/** Takes norms, and answers at once all of these for them, each once. Of each norm and of what supersedes it, step
 *  after step: every relation that ends, changes or moves it, by its own letter alone, and the norm that does; every
 *  override, by its own letter too, and the norm that overrides, with all that may end that one; and every other
 *  version of the norm and of one that overrides it. Of each, and of the norm's own end, the event or the document
 *  that gives a day stands by itself, as does that of the day through which a codifier's copy is current; and what
 *  took back a vote behind another version or one that overrides it. What took back one behind the norm itself
 *  `takenBack` and `BindingTurnsOn` tell, and its own first day and the days it was known in force aren't among these.
 *  Asked with the whole record's sight, for whoever leaves out what doesn't count, or with a project's own, by which
 *  what it may not see is as none: never kept, shown or counted. */
// canon:3nfd2b — Norms that share an instrument key are its versions
export const mayEndBy: (bindings: NormBindings, ctx: CallContext, norms: readonly NormId[]) => readonly MayEnd[] =
  mayEndByImpl;

/** Takes a norm, and answers whom it binds. */
// canon:t780te — Every norm's read lists whom it binds: each adoption, imposition, reliance and benchmark declaration, and each office outside it
export const whomItBinds: Op<{ readonly norm: string }, WhomItBinds, ArgumentsMalformed | NormUnknown, "look"> =
  whomItBindsImpl;

/** Takes the handle, and returns the reader by which is told what here rests on documents that are about to be limited
 *  to some projects, by no edge of the record: each norm of which a standing adoption, imposition, reliance or office recorded
 *  as outside, seen outside those projects with every norm it names, names a passage of one of them, or an event that goes
 *  with them; and each such record that an office is outside all of a body, itself, since it names no norm. What was
 *  withdrawn, and what was only proposed, rests on nothing. The composition root gives the reader to
 *  `intake/withholding`'s `registerRestingReader`, and names this package among `WithholdingStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const bindingResting: (bindings: NormBindings) => RestingReader = bindingRestingImpl;

// ---- withdrawing a fact ----

/** Takes the id of an adoption, an imposition, a reliance, an office recorded as outside or a benchmark declaration, and a
 *  reason, and withdraws it, kept with who, when and why, as the caller's act. Nothing here is edited or removed. */
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
export const withdrawBinding: Op<
  { readonly fact: string; readonly reason: string },
  { readonly fact: BindingFactId; readonly withdrawn: Withdrawal },
  ArgumentsMalformed | TextMalformed | NotAMember | FactUnknown | FactWithdrawn,
  "authored"
> = withdrawBindingImpl;

// ---- proposals ----

/** What may be proposed: a norm (with its text, or with none, in which case it is adopted as a measure only once a
 *  member names its text; and the project it is made for, or `null`), a force, a relation, an adoption or an
 *  imposition. A proposal is stored apart, labeled with who proposed it and whether it is machine work, and is never
 *  read as what it proposes. */
// canon:8qs4rb — A proposed norm is stored apart, labeled with its proposer, and never read as a norm
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
// canon:bfd6v7 — Relations, forces, adoptions, impositions and treatments are each recorded by a member's act
export type NormsProposal =
  | {
      readonly norm: {
        readonly citation: string;
        readonly kind: NormKind | null;
        readonly issuer: Issuer | null;
        readonly text: readonly CitedPassage[];
        readonly why: string;
        readonly project: Id<string> | null;
      };
    }
  | {
      readonly force: {
        readonly norm: NormId;
        readonly path: PortionPath;
        readonly force: Force;
        readonly cites: CitedPassage;
        readonly why: string;
      };
    }
  | { readonly relation: { readonly write: RelationWrite; readonly why: string } }
  | {
      readonly adoption: {
        readonly norm: NormId;
        readonly act: { readonly norm: NormId } | { readonly event: EventId };
        readonly cites: CitedPassage;
        readonly why: string;
      };
    }
  | {
      readonly imposition: {
        readonly norm: NormId;
        readonly body: EntityId;
        readonly by: { readonly norm: NormId; readonly path: PortionPath | null };
        readonly cites: CitedPassage;
        readonly why: string;
      };
    };

/** A proposal as held: its id, the request it answers (`null` where it answers none), what it proposes, who proposed
 *  it, whether it is machine work, when, its passages whose place could not be told, what it was adopted as (`null`
 *  where it was not, or the viewer may not see what it made), and by whom and when, told by the same; and who set it
 *  aside, when and why (`null` where none did), which stays beside its adoption. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export type HeldProposal = {
  readonly id: ProposalId;
  readonly request: WorkRequestId | null;
  readonly proposal: NormsProposal;
  readonly by: Actor;
  readonly machine: boolean;
  readonly at: Instant;
  readonly placeUndetermined: PlaceUndetermined;
  readonly adoptedAs: Id<string> | null;
  readonly taken: Omit<SetAside, "reason"> | null;
  readonly setAside: ProposalSetAside | null;
};

/** Where a machine's own words stand in what it proposes (`FreeWords` of `kernel/work`, and the rule of its head). The
 *  citation of a proposed norm, the name of its issuer and the detail of a relation are the proposal itself; why it is
 *  proposed, and the reason a relation is to be written with, stand beside it. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const NORMS_FREE_WORDS: FreeWords = NORMS_FREE_WORDSImpl;

/** Which text a refusal here calls malformed, beside those of `RefusedPart` of `substrate/norms`: why a proposal is
 *  made. Told in `facts` as `field`, with this package as its `owner`. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export type ProposalText = "why";

/** Takes a proposal arriving through `kernel/work`, and stores it apart under its own new id, replacing no other,
 *  whether of the same request or of none; the same sent twice is held twice. A relation's detail is judged by the
 *  claiming layer's validator as `writeRelation` of `substrate/norms` judges it (`detail_refused`, `detail_not_taken`),
 *  a passage it names the caller may not see refused `passage_unknown`, and the passages and events it names held as
 *  the proposal's own. An event that a proposal names, its detail's included, and the caller may not see is refused
 *  `event_unknown`. A `why`, or a relation's reason, that a member gives and that begins with a web address is
 *  `text_malformed`, here and where a proposal is taken up edited; the assistant's own is taken. Whatever the assistant
 *  proposes in a run over a project is made for that project, and in any other for none; it may give no `why`; and a
 *  body that it names by an id, and a portion by its path, is one held that the call sees, and a relation's date a day,
 *  else `arguments_malformed`. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
// canon:b3280c — The machine proposes laws with their captured text, and never states the law
export const proposeToNorms: Op<
  Proposed<NormsProposal>,
  { readonly proposal: ProposalId },
  | ArgumentsMalformed
  | TextMalformed
  | NormUnknown
  | EventUnknown
  | PassageUnknown
  | CitationRefused
  | KindUnregistered
  | RelationKindUnregistered
  | DetailRefused
  | DetailNotTaken,
  "propose"
> = proposeToNormsImpl;

/** The proposal is already adopted, though the caller may not see what it was adopted as: `HeldProposal` then answers
 *  it as open. */
// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
export type ProposalAdopted = "proposal_adopted";

/** A member set the proposal aside already. It may still be taken up. */
// canon:3c03sk — Proposal
export type ProposalAside = "proposal_set_aside";

/** A proposed norm with no captured text cannot be adopted as a measure until a member names its text. */
// canon:z4fbdh — A proposal with no captured text is adopted as a measure only once a member names its text
export type TextUnnamed = "text_unnamed";

/** Takes the acceptance of a proposal, set aside or not (as proposed, edited, or in the member's own words; a norm's acceptance carries
 *  the declaration's fields that the proposal leaves open, and always the member's own reason) and performs the act it
 *  proposes, never another (an edit of one shape into another is `arguments_malformed`), as the member's own, at most
 *  once, the uptake kept, after `kernel/work`'s `judgeUptake`: `declareNorm`, `recordForce` or `writeRelation` of
 *  `substrate/norms`, the last with the claiming layer's validator, and `recordAdoption` or `recordImposition`, each
 *  refusing as that act does, with all it tells of why. One that another member adopted meanwhile is
 *  refused as adopted, before anything their act changed. A proposer's stated reason never serves as the member's.
 *
 *  * What `declaration` carries, by what is proposed. A norm: the fields of `declareNorm` that the proposal leaves
 *  open, among them `held` where it names no text, and `corrects`, which no proposal says. An adoption: `from`, when it began, and `takes`, how much of the
 *  norm, always, and refused `arguments_malformed` without them; `body` where an event is the adopting act; and `detail`, a standard's edition and
 *  how it was taken in. A force or a relation: `detail`, as who holds a discretion, in place of what was proposed. An
 *  imposition: `takes`, always, and refused so too. */
// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
// canon:yqgj9c — The declaring or adopting member states in their own words why the team holds its government to the norm
export const acceptNormsProposal: Op<
  Acceptance<NormsProposal> & { readonly declaration: JsonValue; readonly reason: string },
  { readonly made: Id<string> },
  | ArgumentsMalformed
  | TextMalformed
  | DateMalformed
  | NotAMember
  | ProposalUnknown
  | ProposalAdopted
  | TextUnnamed
  | OwnWordsRequired
  | KindUnregistered
  | NormUnknown
  | EntityUnknown
  | EventUnknown
  | PassageUnknown
  | CitationRefused
  | HeldMalformed
  | PeriodInverted
  | SupersessionRefused
  | CorrectionRefused
  | InquiryUnseen
  | RestrictionRefused
  | TextNotHeld
  | PortionUnknown
  | PortionNotInText
  | ForceUnknown
  | ForceHeld
  | RelationKindUnregistered
  | RelationEndsRefused
  | RelationSelf
  | RelationUncited
  | EffectiveMissing
  | AdoptingActRefused
  | NotAnImposer
  | DetailRefused
  | DetailNotTaken,
  "authored"
> = acceptNormsProposalImpl;

/** Takes a proposal and why, or `null` for no reason given, and sets it aside as the member's own act: it writes
 *  nothing the proposal proposes, the proposal is no longer among those open, and it is kept with who set it aside,
 *  when and why, which `readProposal` answers, until a member takes it up. Refused where the caller could not take the
 *  proposal up, or it is already decided. A reason that begins with a web address is `text_malformed`; any other that
 *  isn't taken is `arguments_malformed`. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const setAsideNormsProposal: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | TextMalformed | NotAMember | ProposalUnknown | ProposalAdopted | ProposalAside,
  "authored"
> = setAsideNormsProposalImpl;

/** No proposal has that id, or the viewer may not see it. */
export type ProposalUnknown = "proposal_unknown";

/** Takes a proposal, and answers it as a proposal, never as what it proposes; one made for a project only to a
 *  viewer who may fully see that project, and any proposal only to a viewer who may see every passage, norm and event
 *  it names, those its detail names included; to any other viewer it is answered exactly as unknown. A machine's own
 *  words (`NORMS_FREE_WORDS`) are told by all that its run had read, and one that is those words is as unknown too. */
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const readProposal: Op<
  { readonly proposal: string },
  HeldProposal,
  ArgumentsMalformed | ProposalUnknown,
  "look"
> = readProposalImpl;

/** Takes a project or `null` (proposals made for none), or 1 to 200 ids (`about`) in place of it, for those made for
 *  any project, or in a run over any question, among them, one the viewer may not see finding nothing and not being
 *  told; a state (`open`, `adopted`, `set_aside`, one adopted since included, or `all`), a position and a limit (at
 *  most 50 by default, 200 at most), and answers a page of proposals the viewer may see as `readProposal` does; any
 *  other is neither listed nor counted. A position is the id of a proposal the viewer may see; any other is
 *  `position_malformed`, a hidden proposal's as one never made. */
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const proposals: Op<
  {
    readonly project: string | null;
    readonly about?: readonly string[] | null;
    readonly state: string;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<HeldProposal>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = proposalsImpl;

// ---- reads ----

/** A norm as `readNorm` answers it: the norm, its portions that stand, beside them and to a member's own call alone those
 *  withdrawn (`withdrawnPortions`, absent for none), of which nothing is to be read as the norm's, its provisions'
 *  forces (withdrawn ones included, each marked; one that went with its portion to a member's own call alone), the
 *  standing overrides of its portions that the call may see, the first recorded first, whether or not one
 *  displaces anything today, whom it binds, and the days through which it was recorded as known in force (the latest day first,
 *  withdrawn ones included, each marked; one whose source the caller may not see, or lies in a text kept from them, is
 *  left out). `limitReads`, absent for none: who read its target's limit, as `limitReadsOf` of `substrate/norms` has it. */
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
export type NormRead = {
  readonly norm: Norm;
  readonly portions: readonly HeldPortion[];
  readonly withdrawnPortions?: readonly HeldPortion[];
  readonly forces: readonly ProvisionForce[];
  readonly overrides: readonly Override[];
  readonly whom: WhomItBinds;
  readonly knownThrough: readonly KnownThrough[];
  readonly limitReads?: readonly LimitRead[];
};

/** Takes a norm, and answers it as `NormRead` says, the norm by `substrate/norms`' `withNewerCaptures`. A reading-room
 *  or paywalled text is answered to no caller that is not a member; a restricted norm, to a viewer who may not see it,
 *  as unknown. */
// canon:rf0twj — Every read of a norm carries who declared it and when
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:qczjb6 — What members read of a norm
export const readNorm: Op<{ readonly norm: string }, NormRead, ArgumentsMalformed | NormUnknown, "look"> = readNormImpl;

// ---- what changed ----

/** A position in the feed below. Positions only increase, and follow the clock, so that a team's copy put back goes on
 *  past every position read before; none is shown to anybody. */
export type BindingPosition = Branded<number, "BindingPosition">;

/** What was done to an adoption, an imposition, a reliance, an office recorded as outside or a benchmark declaration,
 *  and when, with every norm it names, the one it is of first; of an adoption last each other norm that the same body
 *  adopted of which this may be another edition, since whether that one still holds may turn on it; and the body it is about: the one that adopted the
 *  norm, that it is imposed on, that relied on it, that is outside it, or that it is a benchmark for. `allOf` is the
 *  body all of whose norms, or of some kinds, an office is outside of, when `norms` names none; else `null`. What concerns a body bears on every
 *  body that is part of it too, and that a line moved is told by no entry here: whoever keeps an answer goes by each body
 *  that `bodiesAbove` gives, with `linesAboveMark` of `substrate/organisations` of the office and of each of them. Each but
 *  a declaration is told as withdrawn too once the document it cites is expunged, or the file that it was read in gave
 *  way. */
export type BindingChanged = {
  readonly position: BindingPosition;
  readonly at: Instant;
  readonly fact: BindingFactId;
  readonly is: "adoption" | "imposition" | "reliance" | "outside" | "benchmark";
  readonly norms: readonly NormId[];
  readonly allOf: EntityId | null;
  readonly body: EntityId;
  readonly did: "recorded" | "withdrawn";
};

/** Takes the handle, a position to read after (`null` for the start) and a limit, of which at most 500 count, and
 *  returns in order each adoption, imposition, reliance, office recorded as outside and benchmark declaration recorded
 *  or withdrawn, and `next`, the position to read after: the one given where nothing followed. What was proposed is
 *  not told until it is taken up. What was done to a norm itself is told by `normsChangedAfter` of `substrate/norms`,
 *  whose rules hold here too: it is internal and applies no sight, so whoever reads it asks `binds` or `whomItBinds`,
 *  or `bindingChangesSeen` who may hear of the change, before anything is shown or counted. */
export const bindingsChangedAfter: (
  bindings: NormBindings,
  after: BindingPosition | null,
  limit: number,
) => { readonly changes: readonly BindingChanged[]; readonly next: BindingPosition | null } = bindingsChangedAfterImpl;

/** Who may be told of changes, each by its position (`ChangesSeen`): whoever sees every norm, passage and event the fact
 *  names. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
export const bindingChangesSeen: ChangesSeen<NormBindings, BindingPosition> = bindingChangesSeenImpl;
