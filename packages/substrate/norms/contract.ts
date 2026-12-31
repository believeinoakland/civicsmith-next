// The contract of `substrate/norms`: the shape all four norms (a law, a standard, a policy or a judgment) share, and
// its storage. This core alone registers the norms' dimension and holds a norm's words, versions, portions, forces,
// relations and overrides, and each kind's detail as one value that its layer validates. The four layers register their
// kinds here and write through the core, which imports none of them. Whom a norm binds, and what is proposed of norms,
// is `substrate/norm-binding`'s. All is team-wide, in the meaning scope, but a policy captured from confidential
// material, whose bundle keeps that material's sight.

import type { Figure } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { StandardSourceKind } from "@civicsmith/found-jurisdictions";
import type { Extent, InstrumentKey, InstrumentKeyUndetermined, PortionPath } from "@civicsmith/found-passages";
import type {
  DimensionHold,
  DimensionsReader,
  Grade,
  RelationshipId,
  RelationshipKindName,
} from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  OffendingItems,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
} from "@civicsmith/kernel-ops";
import type {
  DocumentNotInUse,
  despiteHold,
  PassagesUnreadable,
  RemovedNote,
  RestingReader,
} from "@civicsmith/kernel-passages";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type {
  BundleType,
  ProjectsUnreadable,
  RecordHold,
  ReleaseNotOwner,
  ReleaseUnrestricted,
} from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type {
  AsJson,
  CitedPassage,
  DocumentId,
  Entities,
  EntityId,
  EntityKind,
  JurisdictionReader,
  Page,
  PositionMalformed,
  UncheckedBound,
} from "@civicsmith/substrate-entities";
import type { ChangesSeen, EventId, EventKind, Time } from "@civicsmith/substrate-time";
import * as beside from "./src/beside.ts";
import * as told from "./src/changes-seen.ts";
import * as core from "./src/declare.ts";
import * as declaring from "./src/declare-norm.ts";
import * as expunged from "./src/expunged.ts";
import * as feed from "./src/feed.ts";
import * as find from "./src/find.ts";
import * as inforce from "./src/inforce.ts";
import * as kept from "./src/kept.ts";
import * as marks from "./src/marks.ts";
import * as named from "./src/named.ts";
import * as readings from "./src/readings.ts";
import * as reads from "./src/reads.ts";
import * as relations from "./src/relations.ts";
import * as resting from "./src/resting.ts";
import * as start from "./src/start.ts";
import * as taken from "./src/taken-back.ts";

// ---- ids ----

/** A norm's id kind: prefix `STD`, opaque, so that no id or gap tells of a policy that the call may not see. The old
 *  record's form, a sequence and a slug, is read, never written. An id orders nothing. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:a7ncz0 — The id grammar
// canon:2g8cqe — A norm is a record object of its own type, with history, audit and export
export const NORM_ID: IdKind<"STD"> = core.NORM_ID;

/** A norm's id: the record's id of its bundle. Each norm is one version of its instrument. */
export type NormId = Id<"STD">;

/** A proposal's id, in `kernel/work`'s form: a row of `substrate/norm-binding`, never a bundle. */
// canon:8qs4rb — A proposed norm is stored apart, labeled with its proposer, and never read as a norm
export type ProposalId = WorkProposalId;

/** The id kind of a fact the core holds about norms as a row (a portion, a force, a relation, a known-through record,
 *  an override): prefix `NRF`, opaque. */
export const FACT_ID: IdKind<"NRF"> = core.FACT_ID;

export type FactId = Id<"NRF">;

// ---- binding ----

/** What the core declares to the store and to ops. */
// canon:j3f7kz — A norm is team-wide, and public law is shared by every project
export const NORMS_PACKAGE: PackageDeclaration<MeaningScope> = core.NORMS_PACKAGE;

/** What norms' rows name, for an export: no file, text or history, since a passage names a document by its id
 *  alone. The composition root gives it to the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const NORMS_READINGS: OwnerReadings = readings.NORMS_READINGS;

/** The norm's record bundle type, `norm`, named by `NORM_ID`: the composition root gives it to `kernel/record`'s
 *  `bindRecordPackage`. A norm bundle holds its declaration, but for the kind's detail, held beside it so that a part
 *  naming a passage is answered only to a caller who may see it; it is never revised, but to take out what an expunged
 *  document said. */
// canon:2g8cqe — A norm is a record object of its own type, with history, audit and export
export const NORM_BUNDLE: BundleType = core.NORM_BUNDLE;

/** The core's handle, for the four layers and for what reads norms. */
export type Norms = Branded<object, "Norms">;

/** That a later event reversed or amended another: the standing relation that says so, the later event, and the documents
 *  that its attestation cites, none for a member's testimony. */
// canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
export type TakenBack = {
  readonly relation: RelationshipId;
  readonly event: EventId;
  readonly documents: readonly Id<string>[];
};
/** Answers at once each such relation to an event that the call may see. */
export type TakenBackReader = (ctx: CallContext, event: EventId) => readonly TakenBack[];
/** That reader, for the composition root. */
export const takenBackBy: (time: Time, dimensions: DimensionsReader) => TakenBackReader = taken.takenBackBy;

/** What the core is given at startup. `NORM_BUNDLE` is declared to the record's hold, and provenance's receipts give a
 *  capture's retrieval days (`recordKnownThrough`, `VersionBasis`). */
export type NormsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly dimension: DimensionHold;
  readonly provenance: Provenance;
  readonly entities: Entities;
  readonly time: Time;
  readonly takenBackBy: TakenBackReader;
  readonly jurisdiction: JurisdictionReader;
  readonly clock: Clock;
};

/** A registration with a kernel package was refused; the detail names it (`kernel`) with its code (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Registers with the record the norm bundle's checks, `FACT_ID` as a row kind (a call holds a fact only while it may see
 *  its norms and its passage's document, a restriction included), what the file `norm.json` names (given only to a call
 *  that sees all of that), and the reader of the projects a hold on which covers a norm (those whose confidential
 *  material it was captured from, released since or not); provides every op below; and returns the handle, open for the
 *  layers' kinds. Called once, before the layers and `substrate/norm-binding` start. */
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
// canon:w039b7 — A norm is superseded by at most one norm
// canon:3ztqd4 — Each fact has one owner, and the one-owner rule is a check at the record's gate
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const startNorms: (
  start: NormsStart,
) => Outcome<
  Norms,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = start.startNorms;

/** Registers with the scheduler what keeps the marks of norms' texts up to date (`normsByDocument`); what shares a
 *  restricted norm with each project that all its limited material was shared with; and what takes out of norms what was
 *  read from an expunged document, shown to nobody by then: its passages, the dates they state and each part of a detail
 *  resting on one, with the whole of a list's member that it is a field of. A portion so emptied is unknown, never one
 *  that requires nothing. What was read in a file that gave way while its document stays goes so too; what is read in the
 *  copy stays. Called once, at startup. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const normsFollowExpunged: (
  norms: Norms,
  scheduler: SchedulerHold,
) => Outcome<true, RegistrationRefused, { readonly kernelCode?: string }> = expunged.normsFollowExpunged;

/** A position in what `normsExpungedUnderHold` tells. */
export type NormsUnderHold = Branded<number, "NormsUnderHold">;

/** What so went though a hold stood, for whoever keeps the holds: `despiteHold` of `kernel/passages`. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const normsExpungedUnderHold: (
  norms: Norms,
  after: NormsUnderHold | null,
  limit: number,
) => ReturnType<typeof despiteHold<NormsUnderHold>> = expunged.normsExpungedUnderHold;

// ---- what a layer registers ----

/** A kind of norm, a closed list, `found/jurisdictions`' source kinds. It is declarable only once a layer has registered
 *  it. */
// canon:mbtpr6 — A norm is held as content in the record, with its own words, citation, kind, issuer, origin and period
// canon:5g138k — To a member and in a case, laws, standards, policies and judgments are four dimensions over one shared core
export type NormKind = StandardSourceKind;

/** One kind a layer registers: whether a norm of it may impose a norm on a body (a law's), whether one may keep the
 *  sight of the confidential material its text was captured from (a policy's), and, for a kind whose text may be
 *  kept inside the team, the layer's test of a detail that says so (a standard's reading-room or paywalled access):
 *  such a text is answered to members alone, signed in or away. The test answers `null` where the detail says that
 *  nobody knows: that text is read like any other, but opens nothing kept before it (`keptTexts`). */
// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
// canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type KindRegistration = {
  readonly kind: NormKind;
  readonly imposes: boolean;
  readonly restrictable: boolean;
  readonly textKeptInTeam: ((detail: JsonValue) => boolean | null) | null;
};

/** The two closed sets of relations between norms the core holds. A layer may register sets of its own beside them
 *  (judgments' court links and treatments). */
// canon:y2yw7h — Relations between norms are of two closed sets, never mixed in one list or one read
export type CoreRelationSet = "temporal" | "referential";

/** The temporal set. */
// canon:yg1mnz — The temporal set: amends, repeals, renumbers, recodifies
// canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
export type TemporalRole = "amends" | "repeals" | "renumbers" | "recodifies";

/** The referential set. `incorporates` is read by `binds` of `substrate/norm-binding`; the rest are walked and read. */
// canon:y9gv9v — The referential set: refers to, defines, excepts, implements, incorporates
export type ReferentialRole = "refers_to" | "defines" | "excepts" | "implements" | "incorporates";

/** A relation's role in the core's two sets. Each is registered with `kernel/dimension` as `law_<role>`, the old
 *  record's names: a kind's name is held by one owner, and time's event relations use the same words (`amends`). */
export type RelationRole = TemporalRole | ReferentialRole;

/** Every role, in the order above. */
export const RELATION_ROLES: readonly RelationRole[] = core.RELATION_ROLES;

/** A role a layer claims. `from` and `to` are the kinds its two ends may be (`null` for any registered kind). */
export type RoleClaim = {
  readonly role: RelationRole;
  readonly from: readonly NormKind[] | null;
  readonly to: readonly NormKind[] | null;
};

/** A relationship kind a layer adds in a set of its own: its full name, with the layer's prefix (`court_` for
 *  judgments), the set's name (lower-case words joined by underscores; never a core set's), the kinds its ends may be,
 *  and its hub bound. The core holds it, keeps each set apart in every read, and answers it to that layer's reads. */
// canon:y2yw7h — Relations between norms are of two closed sets, never mixed in one list or one read
export type OwnKind = {
  readonly name: string;
  readonly set: string;
  readonly from: readonly NormKind[] | null;
  readonly to: readonly NormKind[] | null;
  readonly hubBound: number;
};

/** What a layer's detail validator is shown of a declaration it judges: `text` is empty unless the norm is held as
 *  text, and `citedBy` `null` unless it is held cited. */
// canon:2eqym1 — A cited entry records the passage that cites it, and a not-found entry records the search made
export type DeclarationJudged = {
  readonly kind: NormKind;
  readonly citation: string;
  readonly held: HeldState;
  readonly text: readonly CitedPassage[];
  readonly citedBy: CitedPassage | null;
  readonly issuer: Issuer;
  readonly detail: JsonValue;
};

/** What a layer's force validator is shown of a force it judges, the provision's own passage (its portion's, within
 *  which the force's citation lies) among it. */
// canon:efsctg — Force, of a provision
export type ForceJudged = {
  readonly kind: NormKind;
  readonly force: Force;
  readonly provision: CitedPassage;
  readonly detail: JsonValue;
};

/** Where in a detail one part lies: its keys and list positions from the detail's top, never empty. */
export type DetailPath = readonly (string | number)[];

/** One part of a detail that names passages or events: where it lies, and all it rests on (no event where `events` is
 *  absent). A force's detail names no event: one named there is the layer's defect, and the core throws. */
export type DetailPart = {
  readonly at: DetailPath;
  readonly rests: readonly CitedPassage[];
  readonly events?: readonly EventId[];
};

/** A detail with the parts of it that name passages or events, as a norm's, a force's or a relation's validator may
 *  answer it in place of the bare detail (made only by `namedDetail`). Each so named is the norm's or the relation's
 *  own. As the detail is written, a passage the caller may not see is refused `passage_unknown` on a norm or a force
 *  and `relation_uncited` on a relation; one of a hidden project's material, which the norm's restriction does not
 *  cover, `restriction_refused` (a norm's or a force's detail); and an event `substrate/time`'s `eventOf` refuses the
 *  caller, `event_unknown`. On every read that answers it, a part is withheld where it rests on a passage the call may
 *  not see (for a norm's detail, on one within its held text too where that is kept from the caller) or on an event
 *  `eventOf` refuses the call: left out where it is a list's member, `null` where it is an object's field. A proposed
 *  relation's detail is held with its parts, and the proposal is answered only to a viewer who may see all they name
 *  (`readProposal` of `substrate/norm-binding`). A layer names every passage and event its detail holds, at a part
 *  whose type admits its withholding, and never withholds one itself. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
export type NamedDetail = Branded<{ readonly detail: JsonValue; readonly names: readonly DetailPart[] }, "NamedDetail">;

/** Answers a detail with those parts, as a validator answers it. A part whose path is empty or leads to nothing in the
 *  detail is the layer's defect, and the core throws on it. */
export const namedDetail: (detail: JsonValue, names: readonly DetailPart[]) => NamedDetail = named.namedDetail;

/** What a validator is shown of an adoption: the adopted norm's kind and detail (as the call may read it:
 *  `NamedDetail`), and the adopting act, an event with its kind and those of the entities it concerns. */
export type AdoptionJudged = {
  readonly adopted: { readonly kind: NormKind; readonly detail: JsonValue };
  readonly act:
    | { readonly norm: NormId; readonly kind: NormKind }
    | { readonly event: EventId; readonly eventKind: EventKind; readonly concerns: readonly EntityKind[] };
  readonly detail: JsonValue;
};

/** An end of a relation as its layer's validator is shown it, written, proposed or taken up, as the call may read it: the
 *  norm's kind, its detail, and its held text (`null` where none is held or the call may not read it), so that a detail
 *  can be judged against these. */
export type RelationEndJudged = {
  readonly kind: NormKind;
  readonly detail: JsonValue;
  readonly text: readonly CitedPassage[] | null;
};

/** A layer's judgments of the detail each fact carries, by kind: each answers the detail to hold (normalized; `null` for
 *  none), or refuses with the layer's own code. A `NamedDetail` names the passages (and, but for a force's, the events)
 *  it holds. Without a validator any detail but `null` is refused `detail_not_taken`. The core holds the answer as one
 *  value, and reads into it only to withhold the parts named. */
export type DetailValidators = {
  readonly norm?: (ctx: CallContext, judged: DeclarationJudged) => Outcome<JsonValue | NamedDetail, ForeignCode>;
  readonly force?: (ctx: CallContext, judged: ForceJudged) => Outcome<JsonValue | NamedDetail, ForeignCode>;
  readonly relation?: (
    ctx: CallContext,
    judged: {
      readonly kind: RelationshipKindName;
      readonly from: RelationEndJudged;
      readonly to: RelationEndJudged;
      readonly detail: JsonValue;
    },
  ) => Outcome<JsonValue | NamedDetail, ForeignCode>;
  readonly adoption?: (ctx: CallContext, judged: AdoptionJudged) => Outcome<JsonValue, ForeignCode>;
};

/** What a layer registers with the core. */
export type LayerRegistration = {
  readonly layer: PackageName;
  readonly kinds: readonly KindRegistration[];
  readonly roles: readonly RoleClaim[];
  readonly own: readonly OwnKind[];
  readonly detail: DetailValidators;
};

/** A layer's hold on the core, by which it writes what only it may, and reads its own detail. Held by that layer alone. */
export type LayerHold = Branded<object, "LayerHold">;

/** `openNorms` has run. */
export type KindsClosed = "kinds_closed";

/** A layer, kind, role or own kind's name registered already; the detail names it. */
export type Claimed = "claimed";

/** A kind not in the list, a role unknown, an own kind's name not lower-case words, a set named `temporal` or
 *  `referential`, a hub bound not a positive whole number, or any of them named twice; the detail names it. */
export type RegistrationMalformed = "registration_malformed";

/** Registers a layer, and returns its hold. Called once per layer by its start, before `openNorms`. The core holds a
 *  copy, so nothing done later to the registration given changes it. */
export const registerLayer: (
  norms: Norms,
  registration: LayerRegistration,
) => Outcome<
  LayerHold,
  KindsClosed | Claimed | RegistrationMalformed,
  { readonly heldBy?: PackageName; readonly name?: string }
> = relations.registerLayer;

/** Registers the one norms dimension with `kernel/dimension` (every claimed role as `law_<role>` with a hub bound of
 *  1,000, every layer's own kinds, all graded on the connection scale, and the one answer to a search, below); closes
 *  registration; and returns the kinds' names. Called once, after every layer has started. A role no layer claimed
 *  can't be written.
 *
 *  * What a search may ask, of the norms of every layer at once: `kind` (the kinds registered), `held` and `copy`
 *  (their words, a copy declared undetermined being so), `citation` and `issuer` (its name as written, or its entity's
 *  label), `instrument` (its key), `starts` and `ends` (the period's bounds, days in their own zones), and `declared`
 *  (the instant); every one may order an answer, a norm with no value last. Words are matched against the citation, the
 *  issuer and the member's reason, never a layer's own detail. A norm concerns its issuer and each body that a standing
 *  adoption, imposition or benchmark declaration names (`registerBesideNorms`); it rests on the passages its
 *  declaration and its detail name. In days, its instrument's versions are read together: it holds where the in-force
 *  read answers, on any of them, in force by that very norm; it is out where, on each, its own bounds exclude it or the
 *  read answers another version, or none, in force; and is undetermined otherwise. An undetermined instrument, a bound
 *  not dated, and a day compared where the profiles state no zone, are undetermined; so is a bound not stated, though
 *  it holds no value.
 *
 *  * A norm resting on anything the call may not see (a passage, an event, or a text kept inside the team) is left out
 *  whole and never counted, though `normOf` answers it with that withheld; what went with a file that gave way leaves
 *  it to be found by the rest. One look reads at most `FIND_SCAN_MAX` norms, in the order they were declared. What is
 *  recorded at a passage is answered from the norm's own passages and those of its portions and standing facts,
 *  `substrate/norm-binding`'s included, each as the norm, with who recorded that passage first, told by the instant,
 *  the core's own first within one; a fact whose detail names anything the call may not see, and a portion whose holder
 *  was not kept, are left out. A position is read only under the order it was made under. In the order of declaring,
 *  one that names a norm the call may not see is refused as one never made; in a field's order neither is looked up. */
// canon:gqk82v — Relations between norms are cited, graded claims, walked only in the one bounded exploration
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const openNorms: (
  norms: Norms,
) => Outcome<readonly RelationshipKindName[], RegistrationRefused | KindsClosed, { readonly kernelCode?: string }> =
  relations.openNorms;

/** The most norms one look of a search reads, counting only those the call may see. */
// canon:13fwm1 — The tally is bounded and publishes its bound
export const FIND_SCAN_MAX: 1000 = find.FIND_SCAN_MAX;

/** The name `kernel/dimension` gave each claimed role. */
export const roleKinds: (norms: Norms) => Readonly<Partial<Record<RelationRole, RelationshipKindName>>> =
  relations.roleKinds;

// ---- codes ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";

/** Which part of what an act was given a refusal of its concerns, or what a passage had to lie in: a code that the
 *  refusal tells in `facts` with this package as its `owner`. An issuer's name, a place searched, a request for records;
 *  a portion's passage, or what it requires; a relation's ends; a norm's held text, or its portion's own passage. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export type RefusedPart =
  | "citation"
  | "reason"
  | "issuer_name"
  | "search_place"
  | "search_request"
  | "passage"
  | "requirement"
  | "from"
  | "to"
  | "whole_text"
  | "portion_passage";

/** A citation, reason, statement or search place is blank or past its limit, or a citation, or a release's reason, is
 *  not on one line, or, since nothing can cut it later, a reason kept here begins with a web address, or a place
 *  searched or a request for records does and names more than the site. An act here or of `substrate/norm-binding` tells
 *  which (`facts`: `field`), and of one past its limit its size and the limit (`size`, `bound`). */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type TextMalformed = "text_malformed";

/** A date is not a real calendar date, or a period's bound is not a date at its precision. */
export type DateMalformed = "date_malformed";

/** No norm has that id, or the call's sight may not see it. A restricted norm is, to a caller who may not see it,
 *  absent everywhere: refused exactly so where named, and every row of the core's or of `substrate/norm-binding`'s that
 *  names it (a relation, an override by it, an adoption whose act it is, a supersession link, a version of an
 *  instrument, a proposal's `adoptedAs`) is neither answered, applied nor counted by any read or act of either, each
 *  answer computed as if it were not held; with two exceptions, `supersession_refused` and that package's
 *  `proposal_adopted`. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:w039b7 — A norm is superseded by at most one norm
export type NormUnknown = "norm_unknown";

export type KindUnregistered = "kind_unregistered";

/** An entity named is unknown, or not of a kind that can issue, adopt or be bound. */
export type EntityUnknown = "entity_unknown";

/** The kinds of entity that can issue, adopt or be bound by a norm: those that act. */
export const BODY_KINDS: readonly EntityKind[] = declaring.BODY_KINDS;

/** An event named is unknown, or the call's sight may not see it. */
export type EventUnknown = "event_unknown";

/** A passage lies in no document the call's sight may see. */
export type PassageUnknown = "passage_unknown";

/** The passage lies outside its document, as `kernel/passages` judges it; the detail names the document (`items`), and
 *  what it is outside, with the figure (`outside`). */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type PassageOutsideDocument = "passage_outside_document";

/** Why a passage newly cited is refused though the call sees its document: the document is not released for use, or no
 *  passage of it can be cited now, the detail naming it and why (`items`, `heldFor`); the passage lies outside it;
 *  or no passage reader is registered. Every act, and every proposal to `substrate/norm-binding`, that takes a
 *  passage asks `kernel/passages` of each one it names, its detail's included, once the rest of it is judged but
 *  for whether a portion or a force is already held; the refusal of an unseen document comes first, in that act's
 *  own code. A fact already held is never refused or withheld for this. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
export type CitationRefused = DocumentNotInUse | PassageOutsideDocument | PassagesUnreadable;

/** The caller is not a member acting in their own session. */
// canon:4dtcrr — Only a member declares a norm, and nothing a machine writes is a norm
export type NotAMember = "not_a_member";

/** A layer's validator refused the detail; the refusal tells the layer's code (`facts`: `reason`, the layer its
 *  `owner`), which `writeRelation`'s carries as `layerCode` too. */
export type DetailRefused = "detail_refused";

/** A detail was given for a fact whose layer takes none. */
export type DetailNotTaken = "detail_not_taken";

/** No fact the act takes has that id, or the call's sight may not see it. */
export type FactUnknown = "fact_unknown";

export type FactWithdrawn = "fact_withdrawn";

// ---- a passage whose place could not be told ----

/** The passages a fact cites whose place in their document could not be told when it was recorded (the document's text
 *  not yet read, say), each with the level at which the bound went unchecked, and why: cited all the same, and never
 *  read as lying outside. Empty where each was found inside. It is what was known then, not judged again at a read;
 *  and, as in every read, one the call may not read is left out. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export type PlaceUndetermined = readonly (CitedPassage & UncheckedBound)[];

/** Judges passages that a layer's own act cites beside the core's, each as the core's acts do: seen by the call, its
 *  document in use, and lying inside its live version. Answers those whose place cannot be told, for the layer to
 *  hold and state, or the first refusal, with why. It waits, so what the layer judged before it is judged again
 *  before the write. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export const judgeCited: (
  hold: LayerHold,
  ctx: CallContext,
  passages: readonly CitedPassage[],
) => Promise<Outcome<PlaceUndetermined, PassageUnknown | CitationRefused, OffendingItems>> = relations.judgeCited;

// ---- a target, the one shape every layer's detail carries it in ----

/** How a target's threshold compares. */
export type Comparator = "at_least" | "at_most" | "within";

/** A target a norm carries (a body's own in a commitment; one set by another in a standard): its metric as the norm
 *  words it, its threshold, its period, and the passage of the body's own definition of the metric, or "no definition
 *  stated". Each layer whose kind may carry one validates it in its detail. */
// canon:vnbvjn — A body's own measurable target is a policy, a commitment, carrying its metric, threshold and period
// canon:re06jy — A target is a norm with a metric, a threshold, a period and the body's own definition of the metric
// canon:xxjdjy — Whether a target was met is a calculation, and the norm holds the target and never computes it
export type Target = {
  readonly metric: { readonly words: string; readonly cites: CitedPassage };
  readonly threshold: {
    readonly comparator: Comparator;
    readonly figure: AsJson<Figure>;
    readonly cites: CitedPassage;
  };
  readonly period: { readonly words: string; readonly cites: CitedPassage };
  readonly definition: { readonly cites: CitedPassage } | { readonly stated: false };
};

// ---- a norm ----

/** Whether a norm's text is held, it is known only by a held document that cites it, or it was looked for and not
 *  found. */
// canon:wwe1ne — Held state, of a norm
// canon:4jshcw — A norm is held in one of three states: its text held, cited, or not found
export type HeldState = "text" | "cited" | "not_found";

/** What a norm's held state rests on: the passages of its own words as captured; the passage that cites it (`null` to a
 *  caller who may not see it); or the search made (each place searched, by its name or a passage of the page, a records
 *  request's reference, and a passage of its answer). Every read leaves out a passage the call may not see. */
// canon:2eqym1 — A cited entry records the passage that cites it, and a not-found entry records the search made
// canon:bwptzp — A norm used as a measure is never held without a capture of its own text
export type Held =
  | { readonly state: "text"; readonly text: readonly CitedPassage[] }
  | { readonly state: "cited"; readonly citedBy: CitedPassage | null }
  | {
      readonly state: "not_found";
      readonly search: {
        readonly places: readonly (string | CitedPassage)[];
        readonly request: string | null;
        readonly answer: CitedPassage | null;
      };
    };

/** The most passages a norm's text, or a search's places, names. */
export const PASSAGES_MAX: 50 = core.PASSAGES_MAX;

/** The body that made a norm: a registered entity of any sector, or a name as written. */
// canon:01g685 — Issuer, of a norm
export type Issuer = { readonly entity: EntityId } | { readonly name: string };

/** The source the citation matched among those of norms in the team's active profiles (its name, issuer and level as
 *  the profile states them, `null` where it states none, read undetermined), or why none matched; a contracts source
 *  never is. */
// canon:9wvs0a — A norm's citation is matched against the sources of norms in the team's active profiles
// canon:aw6adz — With no match the source is undetermined with the reason, and the norm is still held
// canon:wxcd3j — A declared kind or issuer that differs from the matched source's is kept as declared, with the difference stated
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
export type SourceMatch =
  | {
      readonly matched: true;
      readonly source: string;
      readonly issuer: string | null;
      readonly level: string | null;
      readonly differs: readonly ("kind" | "issuer")[];
    }
  | { readonly matched: false; readonly why: "no_source_matches" | "profiles_withheld" | "no_profile_active" };

/** A norm's instrument: its key composed from the profiles and the citation, or why it cannot be. Norms that share a
 *  key are its versions. */
// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
// canon:3nfd2b — Norms that share an instrument key are its versions
export type Instrument = { readonly key: InstrumentKey } | { readonly undetermined: InstrumentKeyUndetermined };

/** The kind of copy a norm's text is held as. */
// canon:p5ng83 — Copy, of a norm's text
export type CopyKind =
  "official" | "codifier" | "in_force" | "draft" | "superseded" | "production" | "vendor_model" | "undetermined";

/** A norm's copy: what the member declares it is; what it says of itself, held apart, each a passage (a header, an
 *  effective date, a supersession line); and the date it is current through with the passage that says so, or `null`.
 */
// canon:tzbdcr — What a copy says of itself is held apart from what the member declares of it, and a difference is stated, never resolved
// canon:sar9ja — A copy may state the date it is current through, with the captured passage that says so
export type Copy = {
  readonly declared: CopyKind;
  readonly saysOfItself: readonly CitedPassage[];
  readonly currentThrough: { readonly date: string; readonly cites: CitedPassage } | null;
};

/** One bound of a version's period: a date, at its precision, resting on a cited passage or an enactment event; or
 *  not stated, which reads "not stated in the record", never "always", with `removed`, that one was read in a file that
 *  gave way (`Norm`), empty where none was. */
// canon:wa4gnv — Period, of a version
// canon:yvha88 — What a period rests on is recorded: a cited passage, or an enactment event
export type PeriodBound =
  | { readonly stated: true; readonly date: AsJson<DateTime>; readonly cites: CitedPassage }
  | { readonly stated: true; readonly event: EventId }
  | { readonly stated: false; readonly removed: readonly RemovedNote[] };

/** When a version was in force: its start and its end. */
export type Period = { readonly start: PeriodBound; readonly end: PeriodBound };

/** What a version rests on: an enactment (a passage or an event), or two held captures of one address whose texts
 *  differ, in which case its start is the band after the earlier capture's retrieval and on or before the later's,
 *  each retrieval read from `kernel/provenance`'s receipts of the capture. */
// canon:qtcrnm — Every version seen is kept, resting on an enactment or on two differing captures of one address
// canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
export type VersionBasis =
  | { readonly enactment: CitedPassage | { readonly event: EventId } }
  | { readonly captures: readonly [CitedPassage, CitedPassage] };

/** A passage of the norm's text as read now: the passage, its document's standing in the record, whether a newer
 *  capture of that document is held, and whether it holds the passage, so a changed text is seen and nothing is moved.
 *  `newerCapture` is `none` only where the address's history was read and the call may see no later capture; `unread`
 *  where it was not read: `withNewerCaptures` alone asks, since asking waits on each document. `newerCaptureHolds` is
 *  `null` but where one is held, and there too when the passage reader cannot tell or that capture is not released for
 *  use. A newer capture is a later document of the same address (`NewerDocument` of `kernel/passages`). All this is
 *  answered too of a passage whose own document was withdrawn from use. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:pr6j14 — "No newer version" is said only where the version history was read
export type PassageStanding = {
  readonly passage: CitedPassage;
  readonly standing: string;
  readonly newerCapture: "held" | "none" | "unread";
  readonly newerCaptureHolds: boolean | null;
};

/** A restricted norm as a viewer who may see it reads it: "Not public", with the projects whose owners may release it.
 *  `null` when the norm is team-wide, or once released. */
// canon:dcpr8s — Members' words for such a policy are "Not public", with whose it is to release, never "confidential"
export type NotPublic = { readonly releaseBy: readonly Id<string>[] } | null;

/** A norm as the core holds it and every read answers it: the parts its declaration gave, each as its own type says,
 *  with the source its citation matched and its instrument; the norm it supersedes and the norm superseding it (each
 *  `null` to a caller who may not see that norm); whether it corrects the one it supersedes (`declareNorm`), `null`
 *  where nobody said and to a caller who may not see that one; who declared it, when, and why the team holds its
 *  government to it, in their words; the proposal it was adopted from (as wherever a fact here names one) and the
 *  inquiry it was declared from, each `null` to a viewer who may not see it; whether it is not public; its kind's
 *  detail as its layer validated it, its parts withheld as `NamedDetail` says; its text's passages as read now; and
 *  those it was declared on whose place could not be told, its detail's included. What rests on a passage or an event
 *  the call may not see is answered as if not held: such a passage of the copy is left out, a current-through date or a
 *  basis resting on one is `null`, and a period's bound not stated; the in-force read reads them so. `removed` tells
 *  that something of the norm, or a fact beside it, was read in a file that gave way, and the day, to whoever may see
 *  all it rested on (`removedNotes` of `kernel/passages`). */
// canon:mbtpr6 — A norm is held as content in the record, with its own words, citation, kind, issuer, origin and period
// canon:rf0twj — Every read of a norm carries who declared it and when
// canon:yqgj9c — The declaring or adopting member states in their own words why the team holds its government to the norm
// canon:atkneg — A declaration may name the inquiry it was declared from, answered only to a viewer who may see that inquiry
// canon:2wv79e — A force, a binding answer and a benchmark are readings of the text and the record, never positions
// canon:tnxf4b — The removal of cited material is never silent
export type Norm = {
  readonly id: NormId;
  readonly kind: NormKind;
  readonly citation: string;
  readonly issuer: Issuer;
  readonly source: SourceMatch;
  readonly held: Held;
  readonly instrument: Instrument;
  readonly copy: Copy;
  readonly period: Period;
  readonly basis: VersionBasis | null;
  readonly supersedes: NormId | null;
  readonly corrects: boolean | null;
  readonly supersededBy: NormId | null;
  readonly declaredBy: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly proposal: ProposalId | null;
  readonly inquiry: Id<string> | null;
  readonly notPublic: NotPublic;
  readonly detail: JsonValue;
  readonly passages: readonly PassageStanding[];
  readonly placeUndetermined: PlaceUndetermined;
  readonly removed: readonly RemovedNote[];
};

/** The supersession named is refused: the norm superseded is unknown, already superseded (by any norm, one the caller
 *  may not see included), or of another kind. */
export type SupersessionRefused = "supersession_refused";

/** The norm superseded holds a text kept inside the team (`textKeptInTeam` of its kind, by its own detail), and the
 *  declaration doesn't say whether it corrects that norm; or it says so where no such norm is superseded. */
// canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
export type CorrectionRefused = "correction_refused";

/** The held state and what it rests on disagree: text held with no passage or over `PASSAGES_MAX`, a cited or not-found
 *  entry naming text, a cited one with no citing passage, or a not-found one with no place searched. */
export type HeldMalformed = "held_malformed";

export type PeriodInverted = "period_inverted";

/** The inquiry named is unknown, or the declaring member may not see it. */
export type InquiryUnseen = "inquiry_unseen";

/** What `declareNorm` takes as `unknown`: each part as a norm's read answers it, but that a cited entry always names
 *  its passage; and `corrects`. A bound's date has its precision and zone; every other date an act here takes is a day
 *  (`YYYY-MM-DD`), and a passage taken as `unknown` is a `CitedPassage`. Each act still judges what it is given. */
export type DeclarationGiven = {
  readonly issuer: Issuer;
  readonly held:
    | Exclude<Held, { readonly state: "cited" }>
    | { readonly state: "cited"; readonly citedBy: CitedPassage };
  readonly copy: Copy;
  readonly period: { readonly [B in keyof Period]: Period[B] | { readonly stated: false } };
  readonly basis: VersionBasis | null;
  readonly corrects: boolean | null;
};

/** A restriction was asked for a kind that keeps team-wide sight; the record refused it; or a passage the act names (a
 *  declaration's, its detail's among them; a portion's passage or requirements; a force's citation or detail; a
 *  known-through source) lies in a document held in, or restricted to, a hidden project that the member sees and the
 *  norm's restriction (none, for a team-wide one) does not name: a member never makes project-confidential material
 *  team-wide by declaring or attaching it. The refusal does not say which, nor name the document. */
export type RestrictionRefused = "restriction_refused";

/** Takes a declaration (`DeclarationGiven`; the norm it supersedes, the inquiry it is declared from and the projects of
 *  the confidential material its text was captured from are each `null` for none; where that material is limited to a
 *  project the member does not see, the norm is too, for sight, holds and keep-away alike, and nothing tells the member
 *  so), matches the citation against the profiles' sources, composes the instrument's key, has the kind's layer judge
 *  the detail, and writes the norm's bundle, as the caller's act. When its text is held, a norm superseding a cited or
 *  not-found entry holds it from then on.
 *
 *  * `corrects` is `true` for a correction of the norm superseded and `false` for a later edition or a newer copy;
 *  `keptTexts` says what each opens, and `CorrectionRefused` where it is said. Left out, it is `null`. */
// canon:81e72d — A declaration names a citation, a kind and an issuer, each required
// canon:4dtcrr — Only a member declares a norm, and nothing a machine writes is a norm
// canon:yqgj9c — The declaring or adopting member states in their own words why the team holds its government to the norm
// canon:hb7cmy — A passage found by search becomes a norm's text only by the declaring member's act
// canon:395eea — When the text is found, a norm holding it supersedes the cited or not-found entry
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:mfmh17 — Declaring a norm, and entering one cited or not found
// canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
export const declareNorm: Op<
  {
    readonly citation: string;
    readonly kind: string;
    readonly issuer: unknown;
    readonly held: unknown;
    readonly copy: unknown;
    readonly period: unknown;
    readonly basis: unknown;
    readonly supersedes: string | null;
    readonly corrects?: boolean | null;
    readonly reason: string;
    readonly inquiry: string | null;
    readonly restrictedTo: readonly string[] | null;
    readonly detail: JsonValue;
  },
  Norm,
  | ArgumentsMalformed
  | TextMalformed
  | DateMalformed
  | NotAMember
  | KindUnregistered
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
  | DetailRefused
  | DetailNotTaken,
  "authored"
> = core.declareNorm;

// ---- portions ----

/** A portion of a norm as held: the passage it points at and what it requires, each a quoted passage of the norm's held
 *  text; who held it and when, each `null` where not kept yet; and its withdrawal, if any. */
// canon:xhmky6 — Portion, of an instrument
// canon:z0gcss — Requirement, of a norm
// canon:7vq4xv — What a portion requires is held as quoted passages of its text, never as a paraphrase
export type HeldPortion = {
  readonly id: FactId;
  readonly path: PortionPath;
  readonly passage: CitedPassage;
  readonly requires: readonly CitedPassage[];
  readonly placeUndetermined: PlaceUndetermined;
  readonly by: Actor | null;
  readonly at: Instant | null;
  readonly withdrawn?: Withdrawal;
};

/** The norm's text is not held: it is cited or not found. */
// canon:knmvac — A force is recorded only on a norm whose text is held, citing a passage of that text
export type TextNotHeld = "text_not_held";

/** A passage is not part of the text it must lie in: a portion's passage, or a requirement's, not part of the norm's
 *  held text (`facts` tells which: `field`, and a requirement's `number`, the first being 1); a force's citation not
 *  part of its provision's own passage; or an imposition's (`substrate/norm-binding`) not part of the imposing law's
 *  held text, or of the portion named (of either, `facts` tells which it had to lie in: `within`). */
// canon:fgppdq — A portion's passage must be part of the norm's held text
export type PortionNotInText = "portion_not_in_text";

export type PortionHeld = "portion_held";

export type PortionUnknown = "portion_unknown";

/** Holds a portion, with what it requires as quoted passages, as the caller's act: at the path of one withdrawn, that
 *  one's passages alone. It carries no rung, on the ground of an observation. */
export const holdPortion: Op<
  { readonly norm: string; readonly path: string; readonly passage: unknown; readonly requires: readonly unknown[] },
  HeldPortion,
  | ArgumentsMalformed
  | NotAMember
  | NormUnknown
  | PassageUnknown
  | CitationRefused
  | TextNotHeld
  | PortionNotInText
  | PortionHeld
  | RestrictionRefused,
  "authored"
> = core.holdPortion;

// ---- force, per provision ----

/** What one provision's own words say of it: requires, recommends or allows; for a policy, mandatory or
 *  discretionary. Which a kind may hold is its layer's judgment. */
// canon:efsctg — Force, of a provision
export type Force = "requires" | "recommends" | "allows" | "mandatory" | "discretionary";

/** A confirmed force on one provision: `cites` is a passage of the provision's own words, and `proposal` the one it
 *  confirms. The parts of its kind's detail (for a discretionary policy provision, who holds the discretion and its
 *  criteria) are withheld as `NamedDetail` says. */
// canon:kmy17w — Force is held per provision, never as one flag for a whole document
// canon:rv52ck — A provision's force is taken from its own words and cited, and the machine never raises it
export type ProvisionForce = {
  readonly id: FactId;
  readonly path: PortionPath;
  readonly force: Force;
  readonly cites: CitedPassage;
  readonly detail: JsonValue;
  readonly proposal: ProposalId | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly placeUndetermined: PlaceUndetermined;
  readonly withdrawn: Withdrawal | null;
};

// canon:kz2nzc — A provision holds at most one confirmed force, withdrawn with a reason before a new one
export type ForceHeld = "force_held";

export type ForceUnknown = "force_unknown";

/** Confirms the force of a portion, as the caller's act: `cites` is of the provision's own words, within the portion's
 *  own passage; the detail is judged by the kind's layer, shown that passage. */
// canon:j5zbxx — A member confirms each force, and a machine's force label is a proposal until then
// canon:bfd6v7 — Relations, forces, adoptions, impositions and treatments are each recorded by a member's act
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const recordForce: Op<
  {
    readonly norm: string;
    readonly path: string;
    readonly force: string;
    readonly cites: unknown;
    readonly detail: JsonValue;
    readonly reason: string;
  },
  ProvisionForce,
  | ArgumentsMalformed
  | TextMalformed
  | NotAMember
  | NormUnknown
  | PassageUnknown
  | CitationRefused
  | TextNotHeld
  | PortionUnknown
  | PortionNotInText
  | ForceUnknown
  | ForceHeld
  | DetailRefused
  | DetailNotTaken
  | RestrictionRefused,
  "authored"
> = core.recordForce;

// ---- relations between norms ----

/** A relation as held: its set; its two ends (each a norm and a portion's path, or `null` for the whole norm); the
 *  passage of the "from" norm that makes it; a temporal relation's effective date or enactment event; its kind's detail
 *  (an incorporation's edition), its parts withheld as `NamedDetail` says; its grade on the connection scale; the
 *  proposal it takes up or `null`; who recorded it, when and why; and its withdrawal or `null`. Where the call may not
 *  see one of its ends, the passage cited or the event it takes effect at, it is neither answered, counted nor
 *  applied. */
// canon:hn20wy — A temporal relation cites the amending passage with its effective date or enactment event; a referential one cites the referring passage
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:gqk82v — Relations between norms are cited, graded claims, walked only in the one bounded exploration
export type Relation = {
  readonly id: FactId;
  readonly kind: RelationshipKindName;
  readonly set: string;
  readonly from: { readonly norm: NormId; readonly path: PortionPath | null };
  readonly to: { readonly norm: NormId; readonly path: PortionPath | null };
  readonly cites: CitedPassage;
  readonly effective: { readonly date: string } | { readonly event: EventId } | null;
  readonly detail: JsonValue;
  readonly grade: Grade;
  readonly proposal: ProposalId | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly placeUndetermined: PlaceUndetermined;
  readonly withdrawn: Withdrawal | null;
};

/** The relationship kind is not one a layer claimed or added. */
export type RelationKindUnregistered = "relation_kind_unregistered";

/** An end's kind is not one the kind's registration allows; the refusal tells which end (`facts`: `field`),
 *  which `writeRelation`'s carries as `end` too. */
export type RelationEndsRefused = "relation_ends_refused";

// canon:13aqb8 — A relation cites a passage of the "from" norm the viewer may read, and a relation from a portion to itself is refused
export type RelationSelf = "relation_self";

/** The passage cited is not part of the "from" norm's held text, or the caller may not read it or a passage the
 *  relation's detail names (`NamedDetail`). */
export type RelationUncited = "relation_uncited";

export type EffectiveMissing = "effective_missing";

/** What a layer, or the core for its own act, writes as a relation: `cites` is the passage that makes it, `effective` a
 *  temporal kind's date or event, and `proposal` the one it takes up. */
export type RelationWrite = Pick<
  Relation,
  "kind" | "from" | "to" | "cites" | "effective" | "detail" | "reason" | "proposal"
>;

/** Writes a relation in the core's relation table as the caller's act, or refuses: the kind must be one the hold's
 *  layer claimed or added; the core checks the ends' kinds, the citation, the effective date, the detail through
 *  the layer's validator (and the passages and events it names), that the caller is a member, and last, with
 *  `kernel/passages`, each passage cited, which it waits for. A relation of a claimed role is written only so, or
 *  as a proposal of one is taken up (`takeUpInNorms`). */
// canon:bfd6v7 — Relations, forces, adoptions, impositions and treatments are each recorded by a member's act
// canon:13aqb8 — A relation cites a passage of the "from" norm the viewer may read, and a relation from a portion to itself is refused
// canon:61zmpc — Amendment, repeal, renumbering and recodification are relations from captured enactments, adopted by a member where they change an answer
export const writeRelation: (
  hold: LayerHold,
  ctx: CallContext,
  relation: RelationWrite,
) => Promise<
  Outcome<
    Relation,
    | NotAMember
    | NormUnknown
    | PortionUnknown
    | RelationKindUnregistered
    | RelationEndsRefused
    | RelationSelf
    | RelationUncited
    | CitationRefused
    | EffectiveMissing
    | EventUnknown
    | DateMalformed
    | TextMalformed
    | DetailRefused
    | DetailNotTaken,
    { readonly end?: "from" | "to"; readonly layerCode?: string } & OffendingItems
  >
> = relations.writeRelation;

/** The set asked is not one the core holds or a layer added. */
export type SetUnknown = "set_unknown";

/** Answers a page of the relations of one set (a core set or a layer's own; never two in one read) at a norm that the
 *  caller may see (`Relation`), on a side (`from`, `to` or `both`), withdrawn ones or not, by a position and a
 *  limit (at most 200). A position is the id of one of these; any other is `position_malformed`, a hidden
 *  relation's as one never made. */
// canon:y2yw7h — Relations between norms are of two closed sets, never mixed in one list or one read
// canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const relationsOf: Op<
  {
    readonly norm: string;
    readonly set: string;
    readonly side: string;
    readonly withdrawn: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<Relation>,
  ArgumentsMalformed | NormUnknown | SetUnknown | PositionMalformed,
  "look"
> = core.relationsOf;

/** Answers every standing relation of a set at a norm, in
 *  either direction, that the call may see (`Relation`), for the layers' own reads. */
export const relationsAt: (
  norms: Norms,
  ctx: CallContext,
  norm: NormId,
  set: string,
) => Outcome<readonly Relation[], NormUnknown | SetUnknown> = relations.relationsAt;

// ---- overrides ----

/** An override: a portion of one norm displacing a portion of another until an event or a later revision of its own
 *  key, with the passage that says so. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
export type Override = {
  readonly id: FactId;
  readonly by: { readonly norm: NormId; readonly path: PortionPath };
  readonly target: { readonly norm: NormId; readonly path: PortionPath };
  readonly until: { readonly event: EventId } | { readonly revision: true };
  readonly cites: CitedPassage;
  readonly author: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly placeUndetermined: PlaceUndetermined;
  readonly withdrawn: Withdrawal | null;
};

/** The hold's layer registered no kind of the overriding norm. */
export type KindNotTheLayers = "kind_not_the_layers";

/** Writes an override as the caller's act. Only a layer whose kind the overriding norm is writes it (policies'); the
 *  in-force read applies it whatever the kind, to a caller who may see the overriding norm alone (`NormUnknown`). It
 *  waits for `kernel/passages`' judgment of the passage. */
export const writeOverride: (
  hold: LayerHold,
  ctx: CallContext,
  override: {
    readonly by: { readonly norm: NormId; readonly path: PortionPath };
    readonly target: { readonly norm: NormId; readonly path: PortionPath };
    readonly until: { readonly event: EventId } | { readonly revision: true };
    readonly cites: CitedPassage;
    readonly reason: string;
  },
) => Promise<
  Outcome<
    Override,
    | NotAMember
    | NormUnknown
    | PortionUnknown
    | KindNotTheLayers
    | RelationSelf
    | RelationUncited
    | CitationRefused
    | EventUnknown
    | TextMalformed,
    OffendingItems
  >
> = relations.writeOverride;

/** A standing override of a portion, on a date: `own`, what bounds the overriding portion alone answers then; and
 *  `ends`, whether each thing that may end it has by then: its event, or each norm that may be a later revision of the
 *  overriding norm's key. It displaces the portion while `own` is in force and none has ended it. `own` is
 *  `undetermined` at most where the override may not reach all that was asked of (`inForce`). */
export type OverrideHeld = {
  readonly override: Override;
  readonly own: InForceAnswer["answer"];
  readonly ends: readonly { readonly by: EventId | NormId; readonly ended: "yes" | "no" | "undetermined" }[];
};

/** Answers every standing override that reaches a norm's portion, or may (`inForce`), or for `null` any portion of it,
 *  that the call may see, oldest first, whether or not it displaces it on the date. */
// canon:7twzkr — The in-force read writes nothing
export const overridesAt: (
  norms: Norms,
  ctx: CallContext,
  ask: Pick<InForceAsk, "path" | "date" | "uncounted"> & { readonly norm: NormId },
) => Outcome<readonly OverrideHeld[], NormUnknown | PortionUnknown | DateMalformed> = inforce.overridesAt;

// ---- releasing a restricted norm ----

/** Releases a restricted norm of one of the layer's kinds to the team by `kernel/record`'s `releaseRestriction`, as the
 *  act of an owner of one of its projects, never undone: what it was drawn from can't be limited afterward while
 *  others see the norm (`normsResting`). The reason, one sentence, can't be cut later, so one that begins with a
 *  web address is refused (`text_malformed`). */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const releaseNorm: (
  hold: LayerHold,
  ctx: CallContext,
  release: { readonly norm: NormId; readonly reason: string },
) => Outcome<
  { readonly norm: NormId; readonly by: Actor; readonly at: Instant },
  | NotAMember
  | NormUnknown
  | KindNotTheLayers
  | TextMalformed
  | ReleaseUnrestricted
  | ReleaseNotOwner
  | ProjectsUnreadable,
  OffendingItems
> = relations.releaseNorm;

// ---- what was in force on a date ----

/** A member's record that a version whose text is held is known in force through a date, from a passage of a held
 *  source checked that day; `as` is told by `recordKnownThrough`. */
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
// canon:p49erd — A known-through date is no later than its source's latest retrieval day, except a member's upload, answered as stated
export type KnownThrough = {
  readonly id: FactId;
  readonly norm: NormId;
  readonly through: string;
  readonly source: CitedPassage;
  readonly as: "retrieved" | "stated";
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly placeUndetermined: PlaceUndetermined;
  readonly withdrawn: Withdrawal | null;
};

/** The date is later than the source capture's latest retrieval day. */
export type ThroughPastRetrieval = "through_past_retrieval";

/** Records that a version whose text is held is known in force through a date, as the caller's act: "retrieved",
 *  refused past the latest local retrieval day among `kernel/provenance`'s receipts of the passage document's
 *  captures, where it has a receipt; "stated" where none has one (a member's upload). */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const recordKnownThrough: Op<
  { readonly norm: string; readonly through: string; readonly source: unknown; readonly reason: string },
  KnownThrough,
  | ArgumentsMalformed
  | TextMalformed
  | DateMalformed
  | NotAMember
  | NormUnknown
  | PassageUnknown
  | CitationRefused
  | TextNotHeld
  | ThroughPastRetrieval
  | RestrictionRefused,
  "authored"
> = core.recordKnownThrough;

/** Answers every day through which a norm was recorded as known in force: the latest day first, withdrawn records
 *  included; one whose source the call may not see, or lies in a text kept from it (`portionOf`), is left out. */
export const knownThroughOf: (
  norms: Norms,
  ctx: CallContext,
  norm: NormId,
) => Outcome<readonly KnownThrough[], NormUnknown> = reads.knownThroughOf;

/** Why an in-force answer is what it is: in force, by the period that covers the date or a known-through record; not in
 *  force, by the stated bound that excludes it; overridden, by a norm's portion; undetermined, by a bound not stated, a
 *  bounding event with no date (put off to no known day, or canceled), the relation by which the law was, or may have
 *  been, moved or renumbered by then (it goes on at its `from`, so neither that nor an end that comes with it makes it
 *  "not in force"), the one that changed a part of what was asked of, or may have (`partChanged`), the later event by
 *  which the enactment, or what had ended it, may have been taken back (`takenBack`), two versions that cover the date,
 *  no version deciding, the portion withdrawn, the text not held, or a date past a codifier's current-through date
 *  with no later version. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:z17m3g — "In force on this date?" has four answers, each with its reason
// canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
// canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
// canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
// canon:4wr2yx — A date past a codifier's current-through date, with no later version held, is undetermined, never in force
// canon:7fzqj5 — A cited or not-found entry is never a measure, and its in-force answer is undetermined
export type InForceReason =
  | { readonly covered: Period }
  | { readonly knownThrough: FactId }
  | { readonly excludedBy: "start" | "end"; readonly boundBy: FactId | null }
  | { readonly overriddenBy: { readonly norm: NormId; readonly path: PortionPath } }
  | { readonly boundNotStated: "start" | "end" }
  | { readonly eventUndated: EventId }
  | { readonly movedBy: FactId }
  | { readonly partChanged: FactId }
  | { readonly takenBackBy: EventId }
  | { readonly versionsCover: readonly NormId[] }
  | { readonly noVersionDecides: readonly NormId[] }
  | { readonly provisionWithdrawn: PortionPath }
  | { readonly textNotHeld: HeldState }
  | { readonly pastCurrentThrough: string };

/** "In force on this date?", with the reason and the version that was (`null` unless one decides); overridden is a
 *  portion's alone. Never a default. `removed`, absent where there is none, tells that something which bore on it was
 *  read in a file that gave way, as `Norm` tells it: nobody who is told may take the answer for the whole. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
export type InForceAnswer = {
  readonly answer: "in_force" | "not_in_force" | "overridden" | "undetermined";
  readonly reason: InForceReason;
  readonly version: NormId | null;
  readonly removed?: readonly RemovedNote[];
};

/** What the in-force read is asked, `path` `null` for the whole: of an instrument with a key its versions are read.
 *  `asRule`: something is judged by the whole, so what was done to a part of it counts. `without`: an override by a norm
 *  of which it is true counts as none. `uncounted`: what counts for nothing of what took a vote back (`isTakenBack`). */
export type InForceAsk = ({ readonly norm: NormId } | { readonly instrument: InstrumentKey }) & {
  readonly path: PortionPath | null;
  readonly date: string;
  readonly asRule?: boolean;
  readonly without?: (by: NormId) => boolean;
  readonly uncounted?: ReadonlySet<string>;
};

/** What took a vote back: `from`, the first day on which that may have been, `null` where it may be any; `next`, the
 *  norm's next version, or a later one of a norm that had ended, that this event enacted and which then tells of the
 *  norm, from `until` on where given, or at once by `link`, the version between; `after`, the relation that this one
 *  undid, without which it counts for nothing; `isCanceled`: it took nothing back, for whoever sees that it was canceled. */
export type Undoing = TakenBack & {
  readonly from: string | null;
  readonly next: NormId | null;
  readonly until?: string;
  readonly link?: NormId;
  readonly after?: RelationshipId;
  readonly isCanceled?: true;
};

/** Answers what reversed or amended, as the call sees it: of a norm, an event that enacted it, at which it starts, or
 *  that ended it, a part or an override of it, itself or by enacting the norm that did; or the events given. How much
 *  isn't said, so nothing is ended or restored for certain. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export const takenBack: (norms: Norms, ctx: CallContext, of: NormId | readonly EventId[]) => readonly Undoing[] =
  inforce.takenBack;

/** Whether one of these leaves it open on a day whether what was decided still stood: from its first day on, but where
 *  `next` tells or it was canceled. Of what `uncounted` names, a relation is as not recorded, an event isn't canceled
 *  and gives no day, so its letter leaves any open, and a version tells nothing. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const isTakenBack: (all: readonly Undoing[], date: string, uncounted: ReadonlySet<string>) => boolean =
  taken.isTakenBack;

/** Answers what was in force; writes nothing. A whole norm is never answered overridden: an override is a portion's.
 *  What was done to one portion is asked of each other by `portionRelation` of `found/passages`: one within it is
 *  repealed (unless it had moved by then), moved and overridden with it, and undetermined once it was amended; one
 *  around it, or of which the numbering doesn't tell, is undetermined by any of these, and so is the whole, `asRule`.
 *  Here and below, a portion, an override and a known-through record of a text kept inside the team are read in the
 *  scheduler's call as in a member's (`portionOf`). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:7twzkr — The in-force read writes nothing
// canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
export const inForce: (
  norms: Norms,
  ctx: CallContext,
  ask: InForceAsk,
) => Outcome<InForceAnswer, NormUnknown | PortionUnknown | DateMalformed> = inforce.inForce;

/** One version's own in-force answer on a date, with what it rests on beside the norm and its relations, whose bounds,
 *  basis and copy `normOf` and `relationsAt` give: where its reason is a known-through record, every standing one that
 *  the call may see and that names that date or a later, any of which gives the answer, the latest first; and where it is
 *  in force past the date its codifier's copy is current through, the versions of its instrument that the call may see
 *  and that start after it, any of which allows it. Each list is empty otherwise. `ended`: `yes` past a repeal, or
 *  its stated last day; `not_known` once it may have ended, or was amended, moved, overridden, changed in part or
 *  taken back, a later version may have begun, or its correction differs; else `no`, though no end is stated. */
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
// canon:4wr2yx — A date past a codifier's current-through date, with no later version held, is undetermined, never in force
export type VersionInForce = {
  readonly answer: InForceAnswer;
  readonly ended: "yes" | "not_known" | "no";
  readonly knownThrough: readonly KnownThrough[];
  readonly laterVersions: readonly Norm[];
};

/** Answers whether a version, or a portion of it, was in force on a date, read alone: another version of its instrument
 *  changes `ended` alone. For a package that keeps an answer resting on it, and shows that only to who may see what
 *  states it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const versionInForce: (
  norms: Norms,
  ctx: CallContext,
  ask: Partial<Pick<InForceAsk, "path" | "asRule" | "uncounted">> & { readonly norm: NormId; readonly date: string },
) => Outcome<VersionInForce, NormUnknown | PortionUnknown | DateMalformed> = inforce.versionInForce;

/** Answers what had ended a version, or a portion of it (held or not), or moved it, by a date, by that alone, as `inForce`
 *  judges it: `not_in_force`; `undetermined` where it may have, its end was taken back or the portion was withdrawn; `null`
 *  for nothing. `uncounted` names, beside what `isTakenBack` says, each relation that is as not recorded, each event that gives no day, so that what
 *  goes by it may have come on any, and the document of a stated end that is as none. `eventUndated`: nothing dates it. */
// canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
export const endOn: (
  norms: Norms,
  ctx: CallContext,
  ask: Pick<InForceAsk, "path" | "asRule" | "date"> & {
    readonly norm: NormId;
    readonly uncounted: ReadonlySet<string>;
  },
) => Outcome<InForceAnswer | null, NormUnknown | DateMalformed> = inforce.endOn;

/** Answers, in order, each day on which what `inForce`, `versionInForce` or `overridesAt` answers of a norm, or of
 *  another version of its instrument, may turn. Over a span, ask on its first day, its last, and each of these
 *  between. A day may tell of what others may not see: it is never kept or shown. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export const inForceTurns: (
  norms: Norms,
  ctx: CallContext,
  ask: Pick<InForceAsk, "path" | "asRule"> & { readonly norm: NormId },
) => Outcome<{ readonly days: readonly string[] }, NormUnknown | PortionUnknown> = inforce.inForceTurns;

/** Answers as `inForce` does, of a norm or an instrument. */
// canon:z17m3g — "In force on this date?" has four answers, each with its reason
export const inForceAt: Op<
  {
    readonly norm: string | null;
    readonly instrument: string | null;
    readonly path: string | null;
    readonly date: string;
  },
  InForceAnswer,
  ArgumentsMalformed | NormUnknown | PortionUnknown | DateMalformed,
  "look"
> = core.inForceAt;

/** The reader, for `registerRestingReader` of `intake/withholding`, by which is told what here rests on documents that are
 *  about to be limited to some projects, by no edge of the record: each norm seen outside those projects whose text,
 *  bounds, detail, or any standing fact of it names a passage of one of them, or an event that goes with
 *  them. A norm is known by its citation, so it never goes with a document. What was withdrawn, and what a machine only
 *  proposed, rests on nothing. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const normsResting: (norms: Norms) => RestingReader = resting.normsResting;

/** The read for `substrate/calendar`'s slot `registerInForceResolver`: `inForce` over the whole norm, answering in force
 *  as "in" and not in force as "out"; `null` for an id that names no norm the call may see. */
export const inForceResolver: (norms: Norms) => (
  ctx: CallContext,
  norm: Id<string>,
  at: AsJson<DateTime>,
) => Outcome<
  {
    readonly inForce: "in" | "out" | "undetermined";
    readonly version: Id<string> | null;
    readonly removed: readonly RemovedNote[];
  } | null,
  ForeignCode
> = inforce.inForceResolver;

// ---- a measure ----

/** Whether a norm is a measure for the caller: its text is held and they may read it. */
// canon:3by4rc — Measure
// canon:rp75ea — A norm is a measure only when its text is held and the viewer may read it, and whatever judges an act asks that first
export type Measure =
  { readonly measure: true } | { readonly measure: false; readonly why: "text_not_held" | "text_unread" };

/** Answers whether a norm is a measure for the call. */
export const isMeasure: (norms: Norms, ctx: CallContext, norm: NormId) => Outcome<Measure, NormUnknown> =
  reads.isMeasure;

// ---- withdrawing a fact ----

/** A withdrawal: who withdrew the fact, when, and why. */
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
export type Withdrawal = { readonly by: Actor; readonly at: Instant; readonly reason: string };

/** Withdraws a fact beside a norm, as the caller's act: with a portion, its force. That one's path stays taken,
 *  `portionOf` answers none there, and whether it was in force is undetermined, but where the whole norm wasn't. */
export const withdrawFact: Op<
  { readonly fact: string; readonly reason: string },
  { readonly fact: FactId; readonly withdrawn: Withdrawal },
  ArgumentsMalformed | TextMalformed | NotAMember | FactUnknown | FactWithdrawn,
  "authored"
> = core.withdrawFact;

// ---- reads ----

export const normOf: (norms: Norms, ctx: CallContext, norm: NormId) => Outcome<Norm, NormUnknown> = reads.normOf;

/** Answers the documents that the call may see and a norm's text is in, or that of the passage citing one that is only
 *  cited: each once, in id order; none for a norm not found. Those of a text kept inside the team are answered to the
 *  calls to which `portionOf` answers a portion of it alone. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const normDocuments: (
  norms: Norms,
  ctx: CallContext,
  norm: NormId,
) => Outcome<readonly DocumentId[], NormUnknown> = reads.normDocuments;

/** Returns what tells of a document where a text kept inside the team lies in it, or `null` where there is no such text at
 *  all. Of a document from which none was declared it tells `null`; of any other it gives a test of a place in it:
 *  `true` for one that lies in such a text or touches it, or that nothing tells apart from it, as a part beside the body
 *  whose place there isn't said. A passage of such a text whose place could not be told as it was cited, or was read in
 *  a file that gave way, keeps the whole document. It reads every such text as they stand at the asking, and is kept no
 *  longer than the call it is asked in. It knows a document by its id alone: `keptFrom` of `intake/text` sets another of
 *  the same bytes beside it.
 *
 *  A norm superseded keeps its text so. A passage of it is opened only by the norm superseding it, where that says it
 *  corrects it (`corrects` of `declareNorm`), and names the passage no more or names it as a text that isn't kept. It
 *  stays kept where the correction still names it and nobody knows whether its text is kept; after a later edition,
 *  whatever corrects that one; where nobody said which; where something of the correction's own text has been expunged,
 *  or its file gave way; and where any norm, in the line or not, keeps the place.
 *
 *  Internal: it takes no context and applies no sight. Whoever gives a document's words, pages or files asks it, by
 *  `keptFrom` where that is in reach, and gives nothing of such a text to a caller that is no member, signed in or
 *  away. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
export const keptTexts: (norms: Norms) => ((document: string) => ((place: Extent) => boolean) | null) | null =
  kept.keptTexts;

/** A norm whose text a document holds, or may. `by`: it was declared from that `document`; the document holds the
 *  `text` of one it was declared from, being of the same bytes, a redacted copy, its original or another copy of
 *  that, an archive that has it or a file of one, or read as the same text or as what the norm names of it; half of
 *  the one's text or somewhat less lies in the other's (`likeness`, of a text not known to be free and of some 200
 *  letters or more, to the scheduler's call alone; what a free norm's text has too isn't counted); or both were
 *  served at one `address`. The last two only may be the norm's text, and the last isn't told of what a free norm
 *  names whole. Where the document it was declared from is gone, any other is only `undetermined`: it is one of
 *  these; or nothing kept of the norm's text can be read, which is said of all but what a free norm names whole,
 *  until a norm of the same citation, kind and issuer names a document whole, or is free. `kept`: whether the text
 *  is kept inside the team, `null` where nobody knows. `stands` is `false` where a later norm answers for what lies
 *  there: one that corrects it, whatever was expunged since, or, of a text not known to be kept, one of its line
 *  that holds the same passages, which can't be told of one that is gone. `whole`, to the scheduler's call alone:
 *  whether what is read there has nearly all of the norm's text but for what is free; `false` below half; `null`
 *  between, of passages, by address or origin alone, and once its document is gone. Of a free norm: whether it
 *  names all of this. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type TextIn = Pick<Norm, "id" | "kind"> & {
  readonly by: "document" | "text" | "likeness" | "address" | "undetermined";
  readonly kept: boolean | null;
  readonly stands: boolean;
  readonly whole: boolean | null;
};

/** Answers every norm whose text each document, or file by its digest, holds, or may, as far as the call
 *  may see (`TextIn`); one that holds none is left out. The scheduler's call, in which `slice/case-checks` alone asks, is
 *  told of a document expunged and a norm purged too, by marks keyed by a secret, which no read answers; and nobody is
 *  told that a file matches one expunged. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const normsByDocument: (
  norms: Norms,
  ctx: CallContext,
  asked: readonly string[],
) => ReadonlyMap<string, readonly TextIn[]> = kept.normsByDocument;

/** What documents add to others of a text that may be kept inside the team: how many of its runs; `whole`, as `TextIn`
 *  has it, of all together; whether they bring that to nearly all; and which others have some. */
export type TextShared = Pick<TextIn, "whole"> & {
  readonly adds: number;
  readonly brings: boolean;
  readonly among: readonly string[];
};

/** Reads the texts once for a turn: `told` as `normsByDocument`, and what those `going` add to those `out`, by norm. */
export const textsTogether: (
  norms: Norms,
  ctx: CallContext,
) => {
  readonly told: (asked: readonly string[]) => ReturnType<typeof normsByDocument>;
  readonly together: (out: readonly string[], going: readonly string[]) => ReadonlyMap<NormId, TextShared>;
} = kept.textsTogether;

/** What tells of documents' texts, for `normsByDocument`: the context over the whole record; what the secret is drawn
 *  from; which reading of a document stands; what it says at a place, or in all for `null`, in pieces and without its
 *  pictures' words, `null` where nothing is read; and whether that is all of it. */
export type TextsRead = {
  readonly whole: () => CallContext;
  readonly randomness: Randomness;
  readonly readingOf: (document: DocumentId) => string | null;
  readonly wordsOf: (document: DocumentId, place: Extent | null) => Iterable<string> | null;
  readonly isAllText: (document: DocumentId) => boolean;
};

/** Registers what tells of documents' texts. Filled once, by `slice/case-checks`' start; until then no document is
 *  known by its text, and no mark is kept. */
export const registerTextsRead: (norms: Norms, texts: TextsRead) => Outcome<true, SlotClosed> = marks.registerTextsRead;

/** How a norm stands on a date, whoever may see it: its kind, who declared it, the documents its text is in, each once,
 *  in the text's order (none where its text isn't held; one no longer held is left out), and the norm that supersedes
 *  it. `ended`: the latest day on which its stated end, or an amendment or repeal of the whole of it (none that comes
 *  with a move), may leave it in force is before the date, also where the start excludes the date. It is `false` where no end is stated, or only by a document no longer held; where its event gives
 *  no date; within an end known only as a band; where somebody who sees the norm sees no end, or all see it taken back;
 *  and where its text isn't held. */
// canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
// canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export type NormHeld = {
  readonly kind: NormKind;
  readonly declaredBy: Norm["declaredBy"];
  readonly documents: readonly DocumentId[];
  readonly supersededBy: NormId | null;
  readonly ended: boolean;
};

/** Answers how a norm stands on a calendar date (any other throws), or `null` for an id that names none held. Internal:
 *  it applies no sight, and tells of a restricted norm and a hidden successor as of any other, so
 *  whoever is told asks the reads, under a call's sight, before anything is shown or counted. */
export const normHeld: (norms: Norms, norm: unknown, date: string) => NormHeld | null = reads.normHeld;

/** Answers as `normOf` does, once `kernel/passages` is asked of each passage about a newer capture
 *  (`PassageStanding`). */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
export const withNewerCaptures: (norms: Norms, ctx: CallContext, norm: NormId) => Promise<Outcome<Norm, NormUnknown>> =
  reads.withNewerCaptures;

/** Answers the portion that a norm holds at a path, none withdrawn. One of a text kept inside the
 *  team is answered to a member's call, and to the scheduler's, whose asker keeps it from a caller who may not see it;
 *  to any other it is as one not held. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const portionOf: (
  norms: Norms,
  ctx: CallContext,
  norm: NormId,
  path: PortionPath,
) => Outcome<HeldPortion, NormUnknown | PortionUnknown> = reads.portionOf;

/** Answers a norm's portions the call may see, oldest first, withdrawn ones too: none where the
 *  norm's text is kept from the caller (`portionOf`). */
export const portionsOf: (
  norms: Norms,
  ctx: CallContext,
  norm: NormId,
) => Outcome<readonly HeldPortion[], NormUnknown> = reads.portionsOf;

/** Answers the documents of the portion withdrawn at a path, where none was held since, to whoever sees them, or could as
 *  one went; else `null`. */
export const withdrawnPapers: (
  norms: Norms,
  ctx: CallContext,
  norm: NormId,
  path: PortionPath,
) => readonly DocumentId[] | null = reads.withdrawnPapers;

/** Answers the forces of a norm's provisions whose passage the call may see, withdrawn ones marked, one gone with its
 *  portion where that is seen too: none where the norm's text is kept from the caller (`portionOf`). */
// canon:rf0twj — Every read of a norm carries who declared it and when
export const forcesOf: (
  norms: Norms,
  ctx: CallContext,
  norm: NormId,
) => Outcome<readonly ProvisionForce[], NormUnknown> = reads.forcesOf;

/** Answers the norms of a layer's kinds that the call may see, in the
 *  order they were declared, after a position, at most 500, for a layer's own listings. A position is the id of one of
 *  these; any other is `position_malformed`, a hidden norm's as one never issued. */
export const normsOfKinds: (
  norms: Norms,
  ctx: CallContext,
  ask: { readonly kinds: readonly NormKind[]; readonly after: NormId | null; readonly limit: number },
) => Outcome<Page<Norm>, KindUnregistered | PositionMalformed> = reads.normsOfKinds;

/** Answers a page of the norms the viewer may see, in the order declared, by filters (each or `null`), a date at which
 *  only the norms in force are kept (or `null`), a position (`normsOfKinds`) and a limit (at most 200). */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const normsIn: Op<
  {
    readonly kind: string | null;
    readonly instrument: string | null;
    readonly path: string | null;
    readonly citation: string | null;
    readonly at: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<Norm>,
  ArgumentsMalformed | KindUnregistered | DateMalformed | PositionMalformed,
  "look"
> = core.normsIn;

/** Answers an instrument's versions that the viewer may see, oldest declared first. */
// canon:3nfd2b — Norms that share an instrument key are its versions
// canon:qtcrnm — Every version seen is kept, resting on an enactment or on two differing captures of one address
export const versionsOf: Op<{ readonly instrument: string }, readonly Norm[], ArgumentsMalformed, "look"> =
  core.versionsOf;

/** What a short name of a norm is made of: its kind, its citation as written, and whether a norm the call may see
 *  supersedes it. The words of a name are the interface's. */
export type NormName = { readonly kind: NormKind; readonly citation: string; readonly superseded: boolean };

/** Answers for each of up to 500 ids of any kind, more being malformed, in the order given and as often, what a short
 *  name of the norm is made of; or `null` for an id that names no norm the call may see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const namesOfNorms: Op<
  { readonly ids: readonly string[] },
  readonly { readonly id: string; readonly name: NormName | null }[],
  ArgumentsMalformed,
  "look"
> = core.namesOfNorms;

// ---- what changed ----

/** A position in the feed of what was done to norms. Positions only increase, and follow the clock, so a team's copy
 *  put back goes on past every one read before. None is shown, since they count what a call may not see. */
export type NormsPosition = Branded<number, "NormsPosition">;

/** What was done. To a norm: declared; superseded, told of the older norm in the turn that declares its
 *  successor; released to the team; or expunged, once for each document that its period, copy or basis rested on. To a
 *  fact beside norms: recorded, or withdrawn, as a relation, an override or a known-through record is told too once the
 *  document it cites is expunged or its file gives way, with what it is and every norm it names, the one it is about
 *  first. `expunged` holds that document, else nothing. Of an override and a relation, withdrawn or not, `on` is the
 *  norm and portion it acts on, a relation's `to`; and of a relation, `set` and `kind` are as `Relation` gives them:
 *  whether it bears on when that norm is in force, or on whom it binds. `kept` is as in `TextIn`, of a purged norm too;
 *  `false` where no text is held. */
export type NormChanged = {
  readonly position: NormsPosition;
  readonly at: Instant;
  readonly expunged: readonly Id<string>[];
} & (
  | {
      readonly norm: NormId;
      readonly kept: boolean | null;
      readonly did: "declared" | "superseded" | "released" | "expunged";
    }
  | ({
      readonly fact: FactId;
      readonly norms: readonly NormId[];
      readonly did: "recorded" | "withdrawn";
    } & (
      | { readonly is: "portion" | "force" | "known_through" }
      | { readonly is: "override"; readonly on: Relation["to"] }
      | {
          readonly is: "relation";
          readonly on: Relation["to"];
          readonly set: Relation["set"];
          readonly kind: Relation["kind"];
        }
    ))
);

/** Answers in order what was done to norms and the facts beside them after a position (`null` for the start), at most
 *  500, and `next`, where to read on: the one given where nothing followed.
 *
 *  Internal: it applies no sight, and tells of a restricted norm as of any other, by ids alone. So what may be shown or
 *  counted is asked of the reads, under a call's sight, or of `normChangesSeen`. That a stated end came, that an event's
 *  date moved or that a vote was taken back isn't told: `inForce` is asked on the day. What an expunging moves is told from a
 *  consumer's run, some time after the deletion before it moved the reads; that a document was limited, or a policy shared with its material, by the record and
 *  `intake/capture`. No norm is removed but by a purge of the whole store. */
export const normsChangedAfter: (
  norms: Norms,
  after: NormsPosition | null,
  limit: number,
) => { readonly changes: readonly NormChanged[]; readonly next: NormsPosition | null } = feed.normsChangedAfter;

/** Who may be told of changes, each by its position (`ChangesSeen`): of a norm's, whoever sees the norm, with its
 *  successor where it was superseded, and, of one expunged, with all documents of a bound, copy's statement or basis it
 *  lost; of a fact's, whoever sees every norm, passage and event the fact names, and, of one that lies in a text kept
 *  inside the team, that text. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
export const normChangesSeen: ChangesSeen<Norms, NormsPosition> = told.normChangesSeen;

// ---- for the package that says whom a norm binds ----

/** What stands beside norms in `substrate/norm-binding`, as a search asks it: the bodies that a norm's standing
 *  adoptions, impositions and benchmark declarations name; each standing adoption, imposition, reliance or office
 *  recorded as outside a norm that cites a document, oldest first; and whether the call may see a proposal. The
 *  first two leave out one that names a norm, a passage or an event the call may not see. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export type BesideNorms = {
  readonly bodiesOf: (ctx: CallContext, norm: NormId) => readonly EntityId[];
  readonly recordedOf: (
    ctx: CallContext,
    document: Id<string>,
  ) => readonly {
    readonly norm: NormId;
    readonly by: Actor;
    readonly at: Instant;
    readonly passages: readonly CitedPassage[];
  }[];
  readonly proposalSeen: (ctx: CallContext, proposal: ProposalId) => boolean;
};

/** The hold of the package beside norms, by which alone a proposal is taken up here. */
export type BesideHold = Branded<object, "BesideHold">;

/** A slot was filled twice, or after its package served its first call. */
export type SlotClosed = "slot_closed";

/** Registers what stands beside norms, and answers the one hold. Filled once, by `substrate/norm-binding`'s own start;
 *  until then a search finds no such body and nothing so recorded. */
export const registerBesideNorms: (norms: Norms, beside: BesideNorms) => Outcome<BesideHold, SlotClosed> =
  beside.registerBesideNorms;

/** A proposal being taken up here: its id, which the row made keeps; the arguments of the act that makes what it
 *  proposes (`declareNorm`, `recordForce`, or `writeRelation` as the claiming layer), the member's own reason among
 *  them; `open`, why the proposal can no longer be decided, or `null`; and `mark`, which marks it as taken up, given
 *  the transaction and the id made. */
export type NormTaking<C extends string> = {
  readonly proposal: ProposalId;
  readonly makes:
    | { readonly norm: unknown }
    | { readonly force: unknown }
    | { readonly relation: Omit<RelationWrite, "proposal"> };
  readonly open: () => C | null;
  readonly mark: (tx: Transaction, made: NormId | FactId) => Outcome<true, C>;
};

/** In one transaction makes what a proposal being taken up proposes, as the caller's own act, and marks the proposal,
 *  answering the id made. It refuses whatever that act refuses, with what it names (`OffendingItems`), and whatever
 *  `open` and `mark` refuse. It runs as `actCiting` runs an act, `open` being asked before each judging of the
 *  whole: so a proposal decided meanwhile is refused as decided, never for what that decision changed. `mark` runs
 *  last in the act's transaction, which its package joins with its own store handle; where it refuses or throws,
 *  nothing of the act stands. */
// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
// canon:fxd85v — Another package's handle may join a transaction open in the same scope
export const takeUpInNorms: <C extends string>(
  hold: BesideHold,
  ctx: CallContext,
  taking: NormTaking<C>,
) => Promise<
  Outcome<
    { readonly made: NormId | FactId },
    | C
    | ArgumentsMalformed
    | TextMalformed
    | DateMalformed
    | NotAMember
    | KindUnregistered
    | EntityUnknown
    | EventUnknown
    | NormUnknown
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
    | DetailRefused
    | DetailNotTaken,
    OffendingItems
  >
> = beside.takeUpInNorms;

/** Judges an act that cites, and answers every passage it cites and its write, which is given those whose place could
 *  not be told. */
export type CitingAct<T, C extends string> = () => Outcome<
  {
    readonly cites: readonly CitedPassage[];
    readonly write: (undetermined: PlaceUndetermined) => Outcome<T, C, OffendingItems>;
  },
  C,
  OffendingItems
>;

/** Runs an act of the caller's own as every act here that cites is run. The act is judged whole; `kernel/passages` is
 *  asked of each passage it cites (`CitationRefused`), which is waited for; after each wait the act is judged whole
 *  again, before any refusal of a passage is told; and a document revised meanwhile is asked of again. Once every
 *  passage stands judged on its document's live version, in use, the act is written with nothing between. It
 *  refuses an unseen document by a code of its own before it answers its passages; one it lets through is its
 *  defect, and throws. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export const actCiting: <T, C extends string>(
  norms: Norms,
  ctx: CallContext,
  act: CitingAct<T, C>,
) => Promise<Outcome<T, C | CitationRefused, OffendingItems>> = beside.actCiting;

/** Whether a norm of the kind may impose, or `null` for a kind no layer registered. */
export const kindHeld: (norms: Norms, kind: string) => Pick<KindRegistration, "imposes"> | null = beside.kindHeld;

/** Answers the parts of the detail of a relation to be proposed that name passages or events, as the claiming layer's
 *  validator answers them; or refuses: a kind no layer registered, an end or a passage, cited or in the detail,
 *  that the call may not see, or the layer's own refusal. Whether the relation may be written is judged when it is. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const relationToPropose: (
  norms: Norms,
  ctx: CallContext,
  relation: Pick<RelationWrite, "kind" | "from" | "to" | "cites" | "detail">,
) => Outcome<
  readonly DetailPart[],
  RelationKindUnregistered | NormUnknown | PassageUnknown | DetailRefused | DetailNotTaken,
  OffendingItems
> = beside.relationToPropose;

/** Answers the detail of an adoption to hold, as the layer that registered the norm's kind judges it
 *  (`AdoptionJudged`). */
export const judgeAdoptionDetail: (
  norms: Norms,
  ctx: CallContext,
  adoption: Pick<AdoptionJudged, "act" | "detail"> & { readonly norm: NormId },
) => Outcome<JsonValue, NormUnknown | DetailRefused | DetailNotTaken, OffendingItems> = beside.judgeAdoptionDetail;
