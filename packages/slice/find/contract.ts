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
import type { UnitKind } from "@civicsmith/found-formats";
import type { View } from "@civicsmith/found-jurisdictions";
import type { Extent } from "@civicsmith/found-passages";
import type { QueryArm, QueryField, QuerySort, QueryWarning } from "@civicsmith/found-query";
import type { Acquiring, CellShown, Named, NothingReads, UnitNumber } from "@civicsmith/intake-acquisition";
import type { Capturing, HeldDocument, InformationId } from "@civicsmith/intake-capture";
import type { AsData, HoldRelease } from "@civicsmith/intake-file-safety";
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
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { ContentShown, Contents } from "@civicsmith/slice-content";
import type { Entities, Entity, EntityId } from "@civicsmith/substrate-entities";

// ---- binding ----

/** What find declares to the store and to ops: its name, the corpus, its tables and its dependencies. The index is
 *  derived, from acquisition's text and from the record, and never exported. Every row of it about a document or a
 *  bundle names that one, so a purge takes it. A selection is its holder's alone and never exported: it names what it
 *  holds by id and place, with no word of it, and keeps the search it was made of, if one, until its term ends. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:sp4px8 — The text index is kept inside the protected store
// canon:4nrjbb — Every piece of data is marked authoritative or derived
export declare const FIND_PACKAGE: PackageDeclaration<CorpusScope>;

/** Find's handle, given by the composition root to the packages that depend on it. */
export type Finding = Branded<object, "Finding">;

/** What find is given at startup: its store handle; its hold on the record and its projector, opened on every scope
 *  whose bundles hold text the team writes; the reader of every project's id, for that projection alone; the
 *  dimensions' registry; the handles of capture, provenance, acquisition, content and entities; its holds on ops and
 *  the scheduler; the team's jurisdiction, in whose zone a day is read; the view of the active profiles, whose
 *  language's words "find in this" reads by; the clock; and the randomness its selections' ids are drawn from. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type FindStart = {
  readonly store: PackageStore;
  readonly record: RecordHold;
  readonly projector: Projector;
  readonly everyProject: EveryProjectReader;
  readonly dimensions: DimensionsReader;
  readonly capturing: Capturing;
  readonly provenance: Provenance;
  readonly acquiring: Acquiring;
  readonly contents: Contents;
  readonly entities: Entities;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly jurisdiction: () => Jurisdiction;
  readonly view: () => View;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";
/** Two dimensions would be named alike in a query: their packages' names end in one word, or in that of a lane or of a
 *  kind of team text; the detail names it. */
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

/** Takes what find is given; gives acquisition its text index (`registerTextIndex`); gives capture what forgets a
 *  removed document (`forgetFound`); registers its consumers; provides every op below; and returns the handle, or
 *  refuses. Called once by the composition root, at startup, after every dimension has registered; the root then fills
 *  the slots below.
 *
 *  A document's text is searched from the commit that lands it: each batch as it is read, only the current reading's,
 *  and none while the document is out of use. It is kept with whoever may see the document, set in the same
 *  transaction, and a document whose limits could not be read is found by nobody. That a document or an item was opened
 *  to the team is taken in as every change of the record is, before the next search answers.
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
export declare const startFind: (
  start: FindStart,
) => Outcome<
  Finding,
  RegistrationRefused | LaneNameTaken | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly code?: string; readonly name?: string }
>;

// ---- the lanes ----

/** A dimension's lane: the last word of its package's name, such as `money` or `time`. */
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
 *  too. `name` (both): its name, or an item's title. `address`: the address it is of, by its words. `site`: the host
 *  of that address, whole. `authority`: the body that issued it, as named, undetermined where it was not determined.
 *  `type` (both): `document`, or the item's type. `state` (both). `entered`: the day it came into the record. `changed`
 *  (both): the day of its last version. `grade`: the letter of its copy. `source`: how the publisher's copy stands, or
 *  `not_looked`. `newer`: whether the record holds a version the source served later: `held`, `none` or `untold`.
 *  `text_state`: how its text stands, as the tally counts it. `format`: what its bytes are. `document_kind`: what kind
 *  of document it was recognized as, several where it is several. `set_aside`: `yes` or `no`. `about` (both): an entity
 *  it names or concerns, by id. */
// canon:421g38 — A source's address and authority are searchable
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
// canon:pr6j14 — "No newer version" is said only where the version history was read
// canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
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
 *  whether the file hides it, `yes` or `no`. Every kind is searched unless a query leaves one out. */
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

/** What a member can type, as it stands: the lanes; every field, with the lanes whose own things hold it, a dimension's
 *  as its lane and the field's name (`money.amount`); the arms `passage` and `content`; and the types of record a
 *  dimension answers to no search, which no search looks in. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export type VocabularyShown = {
  readonly lanes: readonly LaneTold[];
  readonly fields: readonly (QueryField & { readonly of: readonly Lane[] })[];
  readonly arms: readonly QueryArm[];
  readonly notSearched: readonly { readonly owner: PackageName; readonly types: readonly ObjectTypeName[] }[];
};

/** Answers the vocabulary. Admitted to a member's session and to the assistant. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export declare const vocabulary: Op<Record<never, never>, VocabularyShown, ArgumentsMalformed, "look">;

// ---- where a search looks ----

/** What a member narrows a search, a browse or a count to: what changed after an instant; what they themselves watch;
 *  what anyone flagged for a second look; or what awaits a member's review, which is a document still at `collected`
 *  and not set aside, or an item in a state its type says awaits one. A passage, a piece or a record is narrowed by
 *  its documents, a subject by its own marks. */
// canon:r36beb — "Find in this", and browse
// canon:25nyjs — A watch mark is read back only to the member who set it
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
export declare const DOCUMENTS_NAMED_MAX: 200;

/** Where an answer looked: for a focus, the project, and how many documents and other things its selection names that
 *  the call may see, both zero for one that names none, of which nothing is found; for the whole record, the project
 *  stepped out of, by which the answer says that the member widened; else how many of the things named the call may
 *  see. A document named that the call may not see is left out and not told of.
 *
 *  Inside a focus, a set of documents or a selection, a lane looks at its things that rest on one of the documents
 *  named (`Query` says which those are); the team lane also at the items named and, in a focus, the project's own; the
 *  subjects lane at the subjects named. */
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
 *  record of a dimension on those it cites; an item of the team's on those its edges name. A subject rests on none.
 *  What stands side by side must all hold, and each part is asked so: of the thing itself, where the lane's things
 *  hold it; else of one document the thing rests on, which must meet all such parts together. So
 *  `sewer money.amount:>5000` finds the passages that say "sewer" in documents a money fact over 5,000 rests on.
 *
 *  Words match, in each lane: a document's name, address and issuing body; a passage's text, with the number its list
 *  or outline shows it by; an item's title and text; what a member typed of a part, in the content lane, since the
 *  other words there are the passages'; a subject's name and aliases; the texts a record shows. `text:` words are the
 *  team's own text alone, and no other lane is searched by them.
 *
 *  A lane is not searched, and says so, where a part asks what neither its things nor a document can hold. */
// canon:xympyj — One grammar, and one compiler that turns it into every statement a search runs
// canon:pbn3q9 — A bare string of several words means all of them
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
// canon:421g38 — A source's address and authority are searchable
// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
export type Query = string;

/** What is asked of a search: the query; where; what it is narrowed to, `null` for nothing; the lanes to look in, by
 *  name, `null` for all; inclusive local days in which a dimension's record must hold or have happened, `null` for
 *  any, and with any given only the dimensions are searched, since nothing else holds on a day; and how parts side by
 *  side are joined, `null` for all of them, with the wider reading run where that finds nothing (`SearchAnswer`), or
 *  `any` to ask for the wider one outright. */
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
// canon:k8nvg1 — When all the words find nothing, the any-of-them reading is run and the answer says so
export type SearchAsk = {
  readonly query: Query;
  readonly within: Within;
  readonly only: Only | null;
  readonly lanes: readonly string[] | null;
  readonly on: { readonly from: string; readonly to: string } | null;
  readonly join: "any" | null;
};

/** The most hits one lane answers at once. A larger limit is read as this one, and one that is no positive whole number
 *  as 1; the assistant is given `ASSISTANT_HITS_MAX`. Each answer states the limit it applied. */
// canon:xy94zf — An answer is an envelope that states the limit applied and whether it was cut
export declare const HITS_MAX: 200;
/** The most hits one lane answers the assistant at once. */
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
export declare const ASSISTANT_HITS_MAX: 50;
/** The longest query, in characters. */
export declare const QUERY_MAX: 2_000;

/** The query is longer than `QUERY_MAX`, or asks more than one statement of the index can carry. It is refused whole;
 *  no part is left out unsaid. */
// canon:3qjs2b — A query needing more arms than one statement allows is refused, with the reason
// canon:a4vs5c — What the platform measured
export type QueryTooLarge = "query_too_large";
/** An `OR` or an exclusion takes in a condition on a dimension's record, or one of `content:`, beside something else or
 *  another of them. Those are asked of their owners, each together with the rest and never one or the other. */
export type JoinUnsupported = "join_unsupported";
/** A lane named is none of the vocabulary's. */
export type LaneUnknown = "lane_unknown";
/** The position given is not one this read made for the same ask. */
export type PositionMalformed = "position_malformed";

/** Why a search is refused. A query that could be read only in part is no refusal: its warnings say so. */
export type SearchRefused = ArgumentsMalformed | WithinRefused | QueryTooLarge | JoinUnsupported | LaneUnknown;

/** How far one lane was looked in for an answer. `whole`: everything of it the call may see, within what was asked.
 *  Otherwise a bound cut the look, and an absence is of what was looked at alone: the lane's own bound, its next page
 *  taking the look up where it ended, unless a field orders it; or that a narrower lane gave more documents than are
 *  carried over (`NARROWED_MAX`), which that lane names. */
// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:xy94zf — An answer is an envelope that states the limit applied and whether it was cut
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
export type Looked =
  | { readonly looked: "whole" }
  | { readonly looked: "bounded"; readonly by: "own_bound" }
  | { readonly looked: "bounded"; readonly by: "narrowing"; readonly lane: Lane };

/** The most documents one lane hands another where a search joins the two. The narrower is run first. */
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
export declare const NARROWED_MAX: 1_000;

/** Why a lane was not searched. `asks_elsewhere`: the ask holds something that neither its things nor their documents
 *  can hold. `nothing_asked`: nothing was typed that selects anything there, as a field alone selects no one passage.
 *  `unreadable`: its owner could not answer, with the owner's code, or answered against its promise
 *  (`answer_nonconforming`), and the other lanes stand. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type NotSearched =
  | { readonly why: "asks_elsewhere" }
  | { readonly why: "nothing_asked" }
  | { readonly why: "unreadable"; readonly code: ForeignCode | "answer_nonconforming" };

/** The order a lane's hits are in, whatever was asked: by relevance, where words were asked of a lane of text
 *  (documents, passages, the team's), worked out over what the call may see and never given as a figure; by a field the
 *  query sorts by, in the lanes that hold it; else the lane's own: documents and the team's items the last changed
 *  first, passages and pieces by document and place, subjects by name, a dimension's as its owner has it. Every order
 *  ends in the thing's own id. */
// canon:gtsnmp — The default order is relevance
// canon:ne30sk — Relevance is published as an order, never as a score
// canon:6ay3kf — Relevance is computed only over what the viewer can see
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
export type OrderTold =
  | { readonly by: "relevance" }
  | { readonly by: "field"; readonly field: string; readonly descending: boolean }
  | { readonly by: "own" };

// ---- what a hit is ----

/** What a hit is, by a key that stays the same for as long as the thing is held: a passage's is of its document and
 *  place, not of the reading or the words, so whoever asks the same again can tell what is new. Opaque. */
export type MatchKey = Branded<string, "MatchKey">;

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
export declare const EXCERPT_MAX: 300;

/** A document found: its key and id, whose facts the answer's `documents` gives. A document out of use is found by what
 *  the record holds of it, and says that it is. */
// canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
export type DocumentHit = { readonly key: MatchKey; readonly document: InformationId };

/** A passage found: its document; the unit of its text, with its number, what kind of part it is, whether it is the
 *  document's own text or its envelope's, whether the file hides it, and its place, which is what a citation names;
 *  the words around the match; and whether a machine read any of it from a picture. Finding it makes no content. */
// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
// canon:rg6180 — Content comes into being on the first reference to it; searching creates none
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
export type PassageHit = {
  readonly key: MatchKey;
  readonly document: InformationId;
  readonly unit: UnitNumber;
  readonly part: UnitKind;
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
export type TeamHit = {
  readonly key: MatchKey;
  readonly item: Id<string>;
  readonly type: ObjectTypeName;
  readonly title: string | null;
  readonly state: StateName;
  readonly project: Id<string> | null;
  readonly changed: Instant;
  readonly excerpt: (Excerpt & { readonly part: string; readonly machineWritten: boolean }) | null;
};

/** A piece of content found, as `slice/content` shows it, and the words around the match where what a member typed was
 *  searched. */
// canon:w5j55g — Search at content grain
export type ContentHit = {
  readonly key: MatchKey;
  readonly piece: ContentShown;
  readonly excerpt: Excerpt | null;
};

/** A subject found, and which of its names met the words, its label or an alias. */
export type SubjectHit = { readonly key: MatchKey; readonly subject: Entity; readonly by: string };

/** A dimension's record found, as its owner answers it: what it shows, what it concerns and rests on, its grounds, and
 *  what of the ask is undetermined for it. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:8ghvb1 — Undetermined is a first-class answer
export type RecordHit = { readonly key: MatchKey; readonly found: AsData<FindItem> };

/** A lane's hits, by the kind of thing it answers. */
export type LaneHits =
  | { readonly of: "documents"; readonly hits: readonly DocumentHit[] }
  | { readonly of: "passages"; readonly hits: readonly PassageHit[] }
  | { readonly of: "team"; readonly hits: readonly TeamHit[] }
  | { readonly of: "content"; readonly hits: readonly ContentHit[] }
  | { readonly of: "subjects"; readonly hits: readonly SubjectHit[] }
  | { readonly of: "records"; readonly hits: readonly RecordHit[] };

/** A document a hit names, as `intake/capture` answers it to the call: its name, address, state, grade, how its source
 *  stands, why it is out of use, and the rest; with the releases of its file's holds, which whoever shows its words
 *  shows beside them. */
// canon:yh42e8 — A result carries its ids and its full provenance, not ids alone
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
export type DocumentTold = HeldDocument & { readonly releases: readonly AsData<HoldRelease>[] };

// ---- what was and was not searched ----

/** Why a document's text is not searched although its bytes are held and in use: it holds no text; its reading was
 *  refused whole, by `found/reading`'s word for why; or its text is read and the index of it is being made again. */
// canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
// canon:ve4433 — A container with no indexed unit says so on the capture
export type NoTextSearched =
  | "no_text"
  | "no-reader"
  | "archive"
  | "format-undetermined"
  | "encrypted"
  | "refused"
  | "reader-ended"
  | "reader-failed"
  | "index_being_made";

/** How the text of the documents in scope stands, for an answer about passages. In scope are the documents the call may
 *  see that meet everything asked but the words asked of a passage, so a search that finds nothing still says in what.
 *  `inScope` is how many there are; `counted`, how many of them were counted here, at most `TALLY_MAX`, those past it
 *  being in no figure below. Each counted is in one: `whole`, all its text is searched; `part`, some of it is unread or
 *  was read in part, a picture whose words nobody read included; `underway`, it is being read for the first time and
 *  is searched as far as that has come; `none`, by why; `notYet`, it waits for its reading; `held`, it is out of use,
 *  awaiting its safety check or by it; `uncaptured`, a source cited of which no bytes are held; and `undetermined`,
 *  how it stands could not be read. `nothingReads` says why nothing is read in this copy at all, `null` where
 *  something is. Counts alone, and never a proportion. */
// canon:9b7n7z — Tally
// canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
// canon:gvmfpz — The tally is taken over what the other arms put in scope, never over what the text search matched
// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:0153jv — How a tally is shown: the denominator named, counts only, and "sample" where the bound bites
// canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
// canon:3zr26w — "Unextractable" is a property of the document, "not extracted" a limit of a run, and they are never merged
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export type TextTally = {
  readonly inScope: number;
  readonly counted: number;
  readonly whole: number;
  readonly part: number;
  readonly underway: number;
  readonly none: readonly { readonly why: NoTextSearched; readonly documents: number }[];
  readonly notYet: number;
  readonly held: number;
  readonly uncaptured: number;
  readonly undetermined: number;
  readonly nothingReads: NothingReads | null;
};
/** The most documents one tally counts, the last to enter first. */
// canon:13fwm1 — The tally is bounded and publishes its bound
export declare const TALLY_MAX: 1_000;

/** One of the four levels, in one answer: whether anything there was found, `none` only where a lane of it was looked
 *  in, and `not_looked` where none was; and whether every lane of it was looked in whole, without which `none` is of
 *  what was looked at. The open internet is never looked at here. Nothing found at one level says nothing of the
 *  next. */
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
      readonly next: string | null;
    } & Looked &
      LaneHits)
  | { readonly lane: Lane; readonly searched: false; readonly not: NotSearched };

/** What a search answers, about what was asked, whatever it found.
 *
 *  `read` is how the query was read: its warnings, each naming what was dropped or read otherwise, and the order it
 *  asked for. `joined` is how the hits given meet it, by all its parts or by any. `allFoundNone` is true where no
 *  lane searched found anything by all of them, each in the look its first page makes, and a wider reading exists, so
 *  that these are what any of them finds;
 *  nothing of what was excluded comes back, and no lane outside those asked is looked in. It is decided at the first
 *  page and kept by its positions.
 *
 *  `lanes` holds every lane asked, in the vocabulary's order; `levels`, the four levels; `tally`, how the text in scope
 *  stands, `null` where the passages lane was not searched; `documents`, every document a hit names, once; `unread`,
 *  whether something of the team's own that the call may see changed and is not searched yet, which happens only where
 *  much changed at once; `limit`, the limit applied to each lane; `at`, when it was answered, as of which every
 *  "now" in it holds; and `zone`, the zone days were read in, `null` where none is held, a condition on a day then
 *  being undetermined. */
// canon:xy94zf — An answer is an envelope that states the limit applied and whether it was cut
// canon:k8nvg1 — When all the words find nothing, the any-of-them reading is run and the answer says so
// canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
// canon:yh42e8 — A result carries its ids and its full provenance, not ids alone
// canon:ec0aqr — When a member widens to the whole record, the answer says that they did
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
// canon:pn6ha7 — A searcher that finds nothing in meaning goes down the levels, and never reports the empty answer as a finding
export type SearchAnswer = {
  readonly read: { readonly warnings: readonly AsData<QueryWarning>[]; readonly sort: AsData<QuerySort> | null };
  readonly joined: "all" | "any";
  readonly allFoundNone: boolean;
  readonly within: WithinTold;
  readonly lanes: readonly LaneAnswer[];
  readonly levels: readonly LevelTold[];
  readonly tally: TextTally | null;
  readonly documents: readonly DocumentTold[];
  readonly unread: boolean;
  readonly limit: number;
  readonly at: Instant;
  readonly zone: string | null;
};

/** Takes what is asked, a position one lane's last page gave (or `null` for the start) and a limit for each lane, and
 *  answers it. With a position only that lane is looked in, and the ask must be the one it was given for. A query that
 *  asks nothing finds nothing, with every lane `nothing_asked`; what is held with no words is `browse`'s. Before it
 *  answers it takes in what of the record changed since the index last did, so a member finds what they just wrote.
 *
 *  Looks through one page are taken up by the next, so everything in scope can be read in turn, however large the
 *  record; no answer is given later, in the background. Nothing is written: no look, no content, no record that a
 *  member searched, or that they widened. Admitted to a member's session and to the assistant, whose sight is its
 *  member's, narrowed to its run. */
// canon:9tr6f2 — The query language
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:m3nb22 — A count is a disclosure
// canon:x2ecqv — A member's own search, view or read is not an observation
// canon:ec0aqr — When a member widens to the whole record, the answer says that they did
// canon:9zxx7z — The levels may be searched in any order, and are not a hierarchy to exhaust from the top
// canon:radqjz — A search that returns documents has not finished
// canon:86wenk — An AI credential sees no more than the one it acts for
export declare const search: Op<
  { readonly ask: SearchAsk; readonly after: string | null; readonly limit: number },
  SearchAnswer,
  SearchRefused | PositionMalformed,
  "look"
>;

/** How many of a lane's things match, as one look goes through them; apart from them, those undetermined in what was
 *  asked; and whether a bound cut it, so that both are at least and not in all. */
// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export type LaneCount =
  | {
      readonly lane: Lane;
      readonly searched: true;
      readonly n: number;
      readonly undetermined: number;
      readonly bounded: boolean;
    }
  | { readonly lane: Lane; readonly searched: false; readonly not: NotSearched };

/** Takes what is asked, and answers how many things match in each lane, with everything `search` says of how it looked
 *  but the hits: the lanes are counted apart and never added. The wider reading is counted where all of them find
 *  nothing. Admitted to a member's session and to the assistant. */
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
// canon:m3nb22 — A count is a disclosure
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
export declare const countMatches: Op<
  { readonly ask: SearchAsk },
  Omit<SearchAnswer, "lanes" | "documents" | "limit"> & { readonly lanes: readonly LaneCount[] },
  SearchRefused,
  "look"
>;

/** The field is none that lane's own things hold, or not one whose values can be listed: a text, a number or a date; or,
 *  of a dimension's, one that is not a closed list. */
export type FieldUncounted = "field_uncounted";

/** Takes what is asked, a lane and a field its own things hold, and answers how many of the matches hold each value, the
 *  most first and then by value, at most `VALUES_MAX`: what a filter offers. A value no match the call may see holds is
 *  not in the answer, rather than at zero, and `more` says that there are others. A thing with several values counts
 *  under each. Admitted to a member's session and to the assistant. */
// canon:1wby8k — The five things a search surface does
// canon:m3nb22 — A count is a disclosure
export declare const countValues: Op<
  { readonly ask: SearchAsk; readonly lane: string; readonly field: string },
  {
    readonly values: readonly { readonly value: string; readonly n: number }[];
    readonly undetermined: number;
    readonly bounded: boolean;
    readonly more: boolean;
    readonly not: NotSearched | null;
  },
  SearchRefused | FieldUncounted,
  "look"
>;
/** The most values `countValues` answers. */
export declare const VALUES_MAX: 100;

// ---- browse ----

/** A watch the caller themselves set, and a flag for a second look, with who raised it, when and their words. The first
 *  is told to nobody else in any way; the second to whoever sees the item. */
// canon:25nyjs — A watch mark is read back only to the member who set it
export type Marks = {
  readonly watched: boolean;
  readonly flagged: { readonly by: Actor; readonly at: Instant; readonly note: string } | null;
};

/** One thing held, as the browse lists it: what it is, `document`, `subject` or an item's type; its id; its name, `null`
 *  for none; its state, `null` for a subject, which has none; when it last changed, or a subject was registered, `null`
 *  where that is not told; whether it awaits a member's review; and its marks, `null` where they cannot be read. */
// canon:r36beb — "Find in this", and browse
export type Listed = {
  readonly kind: "document" | "subject" | ObjectTypeName;
  readonly id: Id<string>;
  readonly name: string | null;
  readonly state: StateName | null;
  readonly changed: Instant | null;
  readonly awaitsReview: boolean;
  readonly marks: Marks | null;
};

/** The column a browse is ordered by. */
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
export type ListedBy = "changed" | "name" | "kind" | "state";

/** Takes the kinds to list (`document`, `subject` or an item's type, `null` for all), where, what it is narrowed to,
 *  the order (`null` for the last changed first), a position (or `null`) and a limit, and answers what the call may
 *  see, with no words: one page; how many there are in all, and how many of them await review, both over the whole and
 *  never the page. What holds nothing in the column comes last. Looking here moves no member's mark of when they last
 *  looked. Admitted to a member's session and to the assistant, to which nothing is `watched`. */
// canon:r36beb — "Find in this", and browse
// canon:m3nb22 — A count is a disclosure
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
export declare const browse: Op<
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
    readonly next: string | null;
    readonly limit: number;
    readonly total: number;
    readonly awaitingReview: number;
    readonly within: WithinTold;
    readonly unread: boolean;
    readonly at: Instant;
  },
  ArgumentsMalformed | WithinRefused | KindUnknown | PositionMalformed,
  "look"
>;
/** A kind named is none that is listed, or none that is found. */
export type KindUnknown = "kind_unknown";

// ---- find in this ----

/** What can be found in a scope, a closed list, each by a matcher that gives the same answer each time and uses no AI.
 *  `people`: the registry's people and offices, by a name it holds. `money`: amounts. `dates`: calendar dates, and
 *  periods counted from something. `requirements`: sentences that say somebody shall or must do something. `events`: the
 *  items, motions and votes of an agenda or minutes. `term`: a name or phrase, as written. */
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
export declare const TERM_MAX: 200;
/** The phrase is blank, longer than `TERM_MAX`, holds no letter or digit, or is missing where `term` is asked. */
export type TermMalformed = "term_malformed";

/** A record that already cites the passage found or a part of it: the lane, its id and type, and who recorded it. */
// canon:r36beb — "Find in this", and browse
export type RecordedTold = {
  readonly lane: DimensionLane;
  readonly record: Id<string>;
  readonly type: ObjectTypeName;
  readonly by: Actor;
};

/** What was read at a match, by its kind. `people`: the entity, the name of its that was met, and whether a reference
 *  the document's reading carries gave it or the words of its text did; a name two entities hold gives a match for
 *  each, and nothing is resolved. `money`: the figure as `found/calc` reads it, or why it is none. `date`: the calendar
 *  date, `null` where the words do not name a whole one. `period`: how long, counted from nothing here. `requirement`:
 *  the sentence is all of it, and no force is given to it. `event`: the item as the document's reader read it. `term`:
 *  nothing more. `column`: a column of a table that holds amounts or dates, by its header, as one match for the whole
 *  column, whose rows are read by a calculation and not here. */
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
  | { readonly as: "period"; readonly amount: number; readonly unit: string }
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
 *  written, at most `EXCERPT_MAX` characters; the kind of part it is in, whose text it is, whether the file hides it
 *  and whether a machine read it from a picture; what was read there; for a match in a sheet, the cells of its row, an
 *  uncalculated formula among them read as no figure, `null` for any other or where the cells cannot be read; and the
 *  records that already cite it, as far as the call may see them. It is an address: it is no fact, and nothing is
 *  recorded of it. */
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
  readonly part: UnitKind;
  readonly says: "document" | "envelope";
  readonly hidden: boolean;
  readonly machineRead: boolean;
  readonly read: FoundAs;
  readonly row: readonly CellShown[] | null;
  readonly recorded: readonly RecordedTold[];
};

/** Why a document was not read whole for a kind. The first six are how its text stands, as `TextTally` counts it, a
 *  document read in part being read as far as it goes. `language_unheld`, for money, dates and requirements: no words are
 *  held for the language the active profiles name, or they name none, and another language's are never used. `not_minutes`: for `events`, it was
 *  recognized as neither an agenda nor minutes, or no reader read it as one. */
// canon:r36beb — "Find in this", and browse
// canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
export type NotReadFor =
  "held" | "not_yet" | "underway" | "part" | "none" | "uncaptured" | "language_unheld" | "not_minutes";

/** How a kind came out, over every page of the find so far. `found`: something was. `nothing`: every document was read
 *  whole for it and nothing matched, which is said on the last page alone. `none_so_far`: nothing yet, with documents
 *  still to look in, or with some that could not be read whole. */
// canon:r36beb — "Find in this", and browse
// canon:5bp3ng — Absence at one level is not evidence of absence at the next
export type KindCameOut = "found" | "nothing" | "none_so_far";

/** Takes what is asked, a position (or `null`) and a limit, and answers the matches, by document and place: one page;
 *  how each kind came out; the language whose words it read by, `null` where none are held, so that "nothing" is of that
 *  language; the documents looked in for this page that were not read whole, for which kinds and why; how
 *  many documents the scope holds, and how many this page and those before it looked in; the lanes whose records at
 *  these passages could not be read; and every document a match names. One call looks in at most
 *  `FIND_DOCUMENTS_MAX` documents, and may answer none and a next position. Nothing is recorded. Admitted to a member's
 *  session and to the assistant.
 *
 *  Asked again as documents arrive, it is how a member's standing question finds what is new: a match whose key was
 *  told before is not. The package that keeps the question keeps what it told. */
// canon:r36beb — "Find in this", and browse
// canon:bxj6ma — Nothing is recorded by finding across a scope; a result becomes a fact only through its own act
// canon:4305q6 — "Found by search" is neutral: nothing is recorded until a member records it
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
export declare const findInThis: Op<
  { readonly ask: FindAsk; readonly after: string | null; readonly limit: number },
  {
    readonly matches: readonly FoundHere[];
    readonly next: string | null;
    readonly limit: number;
    readonly kinds: readonly { readonly kind: FindKind; readonly cameOut: KindCameOut }[];
    readonly readIn: string | null;
    readonly notRead: readonly {
      readonly document: InformationId;
      readonly kinds: readonly FindKind[];
      readonly why: NotReadFor;
    }[];
    readonly inScope: number;
    readonly lookedIn: number;
    readonly recordedUnread: readonly DimensionLane[];
    readonly documents: readonly DocumentTold[];
    readonly within: WithinTold;
    readonly at: Instant;
  },
  ArgumentsMalformed | WithinRefused | KindUnknown | TermMalformed | PositionMalformed,
  "look"
>;
/** The most documents one call of `findInThis` looks in. */
export declare const FIND_DOCUMENTS_MAX: 50;

// ---- selections ----

/** How long a selection is held after it was made or last read, in seconds. Every answer about one says until when. */
// canon:22rztf — A selection is a lease whose term is published when it is made
// canon:f0tttn — Lease
export declare const SELECTION_TERM_SECONDS: 300;
/** The most things one selection holds. */
export declare const SELECTION_ITEMS_MAX: 10_000;
/** The most selections one member holds; one more lets the one read longest ago go. */
export declare const SELECTIONS_MAX: 32;

/** A selection's id, opaque. It means something only to the member who holds it. */
export type SelectionId = Branded<string, "SelectionId">;

/** One thing that can be held: anything held under an id, a document, an item, a subject or a record; or a passage of a
 *  document. */
// canon:7q5g6w — Selection, of results
export type Held = { readonly id: Id<string> } | { readonly document: InformationId; readonly place: AsData<Extent> };

/** What a selection is made of: things named one by one; or everything a search finds in one lane, which is another
 *  request than a page of it. */
// canon:5qq0p7 — Selecting everything in a result is a different request from fetching a page of it
export type SelectionAsk =
  | {
      readonly of: "things";
      readonly things: readonly ({ readonly id: string } | { readonly document: string; readonly place: JsonValue })[];
    }
  | { readonly of: "search"; readonly ask: SearchAsk; readonly lane: string };

/** One thing of a selection as it stands now against when it was picked: `same`; `changed`, a later version of the
 *  document or item, or a passage whose words another reading has replaced; or `untold`, for what keeps no version
 *  this can be told by, as a dimension's record and a subject. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type HeldNow = { readonly held: Held; readonly since: "same" | "changed" | "untold" };

/** What changed under a selection since it was made: how many of its things changed; how many are gone, which are no
 *  longer in it, whether they are held no more, or may no longer be seen by this member, which is not told apart; how
 *  many cannot be told; and, for one made of a search, how many things that search finds now and did not then, `null`
 *  for any other, at least that many where `cameBounded`. What came is never put into the selection. */
// canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
// canon:22rztf — A selection is a lease whose term is published when it is made
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type Drift = {
  readonly changed: number;
  readonly gone: number;
  readonly untold: number;
  readonly came: number | null;
  readonly cameBounded: boolean;
};

/** A selection as its holder reads it: its id; the search it was made of, with its lane, or `null`; when it was made
 *  and until when it is held; how many things it was made with, how many are in it now, and what changed since. */
// canon:q1egev — The hold strip: how many, until when, and what changed since they were picked
// canon:22rztf — A selection is a lease whose term is published when it is made
export type SelectionShown = {
  readonly selection: SelectionId;
  readonly search: { readonly ask: SearchAsk; readonly lane: Lane } | null;
  readonly made: Instant;
  readonly until: Instant;
  readonly picked: number;
  readonly now: number;
  readonly drift: Drift;
};

/** Nothing named or found can be held: the call sees none of it. */
export type SelectionEmpty = "selection_empty";
/** More than `SELECTION_ITEMS_MAX` things; or the search could not be looked through whole, so that "everything" would
 *  not be. None is held. */
// canon:5qq0p7 — Selecting everything in a result is a different request from fetching a page of it
export type SelectionTooLarge = "selection_too_large";
/** The lane asked was not searched, or could not be read. */
export type LaneNotSearched = "lane_not_searched";

/** Takes what to hold, and holds it for the caller, answering it, with how many things named were left out because the
 *  call does not see them held. The set held is the set picked: nothing joins it later. Admitted to a member's session.
 *  It carries no rung, on the ground of the caller's own settings. */
// canon:wfdzn6 — A selection is held by the system, not by the client
// canon:5qq0p7 — Selecting everything in a result is a different request from fetching a page of it
// canon:22rztf — A selection is a lease whose term is published when it is made
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export declare const holdSelection: Op<
  { readonly ask: SelectionAsk },
  SelectionShown & { readonly leftOut: number },
  SearchRefused | NotASession | SelectionEmpty | SelectionTooLarge | LaneNotSearched,
  "authored"
>;

/** Takes a selection of the caller's, a position (or `null`) and a limit, and answers it with a page of its things, each
 *  judged anew by what the caller may see now, and holds it for its whole term again. It never refuses for what
 *  changed. What it writes, the new term, is no part of the record. Admitted to a member's session. */
// canon:22rztf — A selection is a lease whose term is published when it is made
// canon:wfdzn6 — A selection is held by the system, not by the client
// canon:7k1ch7 — An expired selection and one that never existed answer identically
export declare const readSelection: Op<
  { readonly selection: string; readonly after: string | null; readonly limit: number },
  { readonly selection: SelectionShown; readonly things: readonly HeldNow[]; readonly next: string | null },
  ArgumentsMalformed | NotASession | SelectionUnknown | PositionMalformed,
  "look"
>;

/** Answers the caller's own selections, the last made first, each without looking at what changed. It holds none of
 *  them longer. Admitted to a member's session. */
export declare const mySelections: Op<
  Record<never, never>,
  readonly Omit<SelectionShown, "now" | "drift">[],
  ArgumentsMalformed | NotASession,
  "look"
>;

/** Takes a selection of the caller's, or `null` for all of them, and lets go of it, answering how many were. Admitted to
 *  a member's session. It carries no rung, on the ground of the caller's own settings. */
// canon:22rztf — A selection is a lease whose term is published when it is made
export declare const releaseSelection: Op<
  { readonly selection: string | null },
  { readonly released: number },
  ArgumentsMalformed | NotASession | SelectionUnknown,
  "authored"
>;

/** Takes the handle, the call's context and a selection's id as given from outside, and returns every thing in it as
 *  the call may see it now, in the order it was picked, with what changed; or refuses. It is for the package whose act
 *  lands on the set, which states its mode, and by it goes on, reports or refuses where the set moved (`setMoved`). It
 *  holds the selection no longer than before. */
// canon:wfdzn6 — A selection is held by the system, not by the client
// canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
// canon:58xw4m — Two shapes of selection: a held selection with an expiry and drift detection, and an enumerated set
// canon:rzqj80 — Every use of another package names an item of its contract
export declare const selectionHeld: (
  finding: Finding,
  ctx: CallContext,
  selection: string,
) => Outcome<{ readonly things: readonly HeldNow[]; readonly drift: Drift }, SelectionUnknown>;

/** Takes what changed under a selection, and returns whether the set is another than the member saw: something in it
 *  changed or is gone, or its search now finds something else besides. What cannot be told is no such change, and an
 *  act that must know says so itself. Pure. */
// canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
export declare const setMoved: (drift: Drift) => boolean;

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
export declare const registerFocus: (finding: Finding, reader: FocusReader) => Outcome<true, FocusReaderRegistered>;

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
/** Takes the handle and the reader `slice/following` offers, and registers it; there is one. Until it is, what is
 *  watched or flagged cannot be asked for, and a listed thing's marks are `null`. */
// canon:r36beb — "Find in this", and browse
export declare const registerMarks: (finding: Finding, reader: MarksReader) => Outcome<true, MarksReaderRegistered>;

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
/** A field is not one the query language takes, is given twice, or has a point in its name; the detail names it. */
export type TeamFieldMalformed = "team_field_malformed";
/** Takes the handle and a type's declaration, and registers it. The composition root registers those of the packages
 *  below find, as those offer them, and each package above its own, all at startup; after the first search it is a
 *  defect and throws. A type nobody declared is found by no search, and `checkIndex` names it. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export declare const registerTeamText: (
  finding: Finding,
  text: TeamText,
) => Outcome<true, TeamTextTaken | TeamFieldMalformed, { readonly field?: string }>;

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

/** Takes a position (or `null`) and a limit, compares the index with what the record and acquisition hold, a page at a
 *  time, and answers each fault, by the id it is about and with no word of it, with the position to go on from. It
 *  mends nothing. Admitted to the operator alone. */
// canon:88715r — The index is maintained in the same write that changes what it indexes
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
export declare const checkIndex: Op<
  { readonly after: string | null; readonly limit: number },
  {
    readonly faults: readonly { readonly id: Id<string>; readonly fault: IndexFault }[];
    readonly checked: number;
    readonly next: string | null;
  },
  ArgumentsMalformed | PositionMalformed,
  "look"
>;

/** Has the whole index made again from what the record and acquisition hold, by the consumer, one document or item at a
 *  time, each staying found as it was until its own is made. Asked again while that goes on, it changes nothing. It
 *  carries no rung, on the ground of machinery. Admitted to the operator alone. */
// canon:4nrjbb — Every piece of data is marked authoritative or derived
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
export declare const remakeIndex: Op<Record<never, never>, { readonly remaking: true }, ArgumentsMalformed, "authored">;

/** Takes the handle, the open transaction of the package that expunges a document, which it joins, the document, the
 *  ground and the member, and removes from the index what the record held of the document, its name, its address and
 *  every other fact; its text goes by acquisition's own act (`TextIndex.drop`). It is given to capture's
 *  `registerDocumentForgetter`, and throws rather than leave any. An item of the team's that is expunged leaves the
 *  index before the next search answers, and at the consumer's next run at the latest. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export declare const forgetFound: (
  finding: Finding,
  tx: Transaction,
  document: Id<string>,
  ground: ExpungeGround,
  by: Actor,
) => void;
