// The contract of `substrate/norms`: the shape all four norms share, and its storage. A norm (a law, a standard, a
// policy or a judgment) is a record object of its own type, held as captured text with its citation, kind, issuer,
// copy and period, or entered as cited or not found. The core alone registers the norms' dimension and owns every
// norm table: the shared shape is held in named columns, and each kind's own detail as one value that the layer
// registering the kind validates. The four layers register their kinds here and write through the core; the core
// imports none of them. It answers the kind-blind questions: read, in force on a date, binds a body, a measure. It
// registers with `substrate/time` the read of what was in force, and `substrate/obligations` registers here the read
// of commitments made under contracts. Everything it holds is team-wide, in the meaning scope, except a policy
// captured from confidential material, whose bundle keeps that material's sight.

import type { Figure } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { StandardSourceKind } from "@civicsmith/found-jurisdictions";
import type { InstrumentKey, InstrumentKeyUndetermined, PortionPath } from "@civicsmith/found-passages";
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
import type { Provenance } from "@civicsmith/kernel-provenance";
import type {
  BundleType,
  DocumentNotInUse,
  PassagesUnreadable,
  ProjectsUnreadable,
  RecordHold,
  ReleaseNotOwner,
  ReleaseUnrestricted,
  RestingReader,
} from "@civicsmith/kernel-record";
import type {
  Actor,
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageName,
  PackageStore,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  OwnWordsRequired,
  ProposalSetAside,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
  WorkRequestId,
} from "@civicsmith/kernel-work";
import type { ContractInstrument } from "@civicsmith/substrate-contracts";
import type {
  AsJson,
  CitedPassage,
  Entities,
  EntityId,
  EntityKind,
  JurisdictionReader,
  Page,
  PositionMalformed,
  UncheckedBound,
} from "@civicsmith/substrate-entities";
import type { EventId, EventKind, Time } from "@civicsmith/substrate-time";
import { adoptionsOf as adoptionsOfImpl, binds as bindsImpl, isMeasure as isMeasureImpl } from "./src/binding.ts";
import {
  acceptNormsProposal as acceptNormsProposalImpl,
  bindsAt as bindsAtImpl,
  declareBenchmark as declareBenchmarkImpl,
  declareNorm as declareNormImpl,
  FACT_ID as FACT_IDImpl,
  holdPortion as holdPortionImpl,
  inForceAt as inForceAtImpl,
  NORM_BUNDLE as NORM_BUNDLEImpl,
  NORM_ID as NORM_IDImpl,
  NORMS_PACKAGE as NORMS_PACKAGEImpl,
  NORMS_WORK_KIND as NORMS_WORK_KINDImpl,
  normsIn as normsInImpl,
  PASSAGES_MAX as PASSAGES_MAXImpl,
  proposals as proposalsImpl,
  proposeToNorms as proposeToNormsImpl,
  RELATION_ROLES as RELATION_ROLESImpl,
  readNorm as readNormImpl,
  readProposal as readProposalImpl,
  recordAdoption as recordAdoptionImpl,
  recordForce as recordForceImpl,
  recordImposition as recordImpositionImpl,
  recordKnownThrough as recordKnownThroughImpl,
  relationsOf as relationsOfImpl,
  setAsideNormsProposal as setAsideNormsProposalImpl,
  versionsOf as versionsOfImpl,
  whomItBinds as whomItBindsImpl,
  withdrawFact as withdrawFactImpl,
} from "./src/declare.ts";
import { FIND_SCAN_MAX as FIND_SCAN_MAXImpl } from "./src/find.ts";
import {
  inForce as inForceImpl,
  inForceResolver as inForceResolverImpl,
  versionInForce as versionInForceImpl,
} from "./src/inforce.ts";
import { namedDetail as namedDetailImpl } from "./src/named.ts";
import { NORMS_READINGS as NORMS_READINGSImpl } from "./src/readings.ts";
import {
  forcesOf as forcesOfImpl,
  normOf as normOfImpl,
  normsOfKinds as normsOfKindsImpl,
  portionOf as portionOfImpl,
} from "./src/reads.ts";
import {
  judgeCited as judgeCitedImpl,
  openNorms as openNormsImpl,
  registerLayer as registerLayerImpl,
  relationsAt as relationsAtImpl,
  releaseNorm as releaseNormImpl,
  roleKinds as roleKindsImpl,
  writeOverride as writeOverrideImpl,
  writeRelation as writeRelationImpl,
} from "./src/relations.ts";
import { normsResting as normsRestingImpl } from "./src/resting.ts";
import {
  registerCommitmentsReader as registerCommitmentsReaderImpl,
  startNorms as startNormsImpl,
} from "./src/start.ts";

// ---- ids ----

/** A norm's id kind: prefix `STD`, opaque, so that no id, and no gap between two, tells a caller that a policy it may
 *  not see was declared. The old record's form, a sequence and a slug, is still read and never written. An id orders
 *  nothing: norms are listed in the order they were declared. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:a7ncz0 — The id grammar
// canon:2g8cqe — A norm is a record object of its own type, with history, audit and export
export const NORM_ID: IdKind<"STD"> = NORM_IDImpl;

/** A norm's id: the record's id of its bundle. Each norm is one version of its instrument. */
export type NormId = Id<"STD">;

/** A proposal's id, in `kernel/work`'s form. A proposal is a row, never a bundle. */
// canon:8qs4rb — A proposed norm is stored apart, labeled with its proposer, and never read as a norm
export type ProposalId = WorkProposalId;

/** The id kind of a fact the core holds about norms as a row (a portion, a force, a relation, an adoption, an
 *  imposition, a benchmark declaration, a known-through record, an override): prefix `NRF`, opaque. */
export const FACT_ID: IdKind<"NRF"> = FACT_IDImpl;

/** A fact's id. */
export type FactId = Id<"NRF">;

// ---- binding ----

/** What the core declares to the store, to ops and to the record: its name, the meaning scope, every norm table, its
 *  three id kinds and its dependencies. The norm bundle type (`NORM_BUNDLE`) is declared to `kernel/record` with it. */
// canon:j3f7kz — A norm is team-wide, and public law is shared by every project
export const NORMS_PACKAGE: PackageDeclaration<MeaningScope> = NORMS_PACKAGEImpl;

/** What norms' rows name, for an export: no file, text or history, stated for each table, since a passage names a
 *  document by its id and never by its bytes. The composition root registers it with the package that exports the
 *  record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const NORMS_READINGS: OwnerReadings = NORMS_READINGSImpl;

/** The norm's record bundle type, `norm`, named by `NORM_ID`: given by the composition root to `kernel/record`'s
 *  `bindRecordPackage` when it binds the core. A norm bundle holds its declaration, but for the kind's detail, which
 *  the core holds beside it so that a part naming a passage is answered only to a caller who may see it; it is never
 *  revised. */
// canon:2g8cqe — A norm is a record object of its own type, with history, audit and export
export const NORM_BUNDLE: BundleType = NORM_BUNDLEImpl;

/** The one kind of work the core asks for, a proposal about norms that `proposeToNorms` receives: given by the
 *  composition root to `kernel/work`'s `bindWorkPackage` when it binds the core. Taking one up never has a member vouch
 *  for words not their own: the member's reason is asked of them apart, always in their own words. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const NORMS_WORK_KIND: WorkKind<JsonValue, NormsProposal> = NORMS_WORK_KINDImpl;

/** The core's handle: given by the composition root to the four layers, which register their kinds through it, and to
 *  the packages that read norms (`substrate/obligations`, `substrate/analysis`, the slices). */
export type Norms = Branded<object, "Norms">;

/** What the core is given at startup: its store handle; its holds on ops, the record (with `NORM_BUNDLE` declared), the
 *  dimension registry and work (bound with `NORMS_WORK_KIND`); the handle of `kernel/provenance`, whose receipts give a
 *  capture's retrieval days (`recordKnownThrough`, `VersionBasis`); the handles of entities and time; the jurisdiction
 *  reader; and the clock. */
export type NormsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly dimension: DimensionHold;
  readonly work: WorkHold;
  readonly provenance: Provenance;
  readonly entities: Entities;
  readonly time: Time;
  readonly jurisdiction: JurisdictionReader;
  readonly clock: Clock;
};

/** A registration with a kernel package or with time was refused; the detail names which (`kernel`) and carries its
 *  code (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Takes what the core is given; registers the norm bundle's checks with the record (a norm bundle is written only by
 *  the core's own acts, a declaration is never revised, and a norm is superseded at most once), `FACT_ID` as a row kind
 *  with the record (a fact is held to a call only while the call may see its norms and the document its passage lies
 *  in, a restriction included), what the bundle's file `norm.json` names (every passage and event it rests on, the norm
 *  it supersedes and the inquiry it was declared from; the record gives the file only to a call that sees them all, and
 *  the core keeps it from one that may not read the norm's text or see its proposal), the reader of the projects a
 *  hold on which covers a norm, which are those whose confidential material it was captured from, released to the team
 *  since or not (a norm names no project as its focus, so any other norm has none), and its in-force read
 *  (`inForceResolver`) in time's slot `registerInForceResolver`; provides every op below; and returns the handle, open
 *  for the layers' kinds, or refuses. Called once, at startup, before the layers start. The dimension is registered
 *  later, by `openNorms`, once every layer has registered. */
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
 *  member, signed in or away. */
// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
// canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type KindRegistration = {
  readonly kind: NormKind;
  readonly unbound: Unbound;
  readonly imposes: boolean;
  readonly restrictable: boolean;
  readonly textKeptInTeam: ((detail: JsonValue) => boolean) | null;
};

/** The two closed sets of relations between norms the core holds and reads, kept apart and never mixed in one list or
 *  one read. A layer may register sets of its own beside them (judgments' court links and treatments). */
// canon:y2yw7h — Relations between norms are of two closed sets, never mixed in one list or one read
export type CoreRelationSet = "temporal" | "referential";

/** The temporal set. Each bounds the version it acts on at its effective date. */
// canon:yg1mnz — The temporal set: amends, repeals, renumbers, recodifies
// canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
export type TemporalRole = "amends" | "repeals" | "renumbers" | "recodifies";

/** The referential set. `incorporates` is read by `binds`; the rest are walked and read. */
// canon:y9gv9v — The referential set: refers to, defines, excepts, implements, incorporates
export type ReferentialRole = "refers_to" | "defines" | "excepts" | "implements" | "incorporates";

/** A relation's role in the core's two sets. Each is registered with `kernel/dimension` as `law_<role>`, the old
 *  record's names: a kind's name is held by one owner, and time's event relations use the same words (`amends`). */
export type RelationRole = TemporalRole | ReferentialRole;

/** Every role, the temporal set first, in the order above. */
export const RELATION_ROLES: readonly RelationRole[] = RELATION_ROLESImpl;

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
 *  held text where that text is kept from the caller) or on an event `eventOf` refuses the call: left out where it is
 *  a list's member, `null` where it is an object's field. A relation's detail proposed is held with its parts, and the
 *  proposal is answered only to a viewer who may see every passage and event they name (`readProposal`). A layer
 *  names every passage and event its detail holds, at a part whose type admits its withholding, and never withholds
 *  one itself. */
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

/** An end of a relation as its layer's validator is shown it, as the call may read it: the norm's kind, its detail,
 *  and its held text (`null` where no text is held or the call may not read it), so a detail resting on a passage of
 *  an end's text can be judged against that text, whether the relation is written, proposed or taken up. */
export type RelationEndJudged = {
  readonly kind: NormKind;
  readonly detail: JsonValue;
  readonly text: readonly CitedPassage[] | null;
};

/** A layer's judgments of the detail each fact carries, by kind: each takes the call's context and what is judged (a
 *  relation's with its two ends' kinds, details and held texts, each as the call may read it, so a detail that repeats
 *  an end's can be refused where it differs, and one resting on an end's text where it lies outside it), and answers
 *  the detail to hold (normalized; `null` for none), or refuses with the layer's own code. A norm's, a force's and a
 *  relation's validator may answer it as a `NamedDetail`, naming the passages (and, but for a force's, the events) it
 *  holds. A validator not given takes no detail: anything but `null` is refused `detail_not_taken`. The core holds what
 *  the validator answers, as one value, and never reads into it but to withhold the parts it was told name passages or
 *  events. */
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
> = registerLayerImpl;

/** Takes the handle; registers the one norms dimension with `kernel/dimension` (the norm bundle type, every claimed
 *  role as `law_<role>`, each with a hub bound of 1,000, every layer's own kinds, all graded on the connection scale,
 *  the one `neighbours` read, and the one answer to a search, below); closes registration; and returns the kinds'
 *  names, or refuses. Called once by the composition root, after every layer has started and before the first call is
 *  served. A role no layer claimed is not registered and cannot be written.
 *
 *  What a search may ask, of the norms of every layer at once: `kind` (the kinds registered), `held` and `copy` (their
 *  words, a copy declared undetermined being so), `citation` and `issuer` (its name as written, or its entity's label),
 *  `instrument` (its key), `starts` and `ends` (the period's bounds, days in their own zones), and `declared` (the
 *  instant); every one may order an answer, a norm with no value last. Words are matched against the citation, the
 *  issuer and the member's reason; a layer's own detail is not searched. A norm concerns its issuer and each body a
 *  standing adoption, imposition or benchmark declaration names; it rests on the passages its declaration and its
 *  detail name. In days, its instrument's versions are read together: it holds where the in-force read answers, on any
 *  of them, in force by that very norm; it is out where, on each, its own bounds exclude it or the read answers another
 *  version, or none, in force; and it is undetermined otherwise. An undetermined instrument, a bound not stated or not dated, and a day compared where the
 *  profiles state no zone, are undetermined, save that a bound not stated holds no value.
 *
 *  A norm resting on anything the call may not see (a passage, an event, or a text kept inside the team) is left out
 *  whole and never counted, though `readNorm` answers it with that withheld. One look reads at most `FIND_SCAN_MAX`
 *  norms the call may see, in the order they were declared. What is recorded at a passage is answered from the norm's
 *  own passages and those of its portions and standing facts, each as the norm, a fact whose detail names anything the
 *  call may not see being left out too, with who recorded that passage first; a portion whose holder was not kept is
 *  not answered. A position is read only under the order it was made under. In the order of declaring, one
 *  that names a norm the call may not see is refused as one never made; in a field's order, neither is looked up, and
 *  both are read alike. */
// canon:gqk82v — Relations between norms are cited, graded claims, walked only in the one bounded exploration
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const openNorms: (
  norms: Norms,
) => Outcome<readonly RelationshipKindName[], RegistrationRefused | KindsClosed, { readonly kernelCode?: string }> =
  openNormsImpl;

/** The most norms one look of a search reads, counting only those the call may see. */
// canon:13fwm1 — The tally is bounded and publishes its bound
export const FIND_SCAN_MAX: 1000 = FIND_SCAN_MAXImpl;

/** Takes the handle, and answers the name `kernel/dimension` gave each claimed role. */
export const roleKinds: (norms: Norms) => Readonly<Partial<Record<RelationRole, RelationshipKindName>>> = roleKindsImpl;

// ---- the slot the core declares: commitments made under contracts ----

/** One commitment a contract's clause makes to a norm: the contract entity, the clause (its instrument, a key or the
 *  instrument unpublished at source naming its contract, the version and the section path), the party committed
 *  (`null` when none is recorded) and the clause's passage. Shown apart from adoptions and impositions, as a
 *  commitment under the contract, never as the norm binding the party. */
// canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
// canon:kxdy96 — A contract's signing is not an adopting act, and a contract's commitment to a standard never puts it in force for the body
export type Commitment = {
  readonly contract: EntityId;
  readonly clause: { readonly instrument: ContractInstrument; readonly version: number; readonly path: PortionPath };
  readonly party: EntityId | null;
  readonly cites: CitedPassage;
};

/** The read of commitments made to a norm under contracts, which `substrate/obligations` offers: takes the call's
 *  context and a norm, and answers them as the call's sight allows, or refuses with obligations' own code. */
export type CommitmentsReader = (ctx: CallContext, norm: NormId) => Outcome<readonly Commitment[], ForeignCode>;

/** A slot was filled twice, or after the core served its first call. */
export type SlotClosed = "slot_closed";

/** Takes the handle and the reader, and registers it; there is one. Filled once at startup by the composition root
 *  with `substrate/obligations`' read (level 4); the core never imports obligations. Until it is filled, `whomItBinds`
 *  answers its commitments as unread, never as none. */
// canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
export const registerCommitmentsReader: (norms: Norms, reader: CommitmentsReader) => Outcome<true, SlotClosed> =
  registerCommitmentsReaderImpl;

// ---- codes ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** A citation, reason, statement or search place is blank or past its limit, or a citation is not on one line; the
 *  detail names it. */
export type TextMalformed = "text_malformed";
/** A date is not a real calendar date, or a period's bound is not a date at its precision. */
export type DateMalformed = "date_malformed";
/** No norm has that id, or the call's sight may not see it. A restricted norm is, to a caller who may not see it,
 *  absent everywhere: refused exactly so where named, and every row of the core's that names it (a relation, an
 *  override by it, an adoption whose act it is, a supersession link, a version of an instrument, a proposal's
 *  `adoptedAs`) is neither answered, applied nor counted by any read or act here, each answer computed as if it were
 *  not held; with one exception, since a norm is superseded by at most one norm: a declaration superseding a norm
 *  that a successor the caller may not see already supersedes is refused `supersession_refused`. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:w039b7 — A norm is superseded by at most one norm
export type NormUnknown = "norm_unknown";
/** The kind is not one a layer has registered. */
export type KindUnregistered = "kind_unregistered";
/** An entity named is unknown, or not of a kind that can issue, adopt or be bound. */
export type EntityUnknown = "entity_unknown";
/** An event named is unknown, or the call's sight may not see it. */
export type EventUnknown = "event_unknown";
/** A passage lies in no document the call's sight may see. */
export type PassageUnknown = "passage_unknown";
/** The passage lies outside its document, as the record's passage reader judges it; the detail names the document
 *  (`items`), and what the passage is outside, with the figure (`outside`). */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type PassageOutsideDocument = "passage_outside_document";
/** Why a passage newly cited is refused though the call sees its document: the document is not released for use, or no
 *  passage of it can be cited now, the detail naming it and why (`items`, `heldFor`); the passage lies outside it; or
 *  no passage can be judged, no passage reader being registered. Every act and proposal here that takes a passage asks
 *  the record of each one it names, its detail's included, once the rest of it is judged but for whether a portion or a
 *  force is already held; the refusal of an unseen document comes first, in that act's own code. A fact already held is
 *  never refused or withheld for this. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
export type CitationRefused = DocumentNotInUse | PassageOutsideDocument | PassagesUnreadable;
/** The caller is not a member acting in their own session: a machine never declares, adopts, confirms or records. */
// canon:4dtcrr — Only a member declares a norm, and nothing a machine writes is a norm
export type NotAMember = "not_a_member";
/** A layer's validator refused the detail; the detail carries the layer's code (`layerCode`) where the item's answer
 *  has a place for one (an op's refusal names documents, bounds and holds, and has none for a layer's code). */
export type DetailRefused = "detail_refused";
/** A detail was given for a fact whose layer takes none. */
export type DetailNotTaken = "detail_not_taken";
/** No fact of the core's has that id, or the call's sight may not see it. */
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
) => Promise<Outcome<PlaceUndetermined, PassageUnknown | CitationRefused, OffendingItems>> = judgeCitedImpl;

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
export const PASSAGES_MAX: 50 = PASSAGES_MAXImpl;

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
 *  where it was not read: in `normOf` and `normsOfKinds`, which are synchronous and cannot ask, and in `normsIn` and
 *  `versionsOf`, which do not, since one answer may hold thousands of passages and asking waits on the documents of
 *  each. `readNorm` asks. `newerCaptureHolds` is `null` but where one is held, and there too when
 *  the passage reader cannot tell or that capture is not released for use. A newer capture is a later document of the
 *  same address, never a later revision of the document cited (`kernel/record`'s `NewerDocument`); whether it holds the
 *  passage is the passage reader's judgment, the one that answers a passage's sight. All this is answered of a passage
 *  whose own document was withdrawn from use as of any other. */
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
 *  and the norm superseding it (each `null` to a caller who may not see that norm); the version's basis; who declared
 *  it, when, and why the team holds its government to it, in their words; the proposal it was adopted from (`null` to a
 *  viewer who may not fully see the project it was made for); the inquiry it was declared from (`null`, and withheld as
 *  absent from a viewer who may not see that inquiry); whether it is not public; its kind's detail as its layer
 *  validated it, each part naming a passage the call may not see withheld (`NamedDetail`); its text's passages as read
 *  now; and those it was declared on whose place could not be told, its detail's included. What rests on a passage or
 *  an event the call may not see is answered as if not held: such a passage of the copy is left out, a current-through
 *  date or a basis resting on one is `null`, and a period's bound resting on one is not stated; the in-force read reads
 *  the period, copy and basis so. */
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
/** The held state and what it rests on disagree: text held with no passage or more than `PASSAGES_MAX`, a cited or
 *  not-found entry naming text, a cited entry with no citing passage, or a not-found entry with no place searched. */
export type HeldMalformed = "held_malformed";
/** A period's end falls before its start. */
export type PeriodInverted = "period_inverted";
/** The inquiry named is unknown, or the declaring member may not see it. */
export type InquiryUnseen = "inquiry_unseen";
/** A restriction was asked for a kind that keeps team-wide sight; or a passage the act names (a declaration's text,
 *  citing passage, copy, period bounds, basis or detail; a portion's passage or requirements; a force's citation or
 *  detail; a known-through source) lies in a document held in, or restricted to, a hidden project that the member sees
 *  and the norm's restriction (none, for a team-wide norm or declaration) does not name, so a member never makes
 *  project-confidential material team-wide by declaring or attaching it; or the record refused the restriction. The
 *  refusal does not say which, nor name the document. */
export type RestrictionRefused = "restriction_refused";

/** Takes a declaration (the citation as written, the kind, the issuer, the held state, the copy, the period, the
 *  version's basis, the norm it supersedes or `null`, the member's reason, the inquiry it is declared from or `null`,
 *  the projects of the confidential material its text was captured from or `null` (refused where a passage it
 *  names lies in material of a hidden project the member sees and those projects do not name; where that material is
 *  limited to a project the member does not see, the norm is too, for sight, holds and keep-away alike, and nothing
 *  tells the member so), and the kind's detail), matches the
 *  citation against the profiles' sources, composes the instrument's key, has the kind's layer judge the detail, and
 *  writes the norm's bundle, as the caller's act. A correction is a new norm superseding the old; a declaration is
 *  never edited. When its text is held, a norm superseding a cited or not-found entry holds it from then on. */
// canon:81e72d — A declaration names a citation, a kind and an issuer, each required
// canon:4dtcrr — Only a member declares a norm, and nothing a machine writes is a norm
// canon:yqgj9c — The declaring or adopting member states in their own words why the team holds its government to the norm
// canon:hb7cmy — A passage found by search becomes a norm's text only by the declaring member's act
// canon:395eea — When the text is found, a norm holding it supersedes the cited or not-found entry
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:mfmh17 — Declaring a norm, and entering one cited or not found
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
  | InquiryUnseen
  | RestrictionRefused
  | DetailRefused
  | DetailNotTaken,
  "authored"
> = declareNormImpl;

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
 *  held text (the detail names which, where the item's answer carries one); a force's citation not part of its
 *  provision's own passage; or an imposition's not part of the imposing law's held text, or of the portion named. */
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
> = holdPortionImpl;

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
> = recordForceImpl;

// ---- relations between norms ----

/** A relation as held: its id, its relationship kind, its set, its two ends (a norm and a portion's path, or `null`
 *  for the whole norm), the passage of the "from" norm that makes it, for a temporal relation its effective date or
 *  enactment event, its kind's detail (an incorporation's edition, each part naming a passage or an event the call may
 *  not see withheld, `NamedDetail`), its grade on the connection scale, the proposal it takes up or `null`, the
 *  member, the instant, the reason, and its withdrawal or `null`. */
// canon:hn20wy — A temporal relation cites the amending passage with its effective date or enactment event; a referential one cites the referring passage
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
/** An end's kind is not one the kind's registration allows; the detail names which end (`end`). */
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

/** Takes a layer's hold, the call's context and a relation, and writes it in the core's relation table as the
 *  caller's act, or refuses: the kind must be one the hold's layer claimed or added; the core checks the ends' kinds,
 *  the citation, the effective date, the detail through the layer's validator (and the passages and events it names),
 *  that the caller is a member, and last, with the record, each passage cited, which it waits for. A relation of a
 *  claimed role is written only so. */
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
> = writeRelationImpl;

/** The set asked is not one the core holds or a layer added. */
export type SetUnknown = "set_unknown";

/** Takes a norm, one set (a core set or a layer's own; never two in one read), a side (`from`, `to` or `both`),
 *  whether withdrawn relations are included, a position and a limit (at most 200), and answers a page of the
 *  relations of that set the caller may see both ends of; any other is neither answered nor counted. A position is the
 *  id of a relation the caller may see; any other is `position_malformed`, a hidden relation's as one never made. */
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
> = relationsOfImpl;

/** Takes the handle, the call's context, a norm and a set, and answers every standing relation of that set at the
 *  norm, in either direction, that the context may see both ends of, for the layers' own reads; or refuses. */
export const relationsAt: (
  norms: Norms,
  ctx: CallContext,
  norm: NormId,
  set: string,
) => Outcome<readonly Relation[], NormUnknown | SetUnknown> = relationsAtImpl;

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
 *  caller who may see the overriding norm alone (`NormUnknown`). It waits for the record's judgment of the passage. */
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
> = writeOverrideImpl;

// ---- releasing a restricted norm ----

/** Takes a layer's hold, the call's context, a restricted norm of one of the layer's kinds and a reason, and releases
 *  it to the team through `kernel/record`'s `releaseRestriction`, as the act of an owner of one of its projects, never
 *  undone: what it was drawn from can't be limited afterward while others see the norm (`normsResting`). Refuses with
 *  the record's code when the record refuses. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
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
  | ProjectsUnreadable
> = releaseNormImpl;

// ---- whether a norm binds a body ----

/** A body's adoption of a norm: its id, the body (the adopting act's issuer when the act is a norm), the adopting act
 *  (a held norm or a dated event), the passage of the act that states it, when it starts (a date or an event), its
 *  kind's detail (a standard's edition, local amendments and mode), the member, the instant, the reason, the proposal
 *  it takes up, and its withdrawal or `null`. */
// canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
// canon:nxfm3b — An adoption cites the passage of the adopting act that states it, and the adopting body is that act's issuer
export type Adoption = {
  readonly id: FactId;
  readonly norm: NormId;
  readonly body: EntityId;
  readonly act: { readonly norm: NormId } | { readonly event: EventId };
  readonly cites: CitedPassage;
  readonly from: { readonly date: string } | { readonly event: EventId };
  readonly detail: JsonValue;
  readonly proposal: ProposalId | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly placeUndetermined: PlaceUndetermined;
  readonly withdrawn: Withdrawal | null;
};

/** The adopting act is neither a held norm nor an event the record holds with a date, neither put off nor canceled, or
 *  its passage is not part of the act: of a norm's held text, or of a document an event's attestations cite. */
export type AdoptingActRefused = "adopting_act_refused";

/** Takes a norm, the adopting body (required when the act is an event; read from the act's issuer when it is a
 *  norm), the adopting act, its passage, the start, the kind's detail and a reason, and records the adoption, as the
 *  caller's act. */
// canon:m2h4y2 — A norm binds a body on a date when the body issued or adopted it, a binding norm incorporates it, or a held law imposes it
// canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
// canon:nxfm3b — An adoption cites the passage of the adopting act that states it, and the adopting body is that act's issuer
export const recordAdoption: Op<
  {
    readonly norm: string;
    readonly body: string | null;
    readonly act: unknown;
    readonly cites: unknown;
    readonly from: unknown;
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
  | PassageUnknown
  | CitationRefused
  | AdoptingActRefused
  | DetailRefused
  | DetailNotTaken,
  "authored"
> = recordAdoptionImpl;

/** A held law's imposition of a norm on a named body: its id, the norm, the body, the imposing law and portion, the
 *  passage that says so, the member, the instant, the reason, and its withdrawal or `null`. It binds from the imposing
 *  law's own in-force date. */
// canon:btmf2m — Imposition
// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
export type Imposition = {
  readonly id: FactId;
  readonly norm: NormId;
  readonly body: EntityId;
  readonly by: { readonly norm: NormId; readonly path: PortionPath | null };
  readonly cites: CitedPassage;
  readonly author: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly placeUndetermined: PlaceUndetermined;
  readonly withdrawn: Withdrawal | null;
};

/** The imposing norm is not of a kind that imposes, or its text is not held. */
export type NotAnImposer = "not_an_imposer";

/** Takes a norm, a body, the imposing law and portion, the passage that says so (within the law's held text, and
 *  within the portion's passage where a portion is named) and a reason, and records the imposition, as the caller's
 *  act. */
// canon:m2h4y2 — A norm binds a body on a date when the body issued or adopted it, a binding norm incorporates it, or a held law imposes it
export const recordImposition: Op<
  {
    readonly norm: string;
    readonly body: string;
    readonly by: unknown;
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

/** A member's declaration that a norm is a benchmark for a body: its id, the norm, the body, the member, the instant,
 *  the reason, and its withdrawal or `null`. It never makes a norm bind. */
// canon:1ghqrf — Benchmark
// canon:0fxjfx — A member may declare a comparison a benchmark, and a declaration never makes a norm bind
// canon:6b43aw — A benchmark is held, shown and publishable, and the comparison is a fact, not a position on policy
export type BenchmarkDeclaration = {
  readonly id: FactId;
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

/** What a binding answer rests on: the body's issue of the norm, an adoption, an incorporating norm (with its
 *  own answer's basis, `restsOn`), an imposition, a benchmark declaration, or the kind's default when nothing puts
 *  it in force. */
export type BindingBasis =
  | { readonly issued: true }
  | { readonly adoption: FactId }
  | {
      readonly incorporatedBy: {
        readonly relation: FactId;
        readonly norm: NormId;
        readonly restsOn: readonly BindingBasis[];
      };
    }
  | { readonly imposition: FactId }
  | { readonly benchmark: FactId }
  | { readonly kindDefault: Unbound };

/** Why a binding answer is undetermined: nothing records whether the law binds the body; a date or an adoption needed
 *  to decide is undetermined; or the norm was not in force on the date in a way that can be told. */
export type BindingUndetermined =
  "not_recorded" | "date_undetermined" | "adoption_undetermined" | "in_force_undetermined";

/** Whether a norm binds a body on a date: binds, benchmark ("not binding on" the body) or undetermined, each naming
 *  what it rests on. Computed from the record on every read, never stored and never taken from a proposal. */
// canon:g6tgnw — Binds
// canon:0b5p2p — Whether a norm binds a body on a date is computed from the record, never stored and never taken from a proposal
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
export type Binding =
  | { readonly answer: "binds"; readonly restsOn: readonly BindingBasis[] }
  | { readonly answer: "benchmark"; readonly restsOn: readonly BindingBasis[] }
  | { readonly answer: "undetermined"; readonly why: BindingUndetermined; readonly restsOn: readonly BindingBasis[] };

/** Takes the handle, the call's context, a norm, a body and a calendar date, and answers whether the norm binds the
 *  body on that date; writes nothing. From the day an adoption is stated to start, it is undetermined while the event
 *  that adopts has no date the call may read, or is put off and its new day not known, or canceled. An adoption whose
 *  act is a norm the call may not see is neither read nor named (`NormUnknown`). Read by obligations, the slices and
 *  the layers. */
// canon:m2h4y2 — A norm binds a body on a date when the body issued or adopted it, a binding norm incorporates it, or a held law imposes it
// canon:pb1xbd — Otherwise a law's binding is undetermined, and a law is never a benchmark by default
// canon:jkdhqp — Otherwise a policy, a commitment included, or a standard is a benchmark, labeled "not binding on" the body
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export const binds: (
  norms: Norms,
  ctx: CallContext,
  ask: { readonly norm: NormId; readonly body: EntityId; readonly date: string },
) => Outcome<Binding, NormUnknown | EntityUnknown | DateMalformed> = bindsImpl;

/** Takes a norm, a body and a date, and answers whether the norm binds the body then. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
export const bindsAt: Op<
  { readonly norm: string; readonly body: string; readonly date: string },
  Binding,
  ArgumentsMalformed | NormUnknown | EntityUnknown | DateMalformed,
  "look"
> = bindsAtImpl;

/** Whom a norm binds, as its read lists it: each standing adoption, imposition and benchmark declaration, and, apart,
 *  the commitments made to it under contracts, or `unread` while obligations' reader is not registered. An adoption
 *  whose act is a norm the call may not see is neither listed nor counted (`NormUnknown`). */
// canon:t780te — Every norm's read lists whom it binds: each adoption, each imposition and each benchmark declaration
// canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
export type WhomItBinds = {
  readonly adoptions: readonly Adoption[];
  readonly impositions: readonly Imposition[];
  readonly benchmarks: readonly BenchmarkDeclaration[];
  readonly commitments: readonly Commitment[] | { readonly unread: true } | { readonly refused: ForeignCode };
};

/** A standing adoption as the layers read it: the adoption, and the local days it may have started (one day for a date,
 *  an event's band of days, each bound inclusive), or `null` where the event it starts at, or the event that adopts,
 *  has no date the call may read, or is put off and its new day not known, or canceled. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export type AdoptionHeld = {
  readonly adoption: Adoption;
  readonly start: { readonly first: string; readonly last: string } | null;
};

/** Takes the handle, the call's context and a norm, and answers its standing adoptions as `whomItBinds` lists them
 *  (an adoption whose act or start the call may not see is neither listed nor counted), oldest first, each with its
 *  start as `binds` reads it, for the layers' own reads (standards' edition in force). */
// canon:t780te — Every norm's read lists whom it binds: each adoption, each imposition and each benchmark declaration
export const adoptionsOf: (
  norms: Norms,
  ctx: CallContext,
  norm: NormId,
) => Outcome<readonly AdoptionHeld[], NormUnknown> = adoptionsOfImpl;

/** Takes a norm, and answers whom it binds. */
// canon:t780te — Every norm's read lists whom it binds: each adoption, each imposition and each benchmark declaration
export const whomItBinds: Op<{ readonly norm: string }, WhomItBinds, ArgumentsMalformed | NormUnknown, "look"> =
  whomItBindsImpl;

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
> = recordKnownThroughImpl;

/** Why an in-force answer is what it is: for in force, the period that covers the date or the known-through record
 *  it rests on; for not in force, the stated bound that excludes the date; for overridden, the overriding norm and
 *  portion; for undetermined, the bound not stated, the bounding event with no date (one put off included, until its new
 *  day is known, and one canceled), the two versions that both cover the date (naming both, the later never preferred),
 *  no version deciding, the text not held, or a date past a codifier's current-through date with no later version
 *  held. */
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
 *  see is neither read, applied nor named (`NormUnknown`). */
// canon:7twzkr — The in-force read writes nothing
// canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
export const inForce: (
  norms: Norms,
  ctx: CallContext,
  ask: InForceAsk,
) => Outcome<InForceAnswer, NormUnknown | PortionUnknown | DateMalformed> = inForceImpl;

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
 *  force, read alone as `binds` reads it: another version of its instrument that covers the date too leaves the answer
 *  as it is, where `inForce` is undetermined. For a package that keeps an answer resting on it, and shows that only to
 *  who may see what states it; writes nothing. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:7twzkr — The in-force read writes nothing
export const versionInForce: (
  norms: Norms,
  ctx: CallContext,
  ask: { readonly norm: NormId; readonly date: string },
) => Outcome<VersionInForce, NormUnknown | DateMalformed> = versionInForceImpl;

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
> = inForceAtImpl;

/** Takes the handle, and returns the reader by which is told what here rests on documents that are about to be limited to
 *  some projects, by no edge of the record: each norm seen outside those projects whose text, bounds, detail, or any
 *  standing fact recorded of it names a passage of one of them, or an event that goes with them. A norm is known by its
 *  citation, so it never goes with a document. What was withdrawn, and what a machine only proposed, rests on nothing.
 *  The composition root gives the reader to `intake/capture`'s `registerRestingReader`, and names this package among
 *  `CaptureStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const normsResting: (norms: Norms) => RestingReader = normsRestingImpl;

/** Takes the handle, and returns the read registered in time's slot `registerInForceResolver` (`startNorms` registers
 *  it): `inForce` over the whole norm, answering in force as "in", not in force as "out" and undetermined as
 *  "undetermined", with the version that was; an id that names no norm the call may see as `null`. */
export const inForceResolver: (
  norms: Norms,
) => (
  ctx: CallContext,
  norm: Id<string>,
  at: AsJson<DateTime>,
) => Outcome<
  { readonly inForce: "in" | "out" | "undetermined"; readonly version: Id<string> | null } | null,
  ForeignCode
> = inForceResolverImpl;

// ---- a measure ----

/** Whether a norm is a measure for the caller: its text is held and the caller may read it. */
// canon:3by4rc — Measure
// canon:rp75ea — A norm is a measure only when its text is held and the viewer may read it, and whatever judges an act asks that first
export type Measure =
  { readonly measure: true } | { readonly measure: false; readonly why: "text_not_held" | "text_unread" };

/** Takes the handle, the call's context and a norm, and answers whether it is a measure. Whatever judges an act
 *  against a norm asks this first. */
// canon:rp75ea — A norm is a measure only when its text is held and the viewer may read it, and whatever judges an act asks that first
export const isMeasure: (norms: Norms, ctx: CallContext, norm: NormId) => Outcome<Measure, NormUnknown> = isMeasureImpl;

// ---- withdrawing a fact ----

/** A withdrawal: who withdrew the fact, when, and why. */
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
export type Withdrawal = { readonly by: Actor; readonly at: Instant; readonly reason: string };

/** Takes a fact's id (a force, a relation, an override, an adoption, an imposition, a benchmark declaration or a
 *  known-through record) and a reason, and withdraws it, kept with who, when and why, as the caller's act. Nothing
 *  about norms is edited or removed. */
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
// canon:kz2nzc — A provision holds at most one confirmed force, withdrawn with a reason before a new one
export const withdrawFact: Op<
  { readonly fact: string; readonly reason: string },
  { readonly fact: FactId; readonly withdrawn: Withdrawal },
  ArgumentsMalformed | TextMalformed | NotAMember | FactUnknown | FactWithdrawn,
  "authored"
> = withdrawFactImpl;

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
 *  where it was not, or the viewer may not see what it made), and who set it aside, when and why (`null` where none
 *  did). */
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
  readonly setAside: ProposalSetAside | null;
};

/** Takes a proposal arriving through `kernel/work`, and stores it apart under its own new id, replacing no other,
 *  whether of the same request or of none; the same sent twice is held twice. A relation's detail is judged by the
 *  claiming layer's validator as `writeRelation` judges it (`detail_refused`, `detail_not_taken`), a passage it names
 *  the caller may not see refused `passage_unknown`, and the passages and events it names held as the proposal's own.
 *  */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
// canon:b3280c — The machine proposes laws with their captured text, and never states the law
export const proposeToNorms: Op<
  Proposed<NormsProposal>,
  { readonly proposal: ProposalId },
  | ArgumentsMalformed
  | TextMalformed
  | NormUnknown
  | PassageUnknown
  | CitationRefused
  | KindUnregistered
  | RelationKindUnregistered
  | DetailRefused
  | DetailNotTaken,
  "propose"
> = proposeToNormsImpl;

/** The proposal is already adopted. */
// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
export type ProposalAdopted = "proposal_adopted";
/** A member set the proposal aside, and one set aside is never taken up. */
// canon:3c03sk — Proposal
export type ProposalAside = "proposal_set_aside";
/** A proposed norm with no captured text cannot be adopted as a measure until a member names its text. */
// canon:z4fbdh — A proposal with no captured text is adopted as a measure only once a member names its text
export type TextUnnamed = "text_unnamed";

/** Takes the acceptance of a proposal (as proposed, edited, or in the member's own words; a norm's acceptance carries
 *  the declaration's fields that the proposal leaves open, and always the member's own reason) and performs the act it
 *  proposes as the member's own, at most once, the uptake kept, after `kernel/work`'s `judgeUptake`: `declareNorm`,
 *  `recordForce`, `writeRelation` with the claiming layer's validator, `recordAdoption` or `recordImposition`, each
 *  refusing as that act does. A proposer's stated reason never serves as the member's. */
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
  | ProposalAside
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
 *  nothing the proposal proposes, the proposal is no longer among those open and is never taken up, and it is kept
 *  with who set it aside, when and why, which `readProposal` answers. Refused where the caller could not take the
 *  proposal up, or it is already decided. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const setAsideNormsProposal: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotAMember | ProposalUnknown | ProposalAdopted | ProposalAside,
  "authored"
> = setAsideNormsProposalImpl;

/** No proposal has that id, or the viewer may not see it. */
export type ProposalUnknown = "proposal_unknown";

/** Takes a proposal, and answers it as a proposal, never as what it proposes; one made for a project only to a
 *  viewer who may fully see that project, and any proposal only to a viewer who may see every passage, norm and event
 *  it names, those its detail names included; to any other viewer it is answered exactly as unknown. */
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const readProposal: Op<
  { readonly proposal: string },
  HeldProposal,
  ArgumentsMalformed | ProposalUnknown,
  "look"
> = readProposalImpl;

/** Takes a project or `null` (proposals made for none), a state (`open`, `adopted`, `set_aside` or `all`), a position
 *  and a limit (at most 50 by default, 200 at most), and answers a page of proposals the viewer may see as
 *  `readProposal` does; any other is neither listed nor counted. A position is the id of a proposal the viewer may
 *  see; any other is `position_malformed`, a hidden proposal's as one never made. */
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const proposals: Op<
  { readonly project: string | null; readonly state: string; readonly after: string | null; readonly limit: number },
  Page<HeldProposal>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = proposalsImpl;

// ---- reads ----

/** A norm as `readNorm` answers it: the norm, its portions, its provisions' forces (withdrawn ones included, each
 *  marked), and whom it binds. */
export type NormRead = {
  readonly norm: Norm;
  readonly portions: readonly HeldPortion[];
  readonly forces: readonly ProvisionForce[];
  readonly whom: WhomItBinds;
};

/** Takes a norm, and answers it with its portions, forces and whom it binds. A reading-room or paywalled text is
 *  answered to no caller that is not a member; a restricted norm, to a viewer who may not see it, as unknown. */
// canon:rf0twj — Every read of a norm carries who declared it and when
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:qczjb6 — What members read of a norm
export const readNorm: Op<{ readonly norm: string }, NormRead, ArgumentsMalformed | NormUnknown, "look"> = readNormImpl;

/** Takes the handle, the call's context and a norm, and answers the norm, for the layers and the packages above. */
export const normOf: (norms: Norms, ctx: CallContext, norm: NormId) => Outcome<Norm, NormUnknown> = normOfImpl;

/** Takes the handle, the call's context, a norm and a path, and answers the portion held at it. */
export const portionOf: (
  norms: Norms,
  ctx: CallContext,
  norm: NormId,
  path: PortionPath,
) => Outcome<HeldPortion, NormUnknown | PortionUnknown> = portionOfImpl;

/** Takes the handle, the call's context and a norm, and answers its provisions' forces the context may see, as
 *  `readNorm` answers them (withdrawn ones included, each marked), whatever the call's class. */
// canon:rf0twj — Every read of a norm carries who declared it and when
export const forcesOf: (
  norms: Norms,
  ctx: CallContext,
  norm: NormId,
) => Outcome<readonly ProvisionForce[], NormUnknown> = forcesOfImpl;

/** Takes the handle, the call's context and a layer's kinds, and answers the norms of those kinds the context may
 *  see, in the order they were declared, after a position, at most 500, for a layer's own listings. A position is the
 *  id of a norm the context may see; any other is `position_malformed`, a hidden norm's as one never issued. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const normsOfKinds: (
  norms: Norms,
  ctx: CallContext,
  ask: { readonly kinds: readonly NormKind[]; readonly after: NormId | null; readonly limit: number },
) => Outcome<Page<Norm>, KindUnregistered | PositionMalformed> = normsOfKindsImpl;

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
> = normsInImpl;

/** Takes an instrument's key, and answers its versions the viewer may see, each with its period, oldest declared
 *  first. */
// canon:3nfd2b — Norms that share an instrument key are its versions
// canon:qtcrnm — Every version seen is kept, resting on an enactment or on two differing captures of one address
export const versionsOf: Op<{ readonly instrument: string }, readonly Norm[], ArgumentsMalformed, "look"> =
  versionsOfImpl;
