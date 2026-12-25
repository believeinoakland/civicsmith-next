// The contract of `kernel/record`: the bundle, the one write path, the check gate, edges, state, the cascade, the
// change feed and the audit. Packages that own bundle types declare them, their checks and their edge kinds through the
// items of `kernel/record-declared`, which are passed on here; the record imports none of those packages.
// Every write joins the caller's open transaction with the record's own handle in that scope, so the owner's own
// refusals and writes, the checks, the bundle's new version and its change-feed row commit together or not at all.
//
// Whether a passage can be cited is said by `kernel/passages`, which stands above: `readPassage`, `NotCitable` and the
// readers that answer them are its items.

import type { ExtentBounds } from "@civicsmith/found-passages";
import type {
  AnnotationId,
  Branded,
  FrontMatterFields,
  FrontMatterFinding,
  Id,
  Instant,
  ObjectTypeName,
  Outcome,
  SchemaStamp,
  Sha256Hex,
  Slug,
  TeamSlugMalformed,
} from "@civicsmith/kernel-grammar";
import type { CallContext, CallerClass, ForeignCode } from "@civicsmith/kernel-ops";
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
  Edge,
  ExpungedEntry,
  FeedPosition,
  FieldsUndeclared,
  FileOversize,
  Finding,
  FocusUnknown,
  FocusUnregistered,
  HeldFile,
  IdHeld,
  IdUnallocated,
  InlineFile,
  KindNotDeclared,
  LargeFile,
  NotAccretive,
  PassageRef,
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
  StateName,
  TeamUnreadable,
  TeamUnstated,
  TypeDuplicated,
  TypeNotOwned,
  TypeTaken,
  UsesUnreadable,
  VersionKey,
  Writer,
} from "@civicsmith/kernel-record-declared";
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
  Row,
  Scope,
  TableName,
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
import { deleteBundle as deleteBundleImpl } from "./src/deletion.ts";
import { expungeHistory as expungeHistoryImpl } from "./src/expunge.ts";
import { readFile as readFileImpl, readOwnFile as readOwnFileImpl } from "./src/file-references.ts";
import { focusOf as focusOfImpl } from "./src/focus.ts";
import { heldAndVisible as heldAndVisibleImpl } from "./src/held.ts";
import { bindRecordPackage as bindRecordPackageImpl, createRecord as createRecordImpl } from "./src/kernel.ts";
import { registerNewerDocumentsReader as registerNewerDocumentsReaderImpl } from "./src/newer.ts";
import {
  documentOutside as documentOutsideImpl,
  outsideTogether as outsideTogetherImpl,
  restingOutside as restingOutsideImpl,
  standsOutside as standsOutsideImpl,
} from "./src/outside.ts";
import { readPassage as readPassageImpl, registerPassageReader as registerPassageReaderImpl } from "./src/passages.ts";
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
  citedOutside as citedOutsideImpl,
  restrictBundles as restrictBundlesImpl,
  seenOutside as seenOutsideImpl,
} from "./src/restrict.ts";
import { changeState as changeStateImpl } from "./src/state.ts";
import { RECORD_PACKAGE as RECORD_PACKAGEImpl } from "./src/tables.ts";
import { openVersionReader as openVersionReaderImpl } from "./src/version-reader.ts";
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
 *  place, and a projection learns what to drop. A purge of one bundle leaves the cascades it was the source of, which
 *  name it alone, for the scopes still to replay them. The key and the last position given travel with an export, for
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

/** Takes the handles that binding `RECORD_PACKAGE` returned and the reader of every project's id, those ended or hidden
 *  included, and returns what the record does over its own tables once a team's copy is put back: in every scope, and in
 *  each project's, the edges are read again from the document of every live bundle, and the bundles a gated deletion
 *  removed are noted again from the deletion record; and where the copy did not carry the key of a feed it holds, the
 *  feed is given a new one, so that it is read and written on, though no place kept in it before reads any longer. The
 *  projects are read as the work begins, from the rows put back. The composition root registers it with the package that
 *  puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:qa6me6 — An edge is written on the object that depends on its target
export const recordRebuild: (stores: EveryScopeStores, projects: () => readonly Id<string>[]) => OwnerRebuild =
  recordRebuildImpl;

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

// ---- passages ----
// `kernel/passages` passes this section on: a package that needs one of its items takes it from there.

/** One version of a document's bundle, as the passage reader is shown it: the bundle, the version, that version's
 *  files, the one of them stated to be the captured original (`null` when none is stated, which is never guessed at;
 *  `Promotion.capture`), and the text of one of them by its path, read from the record when asked: `null` for a large
 *  file, whose bytes the record does not hold and the reader reads under its content address, and for a path the
 *  version does not hold. */
// canon:3sxgpd — The document's own bytes are the record's word on what it is
export type DocumentVersion = {
  readonly bundle: Id<string>;
  readonly version: VersionKey;
  readonly files: readonly HeldFile[];
  readonly capture: LargeFile | null;
  readonly text: (path: string) => string | null;
};

/** Nothing of the document can be cited yet: its first reading has not ended, or it waits for one. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export type NotCitableYet = "not_citable_yet";
/** The document is an observation its author has withdrawn: nothing cites it anew, and what cited it before rests on
 *  words their author took back. The word is here for the packages that cite one and cannot ask whoever keeps it. */
// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
export type ObservationWithdrawn = "observation_withdrawn";
/** That no passage of the document can be cited now, though it is held and in use, and why. */
export type NotCitable = { readonly citable: false; readonly why: NotCitableYet | ObservationWithdrawn };

/** Answers, at once or when its promise settles, whether that version of the document holds the passage's extent, as
 *  `found/passages`' `checkExtentBounds` judges it: inside; outside, refused by name with the figure where there is
 *  one; or undetermined, at which level and why (the version's text has not been read), which is never read as outside.
 *  Or it answers that no passage of the document can be cited now, and why (`NotCitable`). Read at each use, never kept
 *  by the record; it is given no caller, the record having applied the call's sight first. An answer of no such shape
 *  is read as undetermined, the record holding no fact of the document; one that says it is not citable and gives no
 *  reason listed is read as not citable yet. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export type PassageReader = (
  passage: PassageRef,
  version: DocumentVersion,
) => ExtentBounds | NotCitable | Promise<ExtentBounds | NotCitable>;

/** A passage reader is already registered. */
export type PassageReaderRegistered = "passage_reader_registered";

/** Takes the record kernel and the reader the package that keeps documents' content offers (`slice/content`), and
 *  registers it; there is one. Called once by the composition root, at startup, so the one judgment of a passage is
 *  read through the record without the record importing that package. Until one is registered, no passage is read. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const registerPassageReader: (
  record: RecordKernel,
  reader: PassageReader,
) => Outcome<true, PassageReaderRegistered> = registerPassageReaderImpl;

/** Answers the documents the source served at the address of the document given, or an archive of that address held,
 *  after it was last served that one, the last served first; none where its address's history was read and holds no
 *  later one; or `null` when that history cannot be read. What makes a document newer is when it was served, not when
 *  it was first captured: a source that goes back to an earlier text makes that earlier document the newest again. Each
 *  capture of an address with different bytes is a document of its own, so a later version of the document given is
 *  never an answer. The record takes the order as it is answered. Read at each use, never kept by the record, which
 *  applies the call's sight to what it names. Any other answer, and a throw, is read as `null`. */
// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
// canon:pr6j14 — "No newer version" is said only where the version history was read
export type NewerDocumentsReader = (document: Id<string>) => readonly Id<string>[] | null;

/** A reader of newer documents is already registered. */
export type NewerDocumentsReaderRegistered = "newer_documents_reader_registered";

/** Takes the record kernel and the reader the package that keeps each address's captures offers (`intake/capture`), and
 *  registers it; there is one. Called once by the composition root, at startup, so a passage's read says whether a
 *  newer document of its address holds it without the record importing that package. Until one is registered, no
 *  address's history is read, and no read says that nothing newer is held (`PassageRead.historyRead`). */
// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
// canon:pr6j14 — "No newer version" is said only where the version history was read
export const registerNewerDocumentsReader: (
  record: RecordKernel,
  reader: NewerDocumentsReader,
) => Outcome<true, NewerDocumentsReaderRegistered> = registerNewerDocumentsReaderImpl;

/** The newest document of another's address, last served after that one, that the call's sight may see: its id, its
 *  live version, whether that version holds the passage read (`null` when the passage reader cannot tell, when the
 *  document is not released for use, which is named and not read, and while it cannot be cited), and the bounds that
 *  says it by, as `PassageRead` has them (`null` when no passage of the document was judged). */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
export type NewerDocument = {
  readonly document: Id<string>;
  readonly version: VersionKey;
  readonly holds: boolean | null;
  readonly bounds: ExtentBounds | null;
};

/** What a passage read answers: the document, the version judged (the one it was cited from, or the live one), whether
 *  that version holds the extent (`null` for cannot tell), and the bounds the passage reader judged it by, so that
 *  whoever refuses it says what it is outside, with the figure, and whoever admits it undetermined says at which level
 *  and why; the newest later document of its address (`null` when none is named), and whether that address's history
 *  was read. Only a `null` with the history read says that the call may see no newer capture; a later version of the
 *  document itself is none, and is not told of. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:pr6j14 — "No newer version" is said only where the version history was read
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export type PassageRead = {
  readonly document: Id<string>;
  readonly version: VersionKey;
  readonly holds: boolean | null;
  readonly bounds: ExtentBounds;
  readonly newer: NewerDocument | null;
  readonly historyRead: boolean;
};

/** The passage lies in no document the call's sight may see: no bundle of that id is held where the hold is or in a
 *  team-wide scope, or the caller may not see it (its project's, or a restricted one none of whose projects it sees),
 *  or it was removed by a gated deletion, or the version named is not one of its versions that was live (a kept branch
 *  is not); these are not told apart.
 *  Whether the extent lies within the document is answered, never refused. */
export type PassageUnknown = "passage_unknown";
/** No passage reader is registered, so no passage can be judged; nothing is answered. */
export type PassagesUnreadable = "passages_unreadable";
/** The document is held and the caller may see it, and no passage of the version judged is read or newly cited: it is
 *  not released for use (`UseReader`), or the passage reader answers that it cannot be cited (`NotCitable`). The detail
 *  says why (`heldFor`), and names the newest later document of its address, and whether that address's history was
 *  read, as `PassageRead` does, so that a fact already held on that version still says whether a newer capture holds
 *  its passage. Judged after the sight, so a document the caller may not see is refused `passage_unknown`. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export type DocumentNotInUse = "document_not_in_use";

/** Takes a package's hold, the call's context, a passage and the version of its document it was cited from (`null` for
 *  the live version), and answers it under the call's sight, or refuses. The one reader of a passage's sight: the
 *  document is looked for where the hold is and then in each team-wide scope, and the sight is applied to it as
 *  `readBundle` applies it, a restriction included; then whether the version cited is released for use; then the
 *  passage reader judges that version, which it may answer cannot be cited, and, when one is held and released, the
 *  newest later document of its address (`registerNewerDocumentsReader`), looked for and its sight applied as the
 *  document's are. A fact already held on the document is its owner's to answer, and is not refused for the document's
 *  use. A document held in another project's scope is reached only through a hold opened on that project, and a
 *  project-scoped hold not opened on one reaches none, as `readBundle` does. Writes nothing. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const readPassage: (
  hold: RecordHold,
  ctx: CallContext,
  passage: PassageRef,
  cited: VersionKey | null,
) => Promise<
  Outcome<
    PassageRead,
    PassageUnknown | PassagesUnreadable | DocumentNotInUse,
    {
      readonly heldFor?: ForeignCode | UsesUnreadable | NotCitable["why"];
      readonly newer?: PassageRead["newer"];
      readonly historyRead?: boolean;
    }
  >
> = readPassageImpl;

// ---- edges ----

/** An edge read from its target's side: the bundle that holds it, and the edge. Derived from what dependents hold,
 *  never kept by hand. */
// canon:qa6me6 — An edge is written on the object that depends on its target
export type DerivedEdge = { readonly from: Id<string>; readonly edge: Edge };

// ---- what a bundle holds, and the views read from it ----

/** No bundle of that id is held where the hold reaches, or the caller may not see it (its project's, or, for a
 *  team-wide bundle restricted to named projects and not released, none of them, is in the caller's sight), or it was
 *  removed by a gated deletion; the three are not told apart. A deleted bundle's history stays readable through
 *  `bundleHistory`. */
export type BundleUnknown = "bundle_unknown";
/** The bundle's live version holds no file at that path. */
export type FileUnknown = "file_unknown";
/** The file is large: its bytes are held by content address, not inline. */
export type FileLarge = "file_large";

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

/** The file names a passage, a document or a row the caller may not see, or one no longer held, or what it names could
 *  not be read, or its owner keeps it from this call; these are not told apart. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type FileWithheld = "file_withheld";
/** The owner of the bundle's type has not said what the type's files name, so none but its document is given. */
export type FilesUndeclared = "files_undeclared";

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

/** Takes a package's hold, the call's context, a bundle's id, a position to read after (0 for the newest) and a limit,
 *  and returns, newest first, the bundle's revisions, its state history, its kept branches, its deletion entry (or
 *  `null` while it is live), its releases, each time it was restricted after its creation, what an expunging removed of
 *  its history, and the position to read the next page after; or refuses as `readBundle` does, except that a deleted bundle the
 *  context may see is answered, its versions expunged or not: a restricted bundle's history, after its deletion too, is
 *  seen only as the bundle was. A release and a restriction name only the projects the reader sees. Facts only: why the team has the
 *  bundle is answered from what it holds. */
// canon:w31zh2 — Why the team has something is always answerable from the record's own state
// canon:vts0jw — A deletion needs a reason, preservation and a cascade
// canon:d5kpaf — An expunging leaves a tombstone, never the content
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
    readonly next: number;
  },
  BundleUnknown
> = bundleHistoryImpl;

/** Takes a package's hold, the call's context and a bundle's id, and returns every edge whose target it is, from the
 *  bundles the context may see (a restricted dependent only when it sees one of its projects, the sight applied in the
 *  statement that reads them), held where the hold is and in each team-wide scope, as their front matter holds them
 *  now; or refuses as `readBundle` does. A dependent in a project's scope is read only through a hold opened on that
 *  project. */
// canon:qa6me6 — An edge is written on the object that depends on its target
export const dependentsOf: (
  hold: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
) => Outcome<readonly DerivedEdge[], BundleUnknown> = dependentsOfImpl;

/** A bundle held and seen: its type, the project it is recorded under (or `null`), whether its live version is released
 *  for use (`UseReader`; always, where it holds no large file), and, while it is not, why. Both are judged each time
 *  they are read from the value, not when it was made, so a caller that asks only whether the bundle is seen pays
 *  nothing for them. A new citation of a bundle not in use is refused by the package that takes it; reading a fact
 *  already held on it is not. The answer can be withdrawn, so nobody stores it. A document in use may still be one
 *  nothing can be cited from now (`NotCitable`), which `readPassage` alone tells. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export type HeldBundle = {
  readonly held: "bundle";
  readonly type: ObjectTypeName;
  readonly project: Id<string> | null;
  readonly inUse: boolean;
  readonly heldFor: ForeignCode | UsesUnreadable | null;
};
/** A row of a registered row kind, held and seen: the package that holds it. */
export type HeldRow = { readonly held: "row"; readonly owner: PackageName };

/** No bundle of that id is held where the hold is or in a team-wide scope, and no row of a registered row kind is held
 *  under it; or the caller may not see it; or it was removed by a gated deletion. These are not told apart. */
export type IdUnknown = "id_unknown";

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

// ---- focus ----

/** Takes a package's hold and a bundle's id, and answers the projects the bundle belongs to, each once, so that a hold
 *  on any of them covers it: the one it is recorded under, or, for a team-wide bundle, those its owner's reader says
 *  (none for a bundle of no project); or refuses. The bundle is looked for where the hold is and then in each team-wide
 *  scope, as `readBundle` looks, and one removed by a gated deletion is answered too. Internal: it takes no context and
 *  applies no sight. It has two uses: the litigation hold's check, which is asked by a purge and by an expunging; and
 *  the weekly seal, which lists what a project's members worked on. It is never for what a member is shown. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const focusOf: (
  hold: RecordHold,
  bundle: Id<string>,
) => Outcome<readonly Id<string>[], BundleUnknown | FocusUnknown | FocusUnregistered> = focusOfImpl;

// ---- the one write path ----

/** A file as a writer gives it: inline text, with the digest the writer computed if it gives one; or a large file
 *  named by its content address and stated size. Every file is a complete document, never a diff. */
// canon:qntnsa — Written files are complete documents, never diffs
// canon:nh7zae — A stored digest is of the stored bytes
export type GivenFile =
  | { readonly held: "inline"; readonly path: string; readonly text: string; readonly sha256: Sha256Hex | null }
  | { readonly held: "large"; readonly path: string; readonly sha256: Sha256Hex; readonly bytes: number };

/** A bundle to be created: one of the package's types, the year its id carries, its slug (or `null`), and, for a
 *  team-wide bundle only, the projects its sight is restricted to and the bundles it was captured from. The record
 *  allocates the id and writes it into the document, with the producing team the instance has recorded written over
 *  whatever the document states. Only while none is recorded is the document's own statement of its team kept.
 *
 *  A restricted bundle, such as the norm bundle of a policy captured from a hidden project's confidential material,
 *  which keeps that material's sight, is seen only by a caller whose sight holds one of those projects, or every
 *  project, and never by one from whom the material of any of them is kept away (`Sight.keptAway`); the creator must
 *  see each project it names. To any other caller it is answered exactly as an id not held, and is counted nowhere: in
 *  every read, its history and its dependents, the change feed read under a context, the flags and citations a write
 *  names, the gate's reader and its checks (an edge naming it does not resolve, as one naming an id not held), `judge`,
 *  and the audit read under a context. Nor is a write refused on its account: a retirement whose only live citers the
 *  caller may not see is not refused (`RetirementCited`), and those citers are flagged instead. The restriction is kept
 *  after a gated deletion; it is never widened or narrowed, and is lifted only by a release (`releaseRestriction`). A
 *  bundle that stands unrestricted may be restricted then, where its type's owner lets it (`restrictBundles`). It limits who sees the bundle, not what cites it: a bundle seen more widely, written by a
 *  caller who saw it, may hold an edge naming it, and that edge's target id is seen with its holder.
 *
 *  `capturedFrom` names the team-wide bundles whose material a team-wide bundle holds. Its sight is then restricted to
 *  every project any of them is limited to as well, whether or not the creator sees that project, so that it is held,
 *  read and kept from AI as they are. The creator is not told of one it does not see: every read shows it only the
 *  projects of a restriction it sees.
 *
 *  Limits. A sequential id is allocated from one sequence per kind and year, restricted creations included, so a gap
 *  in the ids a caller is allocated can tell it that one was made; a restricted bundle's type that must not show this
 *  takes an opaque kind. The restriction names projects only: the canon gives a confidential source its own rules
 *  (`1kjdx3`) and no sight the record can name, so a policy captured from a source's material held in no hidden
 *  project is not restricted here. */
// canon:y3v11t — A canonical id is assigned at creation and never changes
// canon:xvg0vd — The store's recorded producing team governs
// canon:vp9bes — A write that must name its producing team is never given a default
// canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export type Creation = {
  readonly create: ObjectTypeName;
  readonly year: number;
  readonly slug: Slug | null;
  readonly restrictedTo?: readonly Id<string>[];
  readonly capturedFrom?: readonly Id<string>[];
};

/** A creation replayed from the past: one of the package's types, the id its past bytes carry, and, as for a creation,
 *  the projects its sight is restricted to, if any. The files are written as given, byte for byte, the producing team
 *  they state included; the record allocates no id and stamps no team. Only a caller who sees every project replays:
 *  whether the id is already held would otherwise tell a caller that a bundle it may not see exists. */
// canon:5mzwff — A replayed creation carries the past's bytes verbatim
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type Replaying = {
  readonly replay: ObjectTypeName;
  readonly id: Id<string>;
  readonly restrictedTo?: readonly Id<string>[];
};

/** A revision: the bundle, and the version the writer started from. The revision keeps the producing team its creation
 *  wrote, written over whatever the document states, and a document written under a wrong team keeps it. */
// canon:343836 — A write over a stale base is never silently applied
// canon:xvg0vd — The store's recorded producing team governs
// canon:n69qqm — Documents already written under a wrong team are not rewritten
export type Revising = { readonly bundle: Id<string>; readonly base: VersionKey };

/** A write that only adds to the bundle's append-only surfaces, and so names no base. */
// canon:7k1wtx — Accretive add
// canon:m3y9mz — Accretive adds need no base check
export type Accreting = { readonly bundle: Id<string>; readonly accretive: true };

/** A migration of a bundle to a newer schema version of its type: the bundle, the version it starts from and the
 *  version to stamp. It is a revision like any other, so the version it replaces is kept in history; only a migration
 *  changes a bundle's stamp. */
// canon:ws7h4n — Migrating a bundle to a new schema is an explicit, history-preserving rewrite
export type Migrating = { readonly bundle: Id<string>; readonly base: VersionKey; readonly migrateTo: number };

/** What a write is asked to do: its target (a creation, a replayed creation, a revision, an accretive add or a
 *  migration), how it was written, its files, and the diverged branches (each of this bundle) it resolves, if any; and,
 *  where one of the new version's large files is the captured original, that file's path. A version that states none
 *  keeps the path of the version it starts from; a state change and a re-evaluation keep it alike, and a migration,
 *  which captures nothing, keeps its bytes too (`CaptureMoved`). The bundle's document is the file `bundle.md`; its
 *  front matter is the record's word on the bundle's type, state and edges, never a field beside it. */
// canon:3sxgpd — The document's own bytes are the record's word on what it is
export type Promotion = {
  readonly target: Creation | Replaying | Revising | Accreting | Migrating;
  readonly writer: Writer;
  readonly files: readonly GivenFile[];
  readonly resolves: readonly VersionKey[];
  readonly capture?: string;
};

/** What a write that landed answers: the bundle, its new live version, the real instant, the files with their
 *  computed digests and sizes, and the warnings the checks found. */
// canon:q8xc05 — Promotion
export type Promoted = {
  readonly landed: "promoted";
  readonly bundle: Id<string>;
  readonly version: VersionKey;
  readonly at: Instant;
  readonly files: readonly HeldFile[];
  readonly warnings: readonly Finding[];
};

/** The branch and the live version changed no file in common since their shared base. */
export type DisjointDivergence = { readonly divergence: "disjoint" };
/** The branch and the live version both changed the files named since their shared base. */
export type OverlappingDivergence = { readonly divergence: "overlapping"; readonly paths: readonly string[] };

/** How a branch diverged from the live version, as the one classifier judges it; a person chooses the repair. */
// canon:ytjr6q — The divergence classifier has one implementation
// canon:91jtw1 — Repairs for history, writes and divergence
export type Divergence = DisjointDivergence | OverlappingDivergence;

/** What a write over a base that no longer matches answers: the write was kept as a branch of the bundle, not made
 *  live, the live version it diverged from is named, and how it diverged. Nothing is merged. */
// canon:343836 — A write over a stale base is never silently applied
export type Diverged = {
  readonly landed: "diverged";
  readonly bundle: Id<string>;
  readonly branch: VersionKey;
  readonly live: VersionKey;
  readonly divergence: Divergence;
  readonly at: Instant;
};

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

/** A state change asked for: the bundle, the version it starts from, the state to enter, and the one sentence saying
 *  why. */
export type StateChange = {
  readonly bundle: Id<string>;
  readonly base: VersionKey;
  readonly to: StateName;
  readonly reason: string;
};

/** The bundle's machine has no edge from its current state to the state asked. */
// canon:c9dcdt — State and its transitions are legal for the type
// canon:dg7zgv — The information ladder is one-way
export type TransitionIllegal = "transition_illegal";
/** The transition binds and the call is not a member's own authored act: the context's class is not the interface's,
 *  or the write is mechanical. */
// canon:97q32s — A member authors every transition that binds
// canon:p8n46s — Verifying a captured item is a named member's act
export type TransitionUnauthored = "transition_unauthored";
/** The reason is empty, or holds half of a surrogate pair, which no stored text keeps; or, for a state change, a release
 *  or a re-evaluation, is on more than one line or longer than one sentence allows; or, for a state change, whose reason
 *  is kept in the document, is one front matter cannot carry exactly as it is (`frontMatterCarries`). */
// canon:mht3h3 — State history is append-only, each entry with its reason
// canon:vts0jw — A deletion needs a reason, preservation and a cascade
export type ReasonMissing = "reason_missing";
/** The state entered is retired and a live edge from a bundle the caller may see cites the bundle; the detail names
 *  those citing bundles. The citation is withdrawn first, by the path its kind has. The edges read are those held
 *  where the hold is, in each team-wide scope and in the scope of every project the caller sees. A revision through
 *  `promote` that enters a retired state is refused by the gate alike, with `checks_failed`.
 *
 *  A live citer the caller may not see, one held in the scope of a project it does not see or a bundle restricted to
 *  projects none of which it sees, is counted nowhere (`jppjc8` over `gse9ge`'s protection, which the flag keeps), and
 *  a refusal on account of others says nothing of it. It does not refuse the retirement, which, when every live citer
 *  is out of the caller's sight, lands, and each such citer held where the hold is is flagged in the same commit, with
 *  the cause `source_status` and the retired bundle as its source, so that those who see it re-evaluate what it rests
 *  on. One held in another scope is not flagged by that commit, as a cascade's dependents held in another scope are
 *  not: every retirement in a team-wide scope is kept in the feed of cascades (`cascadesSetOff`), whose replay there
 *  flags it. */
// canon:gse9ge — Retirement is refused while a live edge cites the item
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:cqpe2q — A cascade flags every direct dependent
export type RetirementCited = "retirement_cited";

/** The base named is not the live version; the detail names the live one. */
// canon:343836 — A write over a stale base is never silently applied
export type BaseStale = "base_stale";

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

/** A gated deletion asked for: the bundle, the version it starts from, and the stated reason. */
// canon:y4j8sg — Gated deletion
export type Deletion = { readonly bundle: Id<string>; readonly base: VersionKey; readonly reason: string };

/** One entry of the append-only deletion record: the bundle, the live version it removed, the instant, the author and
 *  the stated reason. */
// canon:vts0jw — A deletion needs a reason, preservation and a cascade
export type DeletionEntry = {
  readonly bundle: Id<string>;
  readonly version: VersionKey;
  readonly at: Instant;
  readonly by: Actor;
  readonly reason: string;
};

/** What a gated deletion answers: its deletion-record entry, the bundles its cascade flagged, and the dependents it saw
 *  held in another scope, a project's included, which its commit cannot flag and which it names so that their removal
 *  is not silent. Both name only bundles the caller may see; a restricted dependent it may not see is flagged all the
 *  same. */
// canon:tnxf4b — The removal of cited material is never silent
export type Deleted = {
  readonly landed: "deleted";
  readonly entry: DeletionEntry;
  readonly flagged: readonly Id<string>[];
  readonly unreached: readonly Id<string>[];
};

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

/** Every version the bundle has had, and every annotation it held with its answer. */
export type EveryVersion = "every";

/** An expunging of a bundle's history asked for: the bundle, the versions to remove, the ground, and what the
 *  litigation hold's check answered of that bundle (`kernel/store`'s `askHold`). */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type HistoryExpunging = {
  readonly bundle: Id<string>;
  readonly versions: readonly VersionKey[] | EveryVersion;
  readonly ground: ExpungeGround;
  readonly hold: HoldAnswer;
};

/** What an expunging of a bundle's history answers: the bundle, and the digests of the large files the versions removed
 *  held that no version left of it holds, whose bytes the caller then removes from the store of captured files, once it
 *  has seen that no other document is of them (`kernel/store`'s `deleteFile`). */
export type HistoryExpunged = {
  readonly landed: "history_expunged";
  readonly bundle: Id<string>;
  readonly largeFiles: readonly Sha256Hex[];
};

/** The expunging is not a member's own act: the context's class is not the interface's. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ExpungingUnauthored = "expunging_unauthored";
/** The versions named are none, or one of them is not held of this bundle, which the detail names; or every version was
 *  asked for, and neither a version nor an annotation of the bundle is left; or the one version to be read is not held
 *  of this bundle, or its document is not. */
export type VersionUnknown = "version_unknown";
/** The live version, or every version of a live bundle, was asked for. A live version is first replaced by a revision,
 *  and a live bundle first removed by a gated deletion, whose cascade flags what rests on it; the same transaction may
 *  hold both. */
// canon:tnxf4b — The removal of cited material is never silent
export type VersionLive = "version_live";
/** The bundle is held in the published scope, whose past editions stand but where a court orders one deleted or its
 *  material is unlawful to hold; on any other ground a later edition states the correction. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export type EditionsStand = "editions_stand";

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

// ---- annotations ----

/** The annotation waits for an answer. */
export type PendingAnnotation = "pending";
/** The annotation has been answered. */
export type AddressedAnnotation = "addressed";

/** An annotation's state, which moves only from pending to addressed. */
// canon:td726h — An annotation's states
export type AnnotationState = PendingAnnotation | AddressedAnnotation;

/** How an annotation was answered: what was done, what changed, or why no change was warranted; whether the change to
 *  its target was substantive; the instant; and who answered it. */
// canon:jzbc4v — Addressing an annotation records the response, when and by whom
export type AnnotationResponse = {
  readonly response: string;
  readonly substantive: boolean;
  readonly at: Instant;
  readonly by: Actor;
};

/** An annotation as its target bundle holds it: its id, the bundle it annotates, its author and instant, its text, its
 *  state, and its response once addressed (or `null`). Never edited and never deleted: a mistaken annotation is
 *  addressed with a response saying so. */
// canon:td726h — An annotation's states
// canon:ddrzt8 — An annotation is never edited or deleted
// canon:04ms2j — An annotation is identified by its instant and its author
export type Annotation = {
  readonly id: AnnotationId;
  readonly target: Id<string>;
  readonly by: Actor;
  readonly at: Instant;
  readonly text: string;
  readonly state: AnnotationState;
  readonly response: AnnotationResponse | null;
};

/** The annotation's text is empty, or holds half of a surrogate pair, which no stored text keeps. */
export type AnnotationEmpty = "annotation_empty";
/** An annotation with the same id, the same target, author and second, is already held. */
// canon:cwtj5p — The write path refuses a history key the bundle already holds
export type AnnotationHeld = "annotation_held";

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

/** No annotation of that id is held on a bundle the hold reaches and the caller may see. */
export type AnnotationUnknown = "annotation_unknown";
/** The annotation is already addressed; an answer is never replaced. */
// canon:ddrzt8 — An annotation is never edited or deleted
export type AnnotationAddressed = "annotation_addressed";
/** The response is empty, or holds half of a surrogate pair, which no stored text keeps. */
// canon:jzbc4v — Addressing an annotation records the response, when and by whom
export type ResponseMissing = "response_missing";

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

// ---- restricting what is held ----

/** A restriction asked for: held bundles the whole team may see, restricted together; the projects their sight is to be
 *  restricted to; the id of every project there is, in whose scopes what cites them is looked for, as
 *  `kernel/authority`'s `EveryProjectReader` answers; and the reason, one sentence. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type Restricting = {
  readonly bundles: readonly Id<string>[];
  readonly restrictedTo: readonly Id<string>[];
  readonly projects: readonly Id<string>[];
  readonly reason: string;
};

/** A bundle named is restricted already. */
export type RestrictionHeld = "restriction_held";
/** The caller is not a member acting in its own session (its context's class is not the interface's), or is one who may
 *  not restrict a bundle named, as its type's judge answers; or the type has no judge. */
export type RestrictionNotAllowed = "restriction_not_allowed";
/** A bundle outside those projects cites one of the bundles named by an edge that is not severed: one that is none of
 *  those named, and that is recorded under another project, is seen by the whole team, or is restricted to a project not
 *  named. The detail names those the caller may see and says nothing of any other: where it names none, the code alone
 *  tells that there is one. A citation that is no edge is not read here. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type RestrictionCited = "restriction_cited";

/** What a restriction answers: an entry for each bundle, in the order named. */
export type Restricted = { readonly landed: "restricted"; readonly entries: readonly RestrictionEntry[] };

/** Takes a package's hold, the caller's open transaction on its own handle, which the record joins with its own, the
 *  call's context and a restriction, and restricts every bundle named, or none: from its commit each is seen as
 *  `Creation` says of a restricted bundle, its history and its earlier changes included, until it is released. Each is
 *  recorded with the caller, the instant and the reason, readable in the bundle's history, and reported as a change in
 *  the feed, by which what was made of it elsewhere learns that fewer may see it. Returns the entries, or refuses: a
 *  bundle the caller may not see as `bundle_unknown`. To name no bundle, or to restrict through the hold of a
 *  project-scoped package, is a defect and throws. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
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

// ---- what rests on what is to be restricted ----
// `kernel/passages` passes this section on: a package that needs one of its items takes it from there.

/** What a package that keeps facts drawn from documents is asked before some of them are restricted: the documents, the
 *  projects they are to be restricted to, and every project of the team, whose scopes may hold what cites a fact. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type LimitAsked = {
  readonly documents: readonly Id<string>[];
  readonly within: readonly Id<string>[];
  readonly projects: readonly Id<string>[];
};

/** Answers the ids of what of a package's own, or what cites it, rests on any of the documents by no edge to them and is
 *  seen by somebody who sees none of the projects named; or `null` when that can't be told. It judges no sight, awaits
 *  nothing, and is asked before the restriction is written. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type RestingReader = (
  documents: LimitAsked["documents"],
  within: LimitAsked["within"],
  projects: LimitAsked["projects"],
) => readonly Id<string>[] | null;

/** How something stands with whoever sees none of the projects named, once the documents are restricted to them:
 *  `apart`, it rests on none of the documents and they see it still; `loses`, they see it still, and part of what it
 *  rests on is gone for them; `goes`, it rests on one and they see it no longer; `hidden`, it rests on none and they
 *  see it already not. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type StandsOutside = "apart" | "loses" | "goes" | "hidden";

/** Takes a package's hold and what is asked, and returns how any bundle stands by its own sight: `goes` for one of the
 *  documents, `hidden` for one restricted already to none but the projects named or recorded in the scope of one of
 *  them, and `apart` for any other, one not held included. Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const documentOutside: (hold: RecordHold, asked: LimitAsked) => (bundle: Id<string>) => StandsOutside =
  documentOutsideImpl;

/** Answers, of what is asked, how whatever an id names stands with whoever sees none of the projects named: `null` where
 *  that can't be told. A package that keeps rows offers one for its own. It applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type OutsideReader = (asked: LimitAsked) => (id: Id<string>) => StandsOutside | null;

/** Takes a package's hold and the readers of how rows stand, each under the prefix of the registered row kind it answers
 *  for, and returns the reader of how anything the record can name stands: a row as its kind's reader says, and `null`
 *  where its kind was given none; anything else as `documentOutside` says. For a package whose own facts name whatever
 *  the record holds, given by the composition root. Each is begun as it is first asked, so that one may itself ask what
 *  this returns. A prefix of no registered row kind is a defect and throws when the
 *  reader is asked. Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const standsOutside: (hold: RecordHold, rows: Readonly<Record<string, OutsideReader>>) => OutsideReader =
  standsOutsideImpl;

/** Takes how each thing something is seen by stands, all of them needed to see it, and answers how it then stands
 *  itself. Something seen by none of them stands `apart`. Pure. */
export const outsideTogether: (on: readonly StandsOutside[]) => StandsOutside = outsideTogetherImpl;

/** Something a package keeps, by its id, with how each thing it rests on stands: what it is seen by, and what else it
 *  names that goes or loses. */
export type KeptOnDocuments = { readonly id: Id<string>; readonly on: readonly StandsOutside[] };

/** Takes a package's hold, what is asked and what the package keeps, and answers what rests on the documents from
 *  outside the projects named: each kept thing that rests on one of them and on something besides that stands `apart` or
 *  `loses`; and, of one that rests on nothing besides, so that it goes with them as its document does, each bundle that
 *  cites it by an edge that is not severed and is seen by somebody who sees none of those projects. What is `hidden`
 *  already counts for nothing. Edges are read in each team-wide scope and in that of each project asked, as
 *  `restrictBundles` reads them, and in the caller's open transaction where there is one. Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const restingOutside: (
  hold: RecordHold,
  asked: LimitAsked,
  kept: readonly KeptOnDocuments[],
) => readonly Id<string>[] = restingOutsideImpl;

// ---- releasing a restriction ----

/** A release asked for: the restricted bundle and the reason, one sentence. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type Release = { readonly bundle: Id<string>; readonly reason: string };

/** The bundle is not restricted, or its restriction was already released. */
export type ReleaseUnrestricted = "release_unrestricted";
/** The caller is not a member acting in its own session (its context's class is not the interface's), or is one who may
 *  not release the bundle: as its type's judge answers, or, for a type with none, for owning none of the projects it is
 *  restricted to, as the project reader reads them now. */
export type ReleaseNotOwner = "release_not_owner";

/** What a release answers: its entry. */
export type Released = { readonly landed: "released"; readonly entry: ReleaseEntry };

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

// ---- the cascade ----

/** A bundle's re-evaluation flag: when it was set and the event that set it, and every event that reached the bundle
 *  after it while the flag stood, oldest first, each with its instant. */
// canon:cqpe2q — A cascade flags every direct dependent
// canon:tnxf4b — The removal of cited material is never silent
export type ReevaluationFlag = {
  readonly bundle: Id<string>;
  readonly setAt: Instant;
  readonly event: CascadeEvent;
  readonly later: readonly { readonly at: Instant; readonly event: CascadeEvent }[];
};

/** What a cascade answers: the bundles it flagged that the caller may see; the dependents it saw held in another
 *  team-wide scope, which its commit cannot flag and which it names so that the event is not silent for them, only
 *  those the caller may see; and the project scopes whose dependents it read, which are the hold's own project when the
 *  hold is opened on one and none otherwise: a dependent held in any other project's scope is neither flagged nor
 *  named. A cascade set off in a team-wide scope reaches the dependents held in every other scope through the feed that
 *  keeps it (`cascadesSetOff`). */
// canon:tnxf4b — The removal of cited material is never silent
export type Cascaded = {
  readonly flagged: readonly Id<string>[];
  readonly unreached: readonly Id<string>[];
  readonly projectsRead: readonly Id<string>[];
};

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

/** A position in one scope's feed of cascades, read back only for that scope. It is opaque: two of them tell neither
 *  how many cascades lie between them nor which came first. None is given again after a purge. */
// canon:dcw5xt — An id carries no count and is never issued again
export type CascadePosition = Branded<number, "CascadePosition">;

/** A cascade as a team-wide scope's feed keeps it: the scope, its position there, the event and the instant it was set
 *  off. */
export type CascadeSetOff = {
  readonly scope: Exclude<Scope, "project">;
  readonly position: CascadePosition;
  readonly event: CascadeEvent;
  readonly at: Instant;
};

/** The caller's sight is not every project. A cascade's source may be out of a narrower sight, and one passed over
 *  would be silent where it was to be replayed. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type CascadesUnsighted = "cascades_unsighted";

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

/** The scope's feed holds no such cascade at that position: it was never there, or a purge of the whole store cleared
 *  it. */
export type CascadeUnknown = "cascade_unknown";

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

/** The bundle carries no re-evaluation flag. */
export type NotFlagged = "not_flagged";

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
 *  a limit, and returns the flags the context may see that are older than the age (a restricted bundle's only when it
 *  sees one of its projects), with the position to read the next page after. The sight is applied in the statement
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
 *  it may not see; each change names only the projects of a restriction the context sees. A bundle released since is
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

/** A position in what a projector reads of one place, read back only at that place. The consumer keeps it. */
export type ProjectorPosition = Branded<string, "ProjectorPosition">;

/** A bundle changed: its row of the change feed, a creation, a release and every other `ChangeKind`, with its whole
 *  restriction as it stands (`null` for none, or once released), which the projection carries with it. */
export type BundleChanged = { readonly happened: "changed"; readonly change: Change };
/** A purge cleared the bundle and every change it had: the projection drops all it holds of it. Its id is never issued
 *  again. */
// canon:0c6kn6 — Purge
export type BundlePurged = { readonly happened: "purged"; readonly bundle: Id<string> };
/** An expunging removed rows from a table of a package in the place's scope: the package, the table and the key named,
 *  as the store's tombstone holds them. The projection drops what it holds from those rows and reads again what is
 *  left. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type RowsExpunged = {
  readonly happened: "expunged";
  readonly owner: PackageName;
  readonly table: TableName;
  readonly key: Row;
};
/** One thing a projector is told of. */
export type Projected = BundleChanged | BundlePurged | RowsExpunged;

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

/** A bundle as one of its versions held it: its id, type and project; the version, the stamp it was written under, and
 *  the state its document names; whether the version became live when it was written (`false` for a kept branch, which
 *  never did); how, by whom and when it was written; its document's front matter and body, its edges and its files, the
 *  path of the captured original among them (or `null`); and, as it stands now, the whole restriction of the bundle's
 *  sight (`null` for none, or once released). */
export type VersionView = {
  readonly id: Id<string>;
  readonly type: ObjectTypeName;
  readonly project: Id<string> | null;
  readonly version: VersionKey;
  readonly stamp: SchemaStamp;
  readonly state: StateName | null;
  readonly becameLive: boolean;
  readonly writer: Writer;
  readonly by: Actor;
  readonly class: CallerClass;
  readonly at: Instant;
  readonly fields: FrontMatterFields;
  readonly body: string;
  readonly edges: readonly Edge[];
  readonly files: readonly HeldFile[];
  readonly capture: string | null;
  readonly restrictedTo: readonly Id<string>[] | null;
};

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

/** A finding of the audit: the bundle it concerns, the finding, and the projects the bundle's sight is restricted to as
 *  the audit's context is shown them (`null` for none, or once released), so that the finding reaches only those who
 *  may see the bundle. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type AuditFinding = {
  readonly bundle: Id<string>;
  readonly finding: Finding;
  readonly restrictedTo: readonly Id<string>[] | null;
};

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

/** One version of a document's bundle, read for a passage: the bundle, the version, its files, the one of them stated
 *  to be the captured original (`null` when none is stated; `Promotion.capture`), and the text of one of them by its
 *  path, read when asked: `null` for a large file, whose bytes the record does not hold, and for a path the version
 *  does not hold. `heldFor` says why the version is not released for use, `null` where it is, as the use reader
 *  answered when the version was read (`UseReader`). */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type VersionRead = {
  readonly bundle: Id<string>;
  readonly version: VersionKey;
  readonly files: readonly HeldFile[];
  readonly capture: LargeFile | null;
  readonly text: (path: string) => string | null;
  readonly heldFor: ForeignCode | UsesUnreadable | null;
};

/** Takes a package's hold, the call's context, a document's id and one of its versions (`null` for the live one), and
 *  returns that version, looked for and its sight applied as `readBundle` does; or `null`, alike for a document that
 *  `readBundle` would refuse and for a version that is none of its or was never live (a kept branch). A hold on
 *  another record is a defect and throws. Writes nothing. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:343836 — A write over a stale base is never silently applied
export type VersionReader = (
  hold: RecordHold,
  ctx: CallContext,
  document: Id<string>,
  version: VersionKey | null,
) => VersionRead | null;

/** The reader of versions was given already. */
export type VersionReaderTaken = "version_reader_taken";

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
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const seenOutside: (hold: RecordHold, bundle: Id<string>, within: readonly Id<string>[]) => boolean =
  seenOutsideImpl;

/** Takes a package's hold, ids, and a restriction asked for, and returns each bundle that cites one of the ids from
 *  outside it, once, in the order of their ids: by an edge that is not severed, and as one that is none of the bundles
 *  to be restricted and is seen by somebody who sees none of the projects named (`seenOutside`). It is by this that
 *  `restrictBundles` refuses with `restriction_cited`. Edges are read where the hold is, in each team-wide scope and
 *  in that of each project the restriction lists, and in the caller's open transaction where there is one. Internal:
 *  it takes no context, applies no sight and names bundles the caller may not see. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const citedOutside: (
  hold: RecordHold,
  cited: readonly Id<string>[],
  asked: Omit<Restricting, "reason">,
) => readonly Id<string>[] = citedOutsideImpl;
