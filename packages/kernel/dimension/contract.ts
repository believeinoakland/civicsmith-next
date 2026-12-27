// The contract of `kernel/dimension`: what a dimension declares, the grade and basis every fact carries, and the typed
// reads each dimension publishes for traversal and for find. A dimension writes its records through `kernel/record` and
// registers its relationship kinds here, with how they are graded and the read that walks them; a kind not registered
// is refused. A slice declares rows to a search here in the same way, with no relationship kind. A dimension's
// relationship kinds are a closed list of their own, apart from the record's edge kinds between bundles. This package
// holds no relationship and walks nothing: `substrate/traverse` walks, through the reads registered here; and it
// searches nothing: `slice/find` asks each owner, through the read registered here.

import type { Validity } from "@civicsmith/found-civil-time";
import type { Extent } from "@civicsmith/found-passages";
import type { FieldCondition, Look, QueryField, Searched, SearchSource, Words } from "@civicsmith/found-query";
import {
  type Branded,
  gradeRank as gradeRankInOrder,
  type Id,
  type Instant,
  type JsonValue,
  type ObjectTypeName,
  type GradeLetter as OrderedLetter,
  type GradeRank as OrderedRank,
  type Outcome,
  weakerGrade as weakerInOrder,
} from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { Actor, PackageDeclaration, PackageName } from "@civicsmith/kernel-store";
import { derivedRelationshipId as derivedRelationshipIdImpl } from "./src/derived.ts";
import {
  countIn as countInImpl,
  FIND_IDS_MAX as FIND_IDS_MAXImpl,
  FIND_PAGE_MAX as FIND_PAGE_MAXImpl,
  findIn as findInImpl,
  recordedAtIn as recordedAtInImpl,
} from "./src/find.ts";
import { isEstablished as isEstablishedImpl } from "./src/grades.ts";
import { parseSearchLevel as parseSearchLevelImpl, SEARCH_LEVELS as SEARCH_LEVELSImpl } from "./src/levels.ts";
import {
  NEIGHBOURS_PAGE_MAX as NEIGHBOURS_PAGE_MAXImpl,
  neighbours as neighboursImpl,
  rederive as rederiveImpl,
  relationshipsRemoved as relationshipsRemovedImpl,
} from "./src/neighbours.ts";
import {
  bindDimensionPackage as bindDimensionPackageImpl,
  createDimensions as createDimensionsImpl,
  dimensions as dimensionsImpl,
  dimensionsReader as dimensionsReaderImpl,
  ownerOf as ownerOfImpl,
  registerDimension as registerDimensionImpl,
} from "./src/registry.ts";
import {
  findField as findFieldImpl,
  findParts as findPartsImpl,
  recordedWithin as recordedWithinImpl,
  searchOver as searchOverImpl,
} from "./src/search.ts";

// ---- grades and bases ----

/** The letters of the record's evidence scales, from A down to D: `kernel/grammar`'s, whose order ranks them. Not every
 *  scale has every letter. */
// canon:tx0bf8 — No dimension invents or composes a scale of its own
export type GradeLetter = OrderedLetter;

/** The letters of the capture scale: A, B or C. */
// canon:8399w9 — Capture grade
export type CaptureLetter = "A" | "B" | "C";

/** The scale that says how a copy of a document, and a fact read from it, was established. */
// canon:8399w9 — Capture grade
export type CaptureScale = "capture";
/** The scale that says how a connection was established. */
// canon:gngw25 — Connection grade
export type ConnectionScale = "connection";

/** The scale for a member's firsthand account: it has one letter, D, and every fact on it names its author. */
// canon:4vcan1 — Testimony
// canon:6dyrxm — Testimony is the lowest grade and no other
export type TestimonyScale = "testimony";

/** The scales a dimension's facts are graded on, a closed list: capture for a fact read from a document, connection
 *  for a relationship, testimony for a member's firsthand account. A dimension invents none. */
// canon:tx0bf8 — No dimension invents or composes a scale of its own
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
export type EvidenceScale = CaptureScale | ConnectionScale | TestimonyScale;

/** A grade: its scale and a letter of that scale, or `null` for undetermined, which says the record cannot yet tell
 *  how the fact was established. A grade says how a fact was established, never that it is true. A testimony grade is
 *  always D, never undetermined, and names the member whose account it is. */
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:dsw1m7 — A grade is earned from its basis and never set above what the basis earns
// canon:8399w9 — Capture grade
// canon:gngw25 — Connection grade
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
// canon:6dyrxm — Testimony is the lowest grade and no other
export type Grade =
  | { readonly scale: CaptureScale; readonly letter: CaptureLetter | null }
  | { readonly scale: ConnectionScale; readonly letter: GradeLetter | null }
  | { readonly scale: TestimonyScale; readonly letter: "D"; readonly author: Actor };

/** A fact's basis: the bundles of content it cites, which may be none, as for a connection a member asserts on their
 *  stated basis with no document, or a hunch. */
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
export type Basis = { readonly cites: readonly Id<string>[] };

/** How each end of a connection through an entity resolved, the second part of its two-part grade: each end's grade,
 *  and beside them the weaker of the two by the one grade order (`weakerGrade`; on a tie, either end's), which is the
 *  connection's one letter and is shown first. The first part, who asserts the connection, stays the grounds' own
 *  grade; the two parts are never combined. */
// canon:fxhp1g — A connection through an entity takes the weaker end's letter, with each end's grade beside it
// canon:nyrrff — A connection's one letter is the weaker end's, shown first, with each end's grade beside it; the grade's first part stays who asserts
// canon:9ybv8j — Each relation carries two grades, never combined: its assertion's and its ends'
// canon:xw2sj3 — Two-part grade
export type EndGrades = { readonly from: Grade; readonly to: Grade; readonly weaker: Grade };

/** What every fact in a dimension carries: its basis, and its grade, or `null` for a hunch, which is held ungraded,
 *  and for a declared relation, which has no grade of its own. A graded relationship may also carry its ends' grades
 *  (`ends`), the second part of a two-part grade; one with no grade carries none. */
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:66ts9h — A hunch carries no grade: it is held as a hunch, ungraded and labeled
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
export type Grounds = { readonly basis: Basis; readonly grade: Grade | null; readonly ends?: EndGrades };

// ---- the one grade order, `kernel/grammar`'s ----

/** A grade's place in the one order every reader of grades shares: 4 for A, 3 for B, 2 for C and 1 for D, whatever the
 *  scale, testimony's D included; 0 for undetermined, below every letter, so that a derivation from what cannot be
 *  graded cannot be graded either, and an unknown never strengthens a chain. A higher rank is a stronger grade. */
// canon:nvqmnn — Each step of derivation can only weaken a grade
export type GradeRank = OrderedRank;

/** Takes a grade and returns its rank. A hunch has no grade and so no rank: a value that is not a grade is a defect
 *  and throws. */
// canon:nvqmnn — Each step of derivation can only weaken a grade
// canon:knbze0 — A hunch is never treated as an undetermined leg
export const gradeRank: (grade: Grade) => GradeRank = gradeRankInOrder;

/** Takes two grades and returns the weaker, by rank, itself; on a tie, the first. What derives from both is no
 *  stronger: a connection through an entity takes its weaker end's letter. A value that is not a grade is a defect and
 *  throws. */
// canon:nvqmnn — Each step of derivation can only weaken a grade
// canon:fxhp1g — A connection through an entity takes the weaker end's letter, with each end's grade beside it
export const weakerGrade: (first: Grade, second: Grade) => Grade = weakerInOrder;

/** Takes a grade and returns whether it is established: A or B, which rest on an identifier (the source's own, or an
 *  exact match), and not C, a correspondence such as a name, D, or undetermined. A value that is not a grade is a
 *  defect and throws. */
// canon:8wq9qp — The recognizer states how it resolved a reference, and earns A, B or C accordingly
export const isEstablished: (grade: Grade) => boolean = isEstablishedImpl;

// ---- search levels ----

/** One of the four levels a search may look at, a closed list: the record's meaning, the content extracted within
 *  documents, the documents themselves, and the open internet. What lies beyond them is outside the record's reach. */
// canon:xv7by1 — Level, in a search
// canon:r6qz6p — A statement of absence names the search level it was found at
export type SearchLevel = "meaning" | "content" | "documents" | "internet";

/** The four levels, in the order the canon names them. */
// canon:xv7by1 — Level, in a search
export const SEARCH_LEVELS: readonly SearchLevel[] = SEARCH_LEVELSImpl;

/** The value is not one of the four levels. */
export type SearchLevelUnknown = "search_level_unknown";

/** Takes a value, such as a level a row stores, and returns it as a search level, or refuses. */
// canon:r6qz6p — A statement of absence names the search level it was found at
export const parseSearchLevel: (value: unknown) => Outcome<SearchLevel, SearchLevelUnknown> = parseSearchLevelImpl;

// ---- what a dimension declares ----

/** A relationship kind's name, as registered here: lower-case words of `[a-z0-9]` joined by underscores, unique among
 *  every dimension's kinds. Made only by `registerDimension`. These kinds are a closed list of their own, apart from
 *  the record's edge kinds between bundles: a kind exists only when its dimension registers it. */
export type RelationshipKindName = Branded<string, "RelationshipKindName">;

/** What a kind's relationships rest on, a closed list. `evidenced`: graded from the content it cites. `derived`:
 *  graded, made by a method from what the record holds, under an id made from its kind, ends, as-of date and method,
 *  and derived again by its owner on request. `declared`: a relation declared with no source, with no grade of its
 *  own, resolving no reference, and walked as a hop presented at D, "declared, not evidenced"; it is not testimony.
 *  `hunch`: ungraded, walked only within the inquiry that holds it. A path through a declared or a hunch hop is a
 *  lead. Evidenced and derived kinds are graded; declared and hunch kinds are not. */
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
// canon:66ts9h — A hunch carries no grade: it is held as a hunch, ungraded and labeled
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export type KindClass = "evidenced" | "derived" | "declared" | "hunch";

/** A relationship kind as a dimension declares it: its name, whether its relationships are graded (a hunch's kind and
 *  a declared kind are not), its hub bound, the size of one node's set of this kind beyond which a read answers the
 *  set's size instead of its items, and its class; absent, a graded kind is evidenced and an ungraded one a hunch's. */
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export type RelationshipKind = {
  readonly name: string;
  readonly graded: boolean;
  readonly hubBound: number;
  readonly class?: KindClass;
};

/** A relationship kind as the registry lists it: its name, whether it is graded, its hub bound and its class. */
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export type RegisteredKind = {
  readonly name: RelationshipKindName;
  readonly graded: boolean;
  readonly hubBound: number;
  readonly class: KindClass;
};

/** A relationship's id, unique within its owning dimension. Made only by that dimension. */
export type RelationshipId = Branded<string, "RelationshipId">;

/** How a derived relationship was made: its method, a text its owner writes (not blank, at most 512 characters, kept
 *  verbatim, so the old record's sentences, such as "duties/met-by/1: a member's match of the event to the occurrence,
 *  governing as of the date", are kept as written), and what it was derived as of, a calendar date (`YYYY-MM-DD`) or
 *  an instant, kept verbatim (the old record's contradiction connections are derived as of the instant proposed). The
 *  old record's `derived.inputs` are not carried: its id hashed none of them. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export type Derivation = { readonly method: string; readonly asOf: string };

/** A relationship as a dimension's read gives it: its id, its two ends, its kind, its owning package, when it holds,
 *  its grounds, when the read was asked at a moment its validity can neither include nor exclude, that it is
 *  undetermined there, and, exactly when its kind is derived, its derivation, its id then being the one
 *  `derivedRelationshipId` makes.
 *
 *  `timeless`, present only as `true`, says the relationship holds at all times, as a resolution or a declared relation
 *  does: its validity then states no bound (`from` and `to` both `null`) and is read as every moment, so it holds at
 *  any moment asked, is never marked undetermined, and sets no start a path holds from. Absent, a validity that states
 *  no bound is undetermined at every moment, never "always" (harvest map §6 item 286). A reader reads `timeless`
 *  before `valid`.
 *
 *  `inquiry`, present exactly on a hunch, names the inquiry that holds it, which is the one asked. */
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
// canon:ajd3xa — Validity has one form everywhere, so "as of a date" is one read across dimensions
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
export type Relationship = {
  readonly id: RelationshipId;
  readonly from: Id<string>;
  readonly to: Id<string>;
  readonly kind: RelationshipKindName;
  readonly owner: PackageName;
  readonly valid: Validity;
  readonly grounds: Grounds;
  readonly undeterminedAt: boolean;
  readonly derivation?: Derivation;
  readonly timeless?: true;
  readonly inquiry?: Id<string>;
};

/** Takes a derived relationship's kind, its two ends and its derivation, and returns its id: the SHA-256 of the
 *  canonical JSON of the five (`kind`, `from`, `to`, `as_of`, `method`), the old record's form, so a leg can cite it
 *  and the checker can derive it again. Pure; it judges nothing, and `neighbours` and `rederive` judge the
 *  derivation. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export const derivedRelationshipId: (
  kind: RelationshipKindName,
  from: Id<string>,
  to: Id<string>,
  derivation: Derivation,
) => RelationshipId = derivedRelationshipIdImpl;

/** A position in one owner's neighbours of one node, to read the next page after. Made only by an owner's read. */
export type NeighboursCursor = Branded<string, "NeighboursCursor">;

/** What a traversal asks one owner: the node, the kinds asked (or `null` for all the owner's), the moment the
 *  relationships must hold at (or `null` for any), the position to read after (or `null` for the start), the page's
 *  limit, and the inquiry the walk is in, absent or `null` for none. Outside an inquiry no hunch is answered: a hunch
 *  kind asked by name is refused, and with every kind asked an owner leaves its hunches out. In one, an owner answers
 *  only the hunches that inquiry holds, and none where the call's sight does not hold the inquiry, just as for an
 *  inquiry that holds none; every other kind is answered as outside it. */
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
export type NeighboursAsk = {
  readonly node: Id<string>;
  readonly kinds: readonly RelationshipKindName[] | null;
  readonly at: Instant | null;
  readonly after: NeighboursCursor | null;
  readonly limit: number;
  readonly inquiry?: Id<string> | null;
};

/** One page of an owner's neighbours of a node: the relationships, each with the node at one end, of the kinds asked,
 *  holding or undetermined at the moment asked, none twice, as the call's sight allows; the position to read the next
 *  page after, or `null`; and, when the node is a hub for a kind asked, the size of its set, with no items. */
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export type NeighboursPage = {
  readonly items: readonly Relationship[];
  readonly next: NeighboursCursor | null;
  readonly hub: { readonly setSize: number } | null;
};

/** The most relationships one page holds. */
export const NEIGHBOURS_PAGE_MAX: 1000 = NEIGHBOURS_PAGE_MAXImpl;

/** A dimension's read for traversal: takes the call's context and what is asked, and returns a page, or refuses with
 *  one of its own package's codes. Synchronous: it reads only through its owner's own handles. */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export type NeighboursRead = (ctx: CallContext, ask: NeighboursAsk) => Outcome<NeighboursPage, ForeignCode>;

/** What is asked of an owner on what went from a node's relationships: the node, the kinds asked (or `null` for all the
 *  owner's), and the inquiry the walk is in, as in `NeighboursAsk`. No moment is asked: when what went held is known to
 *  nobody any more. */
export type RelationshipsRemovedAsk = Pick<NeighboursAsk, "node" | "kinds" | "inquiry">;

/** What an owner tells of the relationships at a node that went with what they were read in, a letter whose file gave
 *  way or a document since gone: that something did, which, and the day, by `removedNotes` of `kernel/passages`, to a call that would have
 *  seen them; nothing to any other, and nothing, at no cost, where no file ever gave way and no document went. It may tell of one of the
 *  owner's kinds that wasn't asked, where nothing says any more which it was. It never says which relationship went. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export type RelationshipsRemovedRead = (ctx: CallContext, ask: RelationshipsRemovedAsk) => readonly RemovedNote[];

/** What a checker asks a derived relationship's owner: the kind, the two ends and the derivation it cites. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export type RederiveAsk = {
  readonly kind: RelationshipKindName;
  readonly from: Id<string>;
  readonly to: Id<string>;
  readonly derivation: Derivation;
};

/** A dimension's re-derivation: takes the call's context and what is asked, runs the method named over what the
 *  record holds as of the date named, and returns the relationship it derives, as the context's sight allows, or
 *  `null` when it derives none; or refuses with one of its own package's codes. Synchronous, as its read is. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export type RederiveRead = (ctx: CallContext, ask: RederiveAsk) => Outcome<Relationship | null, ForeignCode>;

// ---- what a dimension answers to a search ----

/** The most records one page of a search's answer, or of `recordedAt`'s, holds. */
export const FIND_PAGE_MAX: 200 = FIND_PAGE_MAXImpl;
/** The most entities, documents or passages one ask names. */
export const FIND_IDS_MAX: 1000 = FIND_IDS_MAXImpl;

/** A field of a dimension's records a search may ask of, as the query language reads it, its name without a point. */
export type FindField = QueryField;

/** A position in one owner's answer to one search, to read the next page after: opaque, telling nothing of what was
 *  passed over. Made only by an owner's read. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type FindCursor = Branded<string, "FindCursor">;

/** What a search asks one owner to count: of which of its record types (or `null` for all it declares), and, each
 *  `null` or empty where nothing is asked, the words the texts it shows must match (by `found/query`'s `wordsMatch`),
 *  the entities of which a record must concern one, the documents of which it must rest on one, the conditions on its
 *  declared fields, every one of which must hold, and the local days, both included, in which it must hold or have
 *  happened. A list of entities or documents, where given, names at least one. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
export type CountAsk = {
  readonly types: readonly ObjectTypeName[] | null;
  readonly terms: Words | null;
  readonly entities: readonly Id<string>[] | null;
  readonly documents: readonly Id<string>[] | null;
  readonly fields: readonly FieldCondition[];
  readonly on: { readonly from: string; readonly to: string } | null;
};

/** What a search asks one owner for: what `CountAsk` states, the order (by a sortable field, or `null` for the owner's
 *  own), which the owner always ends with the record's id, the position to read after (or `null` for the start), and
 *  the page's limit. */
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
export type FindAsk = CountAsk & {
  readonly order: { readonly field: string; readonly descending: boolean } | null;
  readonly after: FindCursor | null;
  readonly limit: number;
};

/** One thing a record shows in an answer: a code naming it (a declared field, or another code of the owner's) and its
 *  value, `null` where undetermined. Codes and values, never sentences. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type FindPart = { readonly part: string; readonly value: string | number | boolean | null };

/** A passage of a document a record rests on: the document, and an extent of `found/passages`' grammar as plain
 *  data. */
export type CitedPassage = { readonly document: Id<string>; readonly extent: JsonValue };

/** A record as an owner answers it to a search: its id and type, what it shows, the entities it concerns, the passages
 *  it rests on, its grounds, and its validity, or `null` where it has none; whether the days asked are undetermined for
 *  it; and which of the fields asked are. A record undetermined in what was asked is answered so marked, never left
 *  out and never matched as if it held a value.
 *
 *  The owner applies the call's sight: a record resting on anything the caller may not see is left out whole, never
 *  blanked, and nothing in the answer tells of it. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
export type FindItem = {
  readonly record: Id<string>;
  readonly type: ObjectTypeName;
  readonly shown: readonly FindPart[];
  readonly concerns: readonly Id<string>[];
  readonly cites: readonly CitedPassage[];
  readonly grounds: Grounds;
  readonly valid: Validity | null;
  readonly undeterminedAt: boolean;
  readonly undetermined: readonly string[];
};

/** One page of an owner's answer to a search: its records, none twice; the position to read the next page after, or
 *  `null`; and whether everything the caller may see was looked at for this page, or the owner's own bound on one look
 *  cut it (`bounded`), which counts only what the caller may see. */
export type FindPage = {
  readonly items: readonly FindItem[];
  readonly next: FindCursor | null;
  readonly scanned: "whole" | "bounded";
};

/** How many records match, through the call's sight: those that match (`n`), apart from them those undetermined in what
 *  was asked, and whether the owner's bound cut the count, so that both are at least and not in all. */
// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:m3nb22 — A count is a disclosure
export type FindCount = { readonly n: number; readonly undetermined: number; readonly bounded: boolean };

/** What "find in this" asks one owner: a document, passages of it, and the most records to answer. */
export type RecordedAtAsk = {
  readonly document: Id<string>;
  readonly extents: readonly Extent[];
  readonly limit: number;
};

/** A record that cites one of the passages asked, or a part of one: its id and type, the passage it cites, and who
 *  recorded it, or `null` where the call may see the record and not who that was, as for a date drawn from a document
 *  for a finding of a hidden project. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type RecordedAt = {
  readonly record: Id<string>;
  readonly type: ObjectTypeName;
  readonly extent: JsonValue;
  readonly recordedBy: Actor | null;
};

/** An owner's records at the passages asked, as the call's sight allows, none twice at one passage; and whether there
 *  are more than were answered. */
export type RecordedAtAnswer = { readonly items: readonly RecordedAt[]; readonly bounded: boolean };

/** A dimension's read for a search: takes the call's context and what is asked, and returns a page, or refuses with one
 *  of its own package's codes. Synchronous: it reads only through its owner's own handles. */
export type FindRead = (ctx: CallContext, ask: FindAsk) => Outcome<FindPage, ForeignCode>;
/** A dimension's count over the same records, through the same sight. */
export type CountRead = (ctx: CallContext, ask: CountAsk) => Outcome<FindCount, ForeignCode>;
/** A dimension's read of which of its records already cite a passage. */
export type RecordedAtRead = (ctx: CallContext, ask: RecordedAtAsk) => Outcome<RecordedAtAnswer, ForeignCode>;

/** What a dimension declares of itself to a search: the fields that may be asked of its records, its read, its count,
 *  and its read of what is recorded at a passage, or `null` where its records cite none. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export type FindDeclaration = {
  readonly fields: readonly FindField[];
  readonly find: FindRead;
  readonly count: CountRead;
  readonly recordedAt: RecordedAtRead | null;
};

/** A record of a dimension's as a search looks at it, answered as a `FindItem` less what the ask leaves undetermined of
 *  it, which the judge adds. */
export type FindRecord = Searched<Omit<FindItem, "undeterminedAt" | "undetermined">>;
/** A dimension's records after a place in its own order, or from the start: only those the call may see. */
export type FindSource = SearchSource<Omit<FindItem, "undeterminedAt" | "undetermined">>;

/** How a dimension makes one look: the zone its days are read in, or `null`; the most records it goes through; and the
 *  form of a place in its own order. */
// canon:13fwm1 — The tally is bounded and publishes its bound
export type FindLook = Omit<Look, "fields">;

/** Takes a dimension's fields, how it makes a look (asked at each read), and its records for a call and an ask, and
 *  returns the fields, the read and the count it declares: `found/query`'s one judge of conditions, order, pages and
 *  counts, over those records. A position the read did not make in the order asked is refused `position_malformed`. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const searchOver: (
  fields: readonly FindField[],
  look: () => FindLook,
  records: (ctx: CallContext, ask: CountAsk) => FindSource,
) => Pick<FindDeclaration, "fields" | "find" | "count"> = searchOverImpl;

/** Takes records that cite passages of the document asked, in their owner's order and under the call's sight, what is
 *  asked, and the most to look at, and returns those at a passage asked or a part of one, each once at a passage. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
export const recordedWithin: (given: Iterable<RecordedAt>, ask: RecordedAtAsk, most: number) => RecordedAtAnswer =
  recordedWithinImpl;

/** Takes a field's name, what it holds, and its words where it is closed, and returns it; an answer may be ordered by
 *  it unless told otherwise, as for one that may hold several values. */
export const findField: (
  name: string,
  holds: FindField["holds"],
  more?: { readonly values?: readonly string[]; readonly sortable?: boolean },
) => FindField = findFieldImpl;

/** Takes the parts a record may show, by name, and returns those it holds; `null` is one undetermined, and one
 *  `undefined`, which it holds nothing for, is left out. */
export const findParts: (
  given: Readonly<Record<string, string | number | boolean | null | undefined>>,
) => FindItem["shown"] = findPartsImpl;

/** What a dimension, or a slice whose rows a search finds, declares: the record types it owns (which it also gives
 *  `kernel/record`), its relationship kinds, its read for traversal (`null` when it declares no relationship kind), and
 *  its re-derivation, declared exactly when one of its kinds is derived (absent or `null` otherwise), what it
 *  tells of relationships that went with a letter's file or a document, declared exactly when it has a relationship kind, though none
 *  of its own can go so (it then answers nothing, and says why where it is declared), and what it
 *  answers to a search (absent or `null` until it answers one, which `findIn` then refuses and `dimensions` shows). Its
 *  package is its hold's. */
export type DimensionDeclaration = {
  readonly recordTypes: readonly ObjectTypeName[];
  readonly relationshipKinds: readonly RelationshipKind[];
  readonly neighbours: NeighboursRead | null;
  readonly rederive?: RederiveRead | null;
  readonly removed?: RelationshipsRemovedRead | null;
  readonly find?: FindDeclaration | null;
};

// ---- the registry ----

/** The registry of dimensions: every dimension's declaration, and the reads traversal walks through. Held by the
 *  composition root alone, which binds each dimension's package to it and gives traversal its reader. */
export type Dimensions = Branded<object, "Dimensions">;

/** Returns an empty registry. */
export const createDimensions: () => Dimensions = createDimensionsImpl;

/** A package's hold on the registry, a dimension's or a slice's: through it the package registers its own
 *  declaration. Held by that package alone. */
export type DimensionHold = Branded<object, "DimensionHold">;

/** A package of that name is already bound to the registry. */
export type DimensionPackageBound = "dimension_package_bound";

/** Takes the registry and a package's declaration (the same value the store binds), and returns the package's hold, or
 *  refuses. Called once per dimension's package by the composition root, at startup; called after the registry's first
 *  read, it is a defect and throws. */
export const bindDimensionPackage: (
  dimensions: Dimensions,
  declaration: PackageDeclaration,
) => Outcome<DimensionHold, DimensionPackageBound> = bindDimensionPackageImpl;

/** The registry's read side, for traversal: it lists dimensions and runs their reads, and registers nothing. Made only
 *  by `dimensionsReader`. */
export type DimensionsReader = Branded<object, "DimensionsReader">;

/** Takes the registry and returns its reader. Called by the composition root, which gives it to
 *  `substrate/traverse`. */
export const dimensionsReader: (dimensions: Dimensions) => DimensionsReader = dimensionsReaderImpl;

/** The hold's package has already registered its dimension. */
export type DimensionRegistered = "dimension_registered";
/** The declaration names no record type and no relationship kind. */
export type DimensionEmpty = "dimension_empty";
/** A relationship kind's name is not lower-case words of `[a-z0-9]` joined by underscores. */
export type KindNameMalformed = "kind_name_malformed";
/** A record type or a relationship kind is declared twice, or already by another dimension; the detail names it. */
// canon:3ztqd4 — Each fact has one owner, and the one-owner rule is a check at the record's gate
export type KindTaken = "kind_taken";
/** The declaration has relationship kinds and no read, or a read and no relationship kind; or a derived kind and no
 *  re-derivation, or a re-derivation and no derived kind; or relationship kinds and nothing that tells what went of
 *  them, or the reverse; or a find declaration and no record type. */
export type ReadMismatch = "read_mismatch";
/** A kind's class is not one of the four, or disagrees with whether the kind is graded: evidenced and derived kinds are
 *  graded, declared and hunch kinds are not. The detail names the kind. */
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
export type KindClassMalformed = "kind_class_malformed";
/** A field declared to a search is not one the query language takes (`found/query`'s `createVocabulary`), is declared
 *  twice, or has a point in its name; the detail names it. */
export type FindFieldMalformed = "find_field_malformed";
/** A hub bound is not a positive whole number. */
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export type HubBoundMalformed = "hub_bound_malformed";

/** Takes a package's hold and its dimension's declaration, registers it under the hold's package, and returns its
 *  relationship kinds' names in the order declared; or refuses. Called once per dimension at startup, after the
 *  dimension has registered its bundle types with `kernel/record`. A relationship kind exists only once registered
 *  here, and a relationship of any other kind is refused (`neighbours` refuses an answer that carries one). Called after
 *  the registry's first read, it is a defect and throws. */
// canon:3ztqd4 — Each fact has one owner, and the one-owner rule is a check at the record's gate
export const registerDimension: (
  hold: DimensionHold,
  declaration: DimensionDeclaration,
) => Outcome<
  readonly RelationshipKindName[],
  | DimensionRegistered
  | DimensionEmpty
  | KindNameMalformed
  | KindClassMalformed
  | KindTaken
  | ReadMismatch
  | HubBoundMalformed
  | FindFieldMalformed,
  { readonly heldBy?: PackageName; readonly kind?: string; readonly field?: string }
> = registerDimensionImpl;

/** A dimension as the registry lists it: its package, its record types, its relationship kinds, and what a search may
 *  ask of it: its fields and whether it answers what is recorded at a passage, or `null` until it declares a read, when
 *  a search names its record types as not searched. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export type DimensionEntry = {
  readonly owner: PackageName;
  readonly recordTypes: readonly ObjectTypeName[];
  readonly relationshipKinds: readonly RegisteredKind[];
  readonly find: { readonly fields: readonly FindField[]; readonly recordedAt: boolean } | null;
};

/** Takes the reader and returns every registered dimension, in the order registered. */
export const dimensions: (reader: DimensionsReader) => readonly DimensionEntry[] = dimensionsImpl;

/** Takes the reader and a relationship kind's name, and returns the package that owns it, or `null` when none does. */
export const ownerOf: (reader: DimensionsReader, kind: RelationshipKindName) => PackageName | null = ownerOfImpl;

/** No dimension of that package is registered, or, for `neighbours`, it declares no read, and for `rederive`, no
 *  re-derivation. */
export type OwnerUnknown = "owner_unknown";
/** The limit is not a whole number from 1 to the page maximum, a kind asked is not the owner's, the inquiry is not an
 *  id, or a hunch kind is asked by name outside an inquiry; for `rederive`, the
 *  kind is not one of the owner's derived kinds, an end is not a string, or the derivation is not as `Derivation`
 *  states (its method blank or past 512 characters, its as-of neither a calendar date nor an instant);
 *  for a search, the types are none or one is not the owner's, the words are not in the form `found/query` states, a
 *  condition is not on a declared field or does not fit it, the order is not by a sortable field, a list of entities or
 *  documents is empty, too long or holds what is not an id, the days are not calendar days in order, or the limit is not
 *  a whole number from 1 to `FIND_PAGE_MAX`; for `recordedAtIn`, the document is not an id, the extents are none, too
 *  many or not extents, or the limit is as for a search. */
export type AskMalformed = "ask_malformed";
/** The owner's answer breaks the read's promise (an item of another kind or owner, without the node at an end or with
 *  an end that is not an id, out at the moment asked, marked undetermined where it holds there or where no moment was
 *  asked, given twice, graded where its kind is not or ungraded where it is, graded on the capture scale, graded with a
 *  letter its scale does not have, or a testimony naming no actor; carrying ends' grades with no grade of its own, or
 *  ends' grades that break those rules or whose weaker is not the weaker of the two; of a derived kind without a
 *  derivation, with a malformed one, or under an id not made from it, or of another kind with a derivation; for
 *  `rederive`, a relationship other than the one asked, or marked undetermined; a page over its limit; a hub with
 *  items or a next page, or whose set is not over the least hub bound of the kinds asked; a hunch outside an inquiry, or
 *  one that does not name the inquiry asked, or another kind naming any; or a refusal whose code is not a code or is
 *  one of this registry's own); it is refused whole, never trimmed. A validity that states no zone, which the owner
 *  reads with the team's jurisdiction, is judged in every offset a zone keeps: unmarked, it must hold in one; marked
 *  undetermined, it must hold or be undetermined in one and not hold in another. A relationship marked timeless whose
 *  validity states a bound, or that is marked undetermined, or whose `timeless` is other than `true`, breaks it. */
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
export type AnswerNonconforming = "answer_nonconforming";

/** The dimension declares no answer to a search, or, for `recordedAtIn`, none to what is recorded at a passage: its
 *  records are not searched, which a search says by name and never as "none found". */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export type FindUndeclared = "find_undeclared";

/** Takes the reader, the call's context, a dimension's package and what is asked, passes the ask to that dimension's
 *  read, judges its answer against the read's promise, and returns the page; or refuses with the registry's code or
 *  the owner's own. One read of one owner; it walks nothing. */
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:n3kccs — A hub is named "too common to walk" by its measured size
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
export const neighbours: (
  reader: DimensionsReader,
  ctx: CallContext,
  owner: PackageName,
  ask: NeighboursAsk,
) => Outcome<NeighboursPage, OwnerUnknown | AskMalformed | AnswerNonconforming | ForeignCode> = neighboursImpl;

/** Takes the reader, the call's context, a dimension's package and what is asked, and returns what that dimension tells
 *  the call of the relationships at the node that went with a letter's file or a document. Asked of a package that registered no
 *  relationship kind, it is a defect and throws, since silence would read as nothing gone. */
// canon:tnxf4b — The removal of cited material is never silent
export const relationshipsRemoved: (
  reader: DimensionsReader,
  ctx: CallContext,
  owner: PackageName,
  ask: RelationshipsRemovedAsk,
) => readonly RemovedNote[] = relationshipsRemovedImpl;

/** Takes the reader, the call's context, a derived relationship's owner and what is asked, passes the ask to that
 *  owner's re-derivation, judges its answer against the promise (the relationship asked, with its kind, ends and
 *  derivation, under the id made from them, its grounds as its kind is graded, unmarked), and returns the relationship
 *  derived again, or `null` when the method derives none now; or refuses with the registry's code or the owner's own.
 *  The checker compares what it is given with what the leg cites. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export const rederive: (
  reader: DimensionsReader,
  ctx: CallContext,
  owner: PackageName,
  ask: RederiveAsk,
) => Outcome<Relationship | null, OwnerUnknown | AskMalformed | AnswerNonconforming | ForeignCode> = rederiveImpl;

/** The owner's answer to a search breaks the read's promise, and is refused whole, never trimmed: it is given
 *  asynchronously or is not a page; a page over its limit, its next position the one it was asked after, or empty with a
 *  next page though everything was looked at; a record of a type not the owner's or not asked, given twice, showing a
 *  part whose name is no code or whose value is no plain value, concerning none of the entities asked or resting on none
 *  of the documents asked, citing what is not a passage, with grounds that are not as `Grounds` states (a grade on
 *  capture, connection or testimony with a letter of its scale, or none), with a validity that is not one (a bound
 *  missing or no real time, or its end before its start), or marked undetermined in days or a field not asked; a count
 *  that is not whole numbers of zero or more; for `recordedAtIn`, a record at a passage none of those asked covers, given twice at one, or recorded by what is no actor and not `null`; or a refusal as
 *  `AnswerNonconforming` states. What only the owner can see is its own duty: its sight, its match of the words, the
 *  fields and the days, and its order. */
export type FindNonconforming = AnswerNonconforming;

/** Takes the reader, the call's context, a dimension's package and what a search asks, passes the ask to that
 *  dimension's read unchanged, judges its answer against the read's promise, and returns the page; or refuses with the
 *  registry's code or the owner's own. One read of one owner, in the owner's own order; nothing is merged or ranked
 *  across owners here. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
export const findIn: (
  reader: DimensionsReader,
  ctx: CallContext,
  owner: PackageName,
  ask: FindAsk,
) => Outcome<FindPage, OwnerUnknown | FindUndeclared | AskMalformed | FindNonconforming | ForeignCode> = findInImpl;

/** Takes what `findIn` takes, less the order, position and limit, and returns how many of the owner's records match,
 *  judged alike. */
// canon:13fwm1 — The tally is bounded and publishes its bound
export const countIn: (
  reader: DimensionsReader,
  ctx: CallContext,
  owner: PackageName,
  ask: CountAsk,
) => Outcome<FindCount, OwnerUnknown | FindUndeclared | AskMalformed | FindNonconforming | ForeignCode> = countInImpl;

/** Takes the reader, the call's context, a dimension's package and passages of one document, and returns which of the
 *  owner's records cite one of them or a part of one, and who recorded each, judged alike. */
export const recordedAtIn: (
  reader: DimensionsReader,
  ctx: CallContext,
  owner: PackageName,
  ask: RecordedAtAsk,
) => Outcome<RecordedAtAnswer, OwnerUnknown | FindUndeclared | AskMalformed | FindNonconforming | ForeignCode> =
  recordedAtInImpl;
