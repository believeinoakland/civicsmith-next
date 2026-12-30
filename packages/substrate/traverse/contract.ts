// The contract of `substrate/traverse`: the one read across every registered owner. It walks only what
// `kernel/dimension` holds registered, through each owner's read, from a node to a depth or to another node, as of a
// date, each hop cited and graded and the weakest hop governing a path. It imports no dimension, keeps no registry of
// presets (each owner walks with its own kind set), writes nothing, asserts nothing, ranks nothing and logs no one's
// exploring. It holds no table.

import type {
  AnswerNonconforming,
  Derivation,
  DimensionsReader,
  Grade,
  RelationshipId,
  RelationshipKindName,
  SearchLevel,
} from "@civicsmith/kernel-dimension";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  ForeignCode,
  OffendingItems,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
} from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { MeaningScope, PackageDeclaration, PackageName } from "@civicsmith/kernel-store";
import {
  DEPTH_DEFAULT as DEPTH_DEFAULTImpl,
  DEPTH_MAX as DEPTH_MAXImpl,
  FANOUT_MAX as FANOUT_MAXImpl,
  NODES_MAX as NODES_MAXImpl,
} from "./src/bounds.ts";
import {
  explore as exploreImpl,
  TRAVERSE_PACKAGE as TRAVERSE_PACKAGEImpl,
  verifyChain as verifyChainImpl,
} from "./src/declare.ts";
import { startTraverse as startTraverseImpl } from "./src/start.ts";
import { walk as walkImpl } from "./src/walk.ts";

// ---- binding ----

/** What traverse declares to the store and to ops: its name, the meaning scope, no table, no id kind, and its
 *  dependencies. */
export const TRAVERSE_PACKAGE: PackageDeclaration<MeaningScope> = TRAVERSE_PACKAGEImpl;

/** Traverse's handle: given by the composition root to the packages that walk with their own kind sets. */
export type Traverse = Branded<object, "Traverse">;

/** Takes traverse's ops hold and the dimensions' reader the composition root gives it, provides `explore` and
 *  `verifyChain`, and returns the handle, or refuses as `provideOp` does. Called once, at startup. */
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
export const startTraverse: (ops: PackageOps, reader: DimensionsReader) => Outcome<Traverse, OpNotOwned | OpNameTaken> =
  startTraverseImpl;

// ---- bounds ----

/** The depth a walk runs to when none is asked. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
export const DEPTH_DEFAULT: 8 = DEPTH_DEFAULTImpl;
/** The most depth a walk may be asked to run to. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
export const DEPTH_MAX: 10 = DEPTH_MAXImpl;
/** The most relationships of one kind walked from one node; beyond it the node's set of that kind is not walked. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
export const FANOUT_MAX: 1000 = FANOUT_MAXImpl;
/** The most nodes one walk visits. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
export const NODES_MAX: 5000 = NODES_MAXImpl;

// ---- what is asked ----

/** A walk as asked: the node it starts from; the node it must end at, or `null` to answer every path within the
 *  depth; the kinds it walks, or `null` for every registered kind; the moment every hop must hold at, which is always
 *  stated (a walk is never of "now"); its depth, or `null` for the default; and the inquiry it is walked in, absent or
 *  `null` for none, the only one whose hunches it walks. */
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
export type WalkAsk = {
  readonly from: Id<string>;
  readonly to: Id<string> | null;
  readonly kinds: readonly RelationshipKindName[] | null;
  readonly at: Instant;
  readonly depth: number | null;
  readonly inquiry?: Id<string> | null;
};

// ---- what is answered ----

/** How a hop is presented: graded with its grade (and its ends' grades where its owner gave them); declared, at D,
 *  "declared, not evidenced", the relation itself carrying no grade; or a hunch, ungraded. */
// canon:tmvq8b — Every hop is cited and graded, and the weakest hop governs the path
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
export type Presented =
  | {
      readonly presented: "graded";
      readonly grade: Grade;
      readonly ends: { readonly from: Grade; readonly to: Grade } | null;
    }
  | { readonly presented: "declared"; readonly letter: "D" }
  | { readonly presented: "hunch" };

/** One hop of a path, as its owner answered it: the relationship's id, owner and kind, the node it leaves and the
 *  node it reaches (in the walk's direction), which way it walked its relationship (`forward`: `true` from the
 *  relationship's own first party to its second, `false` against it), the content it cites, how it is presented,
 *  whether its validity leaves the walk's moment undetermined, and, for a derived relationship, its derivation. */
// canon:tmvq8b — Every hop is cited and graded, and the weakest hop governs the path
export type Hop = {
  readonly id: RelationshipId;
  readonly owner: PackageName;
  readonly kind: RelationshipKindName;
  readonly leaves: Id<string>;
  readonly reaches: Id<string>;
  readonly forward: boolean;
  readonly cites: readonly Id<string>[];
  readonly presented: Presented;
  readonly undetermined: boolean;
  readonly derivation: Derivation | null;
};

/** A path: its hops in order; its grade, the weakest hop's by the one grade order (a declared hop counting as D), or
 *  `null` where a hop is a hunch; whether it is a lead (a hop is declared or a hunch), on which no finding rests until
 *  each such hop is replaced by evidence; and whether it is undetermined (a hop's validity does not settle the
 *  moment), never shown as holding. */
// canon:tmvq8b — Every hop is cited and graded, and the weakest hop governs the path
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
export type Path = {
  readonly hops: readonly Hop[];
  readonly grade: Grade | null;
  readonly lead: boolean;
  readonly undetermined: boolean;
};

/** A node an owner answered as a hub for a kind: "too common to walk", with the kind and the size of its set. It is
 *  not expanded for that kind; its other kinds are. */
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export type HubMet = {
  readonly node: Id<string>;
  readonly owner: PackageName;
  readonly kind: RelationshipKindName;
  readonly setSize: number;
};

/** Why a walk stopped short: `nodes`, it visited `NODES_MAX`; `fanout`, a node's set of a kind passed `FANOUT_MAX`
 *  (named in `cut`). The answer is then undetermined beyond, and no partial path is shown as complete. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
export type Truncation = {
  readonly bound: "nodes" | "fanout";
  readonly cut: readonly { readonly node: Id<string>; readonly kind: RelationshipKindName }[];
};

/** A walk's answer: the paths found, one for each relationship walked into a node at the level that first reaches
 *  it, extending the best path into the node it leaves (so every connection on a shortest path is listed once, and
 *  two equal paths through different middle nodes are not both carried beyond them), ordered fewest hops first, then
 *  the strongest weakest hop, then the earliest date the path holds from (a timeless hop sets none, so a path of
 *  timeless hops holds always and comes first, and one whose start is not settled comes last), then the hops' ids,
 *  which is a fact-based order and never a score; for a walk with an end, whether a path reaches it (`true`; an end that is the start is
 *  reached in no hop, with no path), none does (`false`), or none was found where the look was not complete, a bound
 *  having truncated it, a hub left a kind unexpanded, no kind being walked, or a
 *  hunch kind asked by name being left out for want of an inquiry, so that its absence is undetermined
 *  (`null`); where none was found, the level it was looked for at (the record's meaning, as of the moment, to the
 *  depth) and never more; the hubs met; the truncation, or `null`; the nodes at the depth that were not expanded, of
 *  which nothing further is said; how many nodes were visited, as the call's sight allows; the moment and depth
 *  walked; and `removed`, what the call is told went of the relationships at the nodes it walked on from, with a letter's
 *  file that gave way or a document since gone, each once with the last day: so that a path may be missing, and never where, nor which hop.
 *  It is one call's: nobody keeps it. A hop the call's sight withholds is not walked, and nothing in the answer counts or reveals it: traverse
 *  passes the call's context to each owner unchanged and adds nothing of its own, so withholding a relationship, the
 *  content it cites and its share of a hub's set size is each owner's read's duty, as `kernel/dimension` states it. */
// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
// canon:b5a5re — The read writes nothing, asserts nothing, ranks nothing, and logs no one's exploring
// canon:r6qz6p — A statement of absence names the search level it was found at
// canon:tnxf4b — The removal of cited material is never silent
export type Walked = {
  readonly paths: readonly Path[];
  readonly reached: boolean | null;
  readonly level: SearchLevel | null;
  readonly hubs: readonly HubMet[];
  readonly truncated: Truncation | null;
  readonly atDepth: readonly Id<string>[];
  readonly visited: number;
  readonly at: Instant;
  readonly depth: number;
  readonly removed: readonly RemovedNote[];
};

/** The walk asks for a depth outside 1 to `DEPTH_MAX`. */
export type DepthOver = "depth_over";
/** A kind asked is not one any owner registered; the detail names it. */
export type KindUnregistered = "kind_unregistered";
/** An argument is missing or not of its type (for a chain, a derivation not as `Derivation` states it), or the
 *  moment is not stated. */
export type ArgumentsMalformed = "arguments_malformed";

/** Takes the handle, the call's context and a walk, walks it breadth first through each owner's read, page by page to
 *  the end of each node's set within its kind's hub bound, and answers it, or refuses with traverse's code, the
 *  registry's or an owner's. A hunch is walked only in the inquiry the walk names, as its owner answers it to a caller
 *  who may see that inquiry; outside one, no hunch kind is walked. Every
 *  preset is this walk over its owner's kind set. Synchronous: it reads only through the owners' reads. */
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
// canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export const walk: (
  traverse: Traverse,
  ctx: CallContext,
  ask: WalkAsk,
) => Outcome<
  Walked,
  ArgumentsMalformed | DepthOver | KindUnregistered | AnswerNonconforming | ForeignCode,
  OffendingItems
> = walkImpl;

/** The walk as an op for members and the assistant: takes a walk's fields from outside (`at` an instant) and answers
 *  as `walk` does, refusing with the same codes, an owner's or the registry's carried as `ForeignCode`. It looks and
 *  writes nothing. */
// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
export const explore: Op<
  {
    readonly from: string;
    readonly to: string | null;
    readonly kinds: readonly string[] | null;
    readonly at: string;
    readonly depth: number | null;
    readonly inquiry?: string | null;
  },
  Walked,
  ArgumentsMalformed | DepthOver | KindUnregistered | AnswerNonconforming | ForeignCode,
  "look"
> = exploreImpl;

// ---- verifying a derived chain ----

/** One hop of a chain as a leg cites it: a derived relationship's kind, ends, derivation and id, which its owner is
 *  asked to derive again; or another hop by its id, kind and owner, which is cited, not recomputed. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export type ChainHop =
  | {
      readonly derived: true;
      readonly kind: RelationshipKindName;
      readonly from: Id<string>;
      readonly to: Id<string>;
      readonly derivation: Derivation;
      readonly id: RelationshipId;
    }
  | {
      readonly derived: false;
      readonly id: RelationshipId;
      readonly kind: RelationshipKindName;
      readonly owner: PackageName;
    };

/** One hop verified: a derived hop's id matches what its owner derives now, or not (with `undetermined` where the
 *  owner could not answer), or the hop was not recomputed. */
export type HopVerified =
  | { readonly rederived: true; readonly matches: boolean; readonly undetermined: boolean }
  | { readonly rederived: false };

/** A chain verified: each hop's answer in order; whether every derived hop matches and none is undetermined; and
 *  whether the chain is a lead. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export type ChainVerified = {
  readonly hops: readonly HopVerified[];
  readonly matches: boolean;
  readonly lead: boolean;
};

/** The chain is empty or longer than `DEPTH_MAX`. */
export type ChainMalformed = "chain_malformed";
/** Two consecutive hops whose ends are stated (both derived) share no node; the detail names the second. A hop cited
 *  by its id states no ends, so the hops on either side of it are not compared. */
export type ChainBroken = "chain_broken";

/** Takes a chain a leg cites, asks each derived hop's owner to derive it again (`kernel/dimension`'s `rederive`), and
 *  answers whether it still holds. It writes nothing. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export const verifyChain: Op<
  { readonly chain: readonly unknown[] },
  ChainVerified,
  ArgumentsMalformed | ChainMalformed | ChainBroken,
  "look"
> = verifyChainImpl;
