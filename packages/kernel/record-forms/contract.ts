// The contract of `kernel/record-forms`: what each act on the record is asked and what it answers. The form of a write,
// a change of state, a deletion, an expunging, an annotation, a restriction, a release and a cascade, with what each
// answers; what a read, a projector and the audit give; and the codes by which they refuse. It holds types alone: it does
// nothing, keeps no table and has no handle on the store. Whether an act may be done is judged in `kernel/record`, and
// there alone.
//
// A name in a comment that this contract doesn't declare is an item of `kernel/record`: its own, or one it passes on from
// `kernel/record-declared`; but for `NotCitable` and `readPassage`, which are `kernel/passages`', `frontMatterCarries`,
// which is `kernel/grammar`'s, and `Sight`, which is `kernel/ops`'. Where a comment tells how the record behaves, the
// behavior is `kernel/record`'s, which passes on every item here; other packages take them from there.

import type {
  AnnotationId,
  Branded,
  FrontMatterFields,
  Id,
  Instant,
  ObjectTypeName,
  SchemaStamp,
  Sha256Hex,
  Slug,
} from "@civicsmith/kernel-grammar";
import type { CallContext, CallerClass, ForeignCode } from "@civicsmith/kernel-ops";
import type {
  CascadeEvent,
  Change,
  Edge,
  EdgeKind,
  Finding,
  HeldFile,
  LargeFile,
  MechanicalOperation,
  RecordHold,
  ReleaseEntry,
  RestrictionEntry,
  StateName,
  UsesUnreadable,
  VersionKey,
  Writer,
} from "@civicsmith/kernel-record-declared";
import type { Actor, ExpungeGround, HoldAnswer, PackageName, Row, Scope, TableName } from "@civicsmith/kernel-store";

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

/** The file names a passage, a document or a row the caller may not see, or one no longer held, or what it names could
 *  not be read, or its owner keeps it from this call; these are not told apart. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type FileWithheld = "file_withheld";
/** The owner of the bundle's type has not said what the type's files name, so none but its document is given. */
export type FilesUndeclared = "files_undeclared";

/** A version of which the note of an edge was cut back (`cutEdgeNotes`), as its tombstone holds it: the version, the
 *  member and the instant. It was not removed then: it stood on as it was, but for the note. What was cut, and of which
 *  edge, is told nowhere. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type VersionCut = { readonly version: VersionKey; readonly by: Actor; readonly at: Instant };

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
 *  project, and never by one from whom the material of any of them is kept away (`Sight.keptAway`). Where its type's
 *  limits are a confidence (`BundleType.limit`), and they are unless the type says otherwise, a project opens it only
 *  to who has joined it, and not to who only reads its work (`Sight.readsOnly`). The creator must see each project it
 *  names, and have joined it where the limit is a confidence, unless what the bundle was captured from is limited to it
 *  already. To any other caller it is answered exactly as an id not held, and is counted nowhere: in every read, its
 *  history and its dependents, the change feed read under a context, the flags and citations a write
 *  names, the gate's reader and its checks (an edge naming it does not resolve, as one naming an id not held), `judge`,
 *  and the audit read under a context. Nor is a write refused on its account: a retirement whose only live citers the
 *  caller may not see is not refused (`RetirementCited`), and those citers are flagged instead. The restriction is kept
 *  after a gated deletion; it is never narrowed, is widened by `widenRestriction` alone, and is lifted only by a release
 *  (`releaseRestriction`). A bundle that stands unrestricted may be restricted then, where its type's owner lets it
 *  (`restrictBundles`). It limits who sees the bundle, not what cites it: a bundle seen more widely, written by a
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
 *  wrote, written over whatever the document states, and a document written under a wrong team keeps it. `follows` names
 *  a document the whole of whose history was expunged, where the revision takes out what the bundle read from it: a
 *  mechanical write over a version one of whose texts names that document may then take something out of files, beside
 *  the fields its operation declares, and never add or change anything there: of a file that holds JSON, members and
 *  items, or a value with `null` left in its place; of any other, words. Over any other version it may change no file.
 *  Anything else is `fields_undeclared`. `until`, beside `follows`, names instead a document that stays while a file of
 *  it gave way, by the instant at which it did as `originalsOf` tells it: such a write may take out the same, and which
 *  passages were read before that instant its package knows alone. An instant at which no file of it gave way allows
 *  nothing. */
// canon:343836 — A write over a stale base is never silently applied
// canon:xvg0vd — The store's recorded producing team governs
// canon:n69qqm — Documents already written under a wrong team are not rewritten
// canon:ja743p — A mechanical write changes only its operation's declared fields
export type Revising = {
  readonly bundle: Id<string>;
  readonly base: VersionKey;
  readonly follows?: Id<string>;
  readonly until?: Instant;
};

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

// ---- expunging a bundle's history ----

/** Every version the bundle has had, and every annotation it held with its answer. */
export type EveryVersion = "every";

/** An expunging of a bundle's history asked for: the bundle, what the litigation hold's check answered of that bundle
 *  (`kernel/store`'s `askHold`), and either the versions to remove and the ground, for a member's own act, or `follows`:
 *  the document whose own expunging this one follows, for what the bundle read out of it. The versions are then those,
 *  the live one apart, of which a text names that document, as the record finds them; the ground and the member are
 *  those of the act that expunged the whole of its history, as the record tells them; and the call may be the
 *  scheduler's.
 *
 *  With `until`, the document stays, and what is followed is a file of it that gave way at that instant, as
 *  `originalsOf` tells it: the ground and the member are those told with it. The versions are then, of those that name the
 *  document, each written up to that instant and at it, and each written later that says anything in a file that the
 *  live version doesn't, in `bundle.md` beside the fields the record computes, or holds a large file that the live one
 *  doesn't hold at that path: so a bundle that grew before it was written anew keeps none of the old
 *  words, and a version that holds only what the live one holds, read in the copy, stays. The bundle is therefore
 *  written anew first (`Revising`). A later version that differs from the live one for another reason goes too, and of a
 *  deleted bundle each that names the document. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type HistoryExpunging = {
  readonly bundle: Id<string>;
  readonly hold: HoldAnswer;
} & (
  | { readonly versions: readonly VersionKey[] | EveryVersion; readonly ground: ExpungeGround }
  | { readonly follows: Id<string>; readonly until?: Instant }
);

/** What an expunging of a bundle's history answers: the bundle, and the digests of the large files the versions removed
 *  held that no version left of it holds, whose bytes the caller then removes from the store of captured files, once it
 *  has seen that no other document is of them (`kernel/store`'s `deleteFile`). */
export type HistoryExpunged = {
  readonly landed: "history_expunged";
  readonly bundle: Id<string>;
  readonly largeFiles: readonly Sha256Hex[];
};

/** The expunging is not a member's own act: the context's class is not the interface's; or, of one that follows a
 *  document's, neither that nor the scheduler's, or no act expunged the whole of that document's history, or no file of it gave
 *  way at the instant named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ExpungingUnauthored = "expunging_unauthored";
/** The versions named are none, or one of them is not held of this bundle, which the detail names; or no version before
 *  the live one goes with the document or the file that the expunging follows; or every version was asked for, and neither a version nor an annotation of the bundle is left; or the one version to be read is not held
 *  of this bundle, or its document is not. */
export type VersionUnknown = "version_unknown";
/** The live version, or every version of a live bundle, was asked for. A live version is first replaced by a revision,
 *  and a live bundle first removed by a gated deletion, whose cascade flags what rests on it; the same transaction may
 *  hold both. */
// canon:tnxf4b — The removal of cited material is never silent
export type VersionLive = "version_live";
/** The bundle is held in the published scope, whose past editions stand: a later edition states the correction. One
 *  ground alone destroys something there: that a document is unlawful to hold. The record holds to the ground and to no
 *  more: that the document alone goes on it, with any table or figure made from it, and never a whole edition, is for
 *  the package that owns its type to judge before it asks. */
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export type EditionsStand = "editions_stand";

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

/** No annotation of that id is held on a bundle the hold reaches and the caller may see. */
export type AnnotationUnknown = "annotation_unknown";
/** The annotation is already addressed; an answer is never replaced. */
// canon:ddrzt8 — An annotation is never edited or deleted
export type AnnotationAddressed = "annotation_addressed";
/** The response is empty, or holds half of a surrogate pair, which no stored text keeps. */
// canon:jzbc4v — Addressing an annotation records the response, when and by whom
export type ResponseMissing = "response_missing";

// ---- withdrawing edges a machine made ----

/** Edges to withdraw: their kind, the bundle they lead to, and the operation that withdraws them, whose fields hold
 *  `references`. */
export type EdgesWithdrawn = {
  readonly kind: EdgeKind;
  readonly to: Id<string>;
  readonly operation: MechanicalOperation;
};

// ---- cutting the notes of edges ----

/** Notes to cut: the kind of the edges, a bundle they lead from or to, a function that takes a note and answers the
 *  shorter one, or `null` to leave it, and what the litigation hold's check answered of the whole store. */
export type EdgeNotesCut = {
  readonly kind: EdgeKind;
  readonly bundle: Id<string>;
  readonly shorter: (note: string) => string | null;
  readonly hold: HoldAnswer;
};

// ---- restricting what is held ----

/** A restriction asked for: held bundles the whole team may see, restricted together; the projects their sight is to be
 *  restricted to; the id of every project there is, in whose scopes what cites them is looked for, as
 *  `kernel/authority`'s `EveryProjectReader` answers; and the reason, one sentence. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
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
 *  named. The detail names those the caller may see, and sees to be so recorded or restricted, and says nothing of any other: where it names none, the code alone
 *  tells that there is one. A citation that is no edge is not read here. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type RestrictionCited = "restriction_cited";

/** What a restriction answers: an entry for each bundle, in the order named. */
export type Restricted = { readonly landed: "restricted"; readonly entries: readonly RestrictionEntry[] };

// ---- releasing a restriction ----

/** A release asked for: the restricted bundle and the reason, one sentence. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type Release = { readonly bundle: Id<string>; readonly reason: string };

/** The bundle is not restricted, or its restriction was already released. */
export type ReleaseUnrestricted = "release_unrestricted";
/** The caller is not a member acting in its own session (its context's class is not the interface's), or is one who may
 *  not release the bundle, nor widen its restriction: as its type's judge answers, or, for a type with none, for owning
 *  none of the projects it is restricted to, as the project reader reads them now. Of a widening that names what the
 *  bundle was made of: one of those isn't seen in every project asked for. */
export type ReleaseNotOwner = "release_not_owner";

/** What a release answers: its entry. */
export type Released = { readonly landed: "released"; readonly entry: ReleaseEntry };

// ---- widening a restriction ----

/** More projects asked for a restricted bundle: the bundle, the projects to add to those it is restricted to, and the
 *  reason, one sentence. A project named that it is restricted to already is passed over.
 *
 *  `follows` is given for a bundle made of others, by the package that owns it, so that it goes along with its
 *  material: every bundle it was made of, one at least. No judge of the type is then asked. Instead each of those must
 *  be held for the whole team, and be open or restricted to all the projects named at least, so that nothing is seen by
 *  more people than what it was made of. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type Widening = {
  readonly bundle: Id<string>;
  readonly projects: readonly Id<string>[];
  readonly reason: string;
  readonly follows?: readonly Id<string>[];
};

/** The bundle is restricted to every project named already. */
export type RestrictionCovers = "restriction_covers";

/** What a widening answers: its entry. */
export type Widened = { readonly landed: "widened"; readonly entry: RestrictionEntry };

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

/** The scope's feed holds no such cascade at that position: it was never there, or a purge of the whole store cleared
 *  it. */
export type CascadeUnknown = "cascade_unknown";

/** The bundle carries no re-evaluation flag. */
export type NotFlagged = "not_flagged";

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
 *  as the store's tombstone holds them, a version's bundle always among them. The projection drops what it holds from
 *  those rows and reads again what is left, which may be the same rows: a version of which a note was cut is still held
 *  (`cutEdgeNotes`), and so are the texts its bundle's versions name. */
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
