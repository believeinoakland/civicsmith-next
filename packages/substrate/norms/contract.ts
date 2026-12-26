// The contract of `substrate/norms`: the shape all four norms share, and its storage. A norm (a law, a standard, a
// policy or a judgment) is a record object of its own type, held as captured text with its citation, kind, issuer,
// copy and period, or entered as cited or not found. This core alone registers the norms' dimension and holds a norm's
// words, versions, portions, forces, relations and overrides, and each kind's detail as one value that its layer
// validates. The four layers register their kinds here and write through the core, which imports none of them. It
// answers what a norm says, what was in force on a date, a measure. Whom a norm binds, and what is proposed of norms,
// is `substrate/norm-binding`'s, above it. All is team-wide, in the meaning scope, but a policy captured from
// confidential material, whose bundle keeps that material's sight.

import type { Figure } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { StandardSourceKind } from "@civicsmith/found-jurisdictions";
import type { Extent, InstrumentKey, InstrumentKeyUndetermined, PortionPath } from "@civicsmith/found-passages";
import type { DimensionHold, Grade, RelationshipKindName } from "@civicsmith/kernel-dimension";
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
import type { DocumentNotInUse, despiteHold, PassagesUnreadable, RestingReader } from "@civicsmith/kernel-passages";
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
import type { EventId, EventKind, Time } from "@civicsmith/substrate-time";
import * as beside from "./src/beside.ts";
import * as core from "./src/declare.ts";
import { BODY_KINDS as BODY_KINDSImpl } from "./src/declare-norm.ts";
import {
  normsExpungedUnderHold as normsExpungedUnderHoldImpl,
  normsFollowExpunged as normsFollowExpungedImpl,
} from "./src/expunged.ts";
import { normsChangedAfter as normsChangedAfterImpl } from "./src/feed.ts";
import { FIND_SCAN_MAX as FIND_SCAN_MAXImpl } from "./src/find.ts";
import * as inforce from "./src/inforce.ts";
import { keptTexts as keptTextsImpl } from "./src/kept.ts";
import { namedDetail as namedDetailImpl } from "./src/named.ts";
import { NORMS_READINGS as NORMS_READINGSImpl } from "./src/readings.ts";
import * as reads from "./src/reads.ts";
import * as relations from "./src/relations.ts";
import { normsResting as normsRestingImpl } from "./src/resting.ts";
import { startNorms as startNormsImpl } from "./src/start.ts";

// ---- ids ----

/** A norm's id kind: prefix `STD`, opaque, so that no id, and no gap between two, tells a caller that a policy it may
 *  not see was declared. The old record's form, a sequence and a slug, is still read and never written. An id orders
 *  nothing: norms are listed in the order they were declared. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:a7ncz0 — The id grammar
// canon:2g8cqe — A norm is a record object of its own type, with history, audit and export
export const NORM_ID: IdKind<"STD"> = core.NORM_ID;

/** A norm's id: the record's id of its bundle. Each norm is one version of its instrument. */
export type NormId = Id<"STD">;

/** A proposal's id, in `kernel/work`'s form. A proposal is a row of `substrate/norm-binding`, never a bundle. */
// canon:8qs4rb — A proposed norm is stored apart, labeled with its proposer, and never read as a norm
export type ProposalId = WorkProposalId;

/** The id kind of a fact the core holds about norms as a row (a portion, a force, a relation, a known-through record,
 *  an override): prefix `NRF`, opaque. */
export const FACT_ID: IdKind<"NRF"> = core.FACT_ID;

/** A fact's id. */
export type FactId = Id<"NRF">;

// ---- binding ----

/** What the core declares to the store, to ops and to the record: its name, the meaning scope, its tables, its two id
 *  kinds and its dependencies. The norm bundle type (`NORM_BUNDLE`) is declared to `kernel/record` with it. */
// canon:j3f7kz — A norm is team-wide, and public law is shared by every project
export const NORMS_PACKAGE: PackageDeclaration<MeaningScope> = core.NORMS_PACKAGE;

/** What norms' rows name, for an export: no file, text or history, stated for each table, since a passage names a
 *  document by its id alone. The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const NORMS_READINGS: OwnerReadings = NORMS_READINGSImpl;

/** The norm's record bundle type, `norm`, named by `NORM_ID`: the composition root gives it to `kernel/record`'s
 *  `bindRecordPackage`. A norm bundle holds its declaration, but for the kind's detail, held beside it so that a part
 *  naming a passage is answered only to a caller who may see it; it is never revised, but to take out what an expunged
 *  document said. */
// canon:2g8cqe — A norm is a record object of its own type, with history, audit and export
export const NORM_BUNDLE: BundleType = core.NORM_BUNDLE;

/** The core's handle: given by the composition root to the four layers, which register their kinds through it, and to
 *  the packages that read norms (`substrate/norm-binding`, `substrate/obligations`, `substrate/analysis`, the
 *  slices). */
export type Norms = Branded<object, "Norms">;

/** What the core is given at startup: its store handle; its holds on ops, the record (with `NORM_BUNDLE` declared), and
 *  the dimension registry; the handle of `kernel/provenance`, whose receipts give a capture's retrieval days
 *  (`recordKnownThrough`, `VersionBasis`); the handles of entities and time; the jurisdiction reader; and the clock. */
export type NormsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly dimension: DimensionHold;
  readonly provenance: Provenance;
  readonly entities: Entities;
  readonly time: Time;
  readonly jurisdiction: JurisdictionReader;
  readonly clock: Clock;
};

/** A registration with a kernel package was refused; the detail names which (`kernel`) and carries its code
 *  (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Takes what the core is given; registers the norm bundle's checks with the record (only the core's own acts write
 *  one, a declaration is never revised, and a norm is superseded at most once), `FACT_ID` as a row kind (a call holds
 *  a fact only while it may see its norms and its passage's document, a restriction included), what the file
 *  `norm.json` names (every passage and event it rests on, the norm it supersedes and the inquiry it was declared
 *  from; the record gives the file only to a call that sees them all, and the core keeps it from one that may not read
 *  the norm's text or see its proposal), and the reader of the projects a hold on which covers a norm: those whose
 *  confidential material it was captured from, released since or not, and none for any other norm; provides every op
 *  below; and returns the handle, open for the layers' kinds, or refuses. Called once, at startup, before the layers
 *  and `substrate/norm-binding` start; `openNorms` registers the dimension later. */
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
> = startNormsImpl;

/** Takes the handle and the core's hold on the scheduler, and registers what takes out of norms what was read from an
 *  expunged document, which nobody is shown by then: its passages, the dates they state and each part of a detail
 *  resting on one, with the whole of a list's member that it is a field of. A portion so emptied is unknown, never one
 *  that requires nothing. Called once, at startup. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const normsFollowExpunged: (
  norms: Norms,
  scheduler: SchedulerHold,
) => Outcome<true, RegistrationRefused, { readonly kernelCode?: string }> = normsFollowExpungedImpl;

/** A position in what `normsExpungedUnderHold` tells. */
export type NormsUnderHold = Branded<number, "NormsUnderHold">;

/** What so went though a hold stood, for the package that keeps the holds: `despiteHold` of `kernel/passages`. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const normsExpungedUnderHold: (
  norms: Norms,
  after: NormsUnderHold | null,
  limit: number,
) => ReturnType<typeof despiteHold<NormsUnderHold>> = normsExpungedUnderHoldImpl;

// ---- what a layer registers ----

/** A kind of norm, a closed list read from `found/jurisdictions`' source kinds: statute, regulation, ordinance, court,
 *  agency, policy, commitment, standard. A kind is declarable only once a layer has registered it. A contracts source
 *  in the profiles is no kind of norm. */
// canon:mbtpr6 — A norm is held as content in the record, with its own words, citation, kind, issuer, origin and period
// canon:5g138k — To a member and in a case, laws, standards, policies and judgments are four dimensions over one shared core
export type NormKind = StandardSourceKind;

/** How a norm of the kind reads for a body when nothing puts it in force for that body: undetermined (a law, a court
 *  decision), or a benchmark, "not binding on" the body (a policy, a commitment, a standard). */
// canon:pb1xbd — Otherwise a law's binding is undetermined, and a law is never a benchmark by default
// canon:jkdhqp — Otherwise a policy, a commitment included, or a standard is a benchmark, labeled "not binding on" the body
export type Unbound = "undetermined" | "benchmark";

/** One kind a layer registers: the kind, how it reads unbound, whether a held norm of it may impose a norm on a body (a
 *  law's), whether a norm of it may keep the sight of the confidential material its text was captured from (a
 *  policy's), and, for a kind whose text may be kept inside the team, the layer's test of a norm's detail that says so
 *  (a standard's reading-room or paywalled access; `null` for none): such a text is answered to no caller that is not a
 *  member, signed in or away. The test answers `null` where the detail says that nobody knows: that text is read like
 *  any other, but opens nothing kept before it (`keptTexts`). */
// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
// canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type KindRegistration = {
  readonly kind: NormKind;
  readonly unbound: Unbound;
  readonly imposes: boolean;
  readonly restrictable: boolean;
  readonly textKeptInTeam: ((detail: JsonValue) => boolean | null) | null;
};

/** The two closed sets of relations between norms the core holds and reads, kept apart and never mixed in one list or
 *  one read. A layer may register sets of its own beside them (judgments' court links and treatments). */
// canon:y2yw7h — Relations between norms are of two closed sets, never mixed in one list or one read
export type CoreRelationSet = "temporal" | "referential";

/** The temporal set. Each bounds the version it acts on at its effective date. */
// canon:yg1mnz — The temporal set: amends, repeals, renumbers, recodifies
// canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
export type TemporalRole = "amends" | "repeals" | "renumbers" | "recodifies";

/** The referential set. `incorporates` is read by `binds` of `substrate/norm-binding`; the rest are walked and read. */
// canon:y9gv9v — The referential set: refers to, defines, excepts, implements, incorporates
export type ReferentialRole = "refers_to" | "defines" | "excepts" | "implements" | "incorporates";

/** A relation's role in the core's two sets. Each is registered with `kernel/dimension` as `law_<role>`, the old
 *  record's names: a kind's name is held by one owner, and time's event relations use the same words (`amends`). */
export type RelationRole = TemporalRole | ReferentialRole;

/** Every role, the temporal set first, in the order above. */
export const RELATION_ROLES: readonly RelationRole[] = core.RELATION_ROLES;

/** A role a layer claims: only the claiming layer's acts write relations of it. `from` and `to` are the kinds its two
 *  ends may be (`null` for any registered kind); a relation outside them is refused. */
export type RoleClaim = {
  readonly role: RelationRole;
  readonly from: readonly NormKind[] | null;
  readonly to: readonly NormKind[] | null;
};

/** A relationship kind a layer adds in a set of its own: its full name, carrying the layer's prefix (`court_` for
 *  judgments), the set's name (lower-case words joined by underscores; never `temporal` or `referential`), the kinds
 *  its two ends may be, and its hub bound. The core registers it in its one dimension, holds it in the one relation
 *  table, keeps each set apart in every read, and answers it to the registering layer's reads. */
// canon:y2yw7h — Relations between norms are of two closed sets, never mixed in one list or one read
export type OwnKind = {
  readonly name: string;
  readonly set: string;
  readonly from: readonly NormKind[] | null;
  readonly to: readonly NormKind[] | null;
  readonly hubBound: number;
};

/** What a layer's detail validator is shown of a declaration it judges: the kind, the citation, the held state, the
 *  text's passages (none unless held as text), the passage that cites a norm held cited (`null` unless held cited),
 *  the issuer and the detail given (`null` for none). */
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

/** What a layer's force validator is shown of a force it judges: the norm's kind, the force, the provision's own
 *  passage (its portion's, within which the force's citation lies) and the detail given (`null` for none). */
// canon:efsctg — Force, of a provision
export type ForceJudged = {
  readonly kind: NormKind;
  readonly force: Force;
  readonly provision: CitedPassage;
  readonly detail: JsonValue;
};

/** Where in a detail one part lies: its keys and list positions from the detail's top, never empty. */
export type DetailPath = readonly (string | number)[];

/** One part of a detail that names passages or events: where it lies, every passage it rests on, and every event it
 *  rests on (none where `events` is absent). A force's detail names no event: a part naming one there is the layer's
 *  defect, and the core throws on it. */
export type DetailPart = {
  readonly at: DetailPath;
  readonly rests: readonly CitedPassage[];
  readonly events?: readonly EventId[];
};

/** A detail with the parts of it that name passages or events, as a norm's, a force's or a relation's validator may
 *  answer it in place of the bare detail (made only by `namedDetail`). The core holds which parts name which passages
 *  and events, and treats each as the norm's or the relation's own. When the detail is written: a passage the caller
 *  may not see is refused `passage_unknown` on a norm or a force and `relation_uncited` on a relation; one of material
 *  a hidden project holds, which the norm's restriction does not cover, `restriction_refused` (a norm's or a force's
 *  detail); an event `substrate/time`'s `eventOf` refuses the caller, `event_unknown`. When it is read, on every read
 *  that answers it (a relation's in `relationsOf`, `relationsAt` and so every layer's read over them), a part is
 *  withheld where it rests on a passage the call may not see (or, for a norm's detail, on a passage within the norm's
 *  held text where that text is kept from the caller) or on an event `eventOf` refuses the call: left out where it is a
 *  list's member, `null` where it is an object's field. A relation's detail proposed is held with its parts, and the
 *  proposal is answered only to a viewer who may see every passage and event they name (`readProposal` of
 *  `substrate/norm-binding`). A layer names every passage and event its detail holds, at a part whose type admits its
 *  withholding, and never withholds one itself. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
export type NamedDetail = Branded<{ readonly detail: JsonValue; readonly names: readonly DetailPart[] }, "NamedDetail">;

/** Takes a detail and the parts of it that name passages or events, and answers it as a validator answers a named
 *  detail. A part whose path is empty or leads to nothing in the detail is the layer's defect, and the core throws on
 *  it. */
export const namedDetail: (detail: JsonValue, names: readonly DetailPart[]) => NamedDetail = namedDetailImpl;

/** What a validator is shown of an adoption: the adopted norm's kind and detail (as the call may read it, each part
 *  naming a passage the call may not see withheld), and the adopting act, with the event's kind and the kinds of the
 *  entities it concerns when the act is an event. */
export type AdoptionJudged = {
  readonly adopted: { readonly kind: NormKind; readonly detail: JsonValue };
  readonly act:
    | { readonly norm: NormId; readonly kind: NormKind }
    | { readonly event: EventId; readonly eventKind: EventKind; readonly concerns: readonly EntityKind[] };
  readonly detail: JsonValue;
};

/** An end of a relation as its layer's validator is shown it, as the call may read it: the norm's kind, its detail, and
 *  its held text (`null` where no text is held or the call may not read it), so a detail that repeats an end's can be
 *  refused where it differs, and one resting on a passage of an end's text judged against that text, whether the
 *  relation is written, proposed or taken up. */
export type RelationEndJudged = {
  readonly kind: NormKind;
  readonly detail: JsonValue;
  readonly text: readonly CitedPassage[] | null;
};

/** A layer's judgments of the detail each fact carries, by kind: each takes the call's context and what is judged (a
 *  relation's with its two ends, `RelationEndJudged`), and answers the detail to hold (normalized; `null` for none), or
 *  refuses with the layer's own code. A norm's, a force's and a relation's validator may answer it as a `NamedDetail`,
 *  naming the passages (and, but for a force's, the events) it holds. A validator not given takes no detail: anything
 *  but `null` is refused `detail_not_taken`. The core holds what the validator answers, as one value, and never reads
 *  into it but to withhold the parts it was told name passages or events. */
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

/** What a layer registers with the core: its package, its kinds, the roles it claims, its own relationship kinds and
 *  its detail validators. */
export type LayerRegistration = {
  readonly layer: PackageName;
  readonly kinds: readonly KindRegistration[];
  readonly roles: readonly RoleClaim[];
  readonly own: readonly OwnKind[];
  readonly detail: DetailValidators;
};

/** A layer's hold on the core: through it the layer writes what only it may write, and reads its own detail. Held by
 *  that layer alone. */
export type LayerHold = Branded<object, "LayerHold">;

/** The core is open no longer: `openNorms` has run. */
export type KindsClosed = "kinds_closed";

/** The layer, a kind, a role or an own kind's name is already registered by another layer; the detail names it. */
export type Claimed = "claimed";

/** A registration is malformed: a kind not in the list, a role unknown, an own kind's name not lower-case words, a
 *  set named `temporal` or `referential`, a hub bound not a positive whole number, or a kind, a role or an own kind
 *  named twice; the detail names it. */
export type RegistrationMalformed = "registration_malformed";

/** Takes the handle and a layer's registration, and returns the layer's hold, or refuses. Called once per layer by its
 *  start, before `openNorms`. The core holds a copy, so nothing done later to the registration given changes it. */
export const registerLayer: (
  norms: Norms,
  registration: LayerRegistration,
) => Outcome<
  LayerHold,
  KindsClosed | Claimed | RegistrationMalformed,
  { readonly heldBy?: PackageName; readonly name?: string }
> = relations.registerLayer;

/** Takes the handle; registers the one norms dimension with `kernel/dimension` (the norm bundle type, every claimed
 *  role as `law_<role>`, each with a hub bound of 1,000, every layer's own kinds, all graded on the connection scale,
 *  the one `neighbours` read, and the one answer to a search, below); closes registration; and returns the kinds'
 *  names, or refuses. Called once by the composition root, after every layer has started and before the first call is
 *  served. A role no layer claimed is not registered and cannot be written.
 *
 *  * What a search may ask, of the norms of every layer at once: `kind` (the kinds registered), `held` and `copy`
 *  (their words, a copy declared undetermined being so), `citation` and `issuer` (its name as written, or its entity's
 *  label), `instrument` (its key), `starts` and `ends` (the period's bounds, days in their own zones), and `declared`
 *  (the instant); every one may order an answer, a norm with no value last. Words are matched against the citation, the
 *  issuer and the member's reason; a layer's own detail is not searched. A norm concerns its issuer and each body that
 *  a standing adoption, imposition or benchmark declaration names (`registerBesideNorms`); it rests on the passages its
 *  declaration and its detail name. In days, its instrument's versions are read together: it holds where the in-force
 *  read answers, on any of them, in force by that very norm; it is out where, on each, its own bounds exclude it or the
 *  read answers another version, or none, in force; and it is undetermined otherwise. An undetermined instrument, a
 *  bound not stated or not dated, and a day compared where the profiles state no zone, are undetermined, save that a
 *  bound not stated holds no value.
 *
 *  * A norm resting on anything the call may not see (a passage, an event, or a text kept inside the team) is left out
 *  whole and never counted, though `normOf` answers it with that withheld. One look reads at most `FIND_SCAN_MAX` norms
 *  the call may see, in the order they were declared. What is recorded at a passage is answered from the norm's own
 *  passages and those of its portions and standing facts, `substrate/norm-binding`'s included, each as the norm, a fact
 *  whose detail names anything the call may not see being left out too, with who recorded that passage first, told by
 *  the instant, the core's own first within one; a portion whose holder was not kept is not answered. A position is
 *  read only under the order it was made under. In the order of declaring, one that names a norm the call may not see
 *  is refused as one never made; in a field's order, neither is looked up, and both are read alike. */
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
export const FIND_SCAN_MAX: 1000 = FIND_SCAN_MAXImpl;

/** Takes the handle, and answers the name `kernel/dimension` gave each claimed role. */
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

/** The kind is not one a layer has registered. */
export type KindUnregistered = "kind_unregistered";

/** An entity named is unknown, or not of a kind that can issue, adopt or be bound. */
export type EntityUnknown = "entity_unknown";

/** The kinds of entity that can issue, adopt or be bound by a norm: those that act. */
export const BODY_KINDS: readonly EntityKind[] = BODY_KINDSImpl;

/** An event named is unknown, or the call's sight may not see it. */
export type EventUnknown = "event_unknown";

/** A passage lies in no document the call's sight may see. */
export type PassageUnknown = "passage_unknown";

/** The passage lies outside its document, as `kernel/passages` judges it; the detail names the document (`items`), and
 *  what the passage is outside, with the figure (`outside`). */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type PassageOutsideDocument = "passage_outside_document";

/** Why a passage newly cited is refused though the call sees its document: the document is not released for use, or no
 *  passage of it can be cited now, the detail naming it and why (`items`, `heldFor`); the passage lies outside it; or
 *  no passage can be judged, no passage reader being registered. Every act, and every proposal to
 *  `substrate/norm-binding`, that takes a passage asks `kernel/passages` of each one it names, its detail's included,
 *  once the rest of it is judged but for whether a portion or a force is already held; the refusal of an unseen
 *  document comes first, in that act's own code. A fact already held is never refused or withheld for this. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
export type CitationRefused = DocumentNotInUse | PassageOutsideDocument | PassagesUnreadable;

/** The caller is not a member acting in their own session: a machine never declares, adopts, confirms or records. */
// canon:4dtcrr — Only a member declares a norm, and nothing a machine writes is a norm
export type NotAMember = "not_a_member";

/** A layer's validator refused the detail; the refusal tells the layer's code (`facts`: `reason`, the layer its
 *  `owner`), which `writeRelation`'s carries as `layerCode` too. */
export type DetailRefused = "detail_refused";

/** A detail was given for a fact whose layer takes none. */
export type DetailNotTaken = "detail_not_taken";

/** No fact the act takes has that id, or the call's sight may not see it. */
export type FactUnknown = "fact_unknown";

/** The fact is already withdrawn. */
export type FactWithdrawn = "fact_withdrawn";

// ---- a passage whose place could not be told ----

/** The passages a fact cites whose place in their document could not be told when it was recorded (the document's text
 *  not yet read, say), each with the level at which the bound went unchecked, and why: cited all the same, and never
 *  read as lying outside. Empty where each was found inside. It is what was known then, not judged again at a read;
 *  and, as in every read, one the call may not read is left out. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export type PlaceUndetermined = readonly (CitedPassage & UncheckedBound)[];

/** Takes a layer's hold, the call's context and passages the layer's own act cites beside the core's, and judges each
 *  as the core's acts do: seen by the call, its document in use, and lying inside its live version. Answers those whose
 *  place cannot be told, for the layer to hold and state, or the first refusal, with why. It waits, so what the layer
 *  judged before it is judged again before the write. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export const judgeCited: (
  hold: LayerHold,
  ctx: CallContext,
  passages: readonly CitedPassage[],
) => Promise<Outcome<PlaceUndetermined, PassageUnknown | CitationRefused, OffendingItems>> = relations.judgeCited;

// ---- a target, the one shape every layer's detail carries it in ----

/** How a target's threshold compares: at least, at most, or within a range. */
export type Comparator = "at_least" | "at_most" | "within";

/** A target a norm carries (a body's own in a commitment; one set by another in a standard): its metric as the norm
 *  words it, its threshold (a comparator and a figure, each cited), its period, and the body's own definition of the
 *  metric with its passage, or "no definition stated". Whether it was met is a calculation made elsewhere; the norm
 *  holds the target and never computes it. Each layer whose kind may carry one validates it in its detail. */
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

/** Whether a norm's text is held, it is known only because a held document cites it, or it was looked for and not
 *  found. */
// canon:wwe1ne — Held state, of a norm
// canon:4jshcw — A norm is held in one of three states: its text held, cited, or not found
export type HeldState = "text" | "cited" | "not_found";

/** What a norm's held state rests on: the passages of its own words as captured; the passage that cites it (`null` to a
 *  caller who may not see its document); or the search made (the places searched, each a place's name or a passage of
 *  the page searched, a records request's reference, and a passage of its answer). Every read leaves out a passage in a
 *  document the call may not see. */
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

/** The source the citation matched among the norms' sources in the team's active profiles, those of a kind of norm
 *  (its name, issuer and level as the profile states them, each `null` where it states none, read undetermined), or
 *  why none matched; a contracts source is never matched. A
 *  declared kind or issuer that differs from the source's is kept as declared, and the difference named here. */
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

/** A norm's copy: what the member declares it is; what the copy says of itself, held apart, each a passage (a header,
 *  an effective date, a supersession line); and the date it is current through with the passage that says so, or
 *  `null`. A difference between the two is answered, never resolved. */
// canon:tzbdcr — What a copy says of itself is held apart from what the member declares of it, and a difference is stated, never resolved
// canon:sar9ja — A copy may state the date it is current through, with the captured passage that says so
export type Copy = {
  readonly declared: CopyKind;
  readonly saysOfItself: readonly CitedPassage[];
  readonly currentThrough: { readonly date: string; readonly cites: CitedPassage } | null;
};

/** One bound of a version's period: a date, at its precision, resting on a cited passage or an enactment event; or
 *  not stated, which reads "not stated in the record", never "always". */
// canon:wa4gnv — Period, of a version
// canon:yvha88 — What a period rests on is recorded: a cited passage, or an enactment event
export type PeriodBound =
  | { readonly stated: true; readonly date: AsJson<DateTime>; readonly cites: CitedPassage }
  | { readonly stated: true; readonly event: EventId }
  | { readonly stated: false };

/** When a version was in force: its start and its end. */
// canon:wa4gnv — Period, of a version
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
 *  where it was not read. `withNewerCaptures` alone asks, and so `readNorm` of `substrate/norm-binding`: asking waits
 *  on each passage's document, and an answer of any other read may hold thousands. `newerCaptureHolds` is `null` but
 *  where one is held, and there too when the passage reader cannot tell or that capture is not released for use. A
 *  newer capture is a later document of the same address, never a later revision of the document cited
 *  (`kernel/passages`'s `NewerDocument`); whether it holds the passage is the passage reader's judgment, the one that
 *  answers a passage's sight. All this is answered of a passage whose own document was withdrawn from use as of any
 *  other. */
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

/** A norm as the core holds it and every read answers it: its id; kind; citation as written; issuer; the source its
 *  citation matched; its held state; its instrument; its copy; its period with what it rests on; the norm it supersedes
 *  and the norm superseding it (each `null` to a caller who may not see that norm); whether it corrects the one it
 *  supersedes (`true`) or follows it (`false`), `null` where nobody said and to a caller who may not see that norm; the
 *  version's basis; who declared it, when, and why the team holds its government to it, in their words; the proposal it was adopted from (`null` to a
 *  viewer who may not see that proposal, as wherever a fact here names one); the inquiry it was declared from (`null`,
 *  and withheld as absent from a viewer who may not see that inquiry); whether it is not public; its kind's detail as
 *  its layer validated it, each part naming a passage the call may not see withheld (`NamedDetail`); its text's
 *  passages as read now; and those it was declared on whose place could not be told, its detail's included. What rests
 *  on a passage or an event the call may not see is answered as if not held: such a passage of the copy is left out, a
 *  current-through date or a basis resting on one is `null`, and a period's bound resting on one is not stated; the
 *  in-force read reads the period, copy and basis so. */
// canon:mbtpr6 — A norm is held as content in the record, with its own words, citation, kind, issuer, origin and period
// canon:rf0twj — Every read of a norm carries who declared it and when
// canon:yqgj9c — The declaring or adopting member states in their own words why the team holds its government to the norm
// canon:atkneg — A declaration may name the inquiry it was declared from, answered only to a viewer who may see that inquiry
// canon:2wv79e — A force, a binding answer and a benchmark are readings of the text and the record, never positions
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
};

/** The supersession named is refused: the norm superseded is unknown, already superseded (by any norm, one the caller
 *  may not see included), or of another kind. */
export type SupersessionRefused = "supersession_refused";

/** The norm superseded holds a text kept inside the team (`textKeptInTeam` of its kind, by its own detail), and the
 *  declaration doesn't say whether it corrects that norm; or it says so where no such norm is superseded. */
// canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
export type CorrectionRefused = "correction_refused";

/** The held state and what it rests on disagree: text held with no passage or more than `PASSAGES_MAX`, a cited or
 *  not-found entry naming text, a cited entry with no citing passage, or a not-found entry with no place searched. */
export type HeldMalformed = "held_malformed";

/** A period's end falls before its start. */
export type PeriodInverted = "period_inverted";

/** The inquiry named is unknown, or the declaring member may not see it. */
export type InquiryUnseen = "inquiry_unseen";

/** What `declareNorm` takes as `unknown`: each part as a norm's read answers it, but that a cited entry always names
 *  its passage. A bound's date has its precision and zone; every other date an act here takes is a day (`YYYY-MM-DD`),
 *  and a passage taken as `unknown` is a `CitedPassage`. With them stands `corrects`, as `declareNorm` says. This only
 *  names what an act takes: each still judges what it is given. */
export type DeclarationGiven = {
  readonly issuer: Issuer;
  readonly held:
    | Exclude<Held, { readonly state: "cited" }>
    | { readonly state: "cited"; readonly citedBy: CitedPassage };
  readonly copy: Copy;
  readonly period: Period;
  readonly basis: VersionBasis | null;
  readonly corrects: boolean | null;
};

/** A restriction was asked for a kind that keeps team-wide sight; or a passage the act names (a declaration's text,
 *  citing passage, copy, period bounds, basis or detail; a portion's passage or requirements; a force's citation or
 *  detail; a known-through source) lies in a document held in, or restricted to, a hidden project that the member sees
 *  and the norm's restriction (none, for a team-wide norm or declaration) does not name, so a member never makes
 *  project-confidential material team-wide by declaring or attaching it; or the record refused the restriction. The
 *  refusal does not say which, nor name the document. */
export type RestrictionRefused = "restriction_refused";

/** Takes a declaration (the citation as written, the kind, the issuer, the held state, the copy, the period, the
 *  version's basis, the norm it supersedes or `null`, whether it corrects that norm (`corrects`), the member's reason, the inquiry it is declared from or `null`,
 *  the projects of the confidential material its text was captured from or `null` (`RestrictionRefused`; where that
 *  material is limited to a project the member does not see, the norm is too, for sight, holds and keep-away alike, and
 *  nothing tells the member so), and the kind's detail), matches the citation against the profiles' sources, composes
 *  the instrument's key, has the kind's layer judge the detail, and writes the norm's bundle, as the caller's act. A
 *  correction is a new norm superseding the old; a declaration is never edited. When its text is held, a norm
 *  superseding a cited or not-found entry holds it from then on.
 *
 *  * `corrects` is `true` for a correction of the norm superseded, whose passages that this one keeps no more it opens
 *  (`keptTexts`), and `false` for a later edition or a newer copy, which opens nothing. It is said where that norm holds
 *  a text kept inside the team, and only there (`CorrectionRefused`); left out, it is `null`. */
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

/** A portion of a norm as held: its id, its path, the passage it points at, what it requires, each a quoted passage of
 *  the norm's held text, those of them whose place could not be told, the member who held it, and the instant (each
 *  `null` for a portion held before they were kept). */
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

/** The norm already holds a portion at that path. */
export type PortionHeld = "portion_held";

/** The norm holds no portion at that path. */
export type PortionUnknown = "portion_unknown";

/** Takes a norm, a section path, the portion's passage and what it requires as quoted passages, and holds the portion,
 *  as the caller's act. It carries no rung, on the ground of an observation. */
// canon:fgppdq — A portion's passage must be part of the norm's held text
// canon:7vq4xv — What a portion requires is held as quoted passages of its text, never as a paraphrase
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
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

/** A confirmed force on one provision: its id, the portion's path, the force, the passage of the provision's own words
 *  it cites, its kind's detail (for a discretionary policy provision, who holds the discretion and its criteria; each
 *  part naming a passage the call may not see withheld, `NamedDetail`), the proposal it confirms or `null`, the member,
 *  the instant, the reason, its passages whose place could not be told, and its withdrawal or `null`. */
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

/** The provision already holds a confirmed force; withdraw it first. */
// canon:kz2nzc — A provision holds at most one confirmed force, withdrawn with a reason before a new one
export type ForceHeld = "force_held";

/** The force is not one of the five. */
export type ForceUnknown = "force_unknown";

/** Takes a norm, a portion's path, a force, the passage of the provision's own words it rests on (within the
 *  portion's own passage), the kind's detail (judged by the kind's layer, shown the portion's passage) and a reason,
 *  and confirms the force, as the caller's act. A machine's force label is a proposal until a member
 *  confirms it here. */
// canon:knmvac — A force is recorded only on a norm whose text is held, citing a passage of that text
// canon:j5zbxx — A member confirms each force, and a machine's force label is a proposal until then
// canon:kz2nzc — A provision holds at most one confirmed force, withdrawn with a reason before a new one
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

/** A relation as held: its id, its relationship kind, its set, its two ends (a norm and a portion's path, or `null` for
 *  the whole norm), the passage of the "from" norm that makes it, for a temporal relation its effective date or
 *  enactment event, its kind's detail (an incorporation's edition, each part naming a passage or an event the call may
 *  not see withheld, `NamedDetail`), its grade on the connection scale, the proposal it takes up or `null`, the member,
 *  the instant, the reason, and its withdrawal or `null`. Where the call may not see one of its ends, the passage cited
 *  or the event it takes effect at, it is neither answered, counted nor applied. */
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

/** The two ends are the same norm and portion. */
// canon:13aqb8 — A relation cites a passage of the "from" norm the viewer may read, and a relation from a portion to itself is refused
export type RelationSelf = "relation_self";

/** The passage cited is not part of the "from" norm's held text, or the caller may not read it or a passage the
 *  relation's detail names (`NamedDetail`). */
export type RelationUncited = "relation_uncited";

/** A temporal relation states neither an effective date nor an enactment event. */
export type EffectiveMissing = "effective_missing";

/** What a layer, or the core for its own act, writes as a relation: its relationship kind, its two ends, the passage
 *  that makes it, the effective date or event (temporal kinds), the detail, the reason, and the proposal it takes up.
 *  */
export type RelationWrite = {
  readonly kind: RelationshipKindName;
  readonly from: { readonly norm: NormId; readonly path: PortionPath | null };
  readonly to: { readonly norm: NormId; readonly path: PortionPath | null };
  readonly cites: CitedPassage;
  readonly effective: { readonly date: string } | { readonly event: EventId } | null;
  readonly detail: JsonValue;
  readonly reason: string;
  readonly proposal: ProposalId | null;
};

/** Takes a layer's hold, the call's context and a relation, and writes it in the core's relation table as the caller's
 *  act, or refuses: the kind must be one the hold's layer claimed or added; the core checks the ends' kinds, the
 *  citation, the effective date, the detail through the layer's validator (and the passages and events it names), that
 *  the caller is a member, and last, with `kernel/passages`, each passage cited, which it waits for. A relation of a
 *  claimed role is written only so, or as a proposal of one is taken up (`takeUpInNorms`). */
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

/** Takes a norm, one set (a core set or a layer's own; never two in one read), a side (`from`, `to` or `both`), whether
 *  withdrawn relations are included, a position and a limit (at most 200), and answers a page of the relations of that
 *  set the caller may see (`Relation`); any other is neither answered nor counted. A position is the id of a relation
 *  the caller may see; any other is `position_malformed`, a hidden relation's as one never made. */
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

/** Takes the handle, the call's context, a norm and a set, and answers every standing relation of that set at the norm,
 *  in either direction, that the call may see (`Relation`), for the layers' own reads; or refuses. */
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

/** Takes a layer's hold, the call's context and an override, and writes it as the caller's act, or refuses. Only a
 *  layer whose kind the overriding norm is writes it (policies'); the in-force read applies it whatever the kind, to a
 *  caller who may see the overriding norm alone (`NormUnknown`). It waits for `kernel/passages`' judgment of the
 *  passage. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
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

/** A standing override of a portion, on a date: `own`, what bounds the overriding portion alone answers then, as
 *  `inForce` would; and `ends`, each thing that may end it, with whether it has by then: its event, or each norm that
 *  may be a later revision of the overriding norm's key. It displaces the portion while `own` is in force and none has
 *  ended it. */
export type OverrideHeld = {
  readonly override: Override;
  readonly own: InForceAnswer["answer"];
  readonly ends: readonly { readonly by: EventId | NormId; readonly ended: "yes" | "no" | "undetermined" }[];
};

/** Takes the handle, the call's context, a norm, a path and a date, and answers every standing override of that portion
 *  the call may see, oldest first, whether or not it displaces it on the date. For a package that keeps an answer of
 *  `inForce` and has to know that it may have been another for a while; writes nothing. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
// canon:7twzkr — The in-force read writes nothing
export const overridesAt: (
  norms: Norms,
  ctx: CallContext,
  ask: { readonly norm: NormId; readonly path: PortionPath; readonly date: string },
) => Outcome<readonly OverrideHeld[], NormUnknown | PortionUnknown | DateMalformed> = inforce.overridesAt;

// ---- releasing a restricted norm ----

/** Takes a layer's hold, the call's context, a restricted norm of one of the layer's kinds and a reason, one
 *  sentence, and releases it to the team through `kernel/record`'s `releaseRestriction`, as the act of an owner of one
 *  of its projects, never undone: what it was drawn from can't be limited afterward while others see the norm
 *  (`normsResting`). The reason can't be cut later, so one that begins with a web address is refused
 *  (`text_malformed`). Refuses with the record's code when the record refuses. */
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
 *  source checked that day: its id, the norm, the date, the passage, whether the date is as retrieved (no later than
 *  the source capture's latest retrieval day) or as stated (a member's upload with no receipt), the member, the
 *  instant, the reason, and its withdrawal or `null`. */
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

/** Takes a norm whose text is held, a date, the passage of the source checked and a reason, and records that the
 *  version is known in force through that date, as the caller's act: "retrieved", refused past the latest local
 *  retrieval day among `kernel/provenance`'s receipts of the passage document's captures, where it has a receipt;
 *  "stated" where none has one (a member's upload). */
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
// canon:p49erd — A known-through date is no later than its source's latest retrieval day, except a member's upload, answered as stated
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

/** Takes the handle, the call's context and a norm, and answers every day through which it was recorded as known in
 *  force: the latest day first, withdrawn records included, each marked; one whose source the call may not see, or lies
 *  in a text kept from it, is left out; no text is kept from the scheduler here (`portionOf`). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
export const knownThroughOf: (
  norms: Norms,
  ctx: CallContext,
  norm: NormId,
) => Outcome<readonly KnownThrough[], NormUnknown> = reads.knownThroughOf;

/** Why an in-force answer is what it is: for in force, the period that covers the date or the known-through record it
 *  rests on; for not in force, the stated bound that excludes the date; for overridden, the overriding norm and
 *  portion; for undetermined, the bound not stated, the bounding event with no date (one put off included, until its
 *  new day is known, and one canceled), the two versions that both cover the date (naming both, the later never
 *  preferred), no version deciding, the text not held, or a date past a codifier's current-through date with no later
 *  version held. */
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
  | { readonly versionsCover: readonly NormId[] }
  | { readonly noVersionDecides: readonly NormId[] }
  | { readonly textNotHeld: HeldState }
  | { readonly pastCurrentThrough: string };

/** "In force on this date?": in force, not in force, overridden (a portion only) or undetermined, each with its
 *  reason, and the version that was (`null` unless one decides). Never a default. */
// canon:z17m3g — "In force on this date?" has four answers, each with its reason
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
export type InForceAnswer = {
  readonly answer: "in_force" | "not_in_force" | "overridden" | "undetermined";
  readonly reason: InForceReason;
  readonly version: NormId | null;
};

/** What the in-force read is asked: a norm (its instrument's versions are read when it has a key; the norm alone
 *  when it has none) or an instrument's key, a portion's path or `null` for the whole, and a calendar date. */
export type InForceAsk =
  | { readonly norm: NormId; readonly path: PortionPath | null; readonly date: string }
  | { readonly instrument: InstrumentKey; readonly path: PortionPath | null; readonly date: string };

/** Takes the handle, the call's context and what is asked, and answers what was in force; writes nothing. A whole
 *  norm is never answered overridden: an override is a portion's. A version or an overriding norm the call may not
 *  see is neither read, applied nor named (`NormUnknown`). A portion, an override and a known-through record of a text
 *  kept inside the team are read in the scheduler's call as in a member's (`portionOf`). */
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
 *  basis and copy `normOf` and `relationsAt` give: where its reason is a known-through record, every standing record
 *  whose source the call may see that names that date or a later one, any one of which gives the answer, the latest
 *  first; and where it is in force past the date its codifier's copy is current through, the versions of its
 *  instrument the call may see that start after that date, any one of which allows it. Each list is empty otherwise. */
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
// canon:4wr2yx — A date past a codifier's current-through date, with no later version held, is undetermined, never in force
export type VersionInForce = {
  readonly answer: InForceAnswer;
  readonly knownThrough: readonly KnownThrough[];
  readonly laterVersions: readonly Norm[];
};

/** Takes the handle, the call's context, a norm and a date, and answers whether that version, the whole of it, was in
 *  force, read alone as `binds` of `substrate/norm-binding` reads it: another version of its instrument that covers the
 *  date too leaves the answer as it is, where `inForce` is undetermined. A known-through record whose source lies in a
 *  text kept inside the team is read in the scheduler's call as in a member's (`portionOf`). For a package that keeps an
 *  answer resting on it, and shows that only to who may see what states it; writes nothing. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:7twzkr — The in-force read writes nothing
export const versionInForce: (
  norms: Norms,
  ctx: CallContext,
  ask: { readonly norm: NormId; readonly date: string },
) => Outcome<VersionInForce, NormUnknown | DateMalformed> = inforce.versionInForce;

/** Takes a norm or an instrument's key, a portion's path or `null`, and a date, and answers what was in force. */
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

/** Takes the handle, and returns the reader by which is told what here rests on documents that are about to be limited
 *  to some projects, by no edge of the record: each norm seen outside those projects whose text, bounds, detail, or any
 *  standing fact the core holds of it names a passage of one of them, or an event that goes with them. A norm is known
 *  by its citation, so it never goes with a document. What was withdrawn, and what a machine only proposed, rests on
 *  nothing. The composition root gives the reader to `intake/withholding`'s `registerRestingReader`, and names this
 *  package among `WithholdingStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const normsResting: (norms: Norms) => RestingReader = normsRestingImpl;

/** Takes the handle, and returns the read that the composition root registers in `substrate/calendar`'s slot
 *  `registerInForceResolver`: `inForce` over the whole norm, answering in force as "in", not in force as "out" and
 *  undetermined as "undetermined", with the version that was; an id that names no norm the call may see as `null`. */
export const inForceResolver: (
  norms: Norms,
) => (
  ctx: CallContext,
  norm: Id<string>,
  at: AsJson<DateTime>,
) => Outcome<
  { readonly inForce: "in" | "out" | "undetermined"; readonly version: Id<string> | null } | null,
  ForeignCode
> = inforce.inForceResolver;

// ---- a measure ----

/** Whether a norm is a measure for the caller: its text is held and the caller may read it. */
// canon:3by4rc — Measure
// canon:rp75ea — A norm is a measure only when its text is held and the viewer may read it, and whatever judges an act asks that first
export type Measure =
  { readonly measure: true } | { readonly measure: false; readonly why: "text_not_held" | "text_unread" };

/** Takes the handle, the call's context and a norm, and answers whether it is a measure. */
// canon:rp75ea — A norm is a measure only when its text is held and the viewer may read it, and whatever judges an act asks that first
export const isMeasure: (norms: Norms, ctx: CallContext, norm: NormId) => Outcome<Measure, NormUnknown> =
  reads.isMeasure;

// ---- withdrawing a fact ----

/** A withdrawal: who withdrew the fact, when, and why. */
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
export type Withdrawal = { readonly by: Actor; readonly at: Instant; readonly reason: string };

/** Takes a fact's id (a force, a relation, an override or a known-through record) and a reason, and withdraws it, kept
 *  with who, when and why, as the caller's act. Nothing about norms is edited or removed. */
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
// canon:kz2nzc — A provision holds at most one confirmed force, withdrawn with a reason before a new one
export const withdrawFact: Op<
  { readonly fact: string; readonly reason: string },
  { readonly fact: FactId; readonly withdrawn: Withdrawal },
  ArgumentsMalformed | TextMalformed | NotAMember | FactUnknown | FactWithdrawn,
  "authored"
> = core.withdrawFact;

// ---- reads ----

/** Takes the handle, the call's context and a norm, and answers the norm, for the layers and the packages above. */
export const normOf: (norms: Norms, ctx: CallContext, norm: NormId) => Outcome<Norm, NormUnknown> = reads.normOf;

/** Takes the handle, the call's context and a norm, and answers the documents its text is in, or that of the passage
 *  citing one that is only cited: those the call may see, each once and in id order, with no word of others; none for a
 *  norm not found. Those of a text kept inside the team are answered to a member's call, and to the scheduler's, whose
 *  asker keeps from its own caller what that one may not see; to any other, none. No text is answered. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const normDocuments: (
  norms: Norms,
  ctx: CallContext,
  norm: NormId,
) => Outcome<readonly DocumentId[], NormUnknown> = reads.normDocuments;

/** Takes the handle, and returns what tells of a document where a text kept inside the team lies in it: `null` where none
 *  was declared from it, and else a test of any place in it, `true` for one that lies in such a text or touches it, or
 *  that nothing tells apart from it, as a part beside the body whose place there isn't said. The document whole is no
 *  place apart: that it isn't `null` says it of that. A passage of such a text whose place could not be told as it was cited keeps the whole
 *  document. It reads every such text at once, as they stand at the asking, and is kept no longer than the call it is
 *  asked in. Where there is no such text at all it returns `null` in the place of what tells. It knows a document by its id
 *  alone: another of the same bytes holds the same text, and `keptFrom` of `intake/text` sets the two together.
 *
 *  A norm superseded keeps its text so, since an older edition is no freer for being replaced. A passage of it is opened
 *  only by the norm superseding it, where that says it corrects it (`corrects`), and names the passage no more or names
 *  it as a text that isn't kept. It stays kept where the correction still names it and nobody knows whether its text is
 *  kept, after one that follows, whatever corrects that one, where nobody said which, and where something of the
 *  correction's own text has been expunged; and any norm that keeps the place, in the line or not, keeps it. Internal: it takes no context and applies no
 *  sight. Whoever gives a document's words, its pages or its files asks it, by `keptFrom` where that is in reach, and
 *  gives nothing of such a text to a caller that is no member, signed in or away. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
export const keptTexts: (norms: Norms) => ((document: string) => ((place: Extent) => boolean) | null) | null =
  keptTextsImpl;

/** How a norm stands on a date, whoever may see it: its kind, who declared it, the documents its text is in, each
 *  once, in the text's order (none where its text isn't held; one no longer held is left out), and the norm that
 *  supersedes it. `ended` is whether the latest day on which its stated end, or an adopted relation that ends the whole
 *  of it, may leave it in force is before the date: `versionInForce`'s answer by the end, given also where the start
 *  excludes the date. It is `false` where no end is stated, where the event it ends by gives no date, within an end
 *  known only as a band, and where its text isn't held. An end stated by a document no longer held counts as not
 *  stated. */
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

/** Takes the handle, an id from outside and a calendar date (any other throws), and answers how the norm stands, or
 *  `null` for an id that names none held. Internal: it takes no context and applies no sight, and tells of a restricted
 *  norm, a hidden successor and a hidden end as of any other, so whoever is told asks the reads, under a call's sight,
 *  before anything is shown or counted. */
export const normHeld: (norms: Norms, norm: unknown, date: string) => NormHeld | null = reads.normHeld;

/** Takes the handle, the call's context and a norm, and answers it as `normOf` does, with `kernel/passages` asked of
 *  each passage of its text whether a newer capture is held and holds it (`PassageStanding`); it waits for that. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
export const withNewerCaptures: (norms: Norms, ctx: CallContext, norm: NormId) => Promise<Outcome<Norm, NormUnknown>> =
  reads.withNewerCaptures;

/** Takes the handle, the call's context, a norm and a path, and answers the portion held at it. One of a text kept inside
 *  the team is answered to a member's call, and to the scheduler's, whose asker keeps from its own caller what that one
 *  may not see; to any other it is as one not held. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const portionOf: (
  norms: Norms,
  ctx: CallContext,
  norm: NormId,
  path: PortionPath,
) => Outcome<HeldPortion, NormUnknown | PortionUnknown> = reads.portionOf;

/** Takes the handle, the call's context and a norm, and answers its portions the call may see, oldest first: none where
 *  the norm's text is kept from the caller, which it is not from the scheduler (`portionOf`). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const portionsOf: (
  norms: Norms,
  ctx: CallContext,
  norm: NormId,
) => Outcome<readonly HeldPortion[], NormUnknown> = reads.portionsOf;

/** Takes the handle, the call's context and a norm, and answers its provisions' forces whose passage the call may see,
 *  withdrawn ones included, each marked, whatever the call's class: none where the norm's text is kept from the
 *  caller, which it is not from the scheduler (`portionOf`). */
// canon:rf0twj — Every read of a norm carries who declared it and when
export const forcesOf: (
  norms: Norms,
  ctx: CallContext,
  norm: NormId,
) => Outcome<readonly ProvisionForce[], NormUnknown> = reads.forcesOf;

/** Takes the handle, the call's context and a layer's kinds, and answers the norms of those kinds the context may
 *  see, in the order they were declared, after a position, at most 500, for a layer's own listings. A position is the
 *  id of a norm the context may see; any other is `position_malformed`, a hidden norm's as one never issued. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const normsOfKinds: (
  norms: Norms,
  ctx: CallContext,
  ask: { readonly kinds: readonly NormKind[]; readonly after: NormId | null; readonly limit: number },
) => Outcome<Page<Norm>, KindUnregistered | PositionMalformed> = reads.normsOfKinds;

/** Takes filters (a kind, an instrument's key, a portion's path, a citation's text, each or `null`), a date at which
 *  only the norms in force are kept (or `null`), a position and a limit (at most 200), and answers a page of norms the
 *  viewer may see, in the order they were declared. A position is as `normsOfKinds` states it. */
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

/** Takes an instrument's key, and answers its versions the viewer may see, each with its period, oldest declared
 *  first. */
// canon:3nfd2b — Norms that share an instrument key are its versions
// canon:qtcrnm — Every version seen is kept, resting on an enactment or on two differing captures of one address
export const versionsOf: Op<{ readonly instrument: string }, readonly Norm[], ArgumentsMalformed, "look"> =
  core.versionsOf;

/** What a short name of a norm is made of: its kind, its citation as written, and whether a norm the call may see
 *  supersedes it. It is data and never a sentence: the words of a name are the interface's. */
export type NormName = { readonly kind: NormKind; readonly citation: string; readonly superseded: boolean };

/** Takes up to 500 ids of any kind, more being malformed, and answers for each, in the order given and as often as it
 *  is given, what a short name of the norm is made of; or `null` for an id that names no norm the call may see, one
 *  hidden and one that is none told alike. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const namesOfNorms: Op<
  { readonly ids: readonly string[] },
  readonly { readonly id: string; readonly name: NormName | null }[],
  ArgumentsMalformed,
  "look"
> = core.namesOfNorms;

// ---- what changed ----

/** A position in the feed of what was done to norms. Positions only increase, and follow the clock, so that a team's
 *  copy put back goes on past every one read before. None is shown, since they count what a call may not see. */
export type NormsPosition = Branded<number, "NormsPosition">;

/** What was done, and when. To a norm: declared; superseded, told of the older norm in the turn that declares its
 *  successor; or released to the team. To a fact beside norms: recorded, or withdrawn, with what it is and every norm
 *  it names, the one it is about first. Of an override and a relation, withdrawn or not, `on` is the norm and the
 *  portion it acts on, a relation's `to`; and of a relation, `set` and `kind` are as `Relation` gives them, by which
 *  whoever is told knows whether it bears on when that norm is in force, or on whom it binds. */
export type NormChanged = { readonly position: NormsPosition; readonly at: Instant } & (
  | { readonly norm: NormId; readonly did: "declared" | "superseded" | "released" }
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

/** Takes the handle, a position to read after (`null` for the start) and a limit, of which at most 500 count, and
 *  returns in order what was done to norms and the facts beside them, and `next`, the position to read after: the one
 *  given where nothing followed. An adoption, an imposition or a benchmark declaration is told by
 *  `bindingsChangedAfter` of `substrate/norm-binding`.
 *
 *  Internal: it applies no sight, and tells of a restricted norm as of any other, by ids alone. How a norm or a fact
 *  stands is answered by the reads alone, so whoever is told asks them, under a call's sight, before anything is shown
 *  or counted. That a stated end has come, or an event's date has moved, is told by nobody's act and not here:
 *  `inForce` is asked on the day. That a document was expunged or limited is told by the record and `intake/capture`.
 *  No norm is removed but by a purge of the whole store. */
export const normsChangedAfter: (
  norms: Norms,
  after: NormsPosition | null,
  limit: number,
) => { readonly changes: readonly NormChanged[]; readonly next: NormsPosition | null } = normsChangedAfterImpl;

// ---- for the package that says whom a norm binds ----

/** What stands beside norms in `substrate/norm-binding`, as a search asks it: the bodies that a norm's standing
 *  adoptions, impositions and benchmark declarations name; each standing adoption or imposition that cites a document,
 *  oldest first, with its norm, who recorded it, when, and its passages; and whether the call may see a proposal. The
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

/** The hold of the package beside norms, by which alone a proposal is taken up here. Held by that package alone. */
export type BesideHold = Branded<object, "BesideHold">;

/** A slot was filled twice, or after its package served its first call. */
export type SlotClosed = "slot_closed";

/** Takes the handle and what stands beside norms, registers it, and answers the one hold. Filled once, by
 *  `substrate/norm-binding`'s own start; until then a search finds no such body and nothing so recorded. */
export const registerBesideNorms: (norms: Norms, beside: BesideNorms) => Outcome<BesideHold, SlotClosed> =
  beside.registerBesideNorms;

/** A proposal being taken up here: its id, which the row made keeps; the arguments of the act that makes what it
 *  proposes (`declareNorm`, `recordForce`, or `writeRelation` as the layer that claimed the kind), the member's own
 *  reason among them; `open`, why the proposal can no longer be decided, or `null`; and `mark`, which marks it as
 *  taken up, given the transaction and the id made. */
export type NormTaking<C extends string> = {
  readonly proposal: ProposalId;
  readonly makes:
    | { readonly norm: unknown }
    | { readonly force: unknown }
    | { readonly relation: Omit<RelationWrite, "proposal"> };
  readonly open: () => C | null;
  readonly mark: (tx: Transaction, made: NormId | FactId) => Outcome<true, C>;
};

/** Takes the hold, the call's context and a proposal being taken up, and makes what it proposes as the caller's own
 *  act and marks the proposal in one transaction, answering the id made. It refuses whatever that act refuses, with
 *  what it names (`OffendingItems`), and whatever `open` and `mark` refuse. It runs as `actCiting` runs an act, `open`
 *  being asked before each judging of the whole, after a wait too: so a proposal decided meanwhile is refused as
 *  decided, never for what that decision changed. `mark` runs last in the act's transaction, which its package joins
 *  with its own store handle; where it refuses or throws, nothing of the act stands, and its refusal is the answer. */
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

/** Takes the handle, the call's context and an act of the caller's own, and runs it as every act here that cites is
 *  run. The act is judged whole; `kernel/passages` is asked of each passage it cites (`CitationRefused`), which is
 *  waited for; and after each wait the act is judged whole again, before any refusal of a passage is told. A document
 *  revised meanwhile is asked of again. Once every passage stands judged on its document's live version, in use, the
 *  act is written with nothing between. It refuses an unseen document by a code of its own before it answers its
 *  passages; one it lets through is its defect, and throws. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export const actCiting: <T, C extends string>(
  norms: Norms,
  ctx: CallContext,
  act: CitingAct<T, C>,
) => Promise<Outcome<T, C | CitationRefused, OffendingItems>> = beside.actCiting;

/** Takes the handle and a kind's name, and answers how a norm of the kind reads unbound and whether it may impose, or
 *  `null` where no layer has registered the kind. */
export const kindHeld: (norms: Norms, kind: string) => Pick<KindRegistration, "unbound" | "imposes"> | null =
  beside.kindHeld;

/** Takes the handle, the call's context and a relation to be proposed, and answers the parts of its detail that name
 *  passages or events, as the claiming layer's validator answers them; or refuses: a kind no layer registered, an end
 *  or a passage, cited or in the detail, that the call may not see, or the layer's own refusal. Whether the relation
 *  may be written is judged when it is. */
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

/** Takes the handle, the call's context, the norm adopted, the adopting act and the detail given, and answers the
 *  detail to hold, as the layer that registered the norm's kind judges it (`AdoptionJudged`), or refuses. */
export const judgeAdoptionDetail: (
  norms: Norms,
  ctx: CallContext,
  adoption: Pick<AdoptionJudged, "act" | "detail"> & { readonly norm: NormId },
) => Outcome<JsonValue, NormUnknown | DetailRefused | DetailNotTaken, OffendingItems> = beside.judgeAdoptionDetail;
