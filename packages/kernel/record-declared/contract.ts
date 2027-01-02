// The contract of `kernel/record-declared`: what packages tell the record as it starts. Their bundle types with each
// type's states, their kinds of edge and of row, their checks and mechanical operations, the readers and judges the
// record asks, and the projectors; with the words of a bundle that a declaration and the record share, and the codes a
// write is refused with. It keeps no table and has no handle on the store: whatever is written, read or committed is
// `kernel/record`'s.
//
// Whatever is declared or registered here to a record kernel or through a hold, and the opening of a projector, belongs
// to startup: once the record has served a read or a write, it is a defect and throws. `declareBundleType` alone is
// pure: it tells no record anything, and may be called at any time. It is `kernel/record` that asks what is declared
// and calls the readers and judges, but for the passage reader, which `kernel/passages` takes and calls. A name in a
// comment that this contract doesn't declare is an item of `kernel/record`, but for `projectStore`, which is
// `kernel/store`'s. `kernel/record` passes on every item here save those of the last section, which are for it and
// `kernel/passages`; other packages take them from there.

import type {
  Branded,
  FrontMatterFields,
  FrontMatterFinding,
  Heading,
  Id,
  IdKind,
  Instant,
  JsonValue,
  ObjectTypeName,
  Outcome,
  SchemaStamp,
  Sha256Hex,
  TeamSlug,
} from "@civicsmith/kernel-grammar";
import type { CallContext, CallerClass, ForeignCode } from "@civicsmith/kernel-ops";
import type { Actor, ExpungeGround, PackageDeclaration, PackageName, Scope } from "@civicsmith/kernel-store";
import { registerAuditCheck as registerAuditCheckImpl, registerCheck as registerCheckImpl } from "./src/checks.ts";
import { declaredIn as declaredInImpl, keptAt as keptAtImpl } from "./src/declared.ts";
import {
  CITES as CITESImpl,
  declareMechanicalOperation as declareMechanicalOperationImpl,
  declarePackage as declarePackageImpl,
  holdDeclared as holdDeclaredImpl,
  keepAt as keepAtImpl,
  onProject as onProjectImpl,
  openDeclarations as openDeclarationsImpl,
  recordPlace as recordPlaceImpl,
  registerEdgeKind as registerEdgeKindImpl,
  registerEveryProjectReader as registerEveryProjectReaderImpl,
  registerProjectReader as registerProjectReaderImpl,
  registerTeamReader as registerTeamReaderImpl,
  startingAt as startingAtImpl,
} from "./src/kernel.ts";
import { openProjector as openProjectorImpl, projectorScopes as projectorScopesImpl } from "./src/projector.ts";
import {
  registerFileReferences as registerFileReferencesImpl,
  registerFocusReader as registerFocusReaderImpl,
  registerReleaseJudge as registerReleaseJudgeImpl,
  registerRestrictionJudge as registerRestrictionJudgeImpl,
  registerUseReader as registerUseReaderImpl,
} from "./src/readers.ts";
import { registerRowKind as registerRowKindImpl, rowKinds as rowKindsImpl } from "./src/row-kinds.ts";
import { declareBundleType as declareBundleTypeImpl } from "./src/types.ts";

// ---- the record kernel and a package's hold ----

/** The record kernel: every package's bundle types, checks and edge kinds as they are declared here, by which
 *  `kernel/record` runs its gate. Held by the composition root alone. */
export type RecordKernel = Branded<object, "RecordKernel">;

/** A package's hold on the record: it writes bundles of the package's own types, registers the package's checks and
 *  edge kinds, and reads bundles in the package's scope. Held by that package alone. */
export type RecordHold = Branded<object, "RecordHold">;

/** A package of that name is already bound to the record. */
export type RecordPackageBound = "record_package_bound";
/** A bundle type the package declares is already declared by another package; the detail names it. */
export type TypeTaken = "type_taken";
/** Two of the package's bundle types share a name. */
export type TypeDuplicated = "type_duplicated";
/** A bundle type's id kind is not one the package declares to the store. */
export type KindNotDeclared = "kind_not_declared";

/** Takes a package's hold and a project's id, and returns the hold on that project's scope, as `projectStore` opens a
 *  handle: every read and write through it reaches that project's bundles, and every bundle it creates is recorded
 *  under that project. A project-scoped package's hold reaches no bundle until it is opened so, and a write through
 *  one not opened is a defect and throws. The hold of a package in another scope is returned as it is: its bundles
 *  are team-wide, recorded under no project, and seen by every caller unless a bundle's sight is restricted to named
 *  projects, at its creation (`Creation.restrictedTo`) or since (`restrictBundles`). */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
export const onProject: (hold: RecordHold, project: Id<string>) => RecordHold = onProjectImpl;

// ---- the producing team ----

/** Reads the producing team the instance has recorded, answering `null` while none is recorded. Read at every
 *  creation and revision, never kept by the record, so a team recorded after startup governs from the next write. */
// canon:xvg0vd — The store's recorded producing team governs
export type TeamReader = () => TeamSlug | null;

/** A team reader is already registered. */
export type TeamReaderRegistered = "team_reader_registered";

/** Takes the record kernel and the reader `kernel/instance` offers, and registers it; there is one. Called once by the
 *  composition root, at startup, so the record reads the recorded team without importing the package that records
 *  it. Until one is registered, every creation and revision is refused with `team_unreadable`. */
// canon:xvg0vd — The store's recorded producing team governs
export const registerTeamReader: (record: RecordKernel, reader: TeamReader) => Outcome<true, TeamReaderRegistered> =
  registerTeamReaderImpl;

// ---- the projects ----

/** Reads a project as it stands when asked: its owners, or `null` when the id names no project. Read at each use,
 *  never kept by the record: by a restricted creation whose caller's sight is every project (a narrower sight holds
 *  only projects, so it is its own check), and by every release of a type with no judge of its own
 *  (`registerReleaseJudge`). */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type ProjectReader = (project: Id<string>) => { readonly owners: readonly Actor[] } | null;

/** A project reader is already registered. */
export type ProjectReaderRegistered = "project_reader_registered";

/** Takes the record kernel and the reader the package that keeps the projects offers, and registers it; there is one.
 *  Called once by the composition root, at startup, so the record reads the projects without importing the package
 *  that keeps them. Until one is registered, a restricted creation by a caller who sees every project, and every
 *  release it is read for, is refused with `projects_unreadable`. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const registerProjectReader: (
  record: RecordKernel,
  reader: ProjectReader,
) => Outcome<true, ProjectReaderRegistered> = registerProjectReaderImpl;

/** Answers the id of every project there is, hidden and closed ones included. Read at each use, never kept by the
 *  record, and for two things only: to find what cites a bundle for a caller whose sight is every project, a narrower
 *  sight naming its own; and to find which project holds a bundle, for `focusOf`, which has no caller and whose answer
 *  is shown to no member. No answer shows an id it gave, nor their count, to a caller of a narrower sight. */
// canon:gse9ge — Retirement is refused while a live edge cites the item
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:m3nb22 — A count is a disclosure
export type EveryProjectReader = () => readonly Id<string>[];

/** Takes the record kernel and the reader of every project the package that keeps the projects offers, and registers
 *  it; there is one. Called once by the composition root, at startup. Where a package of the projects' scope is bound
 *  and none is registered, or it fails, a retirement, a gated deletion and the audit of a retired bundle, for a caller
 *  whose sight is every project, throw and write nothing; and `focusOf`, where it must look in the projects, refuses
 *  with `focus_unknown`. */
// canon:gse9ge — Retirement is refused while a live edge cites the item
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const registerEveryProjectReader: (
  record: RecordKernel,
  reader: EveryProjectReader,
) => Outcome<true, ProjectReaderRegistered> = registerEveryProjectReaderImpl;

// ---- use ----

/** The document is released for use: each file asked about has a clear verdict. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type UseReleased = { readonly use: "released" };
/** The document is held out of use, and why: a code the reader's owner declares, lower-case words of `[a-z0-9]` joined
 *  by underscores. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export type UseHeld = { readonly use: "held"; readonly code: ForeignCode };

/** Answers whether a held document is released for use, given the bundle that holds it and the digest of each large
 *  file of the version asked about, each digest once. The answer can be withdrawn, so it is asked for at each use and
 *  never kept, by the record or by a caller. It is read from its owner's own tables; it never asks the record about the
 *  document it is judging. Any other answer, and a throw, is read as held (`uses_unreadable`). */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type UseReader = (document: Id<string>, files: readonly Sha256Hex[]) => UseReleased | UseHeld;

/** A use reader is already registered. */
export type UseReaderRegistered = "use_reader_registered";
/** Whether the document is released for use cannot be read: no use reader is registered, or it threw or gave no answer
 *  of the shape it promises. The document is not in use. */
export type UsesUnreadable = "uses_unreadable";

/** Takes the record kernel and the reader the package that keeps files' verdicts offers (`intake/file-safety`), and
 *  registers it; there is one. Called once by the composition root, at startup, so the record says whether a document
 *  is in use without importing that package. Until one is registered, no bundle holding a large file is in use. A
 *  bundle holding none always is: the record cannot tell captured text held inline from any other, so a package that
 *  captures holds what it captured only as large files, whatever its size. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export const registerUseReader: (record: RecordKernel, reader: UseReader) => Outcome<true, UseReaderRegistered> =
  registerUseReaderImpl;

// ---- passages ----

/** A passage as it is asked about: the document, named by the id of the bundle that holds it, and the extent within
 *  it, which `kernel/record` never reads and `kernel/passages` passes to its passage reader as given. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
export type PassageRef = { readonly document: Id<string>; readonly extent: JsonValue };

// ---- bundle types and their state machines ----

/** A state's name as front matter writes it: lower-case words of `[a-z0-9]` joined by underscores. */
export type StateName = Branded<string, "StateName">;

/** One legal edge of a state machine: the state it leaves, the state it enters, and whether it binds (verifying,
 *  retiring, closing, severing, expunging), in which case only a member's own authored act may fire it. */
// canon:97q32s — A member authors every transition that binds
// canon:p8n46s — Verifying a captured item is a named member's act
export type Transition = { readonly from: StateName; readonly to: StateName; readonly binds: boolean };

/** A type's state machine under one schema version: the states a bundle may enter; the states no longer enterable,
 *  read only when judging bytes written while they were; the legal transitions; the retired states, from which the
 *  bundle is not citable; and the lowest state, where material taken in by a sweep lands. */
// canon:c9dcdt — State and its transitions are legal for the type
// canon:k0shae — The check catalog is the authority for each machine's edges
// canon:k5td4z — A legacy document validates against the vocabulary it was written under
// canon:1zq178 — A retired object is not citable by any path
// canon:p8n46s — Verifying a captured item is a named member's act
export type StateMachine = {
  readonly states: readonly StateName[];
  readonly legacyStates: readonly StateName[];
  readonly transitions: readonly Transition[];
  readonly retired: readonly StateName[];
  readonly lowest: StateName;
};

/** One schema version of a type: its version number, the literal headings its state surface carries, and its state
 *  machine. A bundle is judged by the version its stamp declares. */
// canon:9dh0gq — Checks are versioned with schema stamps
export type TypeSchema = {
  readonly version: number;
  readonly headings: readonly Heading[];
  readonly machine: StateMachine;
};

/** A bundle type as its owner declares it: its name, the id kind its bundles are named by, and every schema version
 *  it has had, oldest first. A new version is added; an existing one is never changed.
 *
 *  `limit` is what it says of a team-wide bundle of the type that it is limited to projects:
 *  - `"own_work"`: whose work the bundle is. Whoever sees the work of one of those projects sees it, one who only reads
 *    that project's work (`Sight.readsOnly`) included.
 *  - `"in_confidence"`: to whom it was confided. Only who has joined one of those projects sees it (`joinedOf` of
 *    `kernel/ops`). */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:w090xd — The catalog is added to, never changed in place
export type BundleType = Branded<
  {
    readonly name: ObjectTypeName;
    readonly kind: IdKind<string>;
    readonly schemas: readonly TypeSchema[];
    readonly limit: "own_work" | "in_confidence";
  },
  "BundleType"
>;

/** A state's name is not lower-case words of `[a-z0-9]` joined by underscores. */
export type StateMalformed = "state_malformed";
/** A transition, a retired state or the lowest state names a state the machine does not list. */
export type StateUnlisted = "state_unlisted";
/** Schema versions do not run 1, 2, 3 and so on without a gap. */
export type SchemasOutOfOrder = "schemas_out_of_order";

/** Takes a type's name, its id kind, its schema versions and what a limit of its bundles says, and returns the bundle
 *  type, or refuses it. A type that says nothing of its limits confides (`"in_confidence"`), so that one whose owner
 *  forgets it is seen by too few and never by too many; only a type none of whose bundles is ever limited in confidence
 *  says `"own_work"`. Pure: it registers nothing; the owner passes the result to `bindRecordPackage`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const declareBundleType: (
  name: ObjectTypeName,
  kind: IdKind<string>,
  schemas: readonly {
    readonly version: number;
    readonly headings: readonly Heading[];
    readonly machine: {
      readonly states: readonly string[];
      readonly legacyStates: readonly string[];
      readonly transitions: readonly { readonly from: string; readonly to: string; readonly binds: boolean }[];
      readonly retired: readonly string[];
      readonly lowest: string;
    };
  }[],
  limit?: "own_work",
) => Outcome<BundleType, StateMalformed | StateUnlisted | SchemasOutOfOrder> = declareBundleTypeImpl;

// ---- edges ----

/** A kind of edge, registered by the reviewed package that adds it, with its meaning: lower-case words of `[a-z0-9]`
 *  joined by underscores. Made only by `registerEdgeKind`, but for the record's own (`CITES`). */
// canon:8cyw13 — The vocabulary of edge kinds is closed
export type EdgeKind = Branded<string, "EdgeKind">;

/** The kind `cites`: the citing object depends on the target as evidence. It is the one kind the record registers itself,
 *  as `createRecord` makes it, since bundles of many owners cite and none of them could own it. An owner writes it with
 *  no registration of its own; one that registers a kind of that name is refused `edge_kind_taken`. */
// canon:8cyw13 — The vocabulary of edge kinds is closed
// canon:x3ec1n — The relationship vocabulary
export const CITES: EdgeKind = CITESImpl;

/** An edge's status. A severed edge discharges support and keeps the connection. */
// canon:axwz0e — Edge
// canon:75741y — Severing an edge discharges support, never connection
export type EdgeStatus = "proposed" | "confirmed" | "severed";

/** An edge as the dependent bundle's front matter holds it: its kind, its target (a bundle, or a row of a registered
 *  row kind, `registerRowKind`), its status and its note. */
// canon:b09rhd — Every relationship is an edge with a kind, a target, a status and a note
// canon:qa6me6 — An edge is written on the object that depends on its target
export type Edge = {
  readonly kind: EdgeKind;
  readonly target: Id<string>;
  readonly status: EdgeStatus;
  readonly note: string;
};

/** The kind's name is not lower-case words of `[a-z0-9]` joined by underscores, or its meaning is empty. */
export type EdgeKindMalformed = "edge_kind_malformed";
/** Another package, or the record itself, already registered a kind of that name; the detail names it. */
export type EdgeKindTaken = "edge_kind_taken";

/** Takes a package's hold, a kind's name and its meaning, and registers the kind, returning it; or refuses. Called at
 *  startup. A kind is never registered inline by a write: the gate rejects an edge whose kind is not registered. */
// canon:8cyw13 — The vocabulary of edge kinds is closed
export const registerEdgeKind: (
  hold: RecordHold,
  name: string,
  meaning: string,
) => Outcome<EdgeKind, EdgeKindMalformed | EdgeKindTaken, { readonly heldBy?: PackageName }> = registerEdgeKindImpl;

// ---- facts held as rows ----

/** Answers whether a row of its owner's id kind is held under the id and may be seen under the context given: the
 *  caller's at the gate, in judging, in a cascade and in `heldAndVisible`, and the auditor's in the audit, as every
 *  bundle target is resolved there. It reads the owner's tables through the owner's handle, which it closes over, at
 *  each use, and may judge the documents a row is seen through under the same context with `heldAndVisible` on the
 *  owner's hold, so a row follows its document's sight, a restriction included. An id it does not hold, and one the
 *  context may not see, are both `false`. A resolver that asks `heldAndVisible` about a row asks that row's resolver
 *  in turn; one that asks again about a row whose answer it is judging is its owner's defect, and the record throws
 *  rather than recursing without end. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:p80hn5 — A fact from a public document follows that document's visibility
export type RowResolver = (id: Id<string>, ctx: CallContext) => boolean;

/** The kind is already registered as a row kind, or a bundle type's bundles are named by it. */
export type RowKindTaken = "row_kind_taken";

/** Takes a package's hold, one of the id kinds the package declares to the store whose facts it holds as rows of its
 *  own tables, not bundles (an event, a money fact, a calculation), and the resolver of those ids, and registers the
 *  kind; or refuses. Called at startup. From then on an id of that kind is, through its owner's resolver: an edge's
 *  target that resolves, as a bundle's does (`Edge`), so a bundle citing it as an edge passes the gate; a cascade's
 *  source (`cascade`); and an id `heldAndVisible` answers. A citation a row-held fact holds in its owner's own tables
 *  is not written through the record and so never reaches the gate: its owner checks it through `heldAndVisible`. A
 *  row is never retired or deleted by the record, and the record keeps nothing of it. */
// canon:aj9ta0 — Every edge's target resolves
// canon:thagh6 — An answer's figure is accepted only when it is a money fact or a calculation
// canon:e7h6gf — The cascade
export const registerRowKind: (
  hold: RecordHold,
  kind: IdKind<string>,
  resolver: RowResolver,
) => Outcome<true, KindNotDeclared | RowKindTaken> = registerRowKindImpl;

// ---- what a bundle holds, and the views read from it ----

/** A version of a bundle, as a write names the version it started from. Made only by the record. */
// canon:be85ek — Base
export type VersionKey = Branded<string, "VersionKey">;

/** A file held inline: its path within the bundle, its digest and its size in bytes, both computed by the record. */
// canon:nh7zae — A stored digest is of the stored bytes
export type InlineFile = {
  readonly held: "inline";
  readonly path: string;
  readonly sha256: Sha256Hex;
  readonly bytes: number;
};

/** A large file, named by its content address and the size its writer stated. Whether bytes exist under the address
 *  is not judged at the write, and the size is checked at ratification. */
// canon:nh7zae — A stored digest is of the stored bytes
// canon:ftnt87 — A large file's bytes are not checked for existence at the write
export type LargeFile = {
  readonly held: "large";
  readonly path: string;
  readonly sha256: Sha256Hex;
  readonly bytes: number;
};

/** A file of a bundle's live version. */
export type HeldFile = InlineFile | LargeFile;

/** A bundle as a reader starts from it: its id, type, schema stamp, current state, the project it is recorded under (or
 *  `null`), its live version and when that version was promoted, its front matter fields and the body of its state
 *  surface, its edges, the files of its live version, the path of the one of them stated to be the captured original
 *  (or `null`), the count of its pending annotations as its last write left it (writing an annotation does not refresh
 *  it; the bundle's next write does), and the projects its sight is restricted to that the reader sees (every one, to a
 *  reader who sees every project), or `null` when it is not restricted or its restriction was released. */
// canon:8zs8ab — A reader can start from the state surface alone
// canon:wa7b0w — Lifecycle state lives in front matter only
// canon:frq7dw — Writing an annotation does not promote its target
export type BundleView = {
  readonly id: Id<string>;
  readonly type: ObjectTypeName;
  readonly stamp: SchemaStamp;
  readonly state: StateName;
  readonly project: Id<string> | null;
  readonly version: VersionKey;
  readonly promotedAt: Instant;
  readonly fields: FrontMatterFields;
  readonly body: string;
  readonly edges: readonly Edge[];
  readonly files: readonly HeldFile[];
  readonly capture: string | null;
  readonly openAnnotations: number;
  readonly restrictedTo: readonly Id<string>[] | null;
};

/** One thing a file names that a caller must see to be given the file: a passage, seen with its document; or, by its
 *  id, a document, any other bundle, or a row of a registered row kind. A value carrying both names both. */
export type FileReference = PassageRef | { readonly id: Id<string> };

/** An inline file as its references are asked for: the bundle and the live version that hold it, its path and its
 *  text. */
export type FileAsked = {
  readonly bundle: Id<string>;
  readonly version: VersionKey;
  readonly path: string;
  readonly text: string;
};

/** Answers every passage, document and row an inline file of its owner's bundles names, for the call given; none for a
 *  file that names none. Answers `null` when it cannot say, or when its owner keeps the file from this call for a
 *  reason of its own; the file is then withheld. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export type FileReferencesReader = (file: FileAsked, ctx: CallContext) => readonly FileReference[] | null;

/** A reader of that type's files' references is already registered. */
export type FileReferencesRegistered = "file_references_registered";

/** Takes a package's hold, one of its own bundle types and the reader of what that type's files name, and registers
 *  it; there is one for each type. Called at startup. From then on `readFile` gives a file of the type only to a call
 *  that sees everything the file names. Until one is registered, no file of the type but its document is given, through
 *  its owner's hold or any other (`FilesUndeclared`). */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const registerFileReferences: (
  hold: RecordHold,
  type: ObjectTypeName,
  reader: FileReferencesReader,
) => Outcome<true, TypeNotOwned | FileReferencesRegistered> = registerFileReferencesImpl;

/** One revision of a bundle, as its history holds it: the version, the version it replaced (or `null` at creation),
 *  how it was written, its actor and the actor's class, its instant, its files, and the path of the one of them stated
 *  to be the captured original (or `null`). */
export type Revision = {
  readonly version: VersionKey;
  readonly base: VersionKey | null;
  readonly writer: Writer;
  readonly by: Actor;
  readonly class: CallerClass;
  readonly at: Instant;
  readonly files: readonly HeldFile[];
  readonly capture: string | null;
};

/** One entry of a bundle's state history: the instant, the states left and entered, the author, and the one sentence
 *  saying why. */
// canon:mht3h3 — State history is append-only, each entry with its reason
export type StateEntry = {
  readonly at: Instant;
  readonly from: StateName | null;
  readonly to: StateName;
  readonly by: Actor;
  readonly reason: string;
};

/** A restricted bundle's release to the team: the bundle, the projects its sight was restricted to, the one of them
 *  the releasing owner owns (`null` where the owner of its type judged who may release it, `registerReleaseJudge`, or where the reader may not see it), who
 *  released it, the instant and the reason. Kept forever, though the bundle be restricted again. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type ReleaseEntry = {
  readonly bundle: Id<string>;
  readonly restrictedTo: readonly Id<string>[];
  readonly ownerOf: Id<string> | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
};

/** A restriction of a bundle already held (`restrictBundles`), or a widening of one (`widenRestriction`): the bundle;
 *  the projects its sight was restricted to, or, where `widened`, those alone that the widening added; who did it, the
 *  instant and the reason. Kept forever, though the bundle be released since. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type RestrictionEntry = {
  readonly bundle: Id<string>;
  readonly widened: boolean;
  readonly restrictedTo: readonly Id<string>[];
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
};

/** A version kept as a diverged branch: it was written over a base that no longer matched, and is not live. */
// canon:343836 — A write over a stale base is never silently applied
export type Branch = {
  readonly version: VersionKey;
  readonly base: VersionKey;
  readonly by: Actor;
  readonly at: Instant;
};

/** An expunging of a bundle's history (`expungeHistory`), as its tombstone holds it: the version removed (`null` for
 *  every version), the ground, the member and the instant; never the content. What the litigation hold's check
 *  answered stays in the tombstone, since a reader of the bundle may not see what the hold was placed on. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type ExpungedEntry = {
  readonly version: VersionKey | null;
  readonly ground: ExpungeGround;
  readonly by: Actor;
  readonly at: Instant;
};

// ---- focus ----

/** Which projects the bundle belongs to cannot be said now: its owner's reader refused, threw or gave no answer of the
 *  shape promised; the bundle's type is no longer held; or no team-wide scope holds it and the projects could not be
 *  read, so that it may be held in one of them or nowhere. Asked again, it may be said, but not while the program runs
 *  where no reader of every project is registered (`registerEveryProjectReader`). Never read as naming none: a
 *  litigation hold's check then answers that it cannot tell, and nothing is purged. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
export type FocusUnknown = "focus_unknown";
/** The owner of the bundle's type registered no focus reader, so no later asking answers either while the program runs.
 *  Never read as naming none, as `focus_unknown` is not. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
export type FocusUnregistered = "focus_unregistered";

/** Answers the projects a hold on which covers a team-wide bundle of its owner's, or refuses when it cannot say: the
 *  one the bundle names as its focus, and each whose confidential material it was captured from; none where there is
 *  neither. It is given, beside the bundle's id, every project the bundle's sight was ever restricted to as the record
 *  holds them, whether or not it was released since (`null` for one never restricted), so an owner whose
 *  restricted bundles keep their material's sight answers those. It is asked of every bundle of its type held and not
 *  purged, one removed by a gated deletion included, and reads its owner's own tables at each use. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export type FocusReader = (
  bundle: Id<string>,
  restrictedTo: readonly Id<string>[] | null,
) => Outcome<readonly Id<string>[], FocusUnknown>;

/** A focus reader is already registered for that type. */
export type FocusReaderRegistered = "focus_reader_registered";
/** The hold's bundles are kept in a project's scope, where each is recorded under its project and names no other. */
export type FocusMisplaced = "focus_misplaced";

/** Takes the hold of a package whose bundles are team-wide, one of its own bundle types and the reader of the projects
 *  a hold on which covers each of that type's bundles, and registers it; there is one for each type. Called at startup.
 *  An owner whose bundles never belong to a project registers a reader that answers none. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const registerFocusReader: (
  hold: RecordHold,
  type: ObjectTypeName,
  reader: FocusReader,
) => Outcome<true, TypeNotOwned | FocusReaderRegistered | FocusMisplaced> = registerFocusReaderImpl;

// ---- the gate: checks and their registration ----

/** A numbered invariant of the record, which a check decides. Slot 16 belonged to a retired queue and is not used. */
// canon:nbh1s9 — Invariant
// canon:4emk46 — The invariant set: identity, contract, state and references
// canon:9gqj2n — The invariant set: clocks, history, writes, authority and writers
export type Invariant = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 17 | 18 | 19 | 20;

/** A check's stable identity, unique in the catalog. Made only by `registerCheck`. */
// canon:39sxw1 — An invariant binds only together with its executable check
export type CheckId = Branded<string, "CheckId">;

/** A code a check's finding carries: one of the codes its check declared, which the edge maps to words. Branded, so
 *  the record carries every check's codes without importing their owners. */
export type FindingCode = Branded<string, "FindingCode">;

/** The finding stops the write: nothing is delivered. */
export type ErrorSeverity = "error";
/** The finding is reported and the write goes on. */
export type WarningSeverity = "warning";

/** One thing a check found: the check, its invariant, the check's own code, its severity, and the path of the file it
 *  concerns (or `null` for the bundle as a whole). */
export type Finding = {
  readonly check: CheckId;
  readonly invariant: Invariant;
  readonly code: FindingCode;
  readonly severity: ErrorSeverity | WarningSeverity;
  readonly path: string | null;
};

/** A bundle as a check reads it: as the write would leave it, or as it is held when the audit reads it. Its id,
 *  type and stamp, how the write was made, its author and the author's class (of the write, or of the live version
 *  when the audit reads it), its parsed front matter with what reading it found, its body, its edges and files, the
 *  text of an inline file by path (or `null`), the live version it replaces (or `null`), and whether its sight is
 *  restricted to named projects, which the projects themselves are not told with. */
// canon:6xqrws — The check catalog's families
export type CheckSubject = {
  readonly id: Id<string>;
  readonly writer: Writer;
  readonly by: Actor;
  readonly class: CallerClass;
  readonly type: ObjectTypeName;
  readonly stamp: SchemaStamp;
  readonly fields: FrontMatterFields;
  readonly frontMatterFindings: readonly FrontMatterFinding[];
  readonly body: string;
  readonly edges: readonly Edge[];
  readonly files: readonly HeldFile[];
  readonly text: (path: string) => string | null;
  readonly replaces: BundleView | null;
  readonly limited: boolean;
};

/** What a check may read beyond its subject: another bundle's state surface by id, in the scopes the check declared
 *  it relies on, as the record holds it (or `null`). The same reader is given wherever the check runs. */
// canon:ta5ckm — A check is fed identical input wherever it runs
export type CheckReader = (bundle: Id<string>) => BundleView | null;

/** A check applies to every type and every schema version, such as one that judges ids or front matter. */
export type EveryStamp = "every";

/** A check as its owner declares it: its name (unique within the owner), its invariant, the schema stamps it applies
 *  to (each type at each version listed, or every stamp), the scopes whose writes it judges, the other scopes it reads
 *  across, the codes its findings carry, and its predicate, which reads only what it is given, and its own package's
 *  tables. A check may read its owner's tables through the owner's handle, which it closes over: the gate and the audit
 *  run the same check through the same handle, so it is fed the same input wherever it runs. When the scopes are split,
 *  such reads stay in the owner's scope. */
// canon:6xqrws — The check catalog's families
// canon:9dh0gq — Checks are versioned with schema stamps
// canon:ta5ckm — A check is fed identical input wherever it runs
export type CheckSpec<C extends string> = {
  readonly name: string;
  readonly invariant: Invariant;
  readonly appliesTo: readonly SchemaStamp[] | EveryStamp;
  readonly scopes: readonly Scope[];
  readonly readsAcross: readonly Scope[];
  readonly codes: readonly C[];
  readonly judge: (
    subject: CheckSubject,
    read: CheckReader,
  ) => readonly {
    readonly code: C;
    readonly severity: ErrorSeverity | WarningSeverity;
    readonly path: string | null;
  }[];
};

/** The check's name or one of its codes is not lower-case words of `[a-z0-9]` joined by underscores, or it declares
 *  no code. */
export type CheckMalformed = "check_malformed";
/** A check of that name is already in the catalog; a check is added, never replaced. */
// canon:w090xd — The catalog is added to, never changed in place
export type CheckTaken = "check_taken";
/** The check names no scope to judge, or the projector none to read. */
export type ScopesEmpty = "scopes_empty";

/** Takes a package's hold and a check, and adds the check to the catalog under the package's name, returning its
 *  identity; or refuses. Called at startup. The gate runs every check that applies to a write's stamp and scope; the
 *  record imports no package that registers one. */
// canon:2psv4g — There is one check codebase
// canon:39sxw1 — An invariant binds only together with its executable check
export const registerCheck: <C extends string>(
  hold: RecordHold,
  check: CheckSpec<C>,
) => Outcome<CheckId, CheckMalformed | CheckTaken | ScopesEmpty> = registerCheckImpl;

// ---- the one write path ----

/** The write is a member's or another caller's authored act. */
export type AuthoredWriter = { readonly writer: "authored" };
/** The write is mechanical, a scheduled or system operation that is no member's act: it names an operation its package
 *  declared, changes only that operation's fields, and a creation it makes lands at its type's lowest state. A revision
 *  that follows a document's expunging may take something out of the bundle's files too (`Revising` of
 *  `kernel/record-forms`). */
// canon:9gqj2n — The invariant set: clocks, history, writes, authority and writers
// canon:4pjs1g — Mechanical writer
// canon:ja743p — A mechanical write changes only its operation's declared fields
export type MechanicalWriter = { readonly writer: "mechanical"; readonly operation: MechanicalOperation };

/** How a write was made. */
export type Writer = AuthoredWriter | MechanicalWriter;

/** A front matter field's name, as an operation declares it may change it: lower-case words of `[a-z0-9]` joined by
 *  underscores. Made only by `declareMechanicalOperation`. */
export type FieldName = Branded<string, "FieldName">;

/** A mechanical operation: its owner, its name and the front matter fields it may change. Made only by
 *  `declareMechanicalOperation`. */
export type MechanicalOperation = Branded<
  { readonly owner: PackageName; readonly name: string; readonly fields: readonly FieldName[] },
  "MechanicalOperation"
>;

/** The operation's name or a field's name is not lower-case words of `[a-z0-9]` joined by underscores, or it names no
 *  field. */
export type OperationMalformed = "operation_malformed";
/** The package already declared an operation of that name. */
export type OperationTaken = "operation_taken";

/** Takes a package's hold, an operation's name and the fields it may change, and registers the operation, returning
 *  it; or refuses. Called at startup; an operation's fields are never changed afterwards. */
// canon:9gqj2n — The invariant set: clocks, history, writes, authority and writers
// canon:ja743p — A mechanical write changes only its operation's declared fields
export const declareMechanicalOperation: (
  hold: RecordHold,
  name: string,
  fields: readonly string[],
) => Outcome<MechanicalOperation, OperationMalformed | OperationTaken> = declareMechanicalOperationImpl;

/** The write names a type the package does not own, or a bundle of such a type. */
export type TypeNotOwned = "type_not_owned";
/** The write carries no `bundle.md`. */
export type DocumentMissing = "document_missing";
/** The document's front matter cannot be read: a finding the gate cannot repair; the detail carries the findings. */
export type DocumentUnreadable = "document_unreadable";
/** A file's given digest names other bytes than those given; the detail names the paths. */
// canon:nh7zae — A stored digest is of the stored bytes
export type DigestMismatch = "digest_mismatch";
/** Two files share a path, or a path is empty, absolute, or holds an empty, `.` or `..` segment or a backslash. */
export type PathMalformed = "path_malformed";
/** An inline file is larger than one file may be held inline (`INLINE_MAX` bytes of UTF-8); the detail names the
 *  paths. It is given as a large file instead. */
export type FileOversize = "file_oversize";
/** The write names a resolved branch that is not one of this bundle's kept branches. */
export type BranchUnknown = "branch_unknown";
/** A revision or a migration names a base that is not a version of its bundle. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type BaseUnknown = "base_unknown";
/** The new version holds no large file at the path of its captured original, as the write states it or as the version
 *  it starts from did. */
export type CaptureUnknown = "capture_unknown";
/** The migration names another file as the captured original, or gives that file other bytes: a migration captures
 *  nothing. */
// canon:ws7h4n — Migrating a bundle to a new schema is an explicit, history-preserving rewrite
export type CaptureMoved = "capture_moved";
/** The accretive write changes or removes something already held, or names another file as the captured original. */
// canon:m3y9mz — Accretive adds need no base check
export type NotAccretive = "not_accretive";
/** The mechanical write changes a field its operation does not declare, a file otherwise than by taking something out of
 *  it after an expunging (`Revising` of `kernel/record-forms`), or which file is the captured original (`capture`); the
 *  detail names the fields, and a file by its path. */
// canon:9gqj2n — The invariant set: clocks, history, writes, authority and writers
export type FieldsUndeclared = "fields_undeclared";
/** A revision changes the bundle's schema stamp, or a migration names a version that is not newer than the bundle's
 *  or not one its type declares. */
// canon:ws7h4n — Migrating a bundle to a new schema is an explicit, history-preserving rewrite
export type StampChanged = "stamp_changed";
/** A mechanical creation names a state other than its type's lowest. */
// canon:ja743p — A mechanical write changes only its operation's declared fields
export type CreationNotLowest = "creation_not_lowest";
/** An authored revision or migration of a bundle a member has authored (any live version of it, whatever writes came
 *  after) is made by a call that is not a member's own: the context's class is not the interface's. A machine never
 *  writes an authored correction onto a member's bundle; an accretive add, which corrects nothing, is not refused
 *  so. */
// canon:wy73wr — A wrong sentence already written stays as written; the read corrects it
export type CorrectionUnauthored = "correction_unauthored";
/** The id could not be allocated; the detail carries the store's code. */
export type IdUnallocated = "id_unallocated";
/** A replayed creation names an id already held. */
export type IdHeld = "id_held";
/** No team reader is registered, so the producing team cannot be read; nothing is created or revised. */
// canon:xvg0vd — The store's recorded producing team governs
export type TeamUnreadable = "team_unreadable";
/** A creation was asked while the instance records no producing team, and its document states none. */
// canon:vp9bes — A write that must name its producing team is never given a default
export type TeamUnstated = "team_unstated";
/** A creation asks its bundle restricted, or names what it was captured from, while the hold is on a project: a
 *  project's bundle is already seen only by the project's participants. */
// canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
export type RestrictionMisplaced = "restriction_misplaced";
/** The projects a creation restricts its bundle to are not a list of at least one project's id, each a non-empty
 *  string without surrounding space, named once; or what it was captured from is not a list of ids. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type RestrictionMalformed = "restriction_malformed";
/** A creation restricts its bundle to an id its caller's sight does not hold as a project it sees: a project it does
 *  not see (a skeleton included) or an id that is no project, which a narrower sight does not tell apart; or, where
 *  the type's limits are a confidence, to a project it only reads (`Sight.readsOnly`) and to which nothing that the
 *  bundle was captured from is limited. Its creator could not read it. Or it names, as what it was captured from, an id
 *  that is no team-wide bundle its caller sees. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type RestrictionUnseen = "restriction_unseen";
/** A creation by a caller who sees every project restricts its bundle to an id the project reader names as no
 *  project. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type RestrictionNotProject = "restriction_not_project";
/** No project reader is registered, so a project cannot be read: a restricted creation by a caller who sees every
 *  project, or a release, is refused. */
export type ProjectsUnreadable = "projects_unreadable";
/** A replayed creation is asked by a caller whose sight is not every project. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type ReplayUnsighted = "replay_unsighted";
/** A check found an error in what the write would leave; nothing was written. The detail carries every finding. */
// canon:vnmq1y — Every change to a bundle goes through one write path
// canon:63d8g8 — The checks run against what was written, before anything is presented or promoted
export type ChecksFailed = "checks_failed";

// ---- restricting what is held ----

/** Answers whether the member whose own call it is may restrict a held bundle, given its id. It judges who and of
 *  which bundles, and the record the rest. Anything but `true` lets nobody restrict it, and so does a throw. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type RestrictionJudge = (ctx: CallContext, bundle: Id<string>) => boolean;

/** The type already has a judge of its restrictions. */
export type RestrictionJudgeRegistered = "restriction_judge_registered";
/** The type's bundles are held in projects' scopes, where none is restricted. */
export type RestrictionJudgeMisplaced = "restriction_judge_misplaced";

/** Takes a package's hold, one of its team-wide bundle types and the judge of who may restrict its bundles once they
 *  are held, and registers it; there is one for each type. Called at startup, before the record serves a call. A bundle
 *  of a type whose owner registers none is restricted at its creation or never. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const registerRestrictionJudge: (
  hold: RecordHold,
  type: ObjectTypeName,
  judge: RestrictionJudge,
) => Outcome<true, TypeNotOwned | RestrictionJudgeRegistered | RestrictionJudgeMisplaced> =
  registerRestrictionJudgeImpl;

// ---- releasing a restriction ----

/** Answers whether the member whose own call it is may release a bundle, or share it with more projects
 *  (`widenRestriction`), given its id and every project it is restricted to, whichever of them the call sees. It judges
 *  who, and the record the rest: that the call is a member's own and sees the bundle, that it is still restricted, and
 *  the reason. Anything but `true` lets nobody do either, and so does a throw. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type ReleaseJudge = (ctx: CallContext, bundle: Id<string>, restrictedTo: readonly Id<string>[]) => boolean;

/** The type already has a judge of its releases. */
export type ReleaseJudgeRegistered = "release_judge_registered";
/** The type's bundles are held in projects' scopes, where none is restricted. */
export type ReleaseJudgeMisplaced = "release_judge_misplaced";

/** Takes a package's hold, one of its team-wide bundle types and the judge of who may release its restricted bundles
 *  or widen their restriction, and registers it; there is one for each type. Called at startup, before the record serves a call. A type whose owner
 *  registers none is released, or its restriction widened, by an owner of one of the bundle's projects, as the project
 *  reader reads them. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const registerReleaseJudge: (
  hold: RecordHold,
  type: ObjectTypeName,
  judge: ReleaseJudge,
) => Outcome<true, TypeNotOwned | ReleaseJudgeRegistered | ReleaseJudgeMisplaced> = registerReleaseJudgeImpl;

// ---- the cascade ----

/** A gated deletion of the source. */
export type GatedDeletion = "gated_deletion";
/** A change in the source's status: its publisher's or the record's own word on it, a document's release for use
 *  withdrawn (a threat found in a file already cited), or a firmer identity of the source behind it. */
// canon:vgf406 — A source's firmer identity reaches the findings on their material as a notice to re-evaluate
export type SourceStatus = "source_status";
/** The retraction or re-issue of something published upstream: an edition superseded or withdrawn, the team's own or
 *  another team's, included. */
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
export type UpstreamRetraction = "upstream_retraction";
/** An annotation on the source addressed with a substantive change. */
export type SubstantiveAnnotation = "substantive_annotation";
/** The source, an event, was moved in time: when the record places it changed. */
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
export type DateMoved = "date_moved";
/** Who took part in the source, an event, is told otherwise: a participant was resolved again to a different entity, or
 *  withdrawn as somebody who took no part, or came or went as two events were joined or parted. */
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
export type ParticipantCorrected = "participant_corrected";
/** Something recorded of the source, an event or a participant of one, was withdrawn as recorded by mistake, or was brought
 *  back; or this was done to an event that the source is linked to. The one cause tells of both. */
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
export type EventWithdrawn = "event_withdrawn";

/** What sets off a cascade: the event's cause and what it happened to, a bundle or a row of a registered row kind. */
// canon:aef3q8 — What sets off a cascade
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
export type CascadeEvent = {
  readonly cause:
    | GatedDeletion
    | SourceStatus
    | UpstreamRetraction
    | SubstantiveAnnotation
    | DateMoved
    | ParticipantCorrected
    | EventWithdrawn;
  readonly source: Id<string>;
};

// ---- the change feed ----

/** A change's position in a scope's change feed, as the read that gave it shows it. None is given again after a purge
 *  or an expunging removes the change that held it, so a reader misses no later change. `changesAfter`'s are opaque,
 *  made under a key the scope keeps, so that no two of them tell how many changes lie between them: a reader passes one
 *  back to that read and orders nothing by them. A projector's only increase, and are read back nowhere: it keeps a
 *  place's own (`ProjectorPosition`). */
export type FeedPosition = Branded<number, "FeedPosition">;

/** What a change did to its bundle. */
export type ChangeKind =
  | "created"
  | "revised"
  | "accreted"
  | "diverged"
  | "state_changed"
  | "flagged"
  | "reevaluated"
  | "deleted"
  | "annotated"
  | "annotation_addressed"
  | "released"
  | "restricted"
  | "widened";

/** One row of the change feed, written in the same commit as the change it reports: its position, the bundle, its type,
 *  what changed, the version, how it was written, the actor and the actor's class, the instant, and the projects the
 *  bundle's sight is restricted to as the read shows them (`null` for none, or once released), which whatever projects
 *  the row carries with it, and applies as `Creation` says of a restricted bundle's sight.
 *
 *  `version` is the version the change wrote: a creation's, a revision's, an accretive add's, a state change's, a
 *  re-evaluation's, or, for `diverged`, the kept branch's, which did not become live. A change that writes none (a
 *  flag, an annotation and its answer, a release, a restriction or its widening, a deletion) names the version live at it.
 *
 *  `writer` is how the change was made: a version's own writer, and authored for an annotation, its answer, a release,
 *  a restriction, its widening and a deletion, which are acts of their caller; `null` for a flag, which a cascade raises
 *  and no write makes. An actor's class does not tell it: a mechanical write is made in a member's session too. */
// canon:3w8gyg — A write commits in the scope that owns the record, with an outbox row saying what changed
export type Change = {
  readonly position: FeedPosition;
  readonly bundle: Id<string>;
  readonly type: ObjectTypeName;
  readonly change: ChangeKind;
  readonly version: VersionKey;
  readonly writer: Writer | null;
  readonly by: Actor;
  readonly class: CallerClass;
  readonly at: Instant;
  readonly restrictedTo: readonly Id<string>[] | null;
};

// ---- the projector ----

/** The hold of a consumer that gathers what several scopes hold into something of its own, such as find's index or the
 *  weekly seal: it reads the scopes it was opened on, whole. Each consumer the composition root names has one, held by
 *  that consumer alone, and keeps its own positions. */
// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
export type Projector = Branded<object, "Projector">;

/** That consumer's projector is already open. */
export type ProjectorTaken = "projector_taken";

/** Takes the record kernel, the package that is to read and the scopes it reads (the project scope standing for every
 *  project's), and returns its projector, or refuses; each package has one. Called by the composition root, at startup,
 *  once for each consumer it names, which it gives the projector. A projector reads what no caller may be shown, so the
 *  list of those named is the list of packages trusted with it. */
// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
// canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
export const openProjector: (
  record: RecordKernel,
  consumer: PackageName,
  scopes: readonly Scope[],
) => Outcome<Projector, ProjectorTaken | ScopesEmpty> = openProjectorImpl;

/** Where a projector reads: a team-wide scope, or one project's. A place whose scope the projector was not opened on,
 *  or in which no package is bound to the record, is a defect and throws. */
export type ProjectorPlace = { readonly scope: Exclude<Scope, "project"> } | { readonly project: Id<string> };

// ---- the audit ----

/** What an audit check may ask beyond what the record holds: whether bytes exist under a content address, answering
 *  `null` when it cannot tell. Given to the record kernel's audit by the composition root. */
export type BytesProbe = (address: Sha256Hex) => Promise<boolean | null>;

/** An audit check as its owner declares it: like a gate check, but run only by the audit, and able to ask whether
 *  bytes exist, which no write asks. */
export type AuditCheckSpec<C extends string> = Omit<CheckSpec<C>, "judge"> & {
  readonly judge: (
    subject: CheckSubject,
    read: CheckReader,
    probe: BytesProbe,
  ) => Promise<
    readonly { readonly code: C; readonly severity: ErrorSeverity | WarningSeverity; readonly path: string | null }[]
  >;
};

/** Takes a package's hold and an audit check, and adds it to the catalog under the package's name, returning its
 *  identity; or refuses as `registerCheck` does. Called at startup. */
// canon:cne6jn — What the audit finds on the record reaches members as a Noticed item
export const registerAuditCheck: <C extends string>(
  hold: RecordHold,
  check: AuditCheckSpec<C>,
) => Outcome<CheckId, CheckMalformed | CheckTaken | ScopesEmpty> = registerAuditCheckImpl;

// ---- what the record and `kernel/passages` ask of what is declared ----

/** A place in every record, for what one package is given for that record as it starts and needs at each call: the
 *  readers registered with it, the handles it is bound with. What is kept there stands in the record kernel itself,
 *  which the composition root holds, and goes with it; so the package holds nothing between requests, but only this
 *  place, which never changes. It is reached with the place alone, so a package gives its place to nobody, and no call
 *  leaves what is kept there changed. `holds` is never set: it says of what type the place is. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type RecordPlace<V extends object> = Branded<{ readonly holds?: V }, "RecordPlace">;

/** Returns a new place, empty in every record. A package makes each of its own once, as a constant. */
export const recordPlace: <V extends object>() => RecordPlace<V> = recordPlaceImpl;

/** Takes the record kernel and a place, and returns what is kept there, `null` for nothing, while startup lasts. Once
 *  the record has served a read or a write it is a defect and throws, as every registration does: a package that keeps
 *  a registration of its own asks this first. */
// canon:w090xd — The catalog is added to, never changed in place
export const startingAt: <V extends object>(record: RecordKernel, place: RecordPlace<V>) => V | null = startingAtImpl;

/** Takes the record kernel, a place and what is to be kept there. Called at startup; later, or where something is kept
 *  there already, it is a defect and throws. */
// canon:w090xd — The catalog is added to, never changed in place
export const keepAt: <V extends object>(record: RecordKernel, place: RecordPlace<V>, value: V) => void = keepAtImpl;

/** Takes a record kernel, a hold or a projector, and a place, and returns what is kept there for its record, `null`
 *  for nothing. It is asked in a call that is served, and ends the record's startup, whatever it returns: so nothing
 *  is registered after a call was answered without it. A value that this package didn't make is a defect and throws. */
// canon:w090xd — The catalog is added to, never changed in place
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const keptAt: <V extends object>(of: RecordKernel | RecordHold | Projector, place: RecordPlace<V>) => V | null =
  keptAtImpl;

/** Takes the record's own name, under which the kind of edge it registers itself is held (`CITES`), and returns a
 *  record kernel in which nothing else is declared. For `createRecord` alone, which the composition root calls: a
 *  kernel made by this without it serves no call. */
// canon:x3ec1n — The relationship vocabulary
export const openDeclarations: (self: PackageName) => RecordKernel = openDeclarationsImpl;

/** Takes the record kernel, what a package declares to the store of its name, its scope and its id kinds, and the
 *  bundle types it owns, and returns the package's hold, or refuses. For `bindRecordPackage` alone, which keeps the
 *  store's handle: a hold for whose package it keeps none reaches nothing, and the record throws at it. */
export const declarePackage: (
  record: RecordKernel,
  declaration: Pick<PackageDeclaration, "name" | "scope" | "idKinds">,
  types: readonly BundleType[],
) => Outcome<
  RecordHold,
  RecordPackageBound | TypeTaken | TypeDuplicated | KindNotDeclared,
  { readonly heldBy?: PackageName }
> = declarePackageImpl;

/** What a hold is: its package, that package's scope, and the project it was opened on (`onProject`; `null` for a
 *  team-wide package's, and for one not opened yet). */
export type HoldDeclared = {
  readonly owner: PackageName;
  readonly scope: Scope;
  readonly project: Id<string> | null;
};

/** Takes a package's hold and returns what it is. A value that `bindRecordPackage` or `onProject` didn't return is a
 *  defect and throws. */
export const holdDeclared: (hold: RecordHold) => HoldDeclared = holdDeclaredImpl;

/** Takes a projector and returns the scopes it was opened on. A value that `openProjector` didn't return is a defect
 *  and throws. */
export const projectorScopes: (projector: Projector) => readonly Scope[] = projectorScopesImpl;

/** Takes a package's hold and returns every row kind registered with its record so far (`registerRowKind`), by which
 *  an id is told to be a row's and of which kind. For `kernel/passages` alone, which has only a hold as it judges how
 *  a row stands (its `standsOutside`); of what other packages declared, nothing else is answered to a hold. Neither
 *  the owner nor its resolver is given: whether a row is held and seen is answered by `heldAndVisible`. */
export const rowKinds: (hold: RecordHold) => readonly IdKind<string>[] = rowKindsImpl;

/** A bundle type with the package that owns it and what its owner registered for it: the reader of what its files
 *  name, the reader of its focus, and the judges of its restrictions and of its releases, each `null` where there is
 *  none. */
export type DeclaredType = {
  readonly type: BundleType;
  readonly owner: PackageName;
  readonly fileReferences: FileReferencesReader | null;
  readonly focus: FocusReader | null;
  readonly restriction: RestrictionJudge | null;
  readonly release: ReleaseJudge | null;
};

/** A check of the catalog as its owner declared it, with its identity: one the gate runs, and the audit after it, or
 *  one the audit alone runs. */
// canon:2psv4g — There is one check codebase
export type DeclaredCheck = { readonly id: CheckId } & (
  | ({ readonly runs: "gate" } & CheckSpec<string>)
  | ({ readonly runs: "audit" } & AuditCheckSpec<string>)
);

/** What is declared in a record, for the record alone to ask. Each reader is `null` where none is registered.
 *
 *  - `type`: the bundle type of that name, `null` for none. `schema`: that type's schema at the version stamped, `null`
 *    where it declares no such version.
 *  - `ownWork`: the prefixes of the id kinds of which every type declared says that a limit tells whose work a bundle
 *    is (`BundleType`). A limit of any other kind, one of which no type is declared included, is a confidence.
 *  - `edgeKind`: whether a kind of edge of that name is registered.
 *  - `rowKind`: the owner and the resolver of the registered row kind the id is of, `null` for an id of none. It asks
 *    the resolver nothing.
 *  - `checks`: every check that applies to a bundle of that stamp in that scope, in the order they were registered. The
 *    record's own checks are its own and not among them.
 *  - `operation`: the operation the package declared under that name, the value `declareMechanicalOperation` returned;
 *    or, for one that a version kept names and nobody declares any longer, one of that name that may change nothing.
 *
 *  It gives what a reader or a judge is, never what one answers: what each kind of answer is taken for is the record's
 *  to say where it asks. */
// canon:9dh0gq — Checks are versioned with schema stamps
// canon:8cyw13 — The vocabulary of edge kinds is closed
export type Declared = {
  readonly team: TeamReader | null;
  readonly project: ProjectReader | null;
  readonly everyProject: EveryProjectReader | null;
  readonly use: UseReader | null;
  readonly type: (name: string) => DeclaredType | null;
  readonly ownWork: readonly string[];
  readonly schema: (stamp: SchemaStamp) => TypeSchema | null;
  readonly edgeKind: (name: string) => boolean;
  readonly rowKind: (id: string) => { readonly owner: PackageName; readonly resolver: RowResolver } | null;
  readonly checks: (stamp: SchemaStamp, scope: Scope) => readonly DeclaredCheck[];
  readonly operation: (owner: PackageName, name: string) => MechanicalOperation;
};

/** Takes the record kernel, ends its startup and returns what was declared. `kernel/record` calls it at every read and
 *  write it serves, so nothing is judged by a declaration made after another was. It takes the kernel and never a
 *  hold, since what it gives, the readers and the judges, is no package's to call but the record's. */
// canon:w090xd — The catalog is added to, never changed in place
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const declaredIn: (record: RecordKernel) => Declared = declaredInImpl;
