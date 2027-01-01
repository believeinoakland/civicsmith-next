// The contract of `slice/find`: finding what the record holds. A member types one query language and is answered in
// lanes: the documents, the passages of their text, the team's own text, passages already marked or typed, the
// registry's subjects, and one lane for each dimension, which answers by its own read. Here too are the counts of a
// search, the browse of everything held with no words, "find in this", and the selections members hold to act on.
//
// Every answer says what it looked in, how far it looked, and what it did not look in; an absence is never wider than
// that. Everything is answered through the call's own sight: what the call may not see is absent from every hit, count,
// order, position, bound and statement here, exactly as if it were not held. Nothing here writes to the record or to
// the log of looks: a search is not logged, and a match becomes a fact only by the act of the package that keeps such
// facts. It lives in the corpus, where documents' text is; it keeps an index of that text and of the team's own, and no
// copy of any dimension's rows.

import type { Figure, FigureFault } from "@civicsmith/found-calc";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { View } from "@civicsmith/found-jurisdictions";
import type { Extent } from "@civicsmith/found-passages";
import type { QueryArm, QueryField, QuerySort, QueryWarning } from "@civicsmith/found-query";
import type { Acquiring, TextRepair, TextShown } from "@civicsmith/intake-acquisition";
import type { Capturing, InformationId } from "@civicsmith/intake-capture";
import type { AsData, HeldWhy } from "@civicsmith/intake-file-safety";
import type { CellShown, ContentUnread, Interpreting, Named, StandingTold } from "@civicsmith/intake-interpretation";
import type { BroughtIn, HeldDocument, Reviewing } from "@civicsmith/intake-review";
import type { NothingReads, ReadKind, TextKeeping, UnitNumber } from "@civicsmith/intake-text";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type { ArgumentsMalformed, EveryProjectReader, NotASession } from "@civicsmith/kernel-authority";
import type { DimensionsReader, FindItem, SearchLevel } from "@civicsmith/kernel-dimension";
import type { Branded, Id, Instant, JsonValue, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { BundleView, Projector, RecordHold, StateName } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  OwnerRebuild,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
  Scope,
  Transaction,
} from "@civicsmith/kernel-store";
import type { ContentShown, Contents, HoldsContent, ObservationShown } from "@civicsmith/slice-content";
import type { Entities, Entity, EntityId } from "@civicsmith/substrate-entities";
import {
  browse as browseImpl,
  checkIndex as checkIndexImpl,
  countMatches as countMatchesImpl,
  countValues as countValuesImpl,
  FIND_PACKAGE as FIND_PACKAGEImpl,
  findInThis as findInThisImpl,
  holdSelection as holdSelectionImpl,
  mySelections as mySelectionsImpl,
  readSelection as readSelectionImpl,
  releaseSelection as releaseSelectionImpl,
  remakeIndex as remakeIndexImpl,
  search as searchImpl,
  vocabulary as vocabularyImpl,
} from "./src/declare.ts";
import { forgetFound as forgetFoundImpl } from "./src/forget.ts";
import { findRebuild as findRebuildImpl } from "./src/readings.ts";
import { stillSeen as stillSeenImpl } from "./src/seeing.ts";
import { selectionHeld as selectionHeldImpl, setMoved as setMovedImpl } from "./src/selections.ts";
import { findStanding as findStandingImpl, searchStanding as searchStandingImpl } from "./src/standing-asks.ts";
import {
  registerFocus as registerFocusImpl,
  registerMarks as registerMarksImpl,
  registerTeamText as registerTeamTextImpl,
  startFind as startFindImpl,
} from "./src/start.ts";
import { subjectsIn as subjectsInImpl } from "./src/subjects-in.ts";
import {
  ASSISTANT_HITS_MAX as ASSISTANT_HITS_MAXImpl,
  DOCUMENTS_NAMED_MAX as DOCUMENTS_NAMED_MAXImpl,
  EXCERPT_MAX as EXCERPT_MAXImpl,
  FIND_DOCUMENTS_MAX as FIND_DOCUMENTS_MAXImpl,
  HITS_MAX as HITS_MAXImpl,
  NARROWED_MAX as NARROWED_MAXImpl,
  QUERY_MAX as QUERY_MAXImpl,
  SELECTION_ITEMS_MAX as SELECTION_ITEMS_MAXImpl,
  SELECTION_TERM_SECONDS as SELECTION_TERM_SECONDSImpl,
  SELECTIONS_MAX as SELECTIONS_MAXImpl,
  TALLY_MAX as TALLY_MAXImpl,
  TERM_MAX as TERM_MAXImpl,
  VALUES_MAX as VALUES_MAXImpl,
} from "./src/values.ts";

// ---- binding ----

/** What find declares to the store and to ops: its name, the corpus, its tables and its dependencies. The index is
 *  derived, from the documents' text and from the record, and never exported. Every row of it about a document or a
 *  bundle names that one, so a purge takes it. A selection is its holder's alone and never exported: it names what it
 *  holds by id and place, with no word of it, and keeps the search it was made of, if one, until its term ends. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:sp4px8 — The text index is kept inside the protected store
// canon:4nrjbb — Every piece of data is marked authoritative or derived
export const FIND_PACKAGE: PackageDeclaration<CorpusScope> = FIND_PACKAGEImpl;

/** Find's handle, given by the composition root to the packages that depend on it. */
export type Finding = Branded<object, "Finding">;

/** What find is given at startup: its store handle; its hold on the record and its projector, opened on every scope
 *  whose bundles hold text the team writes and on the corpus, and which scopes those are; the reader of every project's
 *  id, for that projection alone; the dimensions' registry; the handles of capture, review (what is held of a
 *  document, and those newer), withholding (which tells of a document expunged), provenance, the text of
 *  documents, what it means, acquisition (where each text stands), content and entities; its holds on ops and the
 *  scheduler; the team's jurisdiction, in whose zone a day is read; the view of the active profiles, whose language's
 *  words "find in this" reads by; `readAlike`, which answers at once every office read as the same one as an entity's
 *  id, itself among them (`officesReadAlike` of `substrate/organisations`); the clock; and the randomness its selections' ids are drawn from. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type FindStart = {
  readonly store: PackageStore;
  readonly record: RecordHold;
  readonly projector: Projector;
  readonly scopes: readonly Scope[];
  readonly everyProject: EveryProjectReader;
  readonly dimensions: DimensionsReader;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly provenance: Provenance;
  readonly text: TextKeeping;
  readonly interpreting: Interpreting;
  readonly acquiring: Acquiring;
  readonly contents: Contents;
  readonly entities: Entities;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly jurisdiction: () => Jurisdiction;
  readonly view: () => View;
  readonly readAlike: (entity: EntityId) => readonly EntityId[];
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";
/** A dimension's lane cannot have its name (`DimensionLane`): another dimension's has it, a lane or an arm of find's
 *  own, or the query language keeps the word for itself; the detail names it. */
export type LaneNameTaken = "lane_name_taken";

/** The parts of find that run on the alarm. */
// canon:m7q03v — What hangs on the alarm
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export type FindConsumer =
  /** Brings the index of documents' facts and of the team's text up to the record, purges and expungings first, and
   *  makes the index again where it is missing or was made by an earlier form of it, documents' text included, as after
   *  a copy is restored. It keeps its place in each scope and project, written last in the transaction of what it took
   *  in, so a run cut short goes on where it stood and one made twice changes nothing. Its wake is now while any place
   *  holds something it has not taken in, and none otherwise. */
  // canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  // canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
  | "find-projection"
  /** Lets go of the selections whose term has ended. It wakes when the next one ends, and not at all when none is
   *  held. */
  // canon:22rztf — A selection is a lease whose term is published when it is made
  | "selection-sweep";

/** Takes what find is given; gives `intake/text` its text index (`registerTextIndex`); gives withholding what
 *  forgets a removed document (`forgetFound`); registers its consumers; provides every op below; and returns the
 *  handle, or refuses. Called once by the composition root, at startup, after every dimension has registered; the root
 *  then fills the slots below.
 *
 *  A document's text is searched from the commit that lands it: each batch as it is read, only the current reading's,
 *  and none while the document is out of use. It is kept with whoever may see the document, set in the same
 *  transaction, and a document whose limits could not be read is found by nobody. Every other change of the record,
 *  that a document or an item was opened to the team among them, is in the next search's answer, as `search` says.
 *
 *  Every statement over the index is made in one place, which takes the call's context and puts its sight in the
 *  statement; there is no other way to the index, and one made without it throws. A context whose sight is of nothing
 *  finds nothing in what is not open to the team, and the stranger's class reaches no op here. */
// canon:88715r — The index is maintained in the same write that changes what it indexes
// canon:bjba2f — The index holds the text of the capture's current chain only
// canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
// canon:2s3313 — Every search statement is compiled through one function that returns the gate, the only gate
// canon:egkbtw — Gate, on a search
// canon:2bgt64 — The store refuses a statement without the gate, and a check asserts no search reaches it another way
// canon:z5vt08 — An unrecognized viewer sees nothing
// canon:7xc2hd — The public never reaches the working record
// canon:w68hrt — Document text is visible to members only, and the public checking surface never reads it
// canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
export const startFind: (
  start: FindStart,
) => Outcome<
  Finding,
  RegistrationRefused | LaneNameTaken | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string; readonly name?: string }
> = startFindImpl;

// ---- the lanes ----

/** A dimension's lane: what follows the last `-` or `/` in its package's name where that is one word, such as `money`
 *  for `substrate/money`; and all that follows the tier's name, its words joined by underscores, as `case_drafts` for
 *  `slice/case-drafts`. */
export type DimensionLane = Branded<string, "DimensionLane">;

/** Where a search looks, each lane with its own order, and nothing ranked, merged or added up across them.
 *
 *  `documents`: each document by what the record holds of it. `passages`: the text of documents, by its indexed units.
 *  `team`: what members and the assistant wrote, by the bundles it is in. `content`: passages already marked, cited or
 *  typed. `subjects`: the registry's people, offices, bodies and other entities, by their names. Any other is that of
 *  a package which declares an answer to a search to `kernel/dimension`, whose records it answers itself: every
 *  dimension, and a slice whose rows are to be found, as a finding's legs. */
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
// canon:w5j55g — Search at content grain
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export type Lane = "documents" | "passages" | "team" | "content" | "subjects" | DimensionLane;

/** A lane as the vocabulary tells of it: its name; the level a search of it is a search of, `documents` for the lane of
 *  that name, `content` for passages and content, `meaning` for every other; and the types of record it answers, `null`
 *  for the first, second, fourth and fifth. */
// canon:xv7by1 — Level, in a search
export type LaneTold = {
  readonly lane: Lane;
  readonly level: SearchLevel;
  readonly types: readonly ObjectTypeName[] | null;
};

// ---- the vocabulary ----

/** The fields a member may ask of a document, a closed list; those marked "both" may be asked of the team's own items
 *  too, and those marked "all" of the team's items and of a dimension's records. `name` (both): its name, or an item's
 *  title. `address`: the address it is of, by its words. `site`: the host of that address, whole. `authority`: the body
 *  that issued it, as named, undetermined where it was not determined. `type` (all): `document`, or the type of the
 *  item or the record; its words are every type a lane answers. `state` (both). `entered`: the day it came into the
 *  record. `changed` (both): the day of its last version. `grade`: the letter of its copy. `source`: how the
 *  publisher's copy stands, or `not_looked`. `newer`: whether the record holds a version the source served later:
 *  `held`, `none` or `untold`. `text_state`: how its text stands, as the tally counts it. `repair`: why its text could
 *  be read better than it was, by `intake/acquisition`'s words, several where there are several, or `none`. `format`:
 *  what its bytes are. `document_kind`: what kind of document it was recognized as, several where it is several.
 *  `set_aside`: `yes` or `no`. `about` (all): an entity it names or concerns, by id; of a record, one of those it
 *  concerns. An office asked for, here or in an id a dimension's record holds, counts each office read as the same one
 *  (`readAlike`); what is found names the one recorded. To a caller that is no member a document names nothing by a text kept inside the team (`keptFrom` of
 *  `intake/text`), and one that holds such a text is undetermined in `about`, whatever that text says, unless the rest of
 *  it names the entity. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:421g38 — A source's address and authority are searchable
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
// canon:pr6j14 — "No newer version" is said only where the version history was read
// canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
// canon:twvbj2 — On the content axis, the engine version is what makes a held result out of date
export type DocumentField =
  | "name"
  | "address"
  | "site"
  | "authority"
  | "type"
  | "state"
  | "entered"
  | "changed"
  | "grade"
  | "source"
  | "newer"
  | "text_state"
  | "repair"
  | "format"
  | "document_kind"
  | "set_aside"
  | "about";

/** The fields a member may ask of the team's own items besides those a document shares (`name`, `type`, `state`,
 *  `changed`, `about`): `project`, the project an item is kept in, by id; and `awaits_review`, `yes` or `no`. Each
 *  type's own fields are asked as its type and the field's name, such as `inquiry.priority` (`TeamText.fields`). */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export type TeamField = "project" | "awaits_review";

/** The parts of `passage:`, asked of one unit of a document's text. `words`: words found in that one unit, a proximity
 *  never across two; it is the part a bare value is asked of. `part`: the kind of unit, such as `footnote` or
 *  `comment`. `says`: `document` for the document's own text, `envelope` for what the file carries beside it. `hidden`:
 *  whether the file is known to hide it, `yes` or `no`; `no` never says that all its words show. Every kind is searched
 *  unless a query leaves one out. */
// canon:vsw90h — Arm
// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
export type PassagePart = "words" | "part" | "says" | "hidden";

/** The parts of `content:`, as `slice/content`'s `contentWhere` takes them. `place`: the kind of place, the part a bare
 *  value is asked of. `stale`: `yes` or `no`. `made_by`: `member`, `assistant` or `system`. `cap`: a letter,
 *  `undetermined` or `does_not_apply`. `cap_under`: a letter, for caps that are a weaker one. `how`: how the place was
 *  read. `cited`: whether a leg the call may see cites it, `yes` or `no`. */
// canon:vsw90h — Arm
// canon:w5j55g — Search at content grain
// canon:df2y4r — A question about content with no chain or no cap answers "does not apply"
export type ContentPart = "place" | "stale" | "made_by" | "cap" | "cap_under" | "how" | "cited";

/** A package some of whose types of record no search looks in, since it declares no answer to one. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export type NoAnswer = { readonly owner: PackageName; readonly types: readonly ObjectTypeName[] };

/** What a member can type, as it stands: the lanes; every field, with the lanes whose own things hold it, a dimension's
 *  as its lane and the field's name (`money.amount`); the arms `passage` and `content`; and the types of record a
 *  dimension answers to no search, which no search looks in. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export type VocabularyShown = {
  readonly lanes: readonly LaneTold[];
  readonly fields: readonly (QueryField & { readonly of: readonly Lane[] })[];
  readonly arms: readonly QueryArm[];
  readonly notSearched: readonly NoAnswer[];
};

/** Answers the vocabulary. Admitted to a member's session and to the assistant. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const vocabulary: Op<Record<never, never>, VocabularyShown, ArgumentsMalformed, "look"> = vocabularyImpl;

// ---- where a search looks ----

/** What a member narrows a search, a browse or a count to: what changed after an instant; what they themselves watch;
 *  what anyone flagged for a second look; or what awaits a member's review, which is a document still at `collected`
 *  and not set aside, or an item in a state its type says awaits one. A passage, a piece or a record is narrowed by its
 *  documents, and a subject by its own marks; no subject awaits a review, and none says when it changed, so by those
 *  two the subjects are not searched, and say so (`asks_elsewhere`).
 *
 *  In every op that takes one, and in a selection's search, `watched` is of the caller alone: to the assistant nothing
 *  is watched, whatever its member watches. */
// canon:r36beb — "Find in this", and browse
// canon:25nyjs — A watch mark is read back only to the member who set it
// canon:86wenk — An AI credential sees no more than the one it acts for
export type Only =
  | { readonly only: "changed_since"; readonly since: string }
  | { readonly only: "watched" }
  | { readonly only: "flagged" }
  | { readonly only: "awaiting_review" };

/** Where to look, as a caller asks it. `focus`: what one project's selection names, which is where whoever works in a
 *  project starts. `whole`: the whole record; `from` is the project whose focus the member stepped out of, `null` for
 *  one who was working in none. `documents`: at most `DOCUMENTS_NAMED_MAX` documents, by id. `selection`: the caller's
 *  own selection, by id. It decides where a search looks, and never what the caller may see. */
// canon:ejktdf — Search, traversal and the assistant's looking start inside the project's selection, with the whole record one visible step away
// canon:kqqm58 — A search starts in the project's focus, with the whole record one visible step away
// canon:sj96jq — The focus decides what is shown first, never what a member may see
export type Within =
  | { readonly in: "focus"; readonly project: string }
  | { readonly in: "whole"; readonly from: string | null }
  | { readonly in: "documents"; readonly documents: readonly string[] }
  | { readonly in: "selection"; readonly selection: string };

/** The most documents `Within` names one by one. */
export const DOCUMENTS_NAMED_MAX: 200 = DOCUMENTS_NAMED_MAXImpl;

/** Where an answer looked: for a focus, the project, and how many documents and other things its selection names that
 *  the call may see, both zero for one that names none, of which nothing is found; for the whole record, the project
 *  stepped out of, by which the answer says that the member widened; else how many of the things named the call may
 *  see. A document named that the call may not see is left out and not told of.
 *
 *  Inside a focus, a set of documents or a selection, a lane looks at its things that rest on one of the documents
 *  named (`Query` says which those are); the team lane also at the items named and, in a focus, the project's own; the
 *  content lane also at the pieces of the observations named; the subjects lane at the subjects named. */
// canon:ejktdf — Search, traversal and the assistant's looking start inside the project's selection, with the whole record one visible step away
// canon:kqqm58 — A search starts in the project's focus, with the whole record one visible step away
// canon:ec0aqr — When a member widens to the whole record, the answer says that they did
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
// canon:m3nb22 — A count is a disclosure
export type WithinTold =
  | { readonly in: "focus"; readonly project: Id<string>; readonly documents: number; readonly others: number }
  | { readonly in: "whole"; readonly widenedFrom: Id<string> | null }
  | { readonly in: "documents" | "selection"; readonly documents: number; readonly others: number };

/** The project is not one the call sees in full, or none has that id; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ProjectUnknown = "project_unknown";
/** What a project's selection names cannot be read now, or no package yet says. Nothing was searched, and the whole
 *  record was not searched in its place. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type FocusUnreadable = "focus_unreadable";
/** Who watches or flagged what cannot be read now, or no package yet says. */
export type MarksUnreadable = "marks_unreadable";
/** The caller holds no selection of that id: it never existed, its term ended, it was let go, or it is another
 *  member's. They are not told apart. */
// canon:7k1ch7 — An expired selection and one that never existed answer identically
// canon:wfdzn6 — A selection is held by the system, not by the client
export type SelectionUnknown = "selection_unknown";
/** Why where to look is refused. */
export type WithinRefused = ProjectUnknown | FocusUnreadable | MarksUnreadable | SelectionUnknown;

// ---- a search ----

/** What a member types, in `found/query`'s grammar.
 *
 *  Every thing a lane answers rests on documents: a document on itself; a passage and a piece of content on theirs; a
 *  record of a dimension on those it cites; an item of the team's on those its edges name. A piece of a member's
 *  observation rests on that observation, an item of the team's, in a document's place. A subject rests on none. Only
 *  what the call may see counts here: a thing it sees that names a document it may not is asked as if it did not name
 *  it.
 *
 *  What stands side by side must all hold, and each part is asked so: of the thing itself, where the lane's things hold
 *  it; else of one document the thing rests on, which must meet all such parts together. What is asked there of one
 *  owner, a dimension or `content:`, is met by one record or piece of its on that document. So `sewer
 *  money.amount:>5000` finds the passages that say "sewer" in documents a money fact over 5,000 rests on, and a second
 *  condition on `money` is asked of that same fact. A part that neither the lane's things nor a document can hold is
 *  false there: beside an `OR` the rest is still asked, and what excludes it excludes nothing. A lane is not searched,
 *  and says so, only where the query can then hold of nothing in it.
 *
 *  Where nothing asked fails of a thing and something asked is undetermined of it, it is given, marked with what is
 *  (`Hit`), and counted apart: it is neither left out nor taken to match.
 *
 *  Words match, in each lane: a document's name, address and issuing body; a passage's text, with the number its list
 *  or outline shows it by; an item's title and text; what a member typed of a part, in the content lane, since the
 *  other words there are the passages'; a subject's name and aliases; the texts a record shows. `text:` words are the
 *  team's own text alone, which no other lane holds. */
// canon:xympyj — One grammar, and one compiler that turns it into every statement a search runs
// canon:pbn3q9 — A bare string of several words means all of them
// canon:qvabwp — Phrases, a prefix marker, proximity, nested and/or/not and field-limited terms are always available
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
// canon:421g38 — A source's address and authority are searchable
// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
export type Query = string;

/** What is asked of a search: the query; where; what it is narrowed to, `null` for nothing; the lanes to look in, by
 *  name, `null` for all; inclusive local days in which a dimension's record must hold or have happened, `null` for
 *  any, and with any given only the dimensions are searched, since nothing else holds on a day; and how parts side by
 *  side are joined: `null` for all of them, with the wider reading run where that finds nothing (`SearchAnswer`);
 *  `any` for the wider one outright; `all` for all of them and no wider one, as to look on where the first look by all
 *  of them was cut.
 *
 *  A lane that cannot ask in one read for any of several parts, as where one is a dimension's condition or one of
 *  `content:`, asks for each part by itself, in the order typed, and gives and counts a thing once, at the first part
 *  it meets. */
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
// canon:k8nvg1 — When all the words find nothing, the any-of-them reading is run and the answer says so
export type SearchAsk = {
  readonly query: Query;
  readonly within: Within;
  readonly only: Only | null;
  readonly lanes: readonly string[] | null;
  readonly on: { readonly from: string; readonly to: string } | null;
  readonly join: "all" | "any" | null;
};

/** A position in what one read here answered, to read the next page after. It is opaque, and tells whoever holds it
 *  nothing: neither what was passed over, nor any figure of relevance, nor a bound reached for something the call may
 *  not see. It is good for the caller it was given to and the ask it was made for alone. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:ne30sk — Relevance is published as an order, never as a score
export type FindPosition = Branded<string, "FindPosition">;

/** The most hits one lane answers at once. A larger limit is read as this one, and one that is no positive whole number
 *  as 1; the assistant is given `ASSISTANT_HITS_MAX`. Each answer states the limit it applied. */
// canon:xy94zf — An answer is an envelope that states the limit applied and whether it was cut
export const HITS_MAX: 200 = HITS_MAXImpl;
/** The most hits one lane answers the assistant at once. */
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
export const ASSISTANT_HITS_MAX: 50 = ASSISTANT_HITS_MAXImpl;
/** The longest query, in characters. */
export const QUERY_MAX: 2_000 = QUERY_MAXImpl;

/** The query is longer than `QUERY_MAX`. */
export type QueryTooLong = "query_too_long";
/** The query has more parts than one statement of the index can carry, however short it is. It is refused whole; no
 *  part is left out unsaid. */
// canon:3qjs2b — A query needing more arms than one statement allows is refused, with the reason
// canon:a4vs5c — What the platform measured
export type QueryTooLarge = "query_too_large";
/** An `OR` or an exclusion that was typed takes in a condition on a dimension's own field, or one of `content:`, beside
 *  something else or another of them, or an exclusion is of one alone. Those are asked of their owners, each together
 *  with the rest. A wider reading is never refused so: it joins whole parts, and each is asked by itself
 *  (`SearchAsk`). */
export type JoinUnsupported = "join_unsupported";
/** A lane named is none of the vocabulary's. */
export type LaneUnknown = "lane_unknown";
/** The position given is not one this read made for the same ask. */
export type PositionMalformed = "position_malformed";

/** Why a search is refused. A query that could be read only in part is no refusal: its warnings say so. */
export type SearchRefused =
  ArgumentsMalformed | WithinRefused | QueryTooLong | QueryTooLarge | JoinUnsupported | LaneUnknown;

/** What cut a look short. `own_bound`: the bound the lane's owner sets on one look. `narrowing`: another lane, which it
 *  names, was run first to say which documents to look in, and gave more than are carried over (`NARROWED_MAX`) or was
 *  itself cut. `within`: the focus or the selection names more documents than are carried over. */
export type Cut =
  { readonly by: "own_bound" } | { readonly by: "narrowing"; readonly lane: Lane } | { readonly by: "within" };

/** How far one lane was looked in for an answer. `whole`: everything of it the call may see, within what was asked.
 *  `bounded`: something cut the look, and every cut is given, at least one; an absence is then of what was looked at
 *  alone. The lane's next page takes the look up where it ended, going on to the documents that were not carried over;
 *  only where a field orders the hits is what lies past a cut on no page. */
// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:xy94zf — An answer is an envelope that states the limit applied and whether it was cut
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
export type Looked =
  { readonly looked: "whole" } | { readonly looked: "bounded"; readonly cuts: readonly [Cut, ...Cut[]] };

/** The most documents carried over to a lane at once, from the narrower lane that was run first or from the focus or
 *  the selection looked in. */
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
export const NARROWED_MAX: 1_000 = NARROWED_MAXImpl;

/** Why a lane was not searched. `asks_elsewhere`: what is asked, or what it is narrowed to, can hold of nothing in it,
 *  since neither its things nor their documents hold such a thing. `nothing_asked`: nothing was typed that selects
 *  anything there, as a field alone selects no one passage. `unreadable`: its owner could not answer, with the owner's
 *  code, or answered against its promise (`answer_nonconforming`), and the other lanes stand. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type NotSearched =
  | { readonly why: "asks_elsewhere" }
  | { readonly why: "nothing_asked" }
  | { readonly why: "unreadable"; readonly code: ForeignCode | "answer_nonconforming" };

/** The order a lane's hits are in, whatever was asked: by relevance, where words were asked of a lane of text
 *  (documents, passages, the team's), worked out over what the call may see and never given as a figure; by a field the
 *  query sorts by, in the lanes that hold it; else the lane's own: documents and the team's items the last changed
 *  first, passages and pieces by document and place, subjects by name, a dimension's as its owner has it, and so within
 *  each type where they are put by `type`. Every order ends in the thing's own id. Where a lane is asked part by part
 *  (`SearchAsk`), or some documents after others (`Looked`), the order holds within each.
 *
 *  Unless a field orders them, documents on one page that hold the same data stand together where the first of them
 *  would, the later state first, so far as each is told of the others (`StatesOfData` of `intake/interpretation`, at most
 *  100 for one thing measured). */
// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
// canon:gtsnmp — The default order is relevance
// canon:ne30sk — Relevance is published as an order, never as a score
// canon:6ay3kf — Relevance is computed only over what the viewer can see
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
export type OrderTold =
  | { readonly by: "relevance" }
  | { readonly by: "field"; readonly field: string; readonly descending: boolean }
  | { readonly by: "own" };

// ---- what a hit is ----

/** What a hit is, by a key that stays the same for as long as the thing is held, so whoever asks the same again can
 *  tell what is new. A passage's is of its document and place, not of the reading or of the words asked. A match's in
 *  `findInThis` is also of its kind and of what was read there, the entity, the amount, the date or the words, and,
 *  where one place holds two alike, of which of them it is: no two matches of one answer share a key. Opaque. */
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
export type MatchKey = Branded<string, "MatchKey">;

/** What every hit carries: its key; and what of the ask is undetermined for it, by the name of the field or the part as
 *  a query writes it (`grade`, `content:cap`), and `on` for the days asked, whether the thing itself or the document
 *  asked of leaves it so. Empty for a thing that matches. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export type Hit = { readonly key: MatchKey; readonly undetermined: readonly string[] };

/** Some words of a hit, from the page's own hits alone: at most `EXCERPT_MAX` characters around the first match, line
 *  breaks kept; where in them the words asked for stand, by offset; and whether anything was left out before and
 *  after. They are what a document or a person said, shown as quoted data. */
// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
export type Excerpt = {
  readonly text: string;
  readonly matches: readonly { readonly from: number; readonly to: number }[];
  readonly cutBefore: boolean;
  readonly cutAfter: boolean;
};
/** The longest excerpt, in characters. */
export const EXCERPT_MAX: 300 = EXCERPT_MAXImpl;

/** A document found: its id, whose facts the answer's `documents` gives. A document out of use is found by what
 *  the record holds of it, and says that it is. */
// canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
export type DocumentHit = Hit & { readonly document: InformationId };

/** A passage found: its document; the unit of its text, with its number, what kind of part it is, whether it is the
 *  document's own text or its envelope's, whether the file is known to hide it (`hidden`), `false` never saying that
 *  all its words show, and its place, which is what a citation names; the words around the match; and whether a
 *  machine read any of it from a picture. Finding it makes no content. */
// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
// canon:rg6180 — Content comes into being on the first reference to it; searching creates none
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
export type PassageHit = Hit & {
  readonly document: InformationId;
  readonly unit: UnitNumber;
  readonly part: ReadKind;
  readonly says: "document" | "envelope";
  readonly hidden: boolean;
  readonly place: AsData<Extent>;
  readonly excerpt: Excerpt;
  readonly machineRead: boolean;
};

/** An item of the team's found: its id and type; its title, `null` for none; its state; the project it is kept in,
 *  `null` for none; when it last changed; and where words were asked, those around the match, with the part of the item
 *  they stand in, by its owner's code, and whether a machine wrote that part. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type TeamHit = Hit & {
  readonly item: Id<string>;
  readonly type: ObjectTypeName;
  readonly title: string | null;
  readonly state: StateName;
  readonly project: Id<string> | null;
  readonly changed: Instant;
  readonly excerpt: (Excerpt & { readonly part: string; readonly machineWritten: boolean }) | null;
};

/** A piece of content found, of a document or of a member's observation, as `slice/content` shows it, and the words
 *  around the match where what a member typed was searched. Where the piece says that its words are of more than its
 *  place (`wordsWider`), whoever shows it says that some may stand outside. */
// canon:w5j55g — Search at content grain
export type ContentHit = Hit & {
  readonly piece: ContentShown;
  readonly excerpt: Excerpt | null;
};

/** A subject found, and which of its names met the words, its label or an alias. */
export type SubjectHit = Hit & { readonly subject: Entity; readonly by: string };

/** A dimension's record found, as its owner answers it: what it shows, concerns and rests on, and its grounds. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:8ghvb1 — Undetermined is a first-class answer
export type RecordHit = Hit & { readonly found: AsData<FindItem> };

/** A lane's hits, by the kind of thing it answers. */
export type LaneHits =
  | { readonly of: "documents"; readonly hits: readonly DocumentHit[] }
  | { readonly of: "passages"; readonly hits: readonly PassageHit[] }
  | { readonly of: "team"; readonly hits: readonly TeamHit[] }
  | { readonly of: "content"; readonly hits: readonly ContentHit[] }
  | { readonly of: "subjects"; readonly hits: readonly SubjectHit[] }
  | { readonly of: "records"; readonly hits: readonly RecordHit[] };

/** A document a hit names, as `intake/review` answers it to the call; with where its text stands, so that a hit in a
 *  document read in part, or one held and why, is told as that; the releases of its file's holds, which whoever shows
 *  its words shows beside them; and what is told of its data. */
// canon:yh42e8 — A result carries its ids and its full provenance, not ids alone
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export type DocumentTold = HeldDocument & {
  readonly text: TextShown["state"];
  readonly releases: TextShown["releases"];
  readonly data: DataTold;
};

/** What is told of a document's data, read for each answer and kept in no index: how settled it says that is, `null`
 *  while it is out of use; and why it was brought in, with the later states of it that the call may see. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
export type DataTold = { readonly standing: StandingTold | null; readonly brought: BroughtIn };

/** A member's observation a piece of content is of, as `slice/content` answers it to the call, without its words. */
// canon:yh42e8 — A result carries its ids and its full provenance, not ids alone
export type ObservationTold = Omit<ObservationShown, "words">;

// ---- what was and was not searched ----

/** Why a document's text is not searched although its bytes are held and in use: it holds no text; its reading was
 *  refused whole, by `found/reading`'s word for why, but that what it calls `refused` is told apart, a document over a
 *  limit (`over_limit`) from one that is damaged or not what it says (`damaged`); or its text is read and the index of
 *  it is being made again. `register_rows`: its rows are a public register's, which a search of the record never takes
 *  in and the registers' own does. */
// canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
// canon:ve4433 — A container with no indexed unit says so on the capture
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export type NoTextSearched =
  | "no_text"
  | "no-reader"
  | "archive"
  | "format-undetermined"
  | "encrypted"
  | "over_limit"
  | "damaged"
  | "reader-ended"
  | "reader-failed"
  // canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
  | "register_rows"
  | "index_being_made";

/** Why a document's text is searched in part alone, the first that is true of it. `over_limit`: some of it is over a
 *  limit of its reader's. `unread`: pages or parts of it are owed, lost, or were read in part. `pictures`: nothing is
 *  missing but the words of pictures nobody read. No unit that was read is indexed in part. */
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export type PartSearched = "over_limit" | "unread" | "pictures";

/** How the text of the documents in scope stands, for an answer about passages. In scope are the documents the call
 *  may see of which the query could hold whatever their text says: all that is asked is asked of them but what is
 *  asked of a passage, its words, its kind of part, whose text it is and whether it is known to be hidden; one that is
 *  undetermined in the rest is among them. So a search that finds nothing still says in what. `inScope` is how many
 *  there are, at least that many where `cuts` holds what kept some from being looked at, and `counted`, how many of
 *  them were counted here, at most `TALLY_MAX`, those past it being in no figure below.
 *
 *  Each counted is in one of these: `whole`, all its text is searched; `part`, some of it, by why; `underway`, it is
 *  being read for the first time and is searched as far as that has come; `none`, by why; `notYet`, it waits for its
 *  reading; `held`, it is out of use, awaiting its safety check or by it, by why; `uncaptured`, a source cited of
 *  which no bytes are held; and `undetermined`, how it stands could not be read. Beside those, `readBetter` says how
 *  many were read less well than they could be now, by why, a document counting under each that is true of it: one
 *  read by an earlier version of its readers, or resting on a calibration since found worse, is searched all the same.
 *  `nothingReads` says why nothing is read in this copy at all, `null` where something is. `membersOnly`, given only to a
 *  caller that is no member and where there are any, is how many of those counted hold a text kept inside the team
 *  (`keptFrom` of `intake/text`), whose passages are in no hit and no count of that caller's, whatever is said of how the
 *  document is searched. `allSearched` is whether all the text there is of every document in scope was searched, so that
 *  what was not found stands in none of them: none is past the count, kept from being looked at, searched in part,
 *  waiting, held, being read, undetermined, or read by no program. One read whole that holds no text keeps nothing back, nor does a
 *  source of which no bytes are held, which is no part of what the team holds. Counts alone, and never a proportion. */
// canon:9b7n7z — Tally
// canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
// canon:gvmfpz — The tally is taken over what the other arms put in scope, never over what the text search matched
// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:0153jv — How a tally is shown: the denominator named, counts only, and "sample" where the bound bites
// canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
// canon:3zr26w — "Unextractable" is a property of the document, "not extracted" a limit of a run, and they are never merged
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
// canon:w5j55g — Search at content grain
// canon:twvbj2 — On the content axis, the engine version is what makes a held result out of date
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type TextTally = {
  readonly inScope: number;
  readonly cuts: readonly Cut[];
  readonly counted: number;
  readonly whole: number;
  readonly part: readonly { readonly why: PartSearched; readonly documents: number }[];
  readonly underway: number;
  readonly none: readonly { readonly why: NoTextSearched; readonly documents: number }[];
  readonly notYet: number;
  readonly held: readonly { readonly why: HeldWhy; readonly documents: number }[];
  readonly uncaptured: number;
  readonly undetermined: number;
  readonly readBetter: readonly { readonly why: TextRepair; readonly documents: number }[];
  readonly nothingReads: NothingReads | null;
  readonly membersOnly?: number;
  readonly allSearched: boolean;
};
/** The most documents one tally counts, the last to enter first. */
// canon:13fwm1 — The tally is bounded and publishes its bound
export const TALLY_MAX: 1_000 = TALLY_MAXImpl;

/** One of the four levels, in one answer: whether anything there was found, `none` only where a lane of it was looked
 *  in, and `not_looked` where none was; and whether every lane of it was looked in whole, without which `none` is of
 *  what was looked at. `content` is whole only where the text of every document in scope was searched whole too
 *  (`TextTally`'s `allSearched`), however far its lanes were looked in. `meaning` is never whole while a package answers no search (`SearchAnswer`'s `notSearched`). The
 *  open internet is never looked at here. Nothing found at one level says nothing of the next. */
// canon:ak1b6b — Four levels may need to be searched, and the open internet is the fourth
// canon:y01yd5 — Meaning-grain and passage answers also name the level they searched
// canon:5bp3ng — Absence at one level is not evidence of absence at the next
// canon:r6qz6p — A statement of absence names the search level it was found at
// canon:y24kyr — Four levels, in any order
// canon:xv5jea — A statement that information is missing names its axis
export type LevelTold = {
  readonly level: SearchLevel;
  readonly found: "some" | "none" | "not_looked";
  readonly whole: boolean;
};

/** One lane's part of an answer: its hits, how far it was looked in, the order they are in, and the position its next
 *  page is read from, `null` when nothing more follows; or that it was not searched, and why. */
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
// canon:xy94zf — An answer is an envelope that states the limit applied and whether it was cut
export type LaneAnswer =
  | ({
      readonly lane: Lane;
      readonly searched: true;
      readonly order: OrderTold;
      readonly next: FindPosition | null;
    } & Looked &
      LaneHits)
  | { readonly lane: Lane; readonly searched: false; readonly not: NotSearched };

/** What every answer to an ask says of how it was read and where it looked, whatever it found.
 *
 *  `read` is how the query was read: its warnings, each naming what was dropped or read otherwise, and the order it
 *  asked for. `joined` is how what is given meets it, by all its parts or by any.
 *
 *  `allFoundNone` is `null` unless the wider reading was run because all of them found nothing: no lane searched gave
 *  anything by all of them, not even something undetermined. Then `joined` is `any`, and `cut` names the lanes that
 *  were not looked in whole by all of them, or could not be read: with none, nothing meets all of them; with any, that
 *  is said only of what was looked at, and the same ask with `join` `all` looks on. Nothing excluded comes back by the
 *  wider reading, and no lane outside those asked is looked in. Where no wider reading exists, or the ask forbids it,
 *  what is given is what all of them find, `joined` is `all`, and this is `null`.
 *
 *  `within` is where it looked; `notSearched`, the packages whose records no search looks in, whatever lanes were
 *  asked; `unread`, whether something that the call may see, an item of the team's or what is held of a document,
 *  changed and is not in the answer, which happens only where much that it may see changed at once; `at`, when it was
 *  answered, as of which every "now" in it holds; and `zone`, the zone days were read in, `null` where none is held, a
 *  condition on a day then being undetermined.
 *
 *  To a caller that is no member nothing is given or counted that only a text kept inside the team would find: a norm
 *  that holds such a text, a connection through an entity that is named at an end only there, and, by its words, a money
 *  fact or a piece of content. No answer says that one was left out, since that would tell what such a text holds; what
 *  the ops tell a model says it of every ask, whether or not there is any. */
// canon:xy94zf — An answer is an envelope that states the limit applied and whether it was cut
// canon:k8nvg1 — When all the words find nothing, the any-of-them reading is run and the answer says so
// canon:ec0aqr — When a member widens to the whole record, the answer says that they did
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type AskRead = {
  readonly read: { readonly warnings: readonly AsData<QueryWarning>[]; readonly sort: AsData<QuerySort> | null };
  readonly joined: "all" | "any";
  readonly allFoundNone: { readonly cut: readonly Lane[] } | null;
  readonly within: WithinTold;
  readonly notSearched: readonly NoAnswer[];
  readonly unread: boolean;
  readonly at: Instant;
  readonly zone: string | null;
};

/** What a search answers: how the ask was read, as `AskRead` says, decided at the first page and kept by its positions;
 *  and what was found.
 *
 *  From the start, `lanes` holds every lane asked, in the vocabulary's order, and `levels` the four levels. With a
 *  position each holds the one lane looked in, and its level as this page found it, and nothing is said of the others,
 *  of which the first page told. `tally` is how the text in scope stands, `null` where the passages lane was not
 *  searched; `documents`, every document a hit names that the call may see, once; `observations`, every observation a
 *  piece found is of, once; and `limit`, the limit applied to each lane. */
// canon:xy94zf — An answer is an envelope that states the limit applied and whether it was cut
// canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
// canon:yh42e8 — A result carries its ids and its full provenance, not ids alone
// canon:pn6ha7 — A searcher that finds nothing in meaning goes down the levels, and never reports the empty answer as a finding
export type SearchAnswer = AskRead & {
  readonly lanes: readonly LaneAnswer[];
  readonly levels: readonly LevelTold[];
  readonly tally: TextTally | null;
  readonly documents: readonly DocumentTold[];
  readonly observations: readonly ObservationTold[];
  readonly limit: number;
};

/** Takes what is asked, a position one lane's last page gave (or `null` for the start) and a limit for each lane, and
 *  answers it. With a position only that lane is looked in, and the ask must be the one it was given for. A query that
 *  asks nothing finds nothing, with every lane `nothing_asked`; what is held with no words is `browse`'s.
 *
 *  A member finds what they just wrote: what changed in the record and is not in the index yet is read from the record
 *  itself, and judged as the rest is. What was removed, or closed to the call, is in no answer from then on. What is
 *  read so is bounded, and only by the changes the call may see: the rest use none of the bound up, so however much
 *  changes in what is hidden from it, its answer and `unread` are the same.
 *
 *  Looks through one page are taken up by the next, so everything in scope can be read in turn, however large the
 *  record; no answer is given later, in the background. Nothing is written, not even to the index: no look, no content,
 *  no record that a member searched, or that they widened. Admitted to a member's session and to the assistant, whose
 *  sight is its member's, narrowed to its run. */
// canon:9tr6f2 — The query language
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:m3nb22 — A count is a disclosure
// canon:x2ecqv — A member's own search, view or read is not an observation
// canon:ec0aqr — When a member widens to the whole record, the answer says that they did
// canon:9zxx7z — The levels may be searched in any order, and are not a hierarchy to exhaust from the top
// canon:radqjz — A search that returns documents has not finished
// canon:86wenk — An AI credential sees no more than the one it acts for
export const search: Op<
  { readonly ask: SearchAsk; readonly after: string | null; readonly limit: number },
  SearchAnswer,
  SearchRefused | PositionMalformed,
  "look"
> = searchImpl;

/** How many of a lane's things match, as one look goes through them; apart from them, those undetermined in what was
 *  asked; and how far that look went, both being at least and not in all where something cut it. */
// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export type LaneCount =
  | ({
      readonly lane: Lane;
      readonly searched: true;
      readonly n: number;
      readonly undetermined: number;
    } & Looked)
  | { readonly lane: Lane; readonly searched: false; readonly not: NotSearched };

/** Takes what is asked, and answers how many things match in each lane, with everything `search` says of how it looked
 *  but the hits and what they name: the lanes are counted apart and never added. The wider reading is counted where
 *  all of them find nothing, and `AskRead` says so. Admitted to a member's session and to the assistant. */
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
// canon:m3nb22 — A count is a disclosure
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
export const countMatches: Op<
  { readonly ask: SearchAsk },
  AskRead & Pick<SearchAnswer, "levels" | "tally"> & { readonly lanes: readonly LaneCount[] },
  SearchRefused,
  "look"
> = countMatchesImpl;

/** The field is none that lane's own things hold, or not one whose values can be listed: a text, a number or a date;
 *  or, of a dimension's, one that is not a closed list. */
export type FieldUncounted = "field_uncounted";

/** Takes what is asked, a lane and a field its own things hold, and answers how many of the matches hold each value,
 *  the most first and then by value, at most `VALUES_MAX`: what a filter offers. The ask is read as `search` reads it,
 *  the wider reading and the lanes it is decided over included, and the answer says how. `counted` is that lane's count
 *  as `countMatches` gives it, or why it was not searched; the values are of the things that match, never of those
 *  undetermined in what was asked, and `undetermined` is how many of the matches leave the field so, whole or in part:
 *  a document that names some entities, and holds a text kept from the call, counts there too (`about`). A value no match
 *  the call may see holds is not in the answer, rather than at zero, and `more` says that there are others. A thing
 *  with several values counts under each. Admitted to a member's session and to the assistant. */
// canon:1wby8k — The five things a search surface does
// canon:m3nb22 — A count is a disclosure
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export const countValues: Op<
  { readonly ask: SearchAsk; readonly lane: string; readonly field: string },
  AskRead & {
    readonly counted: LaneCount;
    readonly values: readonly { readonly value: string; readonly n: number }[];
    readonly undetermined: number;
    readonly more: boolean;
  },
  SearchRefused | FieldUncounted,
  "look"
> = countValuesImpl;
/** The most values `countValues` answers. */
export const VALUES_MAX: 100 = VALUES_MAXImpl;

// ---- browse ----

/** A watch the caller themselves set, and an open flag for a second look, with who raised it, when and their note. The
 *  first is told to nobody else in any way; the second to whoever sees the item. `flagged` is `null` for none. Of a note
 *  expunged `note` is `null` and `expunged` says by whom, when and on what ground; of any other `expunged` is `null`.
 *
 *  A flag whose note is expunged stands as any other: what it is on is listed, narrowed to and counted the same. A note
 *  is shown here and nowhere looked in: no search finds a thing by its words, held or expunged. */
// canon:25nyjs — A watch mark is read back only to the member who set it
// canon:2aj7dr — A flag for a second look is seen by everyone who may see the item, and any of them who contributes clears it
// canon:2fvj3r — Expunging
export type Marks = {
  readonly watched: boolean;
  readonly flagged: {
    readonly by: Actor;
    readonly at: Instant;
    readonly note: string | null;
    readonly expunged: { readonly by: Actor; readonly at: Instant; readonly ground: ExpungeGround["ground"] } | null;
  } | null;
};

/** One thing held, as the browse lists it: what it is, `document`, `subject` or an item's type; its id; its name,
 *  `null` for none; its state, `null` for a subject, which has none; when it last changed, or a subject was registered,
 *  `null` where that is not told; whether it awaits a member's review; its marks, `null` where they cannot be read; and
 *  what is told of a document's data, `null` for anything else. Of one with no name it also says what tells it from
 *  others: `address`, a document's, and `begins`, the first words of an item's text, at most `EXCERPT_MAX` characters,
 *  with whether a machine wrote them. Each is left out where there is none, and of anything with a name. */
// canon:r36beb — "Find in this", and browse
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type Listed = {
  readonly kind: "document" | "subject" | ObjectTypeName;
  readonly id: Id<string>;
  readonly name: string | null;
  readonly state: StateName | null;
  readonly changed: Instant | null;
  readonly awaitsReview: boolean;
  readonly marks: Marks | null;
  readonly data: DataTold | null;
  readonly address?: string;
  readonly begins?: { readonly text: string; readonly machineWritten: boolean };
};

/** The column a browse is ordered by. */
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
export type ListedBy = "changed" | "name" | "kind" | "state";

/** Takes the kinds to list (`document`, `subject` or an item's type, `null` for all), where, what it is narrowed to,
 *  the order (`null` for the last changed first, with documents of the same data together as `OrderTold` says), a position (or `null`) and a limit, and answers what the call may
 *  see, with no words: one page; how many there are in all, and how many of them await review, both over the whole and
 *  never the page. What holds nothing in the column comes last. `leftOut` names each kind asked for of which nothing is
 *  listed or counted because it cannot be narrowed so, as a subject by when it changed. `unread` is as `search` says.
 *  Looking here moves no member's mark of when they last looked, and writes nothing. Admitted to a member's session and
 *  to the assistant, to which nothing is `watched`. */
// canon:r36beb — "Find in this", and browse
// canon:m3nb22 — A count is a disclosure
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
export const browse: Op<
  {
    readonly kinds: readonly string[] | null;
    readonly within: Within;
    readonly only: Only | null;
    readonly order: { readonly by: ListedBy; readonly descending: boolean } | null;
    readonly after: string | null;
    readonly limit: number;
  },
  {
    readonly items: readonly Listed[];
    readonly next: FindPosition | null;
    readonly limit: number;
    readonly total: number;
    readonly awaitingReview: number;
    readonly leftOut: readonly Listed["kind"][];
    readonly within: WithinTold;
    readonly unread: boolean;
    readonly at: Instant;
  },
  ArgumentsMalformed | WithinRefused | KindUnknown | PositionMalformed,
  "look"
> = browseImpl;
/** A kind named is none that is listed, or none that is found. */
export type KindUnknown = "kind_unknown";

// ---- find in this ----

/** What can be found in a scope, a closed list, each by a matcher that gives the same answer each time and uses no AI.
 *  `people`: the registry's people and offices, by a name it holds. `money`: amounts. `dates`: calendar dates, and
 *  periods counted from something. `requirements`: sentences that say somebody shall or must do something. `events`:
 *  the items, motions and votes of an agenda or minutes. `term`: a name or phrase, as written. */
// canon:r36beb — "Find in this", and browse
export type FindKind = "people" | "money" | "dates" | "requirements" | "events" | "term";

/** What "find in this" is asked: where, never the whole record, which `search` is for; which kinds, at least one; and
 *  the phrase, for `term` alone, `null` otherwise. */
// canon:r36beb — "Find in this", and browse
export type FindAsk = {
  readonly within: Exclude<Within, { readonly in: "whole" }>;
  readonly kinds: readonly string[];
  readonly term: string | null;
};
/** The longest phrase, in characters. */
export const TERM_MAX: 200 = TERM_MAXImpl;
/** The phrase is blank, longer than `TERM_MAX`, holds no letter or digit, or is missing where `term` is asked. */
export type TermMalformed = "term_malformed";

/** A record that already cites the passage found or a part of it: the lane, its id and type, and who recorded it,
 *  `null` where the call may see the record and not who that was, as where it was drawn for a hidden project. */
// canon:r36beb — "Find in this", and browse
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type RecordedTold = {
  readonly lane: DimensionLane;
  readonly record: Id<string>;
  readonly type: ObjectTypeName;
  readonly by: Actor | null;
};

/** What was read at a match, by its kind. `people`: the entity, the name of its that was met, and whether a reference
 *  the document's reading carries gave it or the words of its text did; a name two entities hold gives a match for
 *  each, and nothing is resolved. `money`: the figure as `found/calc` reads it, or why it is none. `date`: the
 *  calendar date, `null` where the words do not name a whole one. `period`: how long, counted from nothing here, the
 *  amount `null` where no one number is said, as in "30 to 60 days". `requirement`: the sentence is all of it, and no
 *  force is given to it. `event`: the item as the document's reader read it, found and opened by its place, since its
 *  key may be `null`; what was left out of its words is told by kind alone, as the fact `leftOut` of `Named`. `term`:
 *  nothing more. `column`: a column of a table that holds amounts or dates, by its header, at most `EXCERPT_MAX`
 *  characters of it, as one match for the whole column, whose rows are read by a calculation and not here. To a caller
 *  that is no member, of a document that holds a text kept inside the team (`membersOnly` of `notRead`), a column whose
 *  header may be in that text has none, and in a table of more than 12,000,000 characters each amount and date is a
 *  match of its own, a number that only its header makes an amount being none. */
// canon:r36beb — "Find in this", and browse
// canon:8ghvb1 — Undetermined is a first-class answer
export type FoundAs =
  | {
      readonly as: "people";
      readonly entity: EntityId;
      readonly name: string;
      readonly by: "reference" | "words";
    }
  | { readonly as: "money"; readonly figure: AsData<Figure>; readonly fault: null }
  | { readonly as: "money"; readonly figure: null; readonly fault: FigureFault }
  | { readonly as: "date"; readonly date: string | null }
  | { readonly as: "period"; readonly amount: number | null; readonly unit: string }
  | { readonly as: "requirement" }
  | { readonly as: "event"; readonly item: Named }
  | { readonly as: "term" }
  | {
      readonly as: "column";
      readonly holds: "money" | "dates";
      readonly header: string | null;
      readonly column: number;
      readonly rows: number;
    };

/** One match: its key; what was asked for; its document and place, which a member's own act then cites; the words as
 *  written, at most `EXCERPT_MAX` characters, but an event's, which are its label's, blank where it has none; the kind
 *  of part it is in, whose text it is, whether the file is known to hide it, `false` never saying that all its words
 *  show, and whether a machine read it from a picture; what was read there; for a match in a sheet, the cells of its
 *  row, an uncalculated formula among them read as no figure, `null` for any other or where the cells cannot be read;
 *  and the records that already cite it, as far as the call may see them, with whether some lane may hold more of them
 *  than are given. It is an address: it is no fact, and nothing is recorded of it. */
// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
// canon:4305q6 — "Found by search" is neutral: nothing is recorded until a member records it
// canon:bxj6ma — Nothing is recorded by finding across a scope; a result becomes a fact only through its own act
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
export type FoundHere = {
  readonly key: MatchKey;
  readonly kind: FindKind;
  readonly document: InformationId;
  readonly place: AsData<Extent>;
  readonly words: string;
  readonly part: ReadKind;
  readonly says: "document" | "envelope";
  readonly hidden: boolean;
  readonly machineRead: boolean;
  readonly read: FoundAs;
  readonly row: readonly CellShown[] | null;
  readonly recorded: readonly RecordedTold[];
  readonly recordedMore: boolean;
};

/** Why a document was not read whole for a kind. The first seven are how its text stands, as `TextTally` counts it, a
 *  document read in part being read as far as it goes, and one whose standing could not be told (`undetermined`) not
 *  being taken as read.
 *
 *  `language_unheld`, for money, dates and requirements: no words are held for the language the active profiles name,
 *  or they name none, and another language's are never used.
 *
 *  The rest are for `events` alone, and no two are one condition. `not_minutes`: it was recognized as something that is
 *  neither an agenda nor minutes. `kind_untold`: what kind of document it is could not be told. `numbered_only`: it is an
 *  agenda or minutes, read to its end, and its reader takes only what stands under a file number of its own, so a motion,
 *  a vote or an item under none is not among the matches, whether or not there are any: it is said of every one of them,
 *  since nothing tells that there was none. The others are
 *  `intake/interpretation`'s own words, for an agenda or minutes: no reader exists, its reader ran and failed, the words
 *  it reads by are lacking, or too much of the text is undetermined. */
// canon:r36beb — "Find in this", and browse
// canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
// canon:8ghvb1 — Undetermined is a first-class answer
export type NotReadFor =
  | "held"
  | "not_yet"
  | "underway"
  | "part"
  | "none"
  | "uncaptured"
  | "undetermined"
  | "language_unheld"
  | "not_minutes"
  | "kind_untold"
  | "numbered_only"
  | Exclude<ContentUnread, "no_text">;

/** How a kind came out, over every page of the find so far. `found`: something was. `nothing`: every document was read
 *  whole for it and nothing matched, which is said on the last page alone. `none_so_far`: nothing yet, with documents
 *  still to look in, or with some that were not read whole, for whatever reason, as an agenda or minutes never is for
 *  `events` (`numbered_only`). `no_documents`: the scope holds no document the call may see, so nothing was looked in. */
// canon:r36beb — "Find in this", and browse
// canon:5bp3ng — Absence at one level is not evidence of absence at the next
export type KindCameOut = "found" | "nothing" | "none_so_far" | "no_documents";

/** What "find in this" answers: the matches, by document and place, one page; how each kind came out; the language
 *  whose words it read by, `null` where none are held, so that "nothing" is of that language; the documents looked in
 *  for this page that were not read whole, for which kinds and why, `part` with `membersOnly` where what was left out is a
 *  text kept inside the team, of which a caller that is no member is told no match; how many documents the scope holds, and how many
 *  this page and those before it looked in; the lanes whose records at these passages could not be read
 *  (`recordedUnread`), and the packages that say of no passage what is recorded there (`recordedUntold`), of both of
 *  which it is not known whether they hold any; and every document a match names.
 *
 *  A document that comes into the scope between two pages is looked in, and one that leaves it is not counted. One read
 *  again before all of it was gone through is gone through again from its start, and one may be in which what is kept
 *  from the caller has changed since, so what it gave may be given twice, by the same keys. */
// canon:r36beb — "Find in this", and browse
// canon:8ghvb1 — Undetermined is a first-class answer
export type FoundInThis = {
  readonly matches: readonly FoundHere[];
  readonly next: FindPosition | null;
  readonly limit: number;
  readonly kinds: readonly { readonly kind: FindKind; readonly cameOut: KindCameOut }[];
  readonly readIn: string | null;
  readonly notRead: readonly {
    readonly document: InformationId;
    readonly kinds: readonly FindKind[];
    readonly why: NotReadFor;
    readonly membersOnly?: true;
  }[];
  readonly inScope: number;
  readonly lookedIn: number;
  readonly recordedUnread: readonly DimensionLane[];
  readonly recordedUntold: readonly NoAnswer[];
  readonly documents: readonly DocumentTold[];
  readonly within: WithinTold;
  readonly at: Instant;
};
/** Why "find in this" is refused. */
export type FindRefused = ArgumentsMalformed | WithinRefused | KindUnknown | TermMalformed | PositionMalformed;

/** Takes what is asked, a position (or `null`) and a limit, and answers a page of what is found (`FoundInThis`). One
 *  call looks in at most `FIND_DOCUMENTS_MAX` documents, and may answer none and a next position. It looks in documents
 *  alone; what the team wrote is no part of its scope. Nothing is recorded. Admitted to a member's session and to the
 *  assistant. */
// canon:r36beb — "Find in this", and browse
// canon:bxj6ma — Nothing is recorded by finding across a scope; a result becomes a fact only through its own act
// canon:4305q6 — "Found by search" is neutral: nothing is recorded until a member records it
export const findInThis: Op<
  { readonly ask: FindAsk; readonly after: string | null; readonly limit: number },
  FoundInThis,
  FindRefused,
  "look"
> = findInThisImpl;
/** The most documents one call of `findInThis` looks in. */
export const FIND_DOCUMENTS_MAX: 50 = FIND_DOCUMENTS_MAXImpl;

// ---- for a standing question ----

/** The call was made for no one member: it is the assistant's, the scheduler's own, the operator's or a stranger's. */
export type NotForAMember = "not_for_a_member";

/** Takes the handle, a context made for one member, who may be away, and what `search` takes, and returns what `search`
 *  would answer that member; or refuses. It is for the package that keeps standing questions, which asks again on the
 *  question's schedule: a hit whose key it told before is not new, and it keeps the keys it told. The context's sight
 *  is that member's as it stands now, never the scheduler's, which sees every project. It only reads. */
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
// canon:xrdpye — A member's standing question that runs without a member's act only reads
// canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
export const searchStanding: (
  finding: Finding,
  ctx: CallContext,
  asked: { readonly ask: SearchAsk; readonly after: string | null; readonly limit: number },
) => Outcome<SearchAnswer, SearchRefused | PositionMalformed | NotForAMember> = searchStandingImpl;

/** What `searchStanding` is to `search`, for `findInThis`, but that the `row` of every match is `null`: a sheet's cells
 *  are read by an op, which a call made for a member who is away does not reach. */
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
// canon:xrdpye — A member's standing question that runs without a member's act only reads
export const findStanding: (
  finding: Finding,
  ctx: CallContext,
  asked: { readonly ask: FindAsk; readonly after: string | null; readonly limit: number },
) => Outcome<FoundInThis, FindRefused | NotForAMember> = findStandingImpl;

// ---- for the package that tells whom material bears on ----

/** Which entities one document names: each, of any kind, once, with the name of its that was met, by a reference its
 *  reading resolved to it and nobody reported wrong, else as a name of its that stands whole in the text; or `null`,
 *  where `was` says that nothing changed. `stands` is a digest of the text, the references and the registry's names. */
export type SubjectsNamed = {
  readonly document: Id<string>;
  readonly stands: string;
  readonly named: readonly { readonly entity: EntityId; readonly name: string }[] | null;
};

/** Takes the handle, the call's context and documents, each with the `stands` answered before or `null`, and returns
 *  which entities each names. It stops once it read as much as one page of `findInThis` does, one document at least:
 *  those not answered are asked for again. One the call may not see names none. Internal, and it writes nothing. */
// canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
export const subjectsIn: (
  finding: Finding,
  ctx: CallContext,
  documents: readonly { readonly document: Id<string>; readonly was: string | null }[],
) => readonly SubjectsNamed[] = subjectsInImpl;

// ---- selections ----

/** How long a selection is held after it was made or last read, in seconds. Every answer about one says until when. */
// canon:22rztf — A selection is a lease whose term is published when it is made
// canon:f0tttn — Lease
export const SELECTION_TERM_SECONDS: 300 = SELECTION_TERM_SECONDSImpl;
/** The most things one selection holds. */
export const SELECTION_ITEMS_MAX: 10_000 = SELECTION_ITEMS_MAXImpl;
/** The most selections one member holds; one more lets the one read longest ago go. */
export const SELECTIONS_MAX: 32 = SELECTIONS_MAXImpl;

/** A selection's id, opaque. It means something only to the member who holds it. */
export type SelectionId = Branded<string, "SelectionId">;

/** One thing that can be held: anything held under an id, a document, an item, a subject or a record; or a passage of a
 *  document or of a member's observation. */
// canon:7q5g6w — Selection, of results
export type Held = { readonly id: Id<string> } | { readonly document: HoldsContent; readonly place: AsData<Extent> };

/** An ask that says by which reading: `all` of its parts, or `any`. A search that was widened is held as `any`, the
 *  reading its answer said (`AskRead`'s `joined`), and is never read otherwise later. */
// canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
export type ReadAsk = Omit<SearchAsk, "join"> & { readonly join: "all" | "any" };

/** What a selection is made of: things named one by one; or everything a search finds in one lane, by the reading the
 *  member was shown, which is another request than a page of it. Everything is what matches: what is undetermined in
 *  what was asked is not held, and is counted. */
// canon:5qq0p7 — Selecting everything in a result is a different request from fetching a page of it
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export type SelectionAsk =
  | {
      readonly of: "things";
      readonly things: readonly ({ readonly id: string } | { readonly document: string; readonly place: JsonValue })[];
    }
  | { readonly of: "search"; readonly ask: ReadAsk; readonly lane: string };

/** One thing of a selection as it stands now against when it was picked: `same`; `changed`, a later version of the
 *  document or item, or a passage whose words another reading has replaced; or `untold`, for what keeps no version
 *  this can be told by, as a dimension's record and a subject, and for a passage of which nothing was read, then or
 *  now. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type HeldNow = { readonly held: Held; readonly since: "same" | "changed" | "untold" };

/** What a selection's search finds now and did not when it was made, by the reading it was made by. `counted`: how many
 *  things match, at least that many where a bound cut the look (`bounded`). `untold`: the search cannot be made again
 *  now, and why, as `search` would refuse it, or because its lane could not be read. `no_search`: the selection was
 *  made of things named. */
// canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
// canon:8ghvb1 — Undetermined is a first-class answer
export type Came =
  | { readonly came: "counted"; readonly n: number; readonly bounded: boolean }
  | { readonly came: "untold"; readonly why: SearchRefused | LaneNotSearched }
  | { readonly came: "no_search" };

/** What changed under a selection since it was made: how many of its things changed; how many are gone, which are no
 *  longer in it, whether they are held no more, or may no longer be seen by this member, which is not told apart; how
 *  many cannot be told; and what came, which is never put into the selection. */
// canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
// canon:22rztf — A selection is a lease whose term is published when it is made
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type Drift = {
  readonly changed: number;
  readonly gone: number;
  readonly untold: number;
  readonly came: Came;
};

/** A selection as its holder reads it: its id; the search it was made of, with its lane, or `null`; when it was made
 *  and until when it is held; how many things it was made with, how many are in it now, and what changed since. */
// canon:q1egev — The hold strip: how many, until when, and what changed since they were picked
// canon:22rztf — A selection is a lease whose term is published when it is made
export type SelectionShown = {
  readonly selection: SelectionId;
  readonly search: { readonly ask: ReadAsk; readonly lane: Lane } | null;
  readonly made: Instant;
  readonly until: Instant;
  readonly picked: number;
  readonly now: number;
  readonly drift: Drift;
};

/** Nothing named or found can be held: the call sees none of it. */
export type SelectionEmpty = "selection_empty";
/** There are more than `SELECTION_ITEMS_MAX` things. None is held. */
export type SelectionTooLarge = "selection_too_large";
/** The search could not be looked through whole, however few things it found, so "everything" would not be. None is
 *  held. */
// canon:5qq0p7 — Selecting everything in a result is a different request from fetching a page of it
export type SearchCut = "search_cut";
/** The lane asked was not searched, or could not be read. */
export type LaneNotSearched = "lane_not_searched";

/** Takes what to hold, and holds it for the caller, answering it, with how many things named were left out because the
 *  call does not see them held, and how many a search found and did not hold because they are undetermined in what was
 *  asked (`undetermined`, zero for things named), which a member may still name one by one. The set held is the set
 *  picked: nothing joins it later. Admitted to a member's session. It carries no rung, on the ground of the caller's
 *  own settings. */
// canon:wfdzn6 — A selection is held by the system, not by the client
// canon:5qq0p7 — Selecting everything in a result is a different request from fetching a page of it
// canon:22rztf — A selection is a lease whose term is published when it is made
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const holdSelection: Op<
  { readonly ask: SelectionAsk },
  SelectionShown & { readonly leftOut: number; readonly undetermined: number },
  SearchRefused | NotASession | SelectionEmpty | SelectionTooLarge | SearchCut | LaneNotSearched,
  "authored"
> = holdSelectionImpl;

/** Takes a selection of the caller's, a position (or `null`) and a limit, and answers it with a page of its things,
 *  each judged anew by what the caller may see now, and the limit applied, at most `HITS_MAX`; and holds it for its
 *  whole term again. It never refuses for what changed, nor where its search cannot be made again. Since it writes the
 *  new term it is an act and no look. It carries no rung, on the ground of the caller's own settings. Admitted to a
 *  member's session. */
// canon:22rztf — A selection is a lease whose term is published when it is made
// canon:wfdzn6 — A selection is held by the system, not by the client
// canon:7k1ch7 — An expired selection and one that never existed answer identically
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const readSelection: Op<
  { readonly selection: string; readonly after: string | null; readonly limit: number },
  {
    readonly selection: SelectionShown;
    readonly things: readonly HeldNow[];
    readonly next: FindPosition | null;
    readonly limit: number;
  },
  ArgumentsMalformed | NotASession | SelectionUnknown | PositionMalformed,
  "authored"
> = readSelectionImpl;

/** Answers the caller's own selections, the last made first, each without looking at what changed. It holds none of
 *  them longer. Admitted to a member's session. */
export const mySelections: Op<
  Record<never, never>,
  readonly Omit<SelectionShown, "now" | "drift">[],
  ArgumentsMalformed | NotASession,
  "look"
> = mySelectionsImpl;

/** Takes a selection of the caller's, or `null` for all of them, and lets go of it, answering how many were. Admitted
 *  to a member's session. It carries no rung, on the ground of the caller's own settings. */
// canon:22rztf — A selection is a lease whose term is published when it is made
export const releaseSelection: Op<
  { readonly selection: string | null },
  { readonly released: number },
  ArgumentsMalformed | NotASession | SelectionUnknown,
  "authored"
> = releaseSelectionImpl;

/** Takes the handle, the call's context and a selection's id as given from outside, and returns every thing in it as
 *  the call may see it now, in the order it was picked, with what changed; or refuses. It is for the package whose act
 *  lands on the set, which states its mode, and by it goes on, reports or refuses where the set moved (`setMoved`). It
 *  holds the selection no longer than before. */
// canon:wfdzn6 — A selection is held by the system, not by the client
// canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
// canon:58xw4m — Two shapes of selection: a held selection with an expiry and drift detection, and an enumerated set
// canon:rzqj80 — Every use of another package names an item of its contract
export const selectionHeld: (
  finding: Finding,
  ctx: CallContext,
  selection: string,
) => Outcome<{ readonly things: readonly HeldNow[]; readonly drift: Drift }, SelectionUnknown> = selectionHeldImpl;

/** Takes the handle, the call's context and things, and returns of each, in the order given, whether it is still held
 *  and the call may see it now: a document, an item, a subject or a record by its id; a passage with its
 *  document. What was removed, was closed to the call or never was answers `false` alike. It holds
 *  nothing and writes nothing, and answers a context made for a member who is away. It is for a package that kept what
 *  it told of, such as what a standing question found. */
// canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const stillSeen: (finding: Finding, ctx: CallContext, things: readonly Held[]) => readonly boolean[] =
  stillSeenImpl;

/** Takes what changed under a selection, and returns whether the set is another than the member saw. `moved`: something
 *  in it changed or is gone, or its search now finds something else besides. `untold`: nothing is known to have, and
 *  something cannot be told: a thing in it, or what came, the search not made again or cut before it found any. `same`:
 *  neither. An act set to stop where the set moved does not go on by `untold` as if it were `same`: it stops, or says
 *  what could not be told. Pure. */
// canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
// canon:8ghvb1 — Undetermined is a first-class answer
export const setMoved: (drift: Drift) => "moved" | "untold" | "same" = setMovedImpl;

// ---- the slots ----

/** A page of what a project's selection names: ids of documents, items, subjects and records, each the call may see. */
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
export type FocusPage = { readonly named: readonly Id<string>[]; readonly next: string | null };
/** Answers what a project's selection names, for a call that sees the project in full: takes the call's context, the
 *  project, a position (or `null`) and a limit; `null` where it cannot be read. The caller's sight of the project was
 *  judged before. */
// canon:ejktdf — Search, traversal and the assistant's looking start inside the project's selection, with the whole record one visible step away
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
export type FocusReader = (
  ctx: CallContext,
  project: Id<string>,
  after: string | null,
  limit: number,
) => FocusPage | null;
/** A focus reader is already registered. */
export type FocusReaderRegistered = "focus_reader_registered";
/** Takes the handle and the reader the package that keeps projects' selections offers (`slice/projects`), and registers
 *  it; there is one. Until it is, a search inside a focus refuses `focus_unreadable`. */
// canon:ejktdf — Search, traversal and the assistant's looking start inside the project's selection, with the whole record one visible step away
export const registerFocus: (finding: Finding, reader: FocusReader) => Outcome<true, FocusReaderRegistered> =
  registerFocusImpl;

/** What the package that keeps watches and flags answers. `marked`: the ids of what the caller watches, or of what
 *  anyone flagged, a page at a time. `marksOf`: the marks of at most `HITS_MAX` ids, in the order asked. Each is `null`
 *  where it cannot be read. It tells of no watch but the caller's own, and find shows neither beside a thing the caller
 *  may not see. */
// canon:25nyjs — A watch mark is read back only to the member who set it
export type MarksReader = {
  readonly marked: (
    ctx: CallContext,
    which: "watched" | "flagged",
    after: string | null,
    limit: number,
  ) => { readonly ids: readonly Id<string>[]; readonly next: string | null } | null;
  readonly marksOf: (ctx: CallContext, ids: readonly Id<string>[]) => readonly Marks[] | null;
};
/** A marks reader is already registered. */
export type MarksReaderRegistered = "marks_reader_registered";
/** Takes the handle and the reader `slice/watches` offers, and registers it; there is one. Until it is, what is
 *  watched or flagged cannot be asked for, and a listed thing's marks are `null`. */
// canon:r36beb — "Find in this", and browse
export const registerMarks: (finding: Finding, reader: MarksReader) => Outcome<true, MarksReaderRegistered> =
  registerMarksImpl;

/** What an item holds in one of its type's own fields: texts, words of a list or ids; a number; or `undetermined`. A
 *  field the item holds nothing in is left out. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export type TeamValue = readonly string[] | number | "undetermined";

/** What a search may know of one item: its title, `null` for none; its text in parts, each with its owner's code, the
 *  words and whether a machine wrote them; the entities it is about; and its values in its type's own fields. */
export type TeamTextRead = {
  readonly title: string | null;
  readonly parts: readonly { readonly part: string; readonly text: string; readonly machineWritten: boolean }[];
  readonly about: readonly Id<string>[];
  readonly values: Readonly<Record<string, TeamValue>>;
};

/** One type of bundle whose text the team writes, as its owner declares it to a search: the type; its own fields, their
 *  names without a point; the states in which an item awaits a member's review; and its read, given an item as the
 *  record holds it, which returns what a search may know, or `null` for an item no search may find.
 *
 *  Whatever the read returns is found by everyone who may see the item, which is all the sight find applies to it. So
 *  the owner leaves out what fewer may see, such as a name, an id or a passage the item holds under a sight of its own,
 *  and changes nothing it returned without a write to the bundle, since that is what has the item read again. It is
 *  given no caller, writes nothing and awaits nothing. */
// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
// canon:fycvfs — A project's interest in material is a property of the project
// canon:m3nb22 — A count is a disclosure
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type TeamText = {
  readonly type: ObjectTypeName;
  readonly fields: readonly QueryField[];
  readonly awaitsReview: readonly StateName[];
  readonly read: (item: BundleView) => TeamTextRead | null;
};
/** That type is already declared, or is a dimension's, whose owner answers for it, or the captured document's. */
export type TeamTextTaken = "team_text_taken";
/** The type has the name of a lane, a dimension's among them, or of an arm (`content`, `passage`), or a word the query
 *  language keeps for itself, so that its fields could not be told from theirs. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export type TeamTypeReserved = "team_type_reserved";
/** A field is not one the query language takes, is given twice, or has a point in its name; the detail names it. */
export type TeamFieldMalformed = "team_field_malformed";
/** Takes the handle and a type's declaration, and registers it. The composition root registers those of the packages
 *  below find, as those offer them, and each package above its own, all at startup; after the first search it is a
 *  defect and throws. A type nobody declared is found by no search, and `checkIndex` names it. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const registerTeamText: (
  finding: Finding,
  text: TeamText,
) => Outcome<true, TeamTextTaken | TeamTypeReserved | TeamFieldMalformed, { readonly field?: string }> =
  registerTeamTextImpl;

// ---- keeping the index true ----

/** What is wrong with the index of one document or item. */
export type IndexFault =
  /** It is held and not in the index. */
  | "missing"
  /** The index holds something of it other than the record does: its words, facts, limits or current reading. */
  | "differs"
  /** The index holds something of what the record no longer does. */
  | "orphan"
  /** It is of a type nobody declared, neither as a team text nor as a dimension's. */
  | "type_undeclared";

/** Takes a position (or `null`) and a limit, compares the index with what the record and `intake/text` hold, a page at a
 *  time, and answers each fault, by the id it is about and with no word of it, with how many documents and items were
 *  checked, the position to go on from and the limit applied, which is of those checked and at most `HITS_MAX`. It
 *  mends nothing. Admitted to the operator alone. */
// canon:88715r — The index is maintained in the same write that changes what it indexes
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
export const checkIndex: Op<
  { readonly after: string | null; readonly limit: number },
  {
    readonly faults: readonly { readonly id: Id<string>; readonly fault: IndexFault }[];
    readonly checked: number;
    readonly next: FindPosition | null;
    readonly limit: number;
  },
  ArgumentsMalformed | PositionMalformed,
  "look"
> = checkIndexImpl;

/** Has the whole index made again from what the record and `intake/text` hold, by the consumer, one document or item at
 *  a time, each staying found as it was until its own is made. Asked again while that goes on, it changes nothing. It
 *  carries no rung, on the ground of machinery. Admitted to the operator alone. */
// canon:4nrjbb — Every piece of data is marked authoritative or derived
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
export const remakeIndex: Op<
  Record<never, never>,
  { readonly remaking: true },
  ArgumentsMalformed,
  "authored"
> = remakeIndexImpl;

/** Takes the handle, and returns what find does once a team's copy is put back: it makes the index again from what was
 *  put back, a part at each call. It is asked after the packages the index is made from have done the same. A document
 *  that is out of use then is indexed as it comes into use. The composition root registers it with the package that
 *  puts copies back. */
// canon:4nrjbb — Every piece of data is marked authoritative or derived
export const findRebuild: (finding: Finding) => OwnerRebuild = findRebuildImpl;

/** Takes the handle, the open transaction of the package that expunges a document, which it joins, the document, the
 *  ground and the member, and removes from the index what the record held of the document, its name, its address and
 *  every other fact; its text goes by `intake/text`'s own act (`TextIndex.drop`). It lets go of every selection, whoever
 *  holds it, that has the document or a passage of it in it, and of every one made of a search, since the words typed
 *  may be those removed; each then answers as one whose term ended. It is given to withholding's
 *  `registerDocumentForgetter`, and throws rather than leave any. An item of the team's that is expunged is in no
 *  answer from then on, and it and such selections are gone from the tables at the consumer's next run.
 *
 *  It leaves no tombstone of its own. All it removes is derived from what the record and `intake/text` hold, whose
 *  expungings leave theirs, or is a lease that ends within minutes; and a tombstone would tell that a member had
 *  selected the thing. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:4nrjbb — Every piece of data is marked authoritative or derived
export const forgetFound: (
  finding: Finding,
  tx: Transaction,
  document: Id<string>,
  ground: ExpungeGround,
  by: Actor,
) => void = forgetFoundImpl;
