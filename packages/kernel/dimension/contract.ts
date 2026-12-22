// The contract of `kernel/dimension`: what a dimension declares, the grade and basis every fact carries, and the
// typed read each dimension publishes for traversal. A dimension writes its records through `kernel/record` and
// registers its relationship kinds here, with how they are graded and the read that walks them; a kind not registered
// is refused. A dimension's relationship kinds are a closed list of their own, apart from the record's edge kinds
// between bundles. This package holds no relationship and walks nothing: `substrate/traverse` walks, through the reads
// registered here.

import type { Validity } from "@civicsmith/found-civil-time";
import {
  type Branded,
  gradeRank as gradeRankInOrder,
  type Id,
  type Instant,
  type ObjectTypeName,
  type GradeLetter as OrderedLetter,
  type GradeRank as OrderedRank,
  type Outcome,
  weakerGrade as weakerInOrder,
} from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { Actor, PackageDeclaration, PackageName } from "@civicsmith/kernel-store";
import { derivedRelationshipId as derivedRelationshipIdImpl } from "./src/derived.ts";
import { isEstablished as isEstablishedImpl } from "./src/grades.ts";
import { parseSearchLevel as parseSearchLevelImpl, SEARCH_LEVELS as SEARCH_LEVELSImpl } from "./src/levels.ts";
import {
  NEIGHBOURS_PAGE_MAX as NEIGHBOURS_PAGE_MAXImpl,
  neighbours as neighboursImpl,
  rederive as rederiveImpl,
} from "./src/neighbours.ts";
import {
  bindDimensionPackage as bindDimensionPackageImpl,
  createDimensions as createDimensionsImpl,
  dimensions as dimensionsImpl,
  dimensionsReader as dimensionsReaderImpl,
  ownerOf as ownerOfImpl,
  registerDimension as registerDimensionImpl,
} from "./src/registry.ts";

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
 *  before `valid`. */
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
// canon:ajd3xa — Validity has one form everywhere, so "as of a date" is one read across dimensions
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
 *  relationships must hold at (or `null` for any), the position to read after (or `null` for the start), and the
 *  page's limit. */
export type NeighboursAsk = {
  readonly node: Id<string>;
  readonly kinds: readonly RelationshipKindName[] | null;
  readonly at: Instant | null;
  readonly after: NeighboursCursor | null;
  readonly limit: number;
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

/** What a dimension declares: the record types it owns (which it also gives `kernel/record`), its relationship kinds,
 *  its read for traversal (`null` when it declares no relationship kind), and its re-derivation, declared exactly when
 *  one of its kinds is derived (absent or `null` otherwise). Its package is its hold's. */
export type DimensionDeclaration = {
  readonly recordTypes: readonly ObjectTypeName[];
  readonly relationshipKinds: readonly RelationshipKind[];
  readonly neighbours: NeighboursRead | null;
  readonly rederive?: RederiveRead | null;
};

// ---- the registry ----

/** The registry of dimensions: every dimension's declaration, and the reads traversal walks through. Held by the
 *  composition root alone, which binds each dimension's package to it and gives traversal its reader. */
export type Dimensions = Branded<object, "Dimensions">;

/** Returns an empty registry. */
export const createDimensions: () => Dimensions = createDimensionsImpl;

/** A package's hold on the registry: through it the package registers its own dimension. Held by that package alone. */
export type DimensionHold = Branded<object, "DimensionHold">;

/** A package of that name is already bound to the registry. */
export type DimensionPackageBound = "dimension_package_bound";

/** Takes the registry and a package's declaration (the same value the store binds), and returns the package's hold, or
 *  refuses. Called once per dimension's package by the composition root, at startup; called after the registry's first
 *  `neighbours` read, it is a defect and throws. */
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
 *  re-derivation, or a re-derivation and no derived kind. */
export type ReadMismatch = "read_mismatch";
/** A kind's class is not one of the four, or disagrees with whether the kind is graded: evidenced and derived kinds are
 *  graded, declared and hunch kinds are not. The detail names the kind. */
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
export type KindClassMalformed = "kind_class_malformed";
/** A hub bound is not a positive whole number. */
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export type HubBoundMalformed = "hub_bound_malformed";

/** Takes a package's hold and its dimension's declaration, registers it under the hold's package, and returns its
 *  relationship kinds' names in the order declared; or refuses. Called once per dimension at startup, after the
 *  dimension has registered its bundle types with `kernel/record`. A relationship kind exists only once registered
 *  here, and a relationship of any other kind is refused (`neighbours` refuses an answer that carries one). Called after
 *  the registry's first `neighbours` read, it is a defect and throws. */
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
  | HubBoundMalformed,
  { readonly heldBy?: PackageName; readonly kind?: string }
> = registerDimensionImpl;

/** A dimension as the registry lists it: its package, its record types and its relationship kinds. */
export type DimensionEntry = {
  readonly owner: PackageName;
  readonly recordTypes: readonly ObjectTypeName[];
  readonly relationshipKinds: readonly RegisteredKind[];
};

/** Takes the reader and returns every registered dimension, in the order registered. */
export const dimensions: (reader: DimensionsReader) => readonly DimensionEntry[] = dimensionsImpl;

/** Takes the reader and a relationship kind's name, and returns the package that owns it, or `null` when none does. */
export const ownerOf: (reader: DimensionsReader, kind: RelationshipKindName) => PackageName | null = ownerOfImpl;

/** No dimension of that package is registered, or it declares no read (for `rederive`, no re-derivation). */
export type OwnerUnknown = "owner_unknown";
/** The limit is not a whole number from 1 to the page maximum, or a kind asked is not the owner's; for `rederive`, the
 *  kind is not one of the owner's derived kinds, an end is not a string, or the derivation is not as `Derivation`
 *  states (its method blank or past 512 characters, its as-of neither a calendar date nor an instant). */
export type AskMalformed = "ask_malformed";
/** The owner's answer breaks the read's promise (an item of another kind or owner, without the node at an end or with
 *  an end that is not an id, out at the moment asked, marked undetermined where it holds there or where no moment was
 *  asked, given twice, graded where its kind is not or ungraded where it is, graded on the capture scale, graded with a
 *  letter its scale does not have, or a testimony naming no actor; carrying ends' grades with no grade of its own, or
 *  ends' grades that break those rules or whose weaker is not the weaker of the two; of a derived kind without a
 *  derivation, with a malformed one, or under an id not made from it, or of another kind with a derivation; for
 *  `rederive`, a relationship other than the one asked, or marked undetermined; a page over its limit; a hub with
 *  items or a next
 *  page, or whose set is not over the least hub bound of the kinds asked; or a refusal whose code is not a code or is
 *  one of this registry's own); it is refused whole, never trimmed. A validity that states no zone, which the owner
 *  reads with the team's jurisdiction, is judged in every offset a zone keeps: unmarked, it must hold in one; marked
 *  undetermined, it must hold or be undetermined in one and not hold in another. A relationship marked timeless whose
 *  validity states a bound, or that is marked undetermined, or whose `timeless` is other than `true`, breaks it. */
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
export type AnswerNonconforming = "answer_nonconforming";

/** Takes the reader, the call's context, a dimension's package and what is asked, passes the ask to that dimension's
 *  read, judges its answer against the read's promise, and returns the page; or refuses with the registry's code or
 *  the owner's own. One read of one owner; it walks nothing. */
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export const neighbours: (
  reader: DimensionsReader,
  ctx: CallContext,
  owner: PackageName,
  ask: NeighboursAsk,
) => Outcome<NeighboursPage, OwnerUnknown | AskMalformed | AnswerNonconforming | ForeignCode> = neighboursImpl;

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
