// The contract of `kernel/record`: the bundle, the one write path, the check gate, edges, state, the cascade, the
// change feed and the audit. Packages that own bundle types declare them, their checks and their edge kinds through the
// items of `kernel/record-declared`, which are passed on here; the record imports none of those packages.
// Every write joins the caller's open transaction with the record's own handle in that scope, so the owner's own
// refusals and writes, the checks, the bundle's new version and its change-feed row commit together or not at all.
//
// What each act is asked and answers, and the codes by which it refuses, are items of `kernel/record-forms`, passed on
// here too. Some of their comments tell how the record behaves: whoever changes such a behavior here changes that comment
// there in the same pull request.
//
// Whether a passage can be cited is said by `kernel/passages`, which stands above: `readPassage`, `NotCitable` and the
// readers that answer them are its items.

import type {
  AnnotationId,
  FrontMatterFinding,
  Id,
  Instant,
  Outcome,
  Sha256Hex,
  TeamSlugMalformed,
} from "@civicsmith/kernel-grammar";
import type { CallContext, Sight } from "@civicsmith/kernel-ops";
import type {
  BaseUnknown,
  Branch,
  BranchUnknown,
  BundleType,
  BundleView,
  BytesProbe,
  CaptureMoved,
  CaptureUnknown,
  CascadeEvent,
  Change,
  ChecksFailed,
  CorrectionUnauthored,
  CreationNotLowest,
  DigestMismatch,
  DocumentMissing,
  DocumentUnreadable,
  ExpungedEntry,
  FeedPosition,
  FieldsUndeclared,
  FileOversize,
  Finding,
  FocusUnknown,
  FocusUnregistered,
  IdHeld,
  IdUnallocated,
  InlineFile,
  KindNotDeclared,
  LargeFile,
  MechanicalOperation,
  NotAccretive,
  PathMalformed,
  Projector,
  ProjectorPlace,
  ProjectsUnreadable,
  RecordHold,
  RecordKernel,
  RecordPackageBound,
  ReleaseEntry,
  ReplayUnsighted,
  RestrictionEntry,
  RestrictionMalformed,
  RestrictionMisplaced,
  RestrictionNotProject,
  RestrictionUnseen,
  Revision,
  StampChanged,
  StateEntry,
  TeamUnreadable,
  TeamUnstated,
  TypeDuplicated,
  TypeNotOwned,
  TypeTaken,
  VersionKey,
} from "@civicsmith/kernel-record-declared";
import type {
  Annotation,
  AnnotationAddressed,
  AnnotationEmpty,
  AnnotationHeld,
  AnnotationUnknown,
  AuditFinding,
  BaseStale,
  BundleUnknown,
  Cascaded,
  CascadePosition,
  CascadeSetOff,
  CascadesUnsighted,
  CascadeUnknown,
  Deleted,
  Deletion,
  DeletionEntry,
  DerivedEdge,
  Diverged,
  Divergence,
  EdgeNotesCut,
  EdgesWithdrawn,
  EditionsStand,
  ExpungingUnauthored,
  FileLarge,
  FilesUndeclared,
  FileUnknown,
  FileWithheld,
  HeldBundle,
  HeldRow,
  HistoryExpunged,
  HistoryExpunging,
  IdUnknown,
  NotFlagged,
  Projected,
  ProjectorPosition,
  Promoted,
  Promotion,
  ReasonMissing,
  ReevaluationFlag,
  Release,
  Released,
  ReleaseNotOwner,
  ReleaseUnrestricted,
  ResponseMissing,
  Restricted,
  Restricting,
  RestrictionCited,
  RestrictionCovers,
  RestrictionHeld,
  RestrictionNotAllowed,
  RetirementCited,
  StateChange,
  TransitionIllegal,
  TransitionUnauthored,
  VersionCut,
  VersionLive,
  VersionReader,
  VersionReaderTaken,
  VersionUnknown,
  VersionView,
  Widened,
  Widening,
} from "@civicsmith/kernel-record-forms";
import type {
  Actor,
  BoundStore,
  Clock,
  EveryScopeDeclaration,
  EveryScopeStores,
  ExpungeGround,
  GroundIncomplete,
  HoldAnswer,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageName,
  Randomness,
  Scope,
  Transaction,
} from "@civicsmith/kernel-store";
import { addressAnnotation as addressAnnotationImpl, annotate as annotateImpl } from "./src/annotations.ts";
import { auditPage as auditPageImpl } from "./src/audit.ts";
import {
  agedFlags as agedFlagsImpl,
  cascade as cascadeImpl,
  flagOn as flagOnImpl,
  recordReevaluation as recordReevaluationImpl,
} from "./src/cascade.ts";
import { cascadesSetOff as cascadesSetOffImpl, replayCascade as replayCascadeImpl } from "./src/cascade-feed.ts";
import { cutEdgeNotes as cutEdgeNotesImpl } from "./src/cut.ts";
import { deleteBundle as deleteBundleImpl } from "./src/deletion.ts";
import {
  expungedAt as expungedAtImpl,
  expungedSeen as expungedSeenImpl,
  expungeHistory as expungeHistoryImpl,
  wholeExpunging as wholeExpungingImpl,
} from "./src/expunge.ts";
import { readFile as readFileImpl, readOwnFile as readOwnFileImpl } from "./src/file-references.ts";
import { focusOf as focusOfImpl } from "./src/focus.ts";
import { bundleHeld as bundleHeldImpl, heldAndVisible as heldAndVisibleImpl } from "./src/held.ts";
import { bindRecordPackage as bindRecordPackageImpl, createRecord as createRecordImpl } from "./src/kernel.ts";
import { kindsOfOwnWork as kindsOfOwnWorkImpl, limitLetsIn as limitLetsInImpl } from "./src/limits.ts";
import { positionRead as positionReadImpl, positionShown as positionShownImpl } from "./src/positions.ts";
import {
  projectedBundle as projectedBundleImpl,
  projectedChanges as projectedChangesImpl,
  projectedVersion as projectedVersionImpl,
} from "./src/projector.ts";
import { purgedBundle as purgedBundleImpl } from "./src/purged.ts";
import { RECORD_READINGS as RECORD_READINGSImpl } from "./src/readings.ts";
import {
  annotationsOf as annotationsOfImpl,
  bundleHistory as bundleHistoryImpl,
  changesAfter as changesAfterImpl,
  dependentsOf as dependentsOfImpl,
  readBundle as readBundleImpl,
  wholeRestriction as wholeRestrictionImpl,
} from "./src/reads.ts";
import { recordRebuild as recordRebuildImpl } from "./src/rebuild.ts";
import { releaseRestriction as releaseRestrictionImpl } from "./src/release.ts";
import {
  bundlesGaveWay as bundlesGaveWayImpl,
  originalsGone as originalsGoneImpl,
  originalsOf as originalsOfImpl,
  replaceOriginal as replaceOriginalImpl,
} from "./src/replace.ts";
import {
  citedOutside as citedOutsideImpl,
  restrictBundles as restrictBundlesImpl,
  seenOutside as seenOutsideImpl,
} from "./src/restrict.ts";
import { changeState as changeStateImpl } from "./src/state.ts";
import { RECORD_PACKAGE as RECORD_PACKAGEImpl } from "./src/tables.ts";
import { openVersionReader as openVersionReaderImpl } from "./src/version-reader.ts";
import { widenRestriction as widenRestrictionImpl } from "./src/widen.ts";
import { withdrawEdges as withdrawEdgesImpl } from "./src/withdraw.ts";
import {
  classifyDivergence as classifyDivergenceImpl,
  INLINE_MAX as INLINE_MAXImpl,
  judge as judgeImpl,
  promote as promoteImpl,
} from "./src/write.ts";

// ---- passed on from `kernel/record-declared` ----

export type {
  AuditCheckSpec,
  AuthoredWriter,
  BaseUnknown,
  Branch,
  BranchUnknown,
  BundleType,
  BundleView,
  BytesProbe,
  CaptureMoved,
  CaptureUnknown,
  CascadeEvent,
  Change,
  ChangeKind,
  CheckId,
  CheckMalformed,
  CheckReader,
  CheckSpec,
  CheckSubject,
  ChecksFailed,
  CheckTaken,
  CorrectionUnauthored,
  CreationNotLowest,
  DateMoved,
  DigestMismatch,
  DocumentMissing,
  DocumentUnreadable,
  Edge,
  EdgeKind,
  EdgeKindMalformed,
  EdgeKindTaken,
  EdgeStatus,
  ErrorSeverity,
  EventWithdrawn,
  EveryProjectReader,
  EveryStamp,
  ExpungedEntry,
  FeedPosition,
  FieldName,
  FieldsUndeclared,
  FileAsked,
  FileOversize,
  FileReference,
  FileReferencesReader,
  FileReferencesRegistered,
  Finding,
  FindingCode,
  FocusMisplaced,
  FocusReader,
  FocusReaderRegistered,
  FocusUnknown,
  FocusUnregistered,
  GatedDeletion,
  HeldFile,
  IdHeld,
  IdUnallocated,
  InlineFile,
  Invariant,
  KindNotDeclared,
  LargeFile,
  MechanicalOperation,
  MechanicalWriter,
  NotAccretive,
  OperationMalformed,
  OperationTaken,
  ParticipantCorrected,
  PassageRef,
  PathMalformed,
  Projector,
  ProjectorPlace,
  ProjectorTaken,
  ProjectReader,
  ProjectReaderRegistered,
  ProjectsUnreadable,
  RecordHold,
  RecordKernel,
  RecordPackageBound,
  ReleaseEntry,
  ReleaseJudge,
  ReleaseJudgeMisplaced,
  ReleaseJudgeRegistered,
  ReplayUnsighted,
  RestrictionEntry,
  RestrictionJudge,
  RestrictionJudgeMisplaced,
  RestrictionJudgeRegistered,
  RestrictionMalformed,
  RestrictionMisplaced,
  RestrictionNotProject,
  RestrictionUnseen,
  Revision,
  RowKindTaken,
  RowResolver,
  SchemasOutOfOrder,
  ScopesEmpty,
  SourceStatus,
  StampChanged,
  StateEntry,
  StateMachine,
  StateMalformed,
  StateName,
  StateUnlisted,
  SubstantiveAnnotation,
  TeamReader,
  TeamReaderRegistered,
  TeamUnreadable,
  TeamUnstated,
  Transition,
  TypeDuplicated,
  TypeNotOwned,
  TypeSchema,
  TypeTaken,
  UpstreamRetraction,
  UseHeld,
  UseReader,
  UseReaderRegistered,
  UseReleased,
  UsesUnreadable,
  VersionKey,
  WarningSeverity,
  Writer,
} from "@civicsmith/kernel-record-declared";
export {
  CITES,
  declareBundleType,
  declareMechanicalOperation,
  onProject,
  openProjector,
  registerAuditCheck,
  registerCheck,
  registerEdgeKind,
  registerEveryProjectReader,
  registerFileReferences,
  registerFocusReader,
  registerProjectReader,
  registerReleaseJudge,
  registerRestrictionJudge,
  registerRowKind,
  registerTeamReader,
  registerUseReader,
} from "@civicsmith/kernel-record-declared";

// ---- passed on from `kernel/record-forms` ----

export type {
  Accreting,
  AddressedAnnotation,
  Annotation,
  AnnotationAddressed,
  AnnotationEmpty,
  AnnotationHeld,
  AnnotationResponse,
  AnnotationState,
  AnnotationUnknown,
  AuditFinding,
  BaseStale,
  BundleChanged,
  BundlePurged,
  BundleUnknown,
  Cascaded,
  CascadePosition,
  CascadeSetOff,
  CascadesUnsighted,
  CascadeUnknown,
  Creation,
  Deleted,
  Deletion,
  DeletionEntry,
  DerivedEdge,
  DisjointDivergence,
  Diverged,
  Divergence,
  EdgeNotesCut,
  EdgesWithdrawn,
  EditionsStand,
  EveryVersion,
  ExpungingUnauthored,
  FileLarge,
  FilesUndeclared,
  FileUnknown,
  FileWithheld,
  GivenFile,
  HeldBundle,
  HeldRow,
  HistoryExpunged,
  HistoryExpunging,
  IdUnknown,
  Migrating,
  NotFlagged,
  OverlappingDivergence,
  PendingAnnotation,
  Projected,
  ProjectorPosition,
  Promoted,
  Promotion,
  ReasonMissing,
  ReevaluationFlag,
  Release,
  Released,
  ReleaseNotOwner,
  ReleaseUnrestricted,
  Replaying,
  ResponseMissing,
  Restricted,
  Restricting,
  RestrictionCited,
  RestrictionCovers,
  RestrictionHeld,
  RestrictionNotAllowed,
  RetirementCited,
  Revising,
  RowsExpunged,
  StateChange,
  TransitionIllegal,
  TransitionUnauthored,
  VersionCut,
  VersionLive,
  VersionRead,
  VersionReader,
  VersionReaderTaken,
  VersionUnknown,
  VersionView,
  Widened,
  Widening,
} from "@civicsmith/kernel-record-forms";

// ---- the record kernel and a package's hold ----

/** Takes the clock every write's instant is read from and the randomness it draws from (only for the key under which
 *  the change feed's positions read under a context are made opaque), and returns a record kernel holding no package
 *  yet, the one kind of edge the record registers itself (`CITES`) and only the record's own checks, which the gate
 *  runs on every write and the audit on every held bundle: ids and front matter readable; state and transitions legal
 *  for the type at the bundle's stamp, each transition with a state-history entry the write adds, giving one sentence
 *  why and naming the write's author and instant; retirement refused while a live edge the record reads cites the
 *  bundle; a binding transition authored by a member; every edge's kind registered and its target resolving to a held
 *  or a preserved retired bundle, a bundle removed by gated deletion resolving only for edges held before, or to a row
 *  its owner's resolver answers held (`registerRowKind`), an edge the version replaced already held being carried and
 *  not judged again, so that a writer who may not see what another cited may still write to the bundle, and so that a
 *  target since purged stops nobody; a project's citations within the bound on its state surface, refused before
 *  anything is written; written files complete, with a refreshed last-updated instant (each write's log entry is the
 *  version the write path adds to history, in the same commit); base coherence; and a mechanical write changing only
 *  its operation's fields. Required edges, being a type's, are checks its owner registers. Every guarantee the store
 *  states about a bundle is enforced here, on the write side, whatever gate the producing surface ran first. Every
 *  registration (packages, the team reader, the project reader, the use reader, the readers of a type's files'
 *  references and of its focus, the judges of a type's restrictions and releases, projectors, the reader of versions,
 *  checks, audit checks, edge kinds, row kinds and mechanical operations) is made at startup: once the record has
 *  served a read or a write, one is a defect and throws. So is a write of any kind under the context of a call made
 *  for a member who is away, which only reads. */
// canon:vvzh0h — A guarantee the store states is enforced by something the store controls
// canon:rbywqt — Where the gate runs
// canon:q7cwva — A promotion's instant is the real time of the write
// canon:aj9ta0 — Every edge's target resolves
// canon:z4nmy2 — A project's citations are bounded by the size of its state surface
// canon:4emk46 — The invariant set: identity, contract, state and references
// canon:9gqj2n — The invariant set: clocks, history, writes, authority and writers
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const createRecord: (clock: Clock, randomness: Randomness) => RecordKernel = createRecordImpl;

/** What the record declares to the store, which the composition root binds with `bindEveryScope`: its name, its one set
 *  of tables (bundles, their versions and texts, edges, annotations, deletions, the change feed and the key its
 *  positions are read under, the cascades set off, the restrictions of team-wide bundles and their releases, and the
 *  ids of the bundles a gated deletion removed and of those a purge cleared), kept in each scope, and no id kind. A
 *  purge clears them all but the key and the ids it cleared, which hold no content: a reader of the feed then keeps its
 *  place, and a projection learns what to drop. A purge of one bundle leaves the cascades it was the source of, and
 *  when an original of it gave way (`originalsOf`), which name it alone, for the scopes still to replay them. The key and the last position given travel with an export, for
 *  administrators only, so that in a copy put back a place kept in a feed is read as it was and no position is given
 *  again; the ids a purge cleared never leave, and a copy put back does not tell what was purged from what was never
 *  held (`purgedBundle`). The handles that binding returns are the ones
 *  `bindRecordPackage` takes. */
// canon:s12nnt — The record keeps one set of bundle tables in each scope
export const RECORD_PACKAGE: EveryScopeDeclaration = RECORD_PACKAGEImpl;

/** What the record's rows name, for an export: a version, its place in its bundle's history, the version it was
 *  written over and its files (an inline one as a text the record holds; a large one as a published file in the
 *  published scope, and elsewhere as a captured one); a text, itself; a live bundle, the version it stands at. Its
 *  other tables name nothing a check follows. A tombstone of its versions accounts for that bundle's history, and one
 *  of a text for that text. The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const RECORD_READINGS: OwnerReadings = RECORD_READINGSImpl;

/** Takes the handles that binding `RECORD_PACKAGE` returned, the reader of every project's id, those ended or hidden
 *  included, and the randomness a feed's new key is drawn from, and returns what the record does over its own tables once a team's copy is put back: in every scope, and in
 *  each project's, the edges are read again from the document of every live bundle, and the bundles a gated deletion
 *  removed are noted again from the deletion record; and where the copy did not carry the key of a feed it holds, the
 *  feed is given a new one, so that it is read and written on, though no place kept in it before reads any longer. The
 *  projects are read as the work begins, from the rows put back. The composition root registers it with the package that
 *  puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:qa6me6 — An edge is written on the object that depends on its target
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const recordRebuild: (
  stores: EveryScopeStores,
  projects: () => readonly Id<string>[],
  randomness: Randomness,
) => OwnerRebuild = recordRebuildImpl;

/** Takes the record kernel, the record's own handle in the owner's scope (from `bindEveryScope`, the one set of bundle
 *  tables, history and change feed kept in that scope), the package's declaration (the same value the store binds,
 *  whose scope its bundles live in) and the bundle types it owns, and returns the package's hold, or refuses. Every
 *  read and write through the hold, and the audit's reading of its bundles, goes through that handle and no other;
 *  every write joins the caller's open transaction with it (`joinTransaction`), so the record writes only its own
 *  tables, in the owner's commit. A hold writes bundles only in its owner's scope. Called once per package by the
 *  composition root, at startup. */
// canon:mxqax7 — No package issues SQL directly; storage is reached only through the store's handle
// canon:s12nnt — The record keeps one set of bundle tables in each scope
// canon:qhey1v — The record's kernel promises a commit and an outbox, not a product-wide transaction
export const bindRecordPackage: <S extends Scope>(
  record: RecordKernel,
  store: BoundStore<S>,
  declaration: PackageDeclaration<S>,
  types: readonly BundleType[],
) => Outcome<
  RecordHold,
  RecordPackageBound | TypeTaken | TypeDuplicated | KindNotDeclared,
  { readonly heldBy?: PackageName }
> = bindRecordPackageImpl;

// ---- what a bundle holds, and the views read from it ----

/** Takes a package's hold, the call's context and a bundle's id, and returns the bundle's state surface as the
 *  context's sight allows it, or refuses. Reads are open to every package; each applies the caller's sight. The bundle
 *  is looked for where the hold is and then in each team-wide scope, as `heldAndVisible` looks; a bundle in another
 *  project's scope is reached only through a hold opened on that project, and a project-scoped hold not opened on one
 *  reaches none. `readFile`, `bundleHistory`, `dependentsOf` and `annotationsOf` reach a bundle as this does. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:s12nnt — The record keeps one set of bundle tables in each scope
export const readBundle: (
  hold: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
) => Outcome<BundleView, BundleUnknown> = readBundleImpl;

/** Takes a package's hold, the call's context, a bundle's id and a path, and returns the inline file's text with its
 *  digest, or refuses. A file is given only where the caller may see what it names (`registerFileReferences`), each
 *  name judged as `heldAndVisible` judges it through the hold given. The bundle's document, `bundle.md`, is its state
 *  surface, which `readBundle` answers to the same callers, and is given as that is. Whether the bundle is released for
 *  use is not judged here: a caller that reads a file as captured content asks `inUse` (`HeldBundle`) first. */
// canon:3sxgpd — The document's own bytes are the record's word on what it is
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const readFile: (
  hold: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
  path: string,
) => Outcome<
  { readonly file: InlineFile; readonly text: string },
  BundleUnknown | FileUnknown | FileLarge | FileWithheld | FilesUndeclared
> = readFileImpl;

/** Takes the hold of the package that owns the bundle's type, the call's context, a bundle's id and a path, and returns
 *  the inline file's text with its digest, whatever the file names, or refuses. For an owner whose answers leave out,
 *  name by name, what the call may not see, and whose revisions carry the whole file forward: it returns what the call
 *  may not see, so the owner never answers its text as it is. It refuses a type whose owner has not said what its files
 *  name (`registerFileReferences`), as `readFile` does. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const readOwnFile: (
  hold: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
  path: string,
) => Outcome<
  { readonly file: InlineFile; readonly text: string },
  BundleUnknown | FileUnknown | FileLarge | TypeNotOwned | FilesUndeclared
> = readOwnFileImpl;

/** A version of a bundle that went as another file took the place of its captured original (`replaceOriginal`), and the
 *  day, `YYYY-MM-DD` by UTC. Its tombstone holds the act, which expunged another bundle: that is told to no reader of
 *  this one, who may have been unable to see the other. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type VersionReplaced = { readonly version: VersionKey; readonly on: string };

/** Takes a package's hold, the call's context, a bundle's id, a position to read after (0 for the newest) and a limit,
 *  and returns, newest first, the bundle's revisions, its state history, its kept branches, its deletion entry (or
 *  `null` while it is live), its releases, each time it was restricted after its creation, what an expunging removed of
 *  its history, each version that went as another file took the original's place (`VersionReplaced`), each version of
 *  which only a note was cut (`cutEdgeNotes`), and the position to read the next page after;
 *  or refuses as `readBundle` does, except that a deleted bundle the context may see is answered, its versions expunged
 *  or not: a restricted bundle's history, after its deletion too, is seen only as the bundle was. A release and a
 *  restriction name only the projects the reader sees. A widening of a restriction is left out for whoever sees none of
 *  the projects it added, and while the bundle stands restricted so is a restriction that would name none: either would
 *  tell of a project that the reader doesn't see. Facts only: why the team has the bundle is answered from what it
 *  holds. */
// canon:w31zh2 — Why the team has something is always answerable from the record's own state
// canon:vts0jw — A deletion needs a reason, preservation and a cascade
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:m3nb22 — A count is a disclosure
export const bundleHistory: (
  hold: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
  after: number,
  limit: number,
) => Outcome<
  {
    readonly revisions: readonly Revision[];
    readonly states: readonly StateEntry[];
    readonly branches: readonly Branch[];
    readonly deletion: DeletionEntry | null;
    readonly releases: readonly ReleaseEntry[];
    readonly restrictions: readonly RestrictionEntry[];
    readonly expunged: readonly ExpungedEntry[];
    readonly replaced: readonly VersionReplaced[];
    readonly cut: readonly VersionCut[];
    readonly next: number;
  },
  BundleUnknown
> = bundleHistoryImpl;

/** Takes a package's hold, the call's context and a bundle's id, and returns every edge whose target it is, from the
 *  bundles the context may see (a restricted dependent as `Creation` says, the sight applied in the statement that
 *  reads them), held where the hold is and in each team-wide scope, as their front matter holds them
 *  now; or refuses as `readBundle` does. A dependent in a project's scope is read only through a hold opened on that
 *  project. */
// canon:qa6me6 — An edge is written on the object that depends on its target
export const dependentsOf: (
  hold: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
) => Outcome<readonly DerivedEdge[], BundleUnknown> = dependentsOfImpl;

/** Takes a package's hold, the call's context and any id, and answers whether it is held and the call's sight may see
 *  it: a bundle looked for where the hold is and then in each team-wide scope, with the sight applied as `readBundle`
 *  applies it, a restriction included; or a row of a registered row kind, through its owner's resolver given the
 *  call's context. Writes nothing. A bundle held in another project's scope is reached only through a hold opened on
 *  that project, and a project-scoped hold not opened on one reaches no bundle, as `onProject` promises; a row is
 *  answered through any hold. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const heldAndVisible: (
  hold: RecordHold,
  ctx: CallContext,
  id: Id<string>,
) => Outcome<HeldBundle | HeldRow, IdUnknown> = heldAndVisibleImpl;

/** Takes a package's hold and an id, and answers whether a bundle of that id is held live, whoever may see it. It
 *  answers `false` alike for one a gated deletion removed, one expunged, one purged, one never held and the id of a
 *  row, and so tells nobody which it was; a copy put back answers each the same. It is looked for where the hold is
 *  and then in each team-wide scope, as `readBundle` looks, so it answers `false` for one in another project's scope
 *  too, and for any through a project-scoped hold not opened on a project. Asked in the caller's open transaction, it
 *  sees what that wrote. Internal: it takes no context and applies no sight, for a package that must know, where no
 *  call asks, whether a document its facts rest on still stands in the record. Whether a call may see the bundle is
 *  `heldAndVisible`'s, and is asked before anything is shown or counted. */
export const bundleHeld: (hold: RecordHold, bundle: Id<string>) => boolean = bundleHeldImpl;

/** Takes a package's hold and an id, and answers whether a purge cleared a bundle of that id. It answers `false` alike
 *  for one held, one deleted and not purged, one expunged, and one never held. It is looked for where the hold is and
 *  then in each team-wide scope, as `readBundle` looks, so it answers `false` for another project's too; through a
 *  project-scoped hold not opened on a project, in the team-wide scopes alone. Internal: it takes no context and
 *  applies no sight, for a package that kept a reference of its own. That package withholds from every member whatever
 *  names a purged bundle, as it does a row about something hidden, whoever could see the bundle before; only a read
 *  with no member behind it marks the reference as purged. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
// canon:0c6kn6 — Purge
export const purgedBundle: (hold: RecordHold, bundle: Id<string>) => boolean = purgedBundleImpl;

/** Takes a package's hold and a bundle's id, and returns every project the bundle's sight is restricted to; or `null`,
 *  alike for one never restricted, one released since, one purged and one not held. A bundle removed is answered as it
 *  stood when it went: one a gated deletion took from the live record, and one whose history an expunging then
 *  removed, the whole of it included. A copy put back answers each the same.
 *
 *  `null` never says that everybody sees the thing. It is the answer for the id of a registered row, whatever its
 *  owner answers of it, and for a bundle recorded under a project, which only who sees the project sees; and one
 *  purged is withheld from every member, which `purgedBundle` tells until a copy is put back. A package that must know
 *  later who could see a thing that is no team-wide bundle keeps that itself.
 *
 *  It is looked for where the hold is and then in each team-wide scope, as `readBundle` looks; through a
 *  project-scoped hold not opened on a project, in the team-wide scopes alone. Internal: it takes no context and
 *  applies no sight, for a package that must judge later who could see a bundle that will be gone by then. What it
 *  names is shown to nobody. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const wholeRestriction: (hold: RecordHold, bundle: Id<string>) => readonly Id<string>[] | null =
  wholeRestrictionImpl;

/** Takes a package's hold, a sight, a bundle's id and projects, and returns whether the sight lets in who holds it where
 *  that bundle is limited to those projects: it holds every project, or one of those, which the caller has joined where
 *  a limit of a bundle of that kind is a confidence (`BundleType.limit`); and the material of none is kept away from it.
 *  It is what every read of the record asks of a limit, for a package that must judge by one it kept of a bundle that
 *  may be gone (`wholeRestriction`). Whether the bundle is held, and limited so, is not asked; an id of a kind that no
 *  bundle type is of is judged as a confidence. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export const limitLetsIn: (
  hold: RecordHold,
  sight: Sight,
  bundle: Id<string>,
  limitedTo: readonly Id<string>[],
) => boolean = limitLetsInImpl;

/** Takes a package's hold, and returns the prefixes of the id kinds of which a limit says whose work a bundle is, and
 *  not to whom it was confided: for a statement that applies the sight to a list of bundles of every kind. A limit of
 *  any other kind is a confidence. One bundle is judged by `limitLetsIn`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const kindsOfOwnWork: (hold: RecordHold) => readonly string[] = kindsOfOwnWorkImpl;

// ---- focus ----

/** Takes a package's hold and a bundle's id, and answers the projects the bundle belongs to, each once, so that a hold
 *  on any of them covers it: the one it is recorded under, or, for a team-wide bundle, those its owner's reader says
 *  (none for a bundle of no project); or refuses. The bundle is looked for where the hold is, then in each team-wide
 *  scope, and last, through a team-wide package's hold, in the scope of every project (`registerEveryProjectReader`):
 *  where those can't be read, it answers `focus_unknown`. A hold opened on a project looks in no other project's scope,
 *  and one not opened on any reaches no bundle, as `onProject` promises. One removed by a gated deletion is answered
 *  too, and one purged is `bundle_unknown`. Internal: it takes no context and applies no sight, so it may name a hidden
 *  project. It has two uses: the litigation hold's check, which is asked by a purge and by an expunging; and the weekly
 *  seal, which lists what a project's members worked on. It is never for what a member is shown. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const focusOf: (
  hold: RecordHold,
  bundle: Id<string>,
) => Outcome<readonly Id<string>[], BundleUnknown | FocusUnknown | FocusUnregistered> = focusOfImpl;

// ---- the one write path ----

/** The most bytes of UTF-8 one file may carry inline: half the platform's limit on one stored value, so a row holding
 *  it stays within the limit. */
export const INLINE_MAX: number = INLINE_MAXImpl;

/** Takes a package's hold, the caller's open transaction on that package's own handle, which the record joins with its
 *  own, the call's context and a write; runs every applicable check over what the write would leave; and, in that
 *  transaction, writes the bundle's new version, keeps the version it replaces in history, refreshes its last-updated
 *  instant, adds its log entry and its change-feed row, and returns what landed. The record computes what it can: the
 *  instant from its clock, each inline file's digest and size, the id at a creation, and the author and the author's
 *  class from the context. A revision over a base that no longer matches is kept as a branch and answers `Diverged`. A
 *  refusal writes nothing, and the caller's transaction, rolled back, leaves nothing either: no half-landed write and
 *  no spent id. The record's own checks run here on every write, mechanical or authored; a mechanical writer's own gate
 *  does not replace them. They read the record as the context's sight allows. A revision entering a retired state
 *  flags, in its commit, each live citer held where the hold is that the caller may not see, as `changeState` does. */
// canon:vnmq1y — Every change to a bundle goes through one write path
// canon:vvzh0h — A guarantee the store states is enforced by something the store controls
// canon:rbywqt — Where the gate runs
// canon:xvg0vd — The store's recorded producing team governs
// canon:5dx1qg — A promotion lands whole or not at all
// canon:qntnsa — Written files are complete documents, never diffs
// canon:q7cwva — A promotion's instant is the real time of the write
// canon:3w8gyg — A write commits in the scope that owns the record, with an outbox row saying what changed
// canon:ca16ch — The credential that delivers an act decides when the record changes
export const promote: (
  hold: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  write: Promotion,
) => Outcome<
  Promoted | Diverged,
  | BundleUnknown
  | TypeNotOwned
  | DocumentMissing
  | DocumentUnreadable
  | DigestMismatch
  | PathMalformed
  | FileOversize
  | BaseUnknown
  | BranchUnknown
  | CaptureUnknown
  | CaptureMoved
  | NotAccretive
  | FieldsUndeclared
  | CreationNotLowest
  | CorrectionUnauthored
  | StampChanged
  | IdUnallocated
  | IdHeld
  | TeamUnreadable
  | TeamUnstated
  | TeamSlugMalformed
  | RestrictionMalformed
  | RestrictionMisplaced
  | RestrictionUnseen
  | RestrictionNotProject
  | ProjectsUnreadable
  | ReplayUnsighted
  | ChecksFailed,
  {
    readonly findings?: readonly Finding[];
    readonly frontMatter?: readonly FrontMatterFinding[];
    readonly paths?: readonly string[];
    readonly fields?: readonly string[];
    readonly storeCode?: string;
  }
> = promoteImpl;

/** Takes a package's hold, the call's context and a write, and returns every finding the gate would give, having
 *  written nothing. A mechanical writer gates its own writes, and ratification judges a case document, through the
 *  same checks as `promote`, which read the record as the context's sight allows. A restriction, and a replay, are
 *  refused here as `promote` refuses them, being nothing only a landing write is refused for. */
// canon:rbywqt — Where the gate runs
// canon:2psv4g — There is one check codebase
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const judge: (
  hold: RecordHold,
  ctx: CallContext,
  write: Promotion,
) => Outcome<
  readonly Finding[],
  | BundleUnknown
  | TypeNotOwned
  | DocumentMissing
  | DocumentUnreadable
  | StampChanged
  | RestrictionMalformed
  | RestrictionMisplaced
  | RestrictionUnseen
  | RestrictionNotProject
  | ProjectsUnreadable
  | ReplayUnsighted
> = judgeImpl;

/** Takes a package's hold, the call's context, a bundle's id and one of its kept branches, and returns how the branch
 *  diverged from the live version, or refuses. The one classifier: the gate, `promote` and every promoter that
 *  classifies call this item and carry none of their own. */
// canon:ytjr6q — The divergence classifier has one implementation
export const classifyDivergence: (
  hold: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
  branch: VersionKey,
) => Outcome<Divergence, BundleUnknown | BranchUnknown> = classifyDivergenceImpl;

// ---- state ----

/** Takes a package's hold, the caller's open transaction on its own handle, which the record joins with its own, the
 *  call's context and a state change, and writes it through the one write path: the current and prior state, and a
 *  state-history entry whose instant, author and states the record fills in. Returns what landed, or refuses. A binding
 *  transition is fired only by a member's own authored act. A state change over a stale base is refused, never kept as
 *  a branch. A retirement flags the live citers the caller may not see (`RetirementCited`). */
// canon:c9dcdt — State and its transitions are legal for the type
// canon:mht3h3 — State history is append-only, each entry with its reason
// canon:wa7b0w — Lifecycle state lives in front matter only
export const changeState: (
  hold: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  change: StateChange,
) => Outcome<
  Promoted,
  | BundleUnknown
  | TypeNotOwned
  | TransitionIllegal
  | TransitionUnauthored
  | ReasonMissing
  | RetirementCited
  | BaseStale
  | ChecksFailed,
  { readonly citedBy?: readonly Id<string>[]; readonly findings?: readonly Finding[]; readonly live?: VersionKey }
> = changeStateImpl;

// ---- gated deletion ----

/** Takes a package's hold, the caller's open transaction on its own handle, which the record joins with its own, the
 *  call's context and a deletion, and, as an authored act in that transaction, adds the reason to the record's
 *  append-only deletion record, removes the bundle from the live record while every version it had stays in its
 *  history, and runs the cascade with the cause `gated_deletion` over every bundle held where the hold is that refers
 *  to it, by an edge of any kind, citations included; a dependent held in another team-wide scope or in a project's,
 *  which this commit cannot flag, is named in `unreached` where the caller may see it, and is flagged by the replay of
 *  the feed of cascades there (`replayCascade`). Returns what landed, or refuses; a refusal writes nothing. The
 *  deleted bundle's id is never allocated again. Who may make a gated deletion is not promised here: each owner admits
 *  the act by its own op.
 *
 *  A team-wide bundle restricted to projects is deleted as any other, by a caller who sees it, and its restriction
 *  then stands for good, since only a live bundle is released or restricted. Its history, the deletion with its reason
 *  included, and its changes in the feed are seen as the bundle was, by nobody else; `wholeRestriction` and `focusOf`
 *  still answer for it; and its owner may expunge its history (`expungeHistory`), after which all of this still holds. */
// canon:y4j8sg — Gated deletion
// canon:vts0jw — A deletion needs a reason, preservation and a cascade
// canon:tnxf4b — The removal of cited material is never silent
export const deleteBundle: (
  hold: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  deletion: Deletion,
) => Outcome<Deleted, BundleUnknown | TypeNotOwned | ReasonMissing | BaseStale, { readonly live?: VersionKey }> =
  deleteBundleImpl;

// ---- expunging a bundle's history ----

/** Takes a package's hold, the caller's open transaction on its own handle, which the record joins with its own, the
 *  call's context and an expunging, and removes, in that transaction, those versions of the bundle from its history
 *  with every text no version left holds, leaving a tombstone for each removal; or refuses, and writes nothing. Asked
 *  for every version, it removes the bundle's annotations and their answers too. What names the bundle and holds none
 *  of its content stays: its deletion entry with the reason given for it, its restriction and release, which still say
 *  who sees its history, and its rows of the feeds. An annotation made on a live bundle is not of one version and is
 *  not removed with one. The caller's own op admits the act and asks the litigation hold of the bundle, inside whose
 *  answer it opens the transaction; an answer asked of another bundle is a defect and throws. Under a hold, or where it
 *  cannot be told whether one stands, the confidential ground is refused; the other three proceed, and each tombstone
 *  says what was answered, from which the package that keeps the holds tells those owed word of it (`kernel/store`'s
 *  `expunge`): neither this nor the caller's op does. What
 *  other packages hold of the bundle each expunges itself, in the same transaction where it is in the same scope. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const expungeHistory: (
  hold: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  expunging: HistoryExpunging,
) => Outcome<
  HistoryExpunged,
  | BundleUnknown
  | TypeNotOwned
  | ExpungingUnauthored
  | EditionsStand
  | GroundIncomplete
  | HoldInPlace
  | HoldUnknown
  | VersionUnknown
  | VersionLive,
  { readonly version?: VersionKey }
> = expungeHistoryImpl;

/** Takes a package's hold and a bundle's id, and returns the act that expunged the whole of its history, one purged since
 *  included, in a copy put back too; or `null`, where none did. It is looked for where the hold is and then in each
 *  team-wide scope. Internal: it takes no context and applies no sight, for a package that removes what it read out of
 *  the bundle by the same act. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const wholeExpunging: (hold: RecordHold, bundle: Id<string>) => ExpungedEntry | null = wholeExpungingImpl;

/** Takes a package's hold and a bundle's id, and answers when the bundle went that is expunged whole: the instant of its
 *  deletion, once no version of it is left. `null` for one held, one deleted whose history is kept, one of which some
 *  versions alone were expunged, one purged, whether after it was expunged or not, and one never held; and in a copy put
 *  back each the same. It is looked for where the hold is and then in each team-wide scope. Internal: it takes no
 *  context and applies no sight; whether a call may be told is `expungedSeen`'s. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const expungedAt: (hold: RecordHold, bundle: Id<string>) => Instant | null = expungedAtImpl;
/** The same, only where the call could see the bundle as it went, judged as `heldAndVisible` judges one held, by the
 *  projects it was limited to then and the call's sight now; to any other call `null`, as for one never held. The ground
 *  plays no part: whoever could see the bundle could see what was read in it, and to anybody else the answer would tell
 *  of one they were never shown. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const expungedSeen: (hold: RecordHold, ctx: CallContext, bundle: Id<string>) => Instant | null =
  expungedSeenImpl;

/** Another file to put in the place of a live bundle's captured original, since a passage of a bundle expunged stood in
 *  it: the bundle; the one expunged, whose act this one follows; the file; the mechanical operation the write is; and
 *  what the litigation hold's check answered of the bundle written (`kernel/store`'s `askHold`). */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export type OriginalReplacing = {
  readonly bundle: Id<string>;
  readonly follows: Id<string>;
  readonly file: LargeFile;
  readonly operation: MechanicalOperation;
  readonly hold: HoldAnswer;
};

/** The file stands in the original's place, in the version named, the only one of the bundle that is left. */
export type OriginalReplaced = {
  readonly landed: "original_replaced";
  readonly bundle: Id<string>;
  readonly version: VersionKey;
};

/** Takes a package's hold, the caller's open transaction on its own handle, which the record joins with its own, the
 *  call's context and a replacing, and writes the live bundle anew with the file in the place of its captured original,
 *  all else as it was, and its id too; and removes every version before that one, kept branches included, with the
 *  texts only they held, each removal leaving its tombstone; or refuses, and writes nothing. The ground and the member
 *  are those of the act that expunged the whole history of the bundle named by `follows`, as `wholeExpunging` tells
 *  them, so that no machine names a member: while there is none, or in a call that is neither the interface's nor the
 *  scheduler's, it is `expunging_unauthored`. The write itself is mechanical, made by the caller, and the feed tells it
 *  as a revision. Under a hold, or where it can't be told whether one stands, the confidential ground is refused; the
 *  other three proceed, and each tombstone says what was answered. The bundle's history tells which versions went and
 *  the day, and neither the ground nor the member, which are another bundle's (`VersionReplaced`).
 *
 *  It is for the package that owns the bundle's type, in an act of its own that it has judged, and that sees to the
 *  bytes, both the new and the old. This sets off no cascade: that package sets one off from the bundle itself, with the
 *  cause `source_status` (`cascade`), in the same transaction, since by that alone the packages of other scopes learn to
 *  look (`originalsOf`). A bundle with no captured
 *  original is `capture_unknown`. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const replaceOriginal: (
  hold: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  replacing: OriginalReplacing,
) => Outcome<
  OriginalReplaced,
  | BundleUnknown
  | TypeNotOwned
  | ExpungingUnauthored
  | EditionsStand
  | CaptureUnknown
  | ChecksFailed
  | HoldInPlace
  | HoldUnknown,
  { readonly findings?: readonly Finding[] }
> = replaceOriginalImpl;

/** The digest of a bundle's captured original as it stands now, `null` where the bundle isn't live or states none; and
 *  each time an original of it gave way to another file (`replaceOriginal`), oldest first: when, and the ground and the
 *  member of the act it followed. No two are given the same instant: one in the millisecond of the last, or before it by
 *  the clock, is given the next. */
export type OriginalsOf = {
  readonly now: Sha256Hex | null;
  readonly gone: readonly { readonly at: Instant; readonly ground: ExpungeGround; readonly by: Actor }[];
};

/** Takes a package's hold and a bundle's id, and answers which original it holds and when each before it gave way. What
 *  was made of the bundle's file at or before one of those instants was made of a file that is gone. It answers the
 *  same once the bundle was deleted, expunged or, alone, purged, and in a copy put back; a purge of the whole store
 *  takes it. It is looked for where the hold is and then in each team-wide scope. Internal: it takes no context and
 *  applies no sight, and the act is another bundle's, so it is told to no reader. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const originalsOf: (hold: RecordHold, bundle: Id<string>) => OriginalsOf = originalsOfImpl;
/** `gone` of `originalsOf` alone, for whoever asks nothing of the original held now. Internal, as that is. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const originalsGone: (hold: RecordHold, bundle: Id<string>) => OriginalsOf["gone"] = originalsGoneImpl;
/** Takes a package's hold and the call's context, and answers the bundles of which an original ever gave way, those
 *  that `originalsOf` tells it of, and those expunged whole (`expungedAt`): none till a team first expunges something.
 *  Whoever would look through what it holds for something read in a file or a bundle that is gone asks this first, and
 *  looks only at what rests on one of these. It is read from storage once for each call, and again once another goes.
 *  One purged since is among them where an original of it gave way. Internal: it applies no sight, and names bundles that
 *  the call may not see, so nothing in an answer tells what is in it, how many, or in what order. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const bundlesGaveWay: (hold: RecordHold, ctx: CallContext) => ReadonlySet<Id<string>> = bundlesGaveWayImpl;

// ---- annotations ----

/** Takes a package's hold, the caller's open transaction on its own handle, which the record joins with its own, the
 *  call's context, the bundle annotated and the annotation's text, and adds the annotation, pending, to the
 *  append-only annotations its target holds: its id composed from the target, the record's instant and the context's
 *  author. The add is accretive: the target gets no new version and its state surface is not promoted. Returns the
 *  annotation, or refuses. */
// canon:td726h — An annotation's states
// canon:frq7dw — Writing an annotation does not promote its target
// canon:ddrzt8 — An annotation is never edited or deleted
export const annotate: (
  hold: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  target: Id<string>,
  text: string,
) => Outcome<Annotation, BundleUnknown | TypeNotOwned | AnnotationEmpty | AnnotationHeld> = annotateImpl;

/** Takes a package's hold, the caller's open transaction on its own handle, which the record joins with its own, the
 *  call's context, a pending annotation, the response and whether the change it answers with is substantive, and adds
 *  the addressing, with the record's instant and the context's author, beside the annotation, which is itself never
 *  changed. The annotation is addressed from then on. A substantive answer runs the cascade with the cause
 *  `substantive_annotation` over the annotated bundle's dependents in the same transaction. Returns the annotation as
 *  addressed and the bundles flagged, or refuses. */
// canon:jzbc4v — Addressing an annotation records the response, when and by whom
// canon:td726h — An annotation's states
// canon:aef3q8 — What sets off a cascade
export const addressAnnotation: (
  hold: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  annotation: AnnotationId,
  response: string,
  substantive: boolean,
) => Outcome<
  { readonly annotation: Annotation; readonly flagged: readonly Id<string>[] },
  AnnotationUnknown | TypeNotOwned | AnnotationAddressed | ResponseMissing
> = addressAnnotationImpl;

/** Takes a package's hold, the call's context and a bundle's id, and returns the annotations it holds, oldest first,
 *  each with its state and response; or refuses as `readBundle` does. */
// canon:td726h — An annotation's states
export const annotationsOf: (
  hold: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
) => Outcome<readonly Annotation[], BundleUnknown> = annotationsOfImpl;

// ---- withdrawing edges a machine made ----

/** Takes a package's hold, the caller's open transaction on its own handle, which the record joins with its own, the
 *  call's context and what to withdraw, and takes the edges of that kind to that bundle out of every other bundle of the
 *  package's types held where the hold is, whether or not the caller sees it; so that a link the system wrote keeps
 *  nobody from limiting or retiring what it leads to. Each bundle gets a new version by the operation, in the name of
 *  the call's caller, as any mechanical write does; its history keeps the earlier ones, the edge in them.
 *
 *  Refused is only a bundle the edges lead to that the caller may not see, or of a type not the package's. Nothing else
 *  is told, not even whether there was an edge. An edge stays, untold, that an authored write made or altered, a
 *  member's own among them, though one a machine made beside it goes; that is severed already, one written anew in a
 *  severed one's place being its own writer's; for which an expunging took what would tell who made it; or whose
 *  bundle would fail the gate without it, the checks reading the record here in no sight. What an edge left stops then
 *  (`RestrictionCited`, `RetirementCited`) is refused as ever.
 *
 *  Internal: for the package that owns the bundles' type, in an act of its own that it has judged. The kind may be one
 *  that another package registered and handed to it; no op's caller names it. `CITES`, a kind nobody registered, and an
 *  operation that isn't the package's or lacks the field are defects and throw. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:gse9ge — Retirement is refused while a live edge cites the item
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:ja743p — A mechanical write changes only its operation's declared fields
export const withdrawEdges: (
  hold: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  withdrawn: EdgesWithdrawn,
) => Outcome<true, BundleUnknown | TypeNotOwned> = withdrawEdgesImpl;

// ---- cutting the notes of edges ----

/** Takes a package's hold, the caller's open transaction on its own handle, which the record joins with its own, the
 *  context of a member's own call and what to cut, and puts the shorter note in the place of the longer on every edge of
 *  that kind from the bundle or to it, severed ones too: in every bundle of the package's types held where the hold is,
 *  or deleted from there, whether or not the caller sees it or the bundle named, and in every version still held, a kept branch included.
 *  Returns `true` whatever it reached, an edge or none; or refuses, and writes nothing.
 *
 *  Each version so cut keeps all but the note, and with it its document's digest and size: its key, its place, its base,
 *  who wrote it and how, its instant and its stamp. No version is made and no change is told in the feed, so a match
 *  stays whose it was, and `withdrawEdges` withdraws what it did before. The longer texts go from the store, and no
 *  tombstone names their digests. Each version cut leaves a tombstone on the confidential ground in the caller's name,
 *  by which a projector is told to read it again (`RowsExpunged`), which the bundle's history tells apart from a removal
 *  (`VersionCut`), and which accounts for no gap in that history (`RECORD_READINGS`).
 *
 *  The version's key being the same, no write can tell that its base was read before the cut: one composed then brings
 *  the longer note back, and lands as any other. So the package composes a write to such a bundle from what is held in
 *  the write's own transaction, or cuts again after one that wasn't.
 *
 *  Refused is a bundle that isn't held, or of a type not the package's, one deleted being named as one held; a
 *  call that is no member's own; any cut in the published scope, whose editions stand with the notes they have; and a
 *  hold that stands, or can't be told, which is judged before any edge is looked for. No check of the gate runs.
 *
 *  Internal: for the package that owns the bundles' type, in an act of its own that it has judged. The kind may be one
 *  that another package registered and handed to it. `CITES`, a kind nobody registered, an answer asked of one bundle,
 *  and a note answered that isn't shorter, or that front matter can't carry on its one line, are defects and throw. It
 *  reads the document of every version held where the hold is, so it is for a rare act. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const cutEdgeNotes: (
  hold: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  cut: EdgeNotesCut,
) => Outcome<true, BundleUnknown | TypeNotOwned | ExpungingUnauthored | EditionsStand | HoldInPlace | HoldUnknown> =
  cutEdgeNotesImpl;

// ---- restricting what is held ----

/** Takes a package's hold, the caller's open transaction on its own handle, which the record joins with its own, the
 *  call's context and a restriction, and restricts every bundle named, or none: from its commit each is seen as
 *  `Creation` says of a restricted bundle, its history and its earlier changes included, until it is released. Each is
 *  recorded with the caller, the instant and the reason, readable in the bundle's history, and reported as a change in
 *  the feed, by which what was made of it elsewhere learns that fewer may see it. Returns the entries, or refuses: a
 *  bundle the caller may not see as `bundle_unknown`. To name no bundle, or to restrict through the hold of a
 *  project-scoped package, is a defect and throws. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const restrictBundles: (
  hold: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  restricting: Restricting,
) => Outcome<
  Restricted,
  | BundleUnknown
  | TypeNotOwned
  | ReasonMissing
  | RestrictionMalformed
  | RestrictionUnseen
  | RestrictionNotProject
  | ProjectsUnreadable
  | RestrictionHeld
  | RestrictionNotAllowed
  | RestrictionCited,
  { readonly citedBy?: readonly Id<string>[] }
> = restrictBundlesImpl;

// ---- releasing a restriction ----

/** Takes a package's hold, the caller's open transaction on its own handle, which the record joins with its own, the
 *  call's context and a release, and releases a live restricted bundle to the team: from its commit it is seen as every
 *  team-wide bundle of its scope is, its earlier changes included. The release is recorded with the project the caller
 *  owns, where that is what let them, the caller, the instant and the reason, readable in the bundle's history, and
 *  reported as a change in the feed. Returns the entry, or refuses: a bundle the caller may not see
 *  as `bundle_unknown`. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const releaseRestriction: (
  hold: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  release: Release,
) => Outcome<
  Released,
  BundleUnknown | TypeNotOwned | ReasonMissing | ReleaseUnrestricted | ReleaseNotOwner | ProjectsUnreadable
> = releaseRestrictionImpl;

// ---- widening a restriction ----

/** Takes a package's hold, the caller's open transaction on its own handle, which the record joins with its own, the
 *  call's context and a widening, and adds the projects named to those a live restricted bundle is restricted to: from
 *  its commit whoever sees one of them sees the bundle as those of the first projects do, its history and its earlier
 *  changes included, and it is kept from AI where any of them keeps its material away. It never takes a project away
 *  and is never undone. A litigation hold on a project added covers the bundle from then on (`FocusReader`). The
 *  widening is recorded with the caller, the instant and the reason, and reported as a change in the feed.
 *
 *  Returns the entry, or refuses: a bundle the caller may not see as `bundle_unknown`. The caller must have judged
 *  before whether it may name each project: the record doesn't know which projects a member may learn of, and refuses
 *  only an id that is no project. A `follows` of no bundle is a defect and throws. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const widenRestriction: (
  hold: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  widening: Widening,
) => Outcome<
  Widened,
  | BundleUnknown
  | TypeNotOwned
  | ReasonMissing
  | RestrictionMalformed
  | RestrictionNotProject
  | ProjectsUnreadable
  | ReleaseUnrestricted
  | ReleaseNotOwner
  | RestrictionCovers
> = widenRestrictionImpl;

// ---- the cascade ----

/** Takes a package's hold, the caller's open transaction on its own handle, which the record joins with its own, the
 *  call's context and an event, and sets the re-evaluation flag, with its instant and the event, on every bundle held
 *  where the hold is with a live or severed edge to the source, one hop and no further, a restricted bundle the caller
 *  may not see included; returns what it reached (`Cascaded`), or refuses. The source is a bundle that the caller may
 *  see, held where the hold is or in a team-wide scope, as a published edition withdrawn is to a question that cites
 *  it; a row of a row kind another package registered that its owner's resolver answers held and seen under the call's
 *  context; or any row of a kind the hold's own package registered, which its owner names whether or not the call sees
 *  it, since an act on what the caller sees, or a purge, can leave a moved row seen through nothing the caller sees.
 *  Otherwise it refuses and nothing is flagged; so it does, whatever the source, through a hold opened on a project the
 *  caller does not see. Set off in a team-wide scope, it is kept in that scope's feed of cascades in the same commit,
 *  wherever its source is held and whether or not anything was flagged. Which cause fits which source is the caller's to
 *  say: the record judges none.
 *
 *  Each call is a new event, which the record cannot tell from one set off before: a bundle re-evaluated since is
 *  flagged again, one still flagged keeps its flag, gains the event (`ReevaluationFlag`'s `later`) and is answered as
 *  flagged, and the feed holds both. So an event is set off once, in one scope. One that some scope's feed holds already
 *  is replayed elsewhere (`replayCascade`), never set off there again; one no feed holds, as when the source's owner
 *  sets off none, is set off by the package that learns of it, in the transaction that marks it done, so that a run
 *  repeated does not set it off twice. */
// canon:cqpe2q — A cascade flags every direct dependent
// canon:byg757 — A cascade goes one hop
// canon:75741y — Severing an edge discharges support, never connection
// canon:tnxf4b — The removal of cited material is never silent
// canon:b6n2zv — Distributed copies are immutable
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
export const cascade: (
  hold: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  event: CascadeEvent,
) => Outcome<Cascaded, BundleUnknown> = cascadeImpl;

/** Takes a package's hold, the call's context, a team-wide scope, a position to read after (`null` for the start) and a
 *  limit, and returns the cascades set off in that scope, in the order they committed, with the position to read the
 *  next page after (the one given, when none is returned); or refuses. Every cascade is there, whether or not it
 *  flagged anything: one set off by `cascade`, by a gated deletion, by an annotation's substantive answer, and by a
 *  retirement, whose cause is `source_status`. The packages that own what other scopes hold read it from the scheduler,
 *  each keeping its own position, and replay each one there (`replayCascade`). A cascade set off in a project's scope
 *  is in no feed: nothing held elsewhere cites into one. */
// canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
// canon:3w8gyg — A write commits in the scope that owns the record, with an outbox row saying what changed
// canon:tnxf4b — The removal of cited material is never silent
export const cascadesSetOff: (
  hold: RecordHold,
  ctx: CallContext,
  scope: Exclude<Scope, "project">,
  after: CascadePosition | null,
  limit: number,
) => Outcome<
  { readonly cascades: readonly CascadeSetOff[]; readonly next: CascadePosition | null },
  CascadesUnsighted
> = cascadesSetOffImpl;

/** Takes a package's hold, the caller's open transaction on its own handle, which the record joins with its own, the
 *  call's context and a cascade another scope's feed gave, and flags every bundle held where the hold is with a live or
 *  severed edge to its source, one hop and no further, as `cascade` would; returns the bundles flagged, or refuses. The
 *  source, which the feed vouches for, need not be held any longer. A bundle this cascade already flagged is not
 *  flagged again, re-evaluated since or not, so a replay repeated changes nothing; nor is one that did not cite the
 *  source when the cascade was set off, created since or revised since to cite it. Where the version it had then was
 *  expunged, what it cited cannot be told, and it is flagged. Replayed where it was set off it flags nothing, and a
 *  replay is itself in no feed. */
// canon:cqpe2q — A cascade flags every direct dependent
// canon:byg757 — A cascade goes one hop
// canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
// canon:tnxf4b — The removal of cited material is never silent
export const replayCascade: (
  hold: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  cascade: CascadeSetOff,
) => Outcome<{ readonly flagged: readonly Id<string>[] }, CascadesUnsighted | CascadeUnknown> = replayCascadeImpl;

/** Takes a package's hold, the caller's open transaction on its own handle, which the record joins with its own, the
 *  call's context, a flagged bundle, the version it starts from and the re-evaluation's note, and records the
 *  re-evaluation, which alone clears the flag; returns what landed, or refuses. Whether anything is re-run by itself,
 *  and how far, is not promised. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export const recordReevaluation: (
  hold: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  bundle: Id<string>,
  base: VersionKey,
  note: string,
) => Outcome<
  Promoted,
  BundleUnknown | TypeNotOwned | NotFlagged | ReasonMissing | BaseStale | ChecksFailed,
  { readonly live?: VersionKey; readonly findings?: readonly Finding[] }
> = recordReevaluationImpl;

/** Takes a package's hold, the call's context, an age in milliseconds, a position to read after (0 for the start) and
 *  a limit, and returns the flags the context may see that are older than the age (a restricted bundle's as `Creation`
 *  says), with the position to read the next page after. The sight is applied in the statement
 *  that reads the page, so its positions count only flags the context may see. Each is a finding to surface. */
// canon:92rbqw — A flag older than the policy age is a surfaced finding
export const agedFlags: (
  hold: RecordHold,
  ctx: CallContext,
  ageMilliseconds: number,
  after: number,
  limit: number,
) => { readonly flags: readonly ReevaluationFlag[]; readonly next: number } = agedFlagsImpl;

/** Takes a package's hold, the call's context and a bundle's id, and returns the bundle's re-evaluation flag, `null`
 *  where it carries none; or refuses as `readBundle` does. */
// canon:cqpe2q — A cascade flags every direct dependent
export const flagOn: (
  hold: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
) => Outcome<ReevaluationFlag | null, BundleUnknown> = flagOnImpl;

// ---- the change feed ----

/** Takes a package's hold, a position to read after (`null` for the start), a limit and the call's context, and
 *  returns the changes in the hold's scope the context may see, in the order they committed, with the position to read
 *  the next page after (the one given, when none is returned). The sight is applied in the statement that reads the
 *  page, so a page is filled with changes the context may see, and its positions, opaque, tell nothing of the changes
 *  it may not see; each change names only the projects of a restriction the context sees, and the widening of one is
 *  shown only to a context that sees a project it added. A bundle released since is
 *  seen with its earlier changes. A reader keeps its own position. */
// canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const changesAfter: (
  hold: RecordHold,
  after: FeedPosition | null,
  limit: number,
  ctx: CallContext,
) => { readonly changes: readonly Change[]; readonly next: FeedPosition | null } = changesAfterImpl;

/** Takes a package's hold and a row's order in one of that package's own lists (a whole number from 0; any other is a
 *  defect and throws), and returns the position a reader is shown for it, which tells neither the order nor how many
 *  rows lie between it and another; `null` until the hold's scope has recorded its first change, before which the
 *  package has no bundle for a row to be about. Made under a key the scope keeps, and each package's own: the same
 *  order gives the same position at every call, and another in another package. It is for a list whose rows some reader
 *  may not see. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:m3nb22 — A count is a disclosure
export const positionShown: (hold: RecordHold, order: number) => number | null = positionShownImpl;

/** Takes a package's hold and a position `positionShown` gave that package in the hold's scope, and returns the row's
 *  order, or `null` for a number that is no position. A number made up reads as an order no row need have. */
// canon:dcw5xt — An id carries no count and is never issued again
export const positionRead: (hold: RecordHold, position: number) => number | null = positionReadImpl;

// ---- the projector ----

/** Takes a projector, a place, a position to read after (`null` for the start) and a limit, and returns what happened
 *  there since: purges and expungings first, so that nothing removed waits behind a long feed, then changes in the
 *  order they committed; with the position to read the next page after. A purged bundle's changes are never given after
 *  its purge. Internal: it returns what a caller may not see, for a consumer that applies sight itself to all it
 *  answers; never for what a member is shown. No other read gives a feed whole: a package that follows one scope's
 *  changes reads `changesAfter` under its call's context, the scheduler's seeing every project. */
// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
// canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const projectedChanges: (
  projector: Projector,
  place: ProjectorPlace,
  after: ProjectorPosition | null,
  limit: number,
) => { readonly happened: readonly Projected[]; readonly next: ProjectorPosition | null } = projectedChangesImpl;

/** Takes a projector, a place and a bundle's id, and returns the live bundle's state surface as held there, its whole
 *  restriction included, or refuses. Internal, as `projectedChanges` is. It gives no file's text: what a file names has
 *  a sight of its own (`readFile`), and whether a document is released for use is asked of its owner. */
// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const projectedBundle: (
  projector: Projector,
  place: ProjectorPlace,
  bundle: Id<string>,
) => Outcome<BundleView, BundleUnknown> = projectedBundleImpl;

/** Takes a projector, a place, a bundle's id and one of its versions, such as a change names (`Change.version`), and
 *  returns the bundle as that version held it, or refuses. A bundle a gated deletion removed since is answered too,
 *  since its history is kept; a version an expunging removed, or whose document it did, is unknown. Internal, as
 *  `projectedChanges` is, and it gives no file's text, as `projectedBundle` does not. */
// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const projectedVersion: (
  projector: Projector,
  place: ProjectorPlace,
  bundle: Id<string>,
  version: VersionKey,
) => Outcome<VersionView, BundleUnknown | VersionUnknown> = projectedVersionImpl;

// ---- the audit ----

/** Takes the record kernel, the call's context, the bytes probe, the projects whose scopes it reads, a position to read
 *  after (0 for the start) and a limit, and runs, over that page of held bundles the context may see (read through the
 *  handles each package's hold was bound with: every team-wide scope, then the scope of each project given that the
 *  context sees, in the order given), every gate check and every audit check that applies to each, reading the record
 *  as the context's sight allows; returns what they found, with the position to read the next page after, or `null`
 *  when no bundle is left. The sight is applied in the statements that count and read the page. Writes nothing. Its
 *  findings are what members are shown as Noticed items; where they are kept is not promised here. The scheduler's
 *  context, which sees every project, audits the whole record. */
// canon:cne6jn — What the audit finds on the record reaches members as a Noticed item
// canon:ftnt87 — A large file's bytes are not checked for existence at the write
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export const auditPage: (
  record: RecordKernel,
  ctx: CallContext,
  probe: BytesProbe,
  projects: readonly Id<string>[],
  after: number,
  limit: number,
) => Promise<{ readonly findings: readonly AuditFinding[]; readonly next: number | null }> = auditPageImpl;

// ---- what `kernel/passages` asks of the record ----

/** Takes the record kernel and returns the reader of versions; it is given once, at startup. `kernel/passages` takes
 *  it as its passage reader is registered, and shows a version to that reader alone. It gives a file's text whatever
 *  the file names, where `readFile` would withhold it (`FileWithheld`), and whether or not the document is in use: so
 *  no other package has it, and no text it gives is answered to a caller. */
// canon:vvzh0h — A guarantee the store states is enforced by something the store controls
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const openVersionReader: (record: RecordKernel) => Outcome<VersionReader, VersionReaderTaken> =
  openVersionReaderImpl;

/** Takes a package's hold, a bundle's id and projects, and answers whether the bundle's own sight lets somebody see it
 *  who sees none of those projects: `false` for one restricted to none but them, and for one recorded in the scope of
 *  one of them; `true` for any other, one not held included. It is the one judge of it, for `citedOutside` too.
 *  Internal: it takes no context and applies no sight, and what it answers is told to no caller as it is. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const seenOutside: (hold: RecordHold, bundle: Id<string>, within: readonly Id<string>[]) => boolean =
  seenOutsideImpl;

/** Takes a package's hold, ids, and a restriction asked for, and returns each bundle that cites one of the ids from
 *  outside it, once, in the order of their ids: by an edge that is not severed, and as one that is none of the bundles
 *  to be restricted and is seen by somebody who sees none of the projects named (`seenOutside`). It is by this that
 *  `restrictBundles` refuses with `restriction_cited`. Edges are read where the hold is, in each team-wide scope and
 *  in that of each project the restriction lists, and in the caller's open transaction where there is one. Internal:
 *  it takes no context, applies no sight and names bundles the caller may not see. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const citedOutside: (
  hold: RecordHold,
  cited: readonly Id<string>[],
  asked: Omit<Restricting, "reason">,
) => readonly Id<string>[] = citedOutsideImpl;
