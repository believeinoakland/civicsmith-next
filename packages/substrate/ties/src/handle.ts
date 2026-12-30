// What the composition root and the packages above reach through ties' handle: the names its kinds were given, its
// five slots, one connection read from one of its ends, the sources attached to a declared relation, and the
// derivations made.
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EdgeKind } from "@civicsmith/kernel-record";
import type { RelationId } from "@civicsmith/substrate-entities";
import type {
  Connection,
  ConnectionFrom,
  ConnectionKind,
  ConnectionUnknown,
  DerivationMade,
  DerivationPosition,
  HypothesisTest,
  KeptReader,
  SlotClosed,
  TextMarkReader,
  TextReader,
  Ties,
} from "../contract.ts";
import { connectionFromEnd } from "./connections.ts";
import { derivationsMadeAfter } from "./derive.ts";
import { stepSourcesFor } from "./evidenced.ts";
import { accept, refuse } from "./outcome.ts";
import { TiesState } from "./state.ts";

export function connectionKinds(ties: Ties): Readonly<Record<ConnectionKind, RelationshipKindName>> {
  return TiesState.of(ties).names();
}

export function linksTo(ties: Ties): EdgeKind {
  const kind = TiesState.of(ties).linksTo;
  if (kind === null) throw new TypeError("ties: links_to was not registered");
  return kind;
}

/** Adds the kinds an overlap may share a node through, until ties serves its first call. */
// canon:np6r98 — An overlap is derived on read, as of a date, as a preset of the one exploration, and never stored
export function registerOverlapKinds(ties: Ties, kinds: readonly RelationshipKindName[]): Outcome<true, SlotClosed> {
  const state = TiesState.of(ties);
  if (state.served) return refuse("slot_closed");
  for (const kind of kinds) if (!state.overlapKinds.includes(kind)) state.overlapKinds.push(kind);
  return accept(true);
}

/** Registers the one hypothesis test, until ties serves its first call. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
export function registerHypothesisTest(ties: Ties, test: HypothesisTest): Outcome<true, SlotClosed> {
  const state = TiesState.of(ties);
  if (state.served || state.hypothesis !== null) return refuse("slot_closed");
  state.hypothesis = test;
  return accept(true);
}

/** Registers the one reader of captured text, until ties serves its first call. */
export function registerTextReader(ties: Ties, reader: TextReader): Outcome<true, SlotClosed> {
  const state = TiesState.of(ties);
  if (state.served || state.texts !== null) return refuse("slot_closed");
  state.texts = reader;
  return accept(true);
}

/** Registers the one reader of a text's digest, until ties serves its first call. */
export function registerTextMarkReader(ties: Ties, reader: TextMarkReader): Outcome<true, SlotClosed> {
  const state = TiesState.of(ties);
  if (state.served || state.textMark !== null) return refuse("slot_closed");
  state.textMark = reader;
  return accept(true);
}

/** Registers the one reader of what is kept inside the team, until ties serves its first call. */
export function registerKeptReader(ties: Ties, kept: KeptReader): Outcome<true, SlotClosed> {
  const state = TiesState.of(ties);
  if (state.served || state.kept !== null) return refuse("slot_closed");
  state.kept = kept;
  return accept(true);
}

export function connectionFrom(
  ties: Ties,
  ctx: CallContext,
  connection: string,
  end: string,
): Outcome<ConnectionFrom, ConnectionUnknown> {
  const state = TiesState.of(ties);
  state.served = true;
  const found = connectionFromEnd(state, ctx, connection, end);
  return found === null ? refuse("connection_unknown") : accept(found);
}

export function stepSourcesOf(ties: Ties, ctx: CallContext, relation: RelationId): readonly Connection[] {
  const state = TiesState.of(ties);
  state.served = true;
  return stepSourcesFor(state, ctx, relation);
}

// canon:arfq6z — What each level's looks record
export function derivationsMade(
  ties: Ties,
  after: DerivationPosition | null,
  limit: number,
): { readonly derivations: readonly DerivationMade[]; readonly next: DerivationPosition | null } {
  const state = TiesState.of(ties);
  state.served = true;
  return derivationsMadeAfter(state, after, limit);
}
