// The contract of `kernel/dimension`: what a dimension declares, the grade and basis every fact carries, and the
// typed read each dimension publishes for traversal. A dimension writes its records through `kernel/record` and
// registers its relationship kinds here, with how they are graded and the read that walks them; a kind not registered
// is refused. A dimension's relationship kinds are a closed list of their own, apart from the record's edge kinds
// between bundles. This package holds no relationship and walks nothing: `substrate/traverse` walks, through the reads
// registered here.

import type { Validity } from "@civicsmith/found-civil-time";
import type { Branded, Id, Instant, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { Actor, PackageDeclaration, PackageName } from "@civicsmith/kernel-store";
import { NEIGHBOURS_PAGE_MAX as NEIGHBOURS_PAGE_MAXImpl, neighbours as neighboursImpl } from "./src/neighbours.ts";
import {
  bindDimensionPackage as bindDimensionPackageImpl,
  createDimensions as createDimensionsImpl,
  dimensions as dimensionsImpl,
  dimensionsReader as dimensionsReaderImpl,
  ownerOf as ownerOfImpl,
  registerDimension as registerDimensionImpl,
} from "./src/registry.ts";

// ---- grades and bases ----

/** The letters of the record's evidence scales, from A down to D. Not every scale has every letter. */
// canon:tx0bf8 — No dimension invents or composes a scale of its own
export type GradeLetter = "A" | "B" | "C" | "D";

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

/** What every fact in a dimension carries: its basis, and its grade, or `null` for a hunch, which is held ungraded. */
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:66ts9h — A hunch carries no grade: it is held as a hunch, ungraded and labeled
export type Grounds = { readonly basis: Basis; readonly grade: Grade | null };

// ---- what a dimension declares ----

/** A relationship kind's name, as registered here: lower-case words of `[a-z0-9]` joined by underscores, unique among
 *  every dimension's kinds. Made only by `registerDimension`. These kinds are a closed list of their own, apart from
 *  the record's edge kinds between bundles: a kind exists only when its dimension registers it. */
export type RelationshipKindName = Branded<string, "RelationshipKindName">;

/** A relationship kind as a dimension declares it: its name, whether its relationships are graded (a hunch's kind is
 *  not), and its hub bound, the size of one node's set of this kind beyond which a read answers the set's size instead
 *  of its items. */
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export type RelationshipKind = {
  readonly name: string;
  readonly graded: boolean;
  readonly hubBound: number;
};

/** A relationship kind as the registry lists it: its name, whether it is graded, and its hub bound. */
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export type RegisteredKind = {
  readonly name: RelationshipKindName;
  readonly graded: boolean;
  readonly hubBound: number;
};

/** A relationship's id, unique within its owning dimension. Made only by that dimension. */
export type RelationshipId = Branded<string, "RelationshipId">;

/** A relationship as a dimension's read gives it: its id, its two ends, its kind, its owning package, when it holds,
 *  its grounds, and, when the read was asked at a moment its validity can neither include nor exclude, that it is
 *  undetermined there. */
export type Relationship = {
  readonly id: RelationshipId;
  readonly from: Id<string>;
  readonly to: Id<string>;
  readonly kind: RelationshipKindName;
  readonly owner: PackageName;
  readonly valid: Validity;
  readonly grounds: Grounds;
  readonly undeterminedAt: boolean;
};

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

/** What a dimension declares: the record types it owns (which it also gives `kernel/record`), its relationship kinds,
 *  and its read for traversal (`null` when it declares no relationship kind). Its package is its hold's. */
export type DimensionDeclaration = {
  readonly recordTypes: readonly ObjectTypeName[];
  readonly relationshipKinds: readonly RelationshipKind[];
  readonly neighbours: NeighboursRead | null;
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
/** The declaration has relationship kinds and no read, or a read and no relationship kind. */
export type ReadMismatch = "read_mismatch";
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
  DimensionRegistered | DimensionEmpty | KindNameMalformed | KindTaken | ReadMismatch | HubBoundMalformed,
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

/** No dimension of that package is registered, or it declares no read. */
export type OwnerUnknown = "owner_unknown";
/** The limit is not a whole number from 1 to the page maximum, or a kind asked is not the owner's. */
export type AskMalformed = "ask_malformed";
/** The owner's answer breaks the read's promise (an item of another kind or owner, without the node at an end or with
 *  an end that is not an id, out at the moment asked, marked undetermined where it holds there or where no moment was
 *  asked, given twice, graded where its kind is not or ungraded where it is, graded on the capture scale, graded with a
 *  letter its scale does not have, or a testimony naming no actor; a page over its limit; a hub with items or a next
 *  page, or whose set is not over the least hub bound of the kinds asked; or a refusal whose code is not a code or is
 *  one of this registry's own); it is refused whole, never trimmed. A validity that states no zone, which the owner
 *  reads with the team's jurisdiction, is judged in every offset a zone keeps: unmarked, it must hold in one; marked
 *  undetermined, it must hold or be undetermined in one and not hold in another. */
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
