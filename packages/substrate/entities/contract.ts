// The contract of `substrate/entities`: the entity axis every dimension hangs its records on. It holds the registry of
// entities (the one registry of subjects), their aliases, the relations members declare between them, every kind's
// scheme identifiers, and how each reference a reading carries resolves to an entity, with its grade. Its entries are
// rows in the meaning scope, under no project; it is not a dimension, but registers its relationship kinds with
// `kernel/dimension` so the one exploration walks them. What a document says reaches it pushed down by the slice that
// reads the document; it reads no slice.
//
// Rule: what is kept inside the team. A reference and the text that matched are their document's own words. Where a
// reference stands in a text kept inside the team, or touches one, an op here gives it, with its resolution, to nobody
// but a member, signed in or away, and the scheduler's own call: `keptFrom` of `intake/text`, by the slot
// `registerKeptReader`, says which. One that a later reading no longer gives is kept so wherever anything of its
// document is, since nothing tells where it would stand now. `resolutionsFor` says what it left out by `membersOnly`
// (`LeftOut`), naming nothing, and refuses as `not_a_session` where that leaves nothing. `concerns` and
// `namingDocuments`, which are asked by an entity, answer as if what is kept were not held, and say `membersOnly` to
// every such caller, whether or not anything was: to say it only where something was would confirm that a kept text
// names the entity. The read for traversal answers so too; its page has no place to say it, so what `explore` of
// `substrate/traverse` tells a model does. `entitySeen` counts none that is kept. Every other read through the handle
// leaves out nothing for this, since grades are worked out by it: whoever answers a call with words it gave, or with
// whether or how many references there are, asks `keptFrom` first. The passage that an identifier (`basis`) or a
// declared relation (`cites`) rests on is given wherever it lies, to every call that may see its document: it is what a
// member states, a place as the member cited it, and no words read there.
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team

import type { Validity } from "@civicsmith/found-civil-time";
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import type { IdSpace } from "@civicsmith/found-jurisdictions";
import type { BoundLevel, BoundUnchecked, Extent, ExtentBounds, Passage } from "@civicsmith/found-passages";
import type { NotASession } from "@civicsmith/kernel-authority";
import type { DimensionHold, Grade, RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { DespiteHold, RemovedNote } from "@civicsmith/kernel-passages";
import type { KindNotDeclared, RecordHold, RowKindTaken } from "@civicsmith/kernel-record";
import type {
  ConsumerName,
  ConsumerNameMalformed,
  ConsumerNameTaken,
  RegistryClosed,
  SchedulerHold,
} from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import { registerPassageJudge as registerPassageJudgeImpl } from "./src/citing.ts";
import {
  addAlias as addAliasImpl,
  addIdentifier as addIdentifierImpl,
  concerns as concernsImpl,
  createEntity as createEntityImpl,
  declaredReach as declaredReachImpl,
  declareRelation as declareRelationImpl,
  ENTITIES_PACKAGE as ENTITIES_PACKAGEImpl,
  ENTITY_ID as ENTITY_IDImpl,
  ENTITY_KINDS as ENTITY_KINDSImpl,
  entitiesByAlias as entitiesByAliasImpl,
  entityByIdentifier as entityByIdentifierImpl,
  entityDirectory as entityDirectoryImpl,
  labelsOf as labelsOfImpl,
  markReferencesStale as markReferencesStaleImpl,
  namingDocuments as namingDocumentsImpl,
  RELATION_ID as RELATION_IDImpl,
  RELATION_KINDS as RELATION_KINDSImpl,
  readEntity as readEntityImpl,
  referencesRemoved as referencesRemovedImpl,
  relationsOf as relationsOfImpl,
  reportWrongResolution as reportWrongResolutionImpl,
  resolutionsFor as resolutionsForImpl,
  resolve as resolveImpl,
  subjectsNamed as subjectsNamedImpl,
  testify as testifyImpl,
  withdrawAlias as withdrawAliasImpl,
  withdrawIdentifier as withdrawIdentifierImpl,
  withdrawRelation as withdrawRelationImpl,
} from "./src/declare.ts";
import { entitiesExpungedUnderHold as entitiesExpungedUnderHoldImpl } from "./src/expunged.ts";
import {
  entitiesListed as entitiesListedImpl,
  entitiesNamed as entitiesNamedImpl,
  entityKinds as entityKindsImpl,
  entityOf as entityOfImpl,
  entitySeen as entitySeenImpl,
  identifierStatedIn as identifierStatedInImpl,
  identifiersHeld as identifiersHeldImpl,
  mentionAt as mentionAtImpl,
  mentionsOf as mentionsOfImpl,
  reachedFrom as reachedFromImpl,
  resolutionsChangedAfter as resolutionsChangedAfterImpl,
  strongestByDocument as strongestByDocumentImpl,
} from "./src/handle-reads.ts";
import { registerKeptReader as registerKeptReaderImpl } from "./src/kept.ts";
import { ENTITIES_READINGS as ENTITIES_READINGSImpl } from "./src/readings.ts";
import { referencesIn as referencesInImpl } from "./src/resolve.ts";
import { entitiesResting as entitiesRestingImpl } from "./src/resting.ts";
import {
  registerEntitiesExpunged as registerEntitiesExpungedImpl,
  registerEntityRows as registerEntityRowsImpl,
  startEntities as startEntitiesImpl,
} from "./src/start.ts";

// ---- shapes as they cross the door ----

/** A shape read as JSON, as an op's answer carries it: the same fields, with every foundation interface read as plain
 *  data. Its values are the shape's own. */
export type AsJson<T> = T extends string | number | boolean | null
  ? T
  : T extends readonly (infer U)[]
    ? readonly AsJson<U>[]
    : { readonly [K in keyof T]: AsJson<T[K]> };

// ---- ids ----

/** An entity's id kind: prefix `ENT`, sequential, the old record's form, so every id already written stays valid. Every
 *  entity is answered to every caller, so a counter tells nothing hidden. */
// canon:dsh6w2 — An entity has an identity, references that resolve to it, and a grade on each resolution
export const ENTITY_ID: IdKind<"ENT"> = ENTITY_IDImpl;

/** An entity's id. The whole id is the identity. */
export type EntityId = Id<"ENT">;

/** A declared relation's id kind: prefix `REL`, sequential, the old record's form. Every relation is answered to every
 *  caller, only its citation withheld, so a counter tells nothing hidden. */
export const RELATION_ID: IdKind<"REL"> = RELATION_IDImpl;

/** A declared relation's id. */
export type RelationId = Id<"REL">;

/** A captured document, named by the record's id of the bundle that holds it, which this package holds opaque. */
export type DocumentId = Id<string>;

/** A passage of a captured document: what a resolution, a testimony's document or a relation's citation points at. Its
 *  extent is one of `found/passages`' grammar; any other is malformed where it is given. */
export type CitedPassage = AsJson<Passage<DocumentId>>;

// ---- binding ----

/** What entities declares to the store and to ops: its name, the meaning scope, its tables, its two id kinds and its
 *  dependencies. The composition root binds it once to each. */
// canon:8va9ez — Entities, resolutions and connections belong to the shared record, not to a project
export const ENTITIES_PACKAGE: PackageDeclaration<MeaningScope> = ENTITIES_PACKAGEImpl;

/** What entities' rows name, for an export: no file, text or history, stated for each table, since a passage names a
 *  document by its id and never by its bytes. The composition root registers it with the package that exports the
 *  record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const ENTITIES_READINGS: OwnerReadings = ENTITIES_READINGSImpl;

/** The jurisdiction the active profiles read as, at the moment asked: given by the composition root, which reads the
 *  chosen profiles from `kernel/instance` and combines them with `found/jurisdictions`. Never kept between calls. */
export type JurisdictionReader = () => Jurisdiction;

/** Answers whether the record holds the document and the call's sight may see it: given by the composition root,
 *  which makes it from `kernel/record`'s `heldAndVisible`. Every op that takes a document asks it, and every read
 *  that answers documents leaves out those it answers `false` for. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export type DocumentSight = (ctx: CallContext, document: DocumentId) => boolean;

/** Entities' handle: given by the composition root to the packages that depend on entities, which read through the
 *  functions below that take it. */
export type Entities = Branded<object, "Entities">;

// ---- a passage about to be cited ----

/** The document is held and the call may see it, and it is not released for use, or no passage of it can be cited now,
 *  so nothing new cites it; the detail names it, and where it names that one alone, says why (`heldFor`). A fact
 *  already held on it is read as before. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type DocumentNotInUse = "document_not_in_use";
/** The passage's extent does not lie inside its document; the detail names the document, and what the passage is
 *  outside, with the figure (`outside`). */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type PassageOutside = "passage_outside";
/** Nothing can say whether a passage lies inside its document, since the reader that says it is not registered. */
export type PassagesUnreadable = "passages_unreadable";
/** Why a passage is not cited, besides its document being unknown: what every act of entities, ties and time that
 *  takes a citation may refuse. */
export type CitationRefused = DocumentNotInUse | PassageOutside | PassagesUnreadable;

/** A bound the record could not check when a passage was cited: whether the passage lies inside its document is
 *  undetermined, at which level, and why. The one shape every dimension states it in, never read as inside nor as
 *  outside. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:8ghvb1 — Undetermined is a first-class answer
export type UncheckedBound = {
  readonly within: "undetermined";
  readonly level: BoundLevel;
  readonly why: BoundUnchecked;
};

/** On a fact that cites a passage: `unchecked` is present exactly where the record could not tell, when the passage was
 *  first cited, whether it lies inside its document, and is the bound it could not check. Such a citation is admitted.
 *  Absent, the passage was found inside, or the fact shows none. `kernel/passages`' `readPassage` answers how the
 *  passage stands now. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export type Unchecked = { readonly unchecked?: UncheckedBound };

/** On what a reading of a document gave: `stale` is present exactly where a later reading of the document no longer
 *  gives it, and is the instant that was marked. It stays where it was, still resolves, and says so here. Given again
 *  by a reading after, the mark is gone. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
// canon:syd3dk — A reading, its state and its first batch land together, and until the last batch its state says how far it has got
export type Stale = { readonly stale?: Instant };

/** Answers, under the call's sight, whether a passage lies inside its document, as `found/passages`' `ExtentBounds`
 *  says it, or why it cannot be cited: the document is unknown or unseen, is not released for use or cannot be cited
 *  now (`heldFor` saying why), or no passage can be read. Asked at each new citation, its answer never kept. */
export type PassageJudge = (
  ctx: CallContext,
  passage: CitedPassage,
) => Promise<
  Outcome<
    { readonly bounds: ExtentBounds },
    "passage_unknown" | DocumentNotInUse | PassagesUnreadable,
    { readonly heldFor?: string }
  >
>;

/** Answers whether a document the call may see is released for use now, and while it is not, why. Asked of each
 *  document an act cites once every passage of the act is judged, since its use may be withdrawn while a passage is
 *  read; its answer is never kept. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type DocumentUse = (
  ctx: CallContext,
  document: DocumentId,
) => { readonly inUse: boolean; readonly heldFor: string | null };

/** A passage judge is already registered. */
export type PassageJudgeRegistered = "passage_judge_registered";

/** Takes the handle, the judge and what answers a document's use, and registers them; there is one of each. Filled once
 *  at startup by the composition root with `kernel/passages`' `readPassage`, asked of the live version, and the `inUse`
 *  and `heldFor` that `heldAndVisible` of `kernel/record` answers, which entities does not import. Every op that cites a passage asks them
 *  first; until they are filled, each refuses `passages_unreadable`, and an act citing none is done. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const registerPassageJudge: (
  entities: Entities,
  judge: PassageJudge,
  inUse: DocumentUse,
) => Outcome<true, PassageJudgeRegistered> = registerPassageJudgeImpl;

// ---- a text kept inside the team ----

/** Tells what of a document is kept from a call, as `keptFrom` of `intake/text` has it, which the composition root binds
 *  with its handle: `null` for a document none of whose words are, else a test of a place in it. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type KeptReader = (ctx: CallContext) => (document: string) => ((place: Extent) => boolean) | null;

/** Takes the handle and the reader of what is kept inside the team, and registers it, once at startup. There is one, and
 *  a second is a defect and throws. Until it is registered every reference counts as kept (rule: what is kept inside the
 *  team). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const registerKeptReader: (entities: Entities, kept: KeptReader) => void = registerKeptReaderImpl;

/** On an answer: `membersOnly` says that references kept from the call are not in it. On `resolutionsFor` it is present
 *  exactly where some were left out; on `concerns` and `namingDocuments`, to every caller that one could be kept from,
 *  whether or not any was (rule: what is kept inside the team). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type LeftOut = { readonly membersOnly?: true };

/** On an answer: `removed` is what the call is told went from it, read in a letter that stays, a passage of which was
 *  removed, or in a document that was removed itself: which, and the day (`removedNotes` of `kernel/passages`). It is
 *  always there, empty where nothing went or the call isn't told: what went of a letter as confidential is told on an
 *  entity or a relation only to whoever could see the document removed too, so that no page tells that a letter named
 *  somebody. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type Removed = { readonly removed: readonly RemovedNote[] };

/** The relationship kinds could not be registered with `kernel/dimension`; the detail carries its code. */
export type KindsUnregistered = "kinds_unregistered";

/** Takes entities' store handle, its ops hold, its dimension hold, the jurisdiction reader, the document sight and the
 *  clock; registers
 *  its relationship kinds (`RELATION_KINDS` as declared kinds and `resolves_to` as an evidenced kind, each with a hub
 *  bound of 1,000) and its read for traversal; provides every op below; and returns the handle, or refuses. Called
 *  once, at startup. */
// canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
export const startEntities: (
  store: PackageStore,
  ops: PackageOps,
  dimension: DimensionHold,
  jurisdiction: JurisdictionReader,
  documents: DocumentSight,
  clock: Clock,
) => Outcome<
  Entities,
  KindsUnregistered | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly dimensionCode?: string }
> = startEntitiesImpl;

/** Takes the handle and entities' hold on the record, and registers `ENTITY_ID` with it as a row kind, or refuses. From
 *  then on a bundle may cite an entity by an edge, and `heldAndVisible` of `kernel/record` answers every entity held, to
 *  every call, as every op here does: no document that names one, hidden or purged since, changes that. So a row that
 *  would tell that somebody looked into an entity is judged by `entitySeen`, and never by the record. Called once, at
 *  startup, by the composition root. The record names no declared relation. */
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
// canon:aj9ta0 — Every edge's target resolves
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const registerEntityRows: (
  entities: Entities,
  record: RecordHold,
) => Outcome<true, KindNotDeclared | RowKindTaken> = registerEntityRowsImpl;

/** Takes the handle, entities' holds on the scheduler and the record, and the randomness that a secret is drawn from, by
 *  which a number that went is marked (`entityByIdentifier`), and registers the consumer `entities-expunged`
 *  (`whenExpunged` of `kernel/passages`), or refuses as the scheduler does. Once a document is expunged, it tells the feed
 *  (`resolutionsChangedAfter`) of each entity that the document named or gave an identifier of, and removes what was read
 *  out of it: its references with their resolutions, marks and reports, and each identifier read from it, value and all,
 *  while one that something else states stands. The entity stays, and each relation that cited the document reads as one
 *  that cites none. The same goes, of a document that stays while its file gives way to a copy (`replaceOriginal` of
 *  `kernel/record`), for what was read up to then; what is read in the copy is held anew, and stands. From the moment
 *  the document is expunged, or its file gives way, no read here answers or counts any of it, an identifier's value
 *  neither, whoever asks, though a hold may keep it here a while. Until this is called, nothing is known to have gone.
 *  Called once, at startup, before the scheduler starts. */
// canon:2fvj3r — Expunging
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:tnxf4b — The removal of cited material is never silent
export const registerEntitiesExpunged: (
  entities: Entities,
  scheduler: SchedulerHold,
  record: RecordHold,
  randomness: Randomness,
) => Outcome<ConsumerName, ConsumerNameMalformed | ConsumerNameTaken | RegistryClosed> = registerEntitiesExpungedImpl;

/** A position in the feed of what entities expunged under a litigation hold, of a type of its own, so that one of
 *  another package's feed is never taken for it. Positions only increase, and are no count. */
export type EntitiesUnderHoldPosition = Branded<number, "EntitiesUnderHoldPosition">;

/** What was read here out of one file that gave way, expunged while a hold stood, or could not be asked (`DespiteHold`
 *  of `kernel/passages`). `over` is the document, which stays. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type EntitiesExpungedDespiteHold = DespiteHold<EntitiesUnderHoldPosition>;

/** Takes the handle, a position to read after (`null` for the start) and a limit (1 to 1,000), and returns those that
 *  went on under a hold, in order, for the package that keeps the holds, which alone can tell the hold's placer and the
 *  administrators. What went with a document expunged whole goes by the hold on it, and is told of with it. `next` is
 *  the position to read after, the one given where none is returned. In a copy put back each made before reads
 *  `unknown`. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const entitiesExpungedUnderHold: (
  entities: Entities,
  after: EntitiesUnderHoldPosition | null,
  limit: number,
) => { readonly expunged: readonly EntitiesExpungedDespiteHold[]; readonly next: EntitiesUnderHoldPosition | null } =
  entitiesExpungedUnderHoldImpl;

// ---- the registry ----

/** The kinds of entity, a closed list: every kind the registry carries is a legal subject, and no narrower list is
 *  applied when a statement is written. `proceeding` is the matter a forum hears, whose facet `substrate/norms`'
 *  judgments layer holds. A theme is never an entity. */
// canon:dnkf6v — Every kind the registry carries is a legal subject
// canon:scf38y — Entity
// canon:qqtdmh — A theme is not an entity; the entity kinds stay named things
export type EntityKind =
  | "source"
  | "institution"
  | "office"
  | "movement"
  | "person"
  | "body"
  | "ordinance"
  | "parcel"
  | "contract"
  | "fund"
  | "proceeding";

/** The kinds, in the order above. */
export const ENTITY_KINDS: readonly EntityKind[] = ENTITY_KINDSImpl;

/** One scheme identifier an entity holds: its space, its value in the space's normal form, the period it holds over
 *  (a person's may carry one; `null` for none stated), and the passage it was read from, or `null` for a member's
 *  entry with no document or where the call's sight may not see its document. */
export type SchemeIdentifier = {
  readonly space: IdSpace;
  readonly value: string;
  readonly valid: AsJson<Validity> | null;
  readonly basis: CitedPassage | null;
} & Unchecked;

/** An entity as the registry holds it: its id, kind and label, its standing aliases, its standing scheme identifiers,
 *  when it was registered, and what is told went from its identifiers (`Removed`). */
// canon:mzcg54 — Subject registry
// canon:31pfem — The subject registry and the entity registry are one construct
export type Entity = {
  readonly id: EntityId;
  readonly kind: EntityKind;
  readonly label: string;
  readonly aliases: readonly string[];
  readonly identifiers: readonly SchemeIdentifier[];
  readonly registered: Instant;
} & Removed;

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** The kind named is not one of `ENTITY_KINDS`. */
export type KindUnknown = "kind_unknown";
/** A label, an alias, a reason, a justification or a stated basis is blank, or longer than its limit, or, since nothing
 *  can cut it later, a member's reason begins with a web address, a declared relation's justification and a testimony's
 *  stated basis being such reasons. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type TextMalformed = "text_malformed";
/** A person's label or alias holds what `found/jurisdictions`' `contactFinder` reads as a telephone number or a street
 *  address, which is not taken into the record. A street is told only by the words of the active profiles' language. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export type ContactInText = "phone_in_text" | "street_address_in_text";
/** No entity has that id. */
export type EntityUnknown = "entity_unknown";
/** The entity already holds that alias. */
export type AliasHeld = "alias_held";
/** The entity holds no standing alias of that text. */
export type AliasAbsent = "alias_absent";

/** Takes a kind, a label and its first aliases, and registers the entity, as the caller's act. It says that there is
 *  such a thing, under the names it is known by, and nothing about it. It carries no rung, on the ground of an
 *  observation. */
// canon:dsh6w2 — An entity has an identity, references that resolve to it, and a grade on each resolution
// canon:ftqxt0 — A contract is registered as an entity, with aliases and scheme identifiers
export const createEntity: Op<
  { readonly kind: string; readonly label: string; readonly aliases: readonly string[] },
  { readonly entity: EntityId },
  ArgumentsMalformed | KindUnknown | TextMalformed | ContactInText,
  "authored"
> = createEntityImpl;

/** Takes an entity and an alias, and adds the alias, as the caller's act. Rung: reversible, by `withdrawAlias`. */
// canon:phsvyt — Alias
// canon:me5rsg — Registry entries carry aliases and authored, justified relations
export const addAlias: Op<
  { readonly entity: string; readonly alias: string },
  { readonly entity: EntityId; readonly alias: string },
  ArgumentsMalformed | EntityUnknown | TextMalformed | ContactInText | AliasHeld,
  "authored"
> = addAliasImpl;

/** Takes an entity, a standing alias and a reason, and withdraws the alias, the withdrawal kept with its author. */
// canon:me5rsg — Registry entries carry aliases and authored, justified relations
export const withdrawAlias: Op<
  { readonly entity: string; readonly alias: string; readonly reason: string },
  { readonly entity: EntityId; readonly alias: string },
  ArgumentsMalformed | EntityUnknown | TextMalformed | AliasAbsent,
  "authored"
> = withdrawAliasImpl;

// ---- declared relations ----

/** The relations a team may declare between two entities, a closed list. Each is registered with `kernel/dimension`
 *  under its own name as a declared kind: ungraded, resolving no reference, and walked as a hop presented at D,
 *  "declared, not evidenced". */
// canon:me5rsg — Registry entries carry aliases and authored, justified relations
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
export type RelationKind = "proxy_for" | "member_of" | "overlaps";

/** The kinds, in the order above. */
export const RELATION_KINDS: readonly RelationKind[] = RELATION_KINDSImpl;

/** A declared relation: its id, its two entities, its kind, its author, when it was declared, its justification, and
 *  the passage it cites, or `null` for none or where the call's sight may not see its document. It carries no grade:
 *  a citation does not make it evidence. `removed` is of the passage it cited. */
// canon:ydnysg — Constitutive relation
// canon:pmmj9c — A relation the team declares between two entities is constitutive, not evidentiary
// canon:rzgax3 — The registry holds relations no source identifier could derive
export type DeclaredRelation = {
  readonly id: RelationId;
  readonly from: EntityId;
  readonly to: EntityId;
  readonly kind: RelationKind;
  readonly by: Actor;
  readonly at: Instant;
  readonly justification: string;
  readonly cites: CitedPassage | null;
} & Unchecked &
  Removed;

/** The relation's kind is not one of `RELATION_KINDS`. */
export type RelationKindUnknown = "relation_kind_unknown";
/** Both ends name the same entity. */
export type RelationSelf = "relation_self";
/** No standing declared relation has that id. */
export type RelationUnknown = "relation_unknown";

/** Takes two entities, a relation kind, a justification and a citation (or `null`), and declares the relation, as the
 *  caller's act, editable by members. */
// canon:pmmj9c — A relation the team declares between two entities is constitutive, not evidentiary
// canon:me5rsg — Registry entries carry aliases and authored, justified relations
export const declareRelation: Op<
  {
    readonly from: string;
    readonly to: string;
    readonly kind: string;
    readonly justification: string;
    readonly cites: unknown;
  },
  { readonly relation: RelationId },
  | ArgumentsMalformed
  | CitationRefused
  | DocumentUnknown
  | EntityUnknown
  | RelationKindUnknown
  | RelationSelf
  | TextMalformed,
  "authored"
> = declareRelationImpl;

/** Takes a declared relation and a reason, and withdraws it, the withdrawal kept with its author. */
// canon:me5rsg — Registry entries carry aliases and authored, justified relations
export const withdrawRelation: Op<
  { readonly relation: string; readonly reason: string },
  { readonly relation: RelationId },
  ArgumentsMalformed | RelationUnknown | TextMalformed,
  "authored"
> = withdrawRelationImpl;

// ---- scheme identifiers ----

/** The space named is not one the active profiles supply. */
export type SpaceUnknown = "space_unknown";
/** The value has the shape of none of the space's forms. */
export type IdentifierUnrecognized = "identifier_unrecognized";
/** Another entity holds that identifier over a period that meets the one given; the detail names it. */
export type IdentifierHeld = "identifier_held";
/** The entity holds no standing identifier of that space and value. */
export type IdentifierAbsent = "identifier_absent";

/** Takes an entity, a space, a value as written, the period it holds over (or `null`) and the passage it was read
 *  from (or `null`), recognizes the value in the space's forms and holds its normal form, as the caller's act. One that
 *  the entity holds already is answered as held; that another document, or a member, states it too is kept. A later
 *  import that carries it resolves to the entity at grade A. Other dimensions write identifiers through this op. Rung:
 *  reversible, by `withdrawIdentifier`. */
export const addIdentifier: Op<
  {
    readonly entity: string;
    readonly space: string;
    readonly value: string;
    readonly valid: unknown;
    readonly basis: unknown;
  },
  { readonly entity: EntityId; readonly identifier: SchemeIdentifier },
  | ArgumentsMalformed
  | CitationRefused
  | DocumentUnknown
  | EntityUnknown
  | SpaceUnknown
  | IdentifierUnrecognized
  | IdentifierHeld,
  "authored"
> = addIdentifierImpl;

/** Takes an entity, a space, a value and a reason, and withdraws the identifier, the withdrawal kept with its
 *  author. */
export const withdrawIdentifier: Op<
  { readonly entity: string; readonly space: string; readonly value: string; readonly reason: string },
  { readonly entity: EntityId },
  ArgumentsMalformed | EntityUnknown | SpaceUnknown | IdentifierAbsent | TextMalformed,
  "authored"
> = withdrawIdentifierImpl;

// ---- resolution ----

/** How a reference was resolved, which is its grade: by the source's own identifier (A), by an identifier the source
 *  uses matched exactly in captured content (B), by correspondence such as a name (C, flagged for a member to
 *  confirm), or by a member's testimony (D). */
// canon:v3sqap — A resolution is a judgment with a method, and the method is the grade
// canon:8wq9qp — The recognizer states how it resolved a reference, and earns A, B or C accordingly
export type ResolutionMethod = "source_identifier" | "exact_identifier" | "correspondence" | "testimony";

/** A reference as a reading carries it: the passage it was read at, its text, the key the source gives it (or
 *  `null`), and the name it carries (or `null`). */
// canon:hmwef1 — Reference to an entity
export type Reference = {
  readonly passage: CitedPassage;
  readonly text: string;
  readonly key: string | null;
  readonly name: string | null;
};

/** A report that a resolution is wrong: who made it, when, and why. */
export type Disputed = { readonly by: Actor; readonly at: Instant; readonly reason: string };

/** A resolution: the reference, the entity, the method, the grade it earns (the connection scale's A, B or C, or a
 *  testimony at D naming its author), the text that matched, when it was made, the basis the member stated (a
 *  testimony's; `null` for every other method), and the latest report that it is wrong (`null` for none). A grade only
 *  rises: a stronger method raises it in place, and an equal or weaker one is not kept, except that each member's
 *  testimony is held beside every other member's. It is `stale` where its reference is. A disputed resolution keeps its
 *  grade and is read with its report. */
// canon:xb8dz7 — Resolution
// canon:dsh6w2 — An entity has an identity, references that resolve to it, and a grade on each resolution
// canon:r5ex3z — Grade is improvable
// canon:wpkmfe — A resolution at D exists only as a member's testimony with its author, date and stated basis
// canon:dt7k55 — Resolving references is not a bias-bearing judgment, and is revised by improving a recognizer
export type Resolution = {
  readonly reference: Reference;
  readonly entity: EntityId;
  readonly method: ResolutionMethod;
  readonly grade: Grade;
  readonly matched: string;
  readonly at: Instant;
  readonly basis: string | null;
  readonly disputed: Disputed | null;
} & Unchecked &
  Stale;

/** A reference the recognizer could not resolve, kept so a member may testify to it and later imports may match. */
export type Unresolved = { readonly reference: Reference; readonly unresolved: true } & Unchecked & Stale;

/** The document is not one the call's sight may see, or the record holds no such document. */
export type DocumentUnknown = "document_unknown";
/** More references than one call takes (500). */
export type ReferencesOver = "references_over";

/** Takes a document and the references a reading of it carries, resolves each with the recognizer against the
 *  registry and the active profiles' identifier spaces, and holds every resolution, raising an earlier one only where
 *  the new method is stronger. Called by the slice that reads documents, on a member's request or act, or from the
 *  scheduler, where that slice reads what a member asked for in the background; resolving is not extraction of a fact,
 *  and not a bias-bearing judgment. It carries no rung, on the ground of machinery. */
// canon:9h9mg8 — From readings to entities
// canon:8wq9qp — The recognizer states how it resolved a reference, and earns A, B or C accordingly
// canon:dt7k55 — Resolving references is not a bias-bearing judgment, and is revised by improving a recognizer
export const resolve: Op<
  { readonly document: string; readonly references: readonly unknown[] },
  readonly (Resolution | Unresolved)[],
  ArgumentsMalformed | CitationRefused | DocumentUnknown | ReferencesOver,
  "authored"
> = resolveImpl;

/** Takes a document and references it held (at most 500), as they were given, and marks as stale those that a new
 *  reading of it no longer gives, saying how many it marked: one not held, or marked already, is passed over. Nothing
 *  is removed: each resolution still resolves, with its grade, and shows the mark until `resolve` or `testify` is given
 *  the reference again. Called, as `resolve` is, by the slice that reads documents. It cites nothing new, so a document
 *  no longer in use does not refuse it. It carries no rung, on the ground of machinery. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export const markReferencesStale: Op<
  { readonly document: string; readonly references: readonly unknown[] },
  { readonly document: DocumentId; readonly marked: number },
  ArgumentsMalformed | DocumentUnknown | ReferencesOver,
  "authored"
> = markReferencesStaleImpl;

/** Takes a document, a reference in it, an entity and the member's stated basis, and holds the member's testimony
 *  that the reference names the entity, at D, with its author and date; answers it, or the stronger resolution held,
 *  which is kept in its place. */
// canon:wpkmfe — A resolution at D exists only as a member's testimony with its author, date and stated basis
export const testify: Op<
  { readonly document: string; readonly reference: unknown; readonly entity: string; readonly basis: string },
  Resolution,
  ArgumentsMalformed | CitationRefused | DocumentUnknown | EntityUnknown | TextMalformed,
  "authored"
> = testifyImpl;

/** No resolution of that reference to that entity is held. */
export type ResolutionUnknown = "resolution_unknown";

/** Takes a document, a reference, the entity it was resolved to and a reason, and records that the resolution is
 *  wrong, as the caller's act. The resolution stays, marked disputed, until the recognizer is improved or a member
 *  testifies otherwise. It cites nothing new, so a document no longer in use does not refuse it. */
// canon:dt7k55 — Resolving references is not a bias-bearing judgment, and is revised by improving a recognizer
export const reportWrongResolution: Op<
  { readonly document: string; readonly reference: unknown; readonly entity: string; readonly reason: string },
  { readonly reported: true },
  ArgumentsMalformed | DocumentUnknown | ResolutionUnknown | TextMalformed,
  "authored"
> = reportWrongResolutionImpl;

// ---- reads ----

/** A page of a read: its items, and the position to read the next page after, or `null`. */
export type Page<T> = { readonly items: readonly T[]; readonly next: string | null };

/** The position named is not one this read made. */
export type PositionMalformed = "position_malformed";

/** Takes an entity, and answers it as the registry holds it. */
export const readEntity: Op<{ readonly entity: string }, Entity, ArgumentsMalformed | EntityUnknown, "look"> =
  readEntityImpl;

/** Takes an alias, and answers the entities holding it, compared folded (case, spacing and punctuation). */
export const entitiesByAlias: Op<{ readonly alias: string }, readonly Entity[], ArgumentsMalformed, "look"> =
  entitiesByAliasImpl;

/** What an identifier read finds: the entity holding it on the date; none held; undetermined, where a period
 *  neither includes nor excludes the date; or unpublished at source, where the jurisdiction does not publish
 *  identifiers in that space, which is never read as undetermined. Every "no" says which it is. */
// canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
// canon:wwwc20 — A "no" always says which kind it is
export type IdentifierFound =
  | { readonly found: "entity"; readonly entity: EntityId }
  | { readonly found: "none" }
  | { readonly found: "undetermined" }
  | { readonly found: "unpublished_at_source" };

/** Takes a space, a value and a date (a calendar date, read in the jurisdiction's zone, or an instant), and answers
 *  what holds that identifier on that date. A space is unpublished at source only where the active profiles mark it
 *  so (`found/id-spaces`' `Space.published` is `false`); there, a value no entity holds on the date answers
 *  `unpublished_at_source`, never `none` or `undetermined`. Admitted to members, the assistant and the scheduler, whose
 *  background writes of a table's rows resolve their parties here. `removed` tells that something which said who holds
 *  the number went with a letter's file or with its document, whoever is found, and on whatever date; the scheduler is
 *  told nothing. */
// canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
// canon:tnxf4b — The removal of cited material is never silent
export const entityByIdentifier: Op<
  { readonly space: string; readonly value: string; readonly at: string },
  IdentifierFound & Removed,
  ArgumentsMalformed | SpaceUnknown,
  "look"
> = entityByIdentifierImpl;

/** Takes a document, and answers every resolution and unresolved reference held for it. Those kept from the call are left
 *  out, and each one given then says so of the others by `membersOnly`; where that leaves none, it is refused as
 *  `not_a_session` (rule: what is kept inside the team). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const resolutionsFor: Op<
  { readonly document: string },
  readonly ((Resolution | Unresolved) & LeftOut)[],
  ArgumentsMalformed | DocumentUnknown | NotASession,
  "look"
> = resolutionsForImpl;

/** Takes a document, and answers what the call is told went from the references read in it, for whatever shows them; to a
 *  call that any of its words are kept from, nothing. */
// canon:tnxf4b — The removal of cited material is never silent
export const referencesRemoved: Op<
  { readonly document: string },
  Removed,
  ArgumentsMalformed | DocumentUnknown,
  "look"
> = referencesRemovedImpl;

/** A document as a reverse read answers it: the document, its strongest resolution to the entity, and since when it has
 *  named the entity: the earliest instant at which one of its references was resolved to it, by whatever method. A
 *  reference that a later reading no longer gives counts; one reported as wrong (`Disputed`) doesn't, unless all are. */
export type ConcernedDocument = {
  readonly document: DocumentId;
  readonly strongest: Resolution;
  readonly since: Instant;
};

/** Takes an entity, a position and a limit (at most 500), and answers a page of the documents that concern it: those
 *  holding a reference resolved to it, each with its strongest resolution, strongest first. A document with references
 *  kept from the call is answered by the others alone, `since` too, and is left out where there is none (rule: what is
 *  kept inside the team). The first page alone says what went from the whole list (`Removed`), and only to a call that
 *  nothing is ever kept from. */
// canon:n8eedk — The record answers which documents concern an entity and which name it
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const concerns: Op<
  { readonly entity: string; readonly after: string | null; readonly limit: number },
  Page<ConcernedDocument> & LeftOut & Removed,
  ArgumentsMalformed | EntityUnknown | PositionMalformed,
  "look"
> = concernsImpl;

/** Takes an entity, a position and a limit (at most 500), and answers a page of the documents that name it: those
 *  holding a reference whose text or name is one of its aliases, resolved or not. One kept from the call doesn't count
 *  (rule: what is kept inside the team). `removed` is as `concerns` has it. */
// canon:n8eedk — The record answers which documents concern an entity and which name it
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const namingDocuments: Op<
  { readonly entity: string; readonly after: string | null; readonly limit: number },
  Page<DocumentId> & LeftOut & Removed,
  ArgumentsMalformed | EntityUnknown | PositionMalformed,
  "look"
> = namingDocumentsImpl;

/** Takes words, the kinds to look in (or `null` for all), a position and a limit (at most 200), and answers a page of
 *  the entities whose label or an alias contains the words, folded. */
// canon:8fbmdz — A statement's subject is a registry entry, never free text
export const subjectsNamed: Op<
  {
    readonly words: string;
    readonly kinds: readonly string[] | null;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<Entity>,
  ArgumentsMalformed | KindUnknown | PositionMalformed,
  "look"
> = subjectsNamedImpl;

/** Takes the kinds to list (or `null` for all), an order, a position and a limit (at most 200), and answers a page of
 *  the entities held of those kinds, each as `readEntity` answers it: `newest`, the latest registered first, and of
 *  those registered at one instant the one whose id is last as text; or `name`, by label. For that order alone a label
 *  is folded as `entitiesByAlias` folds and its accented, dotted and pointed letters are read as the plain ones,
 *  whatever the language ("Ángel" stands beside "Angela", "Đặng" beside "Dang", "Җәмилә" beside "Жанна"), and is
 *  compared character by character by code point, from its first word as it was entered: nothing is guessed about which
 *  word is a family name. Of labels that are alike so, one written in plain letters alone comes first ("Angel", then
 *  "Ángel"), the others follow as they fold, by code point, and of those that fold alike the one whose id is first as
 *  text comes first. Every label is answered as it was entered. Pages read one after another give each entity held when
 *  the first was read exactly once; of those registered meanwhile, only those whose place is after the position. A
 *  position belongs to its order and to the kinds it was read for, however they are listed: with others it is refused,
 *  as it is once a purge of the whole record has taken its entity. */
// canon:3j471j — People
// canon:bhmp07 — People may be searched, sorted and ranked by held facts, and a combined measure never orders people
export const entityDirectory: Op<
  {
    readonly kinds: readonly string[] | null;
    readonly order: "newest" | "name";
    readonly after: string | null;
    readonly limit: number;
  },
  Page<Entity>,
  ArgumentsMalformed | KindUnknown | PositionMalformed,
  "look"
> = entityDirectoryImpl;

/** Takes an entity, and answers its standing declared relations, both directions. Admitted to the scheduler's class too,
 *  for the housekeeping of a package whose work a relation bears on. */
export const relationsOf: Op<
  { readonly entity: string },
  readonly DeclaredRelation[],
  ArgumentsMalformed | EntityUnknown,
  "look"
> = relationsOfImpl;

/** Takes an entity, and answers the entities a statement about it reaches: itself and those the standing declared
 *  relations join to it, exactly as far as declared, and no further. */
// canon:w9cfn5 — Mechanical equivalence between subjects goes exactly as far as the registry declares
export const declaredReach: Op<
  { readonly entity: string },
  {
    readonly entity: EntityId;
    readonly reaches: readonly { readonly entity: EntityId; readonly through: RelationId }[];
  },
  ArgumentsMalformed | EntityUnknown,
  "look"
> = declaredReachImpl;

/** More ids than one call takes (500). */
export type IdsOver = "ids_over";

/** Takes up to 500 ids of any kind, and answers each entity's label and kind, or `null` for an id that names no
 *  entity: the record holds no name for it. A label is never an id. */
export const labelsOf: Op<
  { readonly ids: readonly string[] },
  readonly { readonly id: string; readonly label: string | null; readonly kind: EntityKind | null }[],
  ArgumentsMalformed | IdsOver,
  "look"
> = labelsOfImpl;

// ---- reads for the packages above ----

/** Takes the handle, the call's context and an id from outside, and answers the entity, or refuses. */
export const entityOf: (
  entities: Entities,
  ctx: CallContext,
  id: unknown,
) => Outcome<Entity, ArgumentsMalformed | EntityUnknown> = entityOfImpl;

/** Takes the handle and an id from outside, and answers the standing scheme identifiers of the entity, each once by its
 *  space and its value in the space's normal form, in the order given, or `null` for an id the registry doesn't hold. It
 *  is for a package that must know an entity's identifiers where no call asks, so it takes no context and applies no
 *  sight; and so it gives nothing that only some may see: neither the passage an identifier was read from nor that there
 *  is one, nor the period it holds over. What it answers, every call may read of the entity by `entityOf`. */
export const identifiersHeld: (
  entities: Entities,
  id: unknown,
) => readonly Pick<SchemeIdentifier, "space" | "value">[] | null = identifiersHeldImpl;

/** Takes the handle, an entity, and a space and a value in its normal form, and answers what states that the entity holds
 *  that identifier: each document it was read from, `null` for a member's word, none where it doesn't stand or the entity
 *  isn't held. It is for a package that keeps the value, which must let it go once each such document is expunged. It
 *  applies no sight: what it answers is shown to nobody. */
// canon:2fvj3r — Expunging
export const identifierStatedIn: (
  entities: Entities,
  id: unknown,
  identifier: Pick<SchemeIdentifier, "space" | "value">,
) => readonly (DocumentId | null)[] = identifierStatedInImpl;

/** Takes the handle, the call's context and an id from outside, and answers whether the registry holds the entity and
 *  the call may see a document it could have come from: one that names it, by a reference resolved to it by whatever
 *  method, one a scheme identifier of it was read from, or one a relation of it cites, withdrawn since or not. A
 *  reference kept from the call doesn't count, so a document that names it by such alone is to that call as a hidden
 *  one (rule: what is kept inside the team). It is for a row that would tell that somebody looked into the entity,
 *  which is withheld where this is `false`: where every such document is hidden from the call or was purged. One hidden
 *  document more changes no answer for an entity that a document the call may see names too. The registry itself is
 *  everybody's, so every other read here still answers the entity. One held on a member's word alone, which no document
 *  ever named, has none to be fenced by and is seen by every call: the registry keeps no document or project that an
 *  entity was registered from. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const entitySeen: (entities: Entities, ctx: CallContext, id: unknown) => boolean = entitySeenImpl;

/** Takes the handle, the call's context and up to 1,000 texts, and answers every entity one of whose standing aliases
 *  folds as one of them, each once, in id order, as `entitiesByAlias` finds them for one; within the act that asks.
 *  More texts are a defect and throw. */
export const entitiesNamed: (entities: Entities, ctx: CallContext, aliases: readonly string[]) => readonly Entity[] =
  entitiesNamedImpl;

/** Takes the handle, the call's context and an id from outside, and answers what `declaredReach` answers, within the
 *  act that asks; or refuses. */
// canon:w9cfn5 — Mechanical equivalence between subjects goes exactly as far as the registry declares
export const reachedFrom: (
  entities: Entities,
  ctx: CallContext,
  id: unknown,
) => Outcome<
  {
    readonly entity: EntityId;
    readonly reaches: readonly { readonly entity: EntityId; readonly through: RelationId }[];
  },
  ArgumentsMalformed | EntityUnknown
> = reachedFromImpl;

/** Takes the handle, the call's context, the id to read after (or `null` for the start) and a limit (1 to 1,000), and
 *  answers a page of every entity, each as the call may see it, in the order of their ids as text, whatever the call's
 *  class: for the rendering of an export, which cites each by its id. One registered behind the position while the
 *  listing goes on is not in it. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
export const entitiesListed: (
  entities: Entities,
  ctx: CallContext,
  after: string | null,
  limit: number,
) => Outcome<Page<Entity>, ArgumentsMalformed | PositionMalformed> = entitiesListedImpl;

/** Takes the handle, the call's context, an entity and a limit, and answers, for each document holding a resolution to
 *  it, the strongest, strongest first, at most `limit` documents (the first by document id on a tie), with whether more
 *  were held: the ends a connection through the entity is graded by. What is kept inside the team is among them
 *  whatever the call: whoever answers the call with any of the words, or with whether or how many there are, asks
 *  `keptFrom` of `intake/text` (rule: what is kept inside the team). */
// canon:fxhp1g — A connection through an entity takes the weaker end's letter, with each end's grade beside it
export const strongestByDocument: (
  entities: Entities,
  ctx: CallContext,
  entity: EntityId,
  limit: number,
) => Outcome<
  { readonly documents: readonly ConcernedDocument[]; readonly more: boolean },
  ArgumentsMalformed | EntityUnknown
> = strongestByDocumentImpl;

/** Takes the handle, the call's context, a document, an entity and a limit (1 to 500), and answers the references read
 *  in that document that resolve to the entity, each once, with its strongest resolution: strongest first, then as
 *  `strongestByDocument` breaks a tie, so the first is the one it answers; at most `limit`, with whether more are held.
 *  One a later reading no longer gives is among them, and says so (`Stale`), unless only those the readings give now
 *  are asked for (`given: "now"`), which `limit` and `more` then count alone. None where the call may not see the
 *  document. What is kept inside the team is among them whatever the call: whoever answers the call with any of the
 *  words, or with whether or how many there are, asks `keptFrom` of `intake/text` (rule: what is kept inside the
 *  team). */
// canon:zgzxbd — A connection points at the specific mention in each document that established it
export const mentionsOf: (
  entities: Entities,
  ctx: CallContext,
  document: DocumentId,
  entity: EntityId,
  limit: number,
  given?: "now",
) => Outcome<{ readonly mentions: readonly Resolution[]; readonly more: boolean }, ArgumentsMalformed | EntityUnknown> =
  mentionsOfImpl;

/** Takes the handle, the call's context, a document, an entity and a reference as a resolution holds it, and answers
 *  that reference's strongest resolution to the entity as it stands now, or `null` where none is held or the call may
 *  not see the document. One kept inside the team is answered whatever the call: whoever answers the call with its
 *  words, or with whether it is there, asks `keptFrom` of `intake/text` (rule: what is kept inside the team). */
export const mentionAt: (
  entities: Entities,
  ctx: CallContext,
  document: DocumentId,
  entity: EntityId,
  reference: Reference,
) => Resolution | null = mentionAtImpl;

/** Takes the handle, the call's context and a document, and answers every resolution and unresolved reference held for
 *  it, as `resolutionsFor` answers a member; none where the call may not see the document. What is kept inside the team
 *  is among them whatever the call: whoever answers the call with any of the words, or with whether or how many there
 *  are, asks `keptFrom` of `intake/text` (rule: what is kept inside the team). */
export const referencesIn: (
  entities: Entities,
  ctx: CallContext,
  document: DocumentId,
) => readonly (Resolution | Unresolved)[] = referencesInImpl;

/** A position in the feed of entities whose resolutions changed. Made only by `resolutionsChangedAfter`. Positions only
 *  increase, and are no count: what lies between two of them tells nothing of how many changes were made. */
// canon:dcw5xt — An id carries no count and is never issued again
export type ResolutionFeedPosition = Branded<number, "ResolutionFeedPosition">;

/** Takes the handle, a position (or `null` for the start) and a limit, and answers the entities whose resolutions
 *  were added, raised or withdrawn after it, or that a document expunged since, or a file that gave way since, named
 *  or gave an identifier of, each once, oldest change first, with the position to read after. Read by a package that derives from resolutions on its
 *  own schedule, never inside the resolving act. */
export const resolutionsChangedAfter: (
  entities: Entities,
  after: ResolutionFeedPosition | null,
  limit: number,
) => { readonly entities: readonly EntityId[]; readonly next: ResolutionFeedPosition | null } =
  resolutionsChangedAfterImpl;

/** Takes the handle, and answers the names `kernel/dimension` gave entities' kinds: the declared relations' and
 *  `resolves_to`, from a document to the entity a reference in it resolves to. */
export const entityKinds: (entities: Entities) => {
  readonly declared: Readonly<Record<RelationKind, RelationshipKindName>>;
  readonly resolvesTo: RelationshipKindName;
} = entityKindsImpl;

/** Takes the handle, and returns the reader by which is told what here rests on documents that are about to be limited to
 *  some projects, by no edge of the record: each standing declared relation that cites one of them, by its id, and each
 *  entity a standing scheme identifier of which was read from one, by its. The registry is everybody's, so either is seen
 *  still once the document is not, without what shows it. A reference, its resolution, a member's testimony to it and a
 *  report that it is wrong are of one document alone and are read only with it, so they go with it and are not told; and
 *  what was withdrawn rests on nothing. It applies no sight. The composition root gives the reader to
 *  `intake/withholding`'s `registerRestingReader`, and names this package among `WithholdingStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const entitiesResting: (entities: Entities) => (documents: readonly Id<string>[]) => readonly Id<string>[] =
  entitiesRestingImpl;
