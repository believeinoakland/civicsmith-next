// The events a contract's money is read over, one hop through traverse's walk over time's relationships.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type EventId, eventKinds, eventOf } from "@civicsmith/substrate-time";
import { type Walked, walk } from "@civicsmith/substrate-traverse";
import type { SumsState } from "./state.ts";

/** A walk's refusal that only a defect can cause: only kinds that are registered are walked, from a node it checked. */
export function walked(state: SumsState, ctx: CallContext, ask: Parameters<typeof walk>[2]): Walked {
  const answer = walk(state.traverse, ctx, ask);
  if (!answer.ok) throw new TypeError(`money-sums: a walk over registered kinds was refused (${answer.code})`);
  return answer.value;
}

/** Events a one-hop walk reached, and whether a hub or a bound cut the walk, so that what it did not reach is not
 *  read as absent. */
// canon:r6qz6p — A statement of absence names the search level it was found at
export type Reached = { readonly events: readonly EventId[]; readonly cut: boolean };

/** Whether a walk was cut: a node's set past its hub bound, or a bound of the walk's. */
const cutOf = (found: Walked): boolean => found.hubs.length > 0 || found.truncated !== null;

/** The events concerning an entity that the call may see, through time's `concerns` kind, as of the present. */
export function eventsConcerning(state: SumsState, ctx: CallContext, entity: string): Reached {
  const kinds = eventKinds(state.time);
  const found = walked(state, ctx, {
    from: entity as Id<string>,
    to: null,
    kinds: [kinds.concerns],
    at: state.now(),
    depth: 1,
  });
  const out = new Set<EventId>();
  for (const path of found.paths) {
    const reached = path.hops.at(-1)?.reaches;
    if (reached !== undefined && eventOf(state.time, ctx, reached).ok) out.add(reached as EventId);
  }
  return { events: [...out].sort(), cut: cutOf(found) };
}

/** The events that stand in one of time's relation kinds to an event (the relation's first party, the event its
 *  second), one hop, that the call may see: the hops walked against their relationship. */
// canon:g2kmmr — What was committed on a contract is the encumbered actual money facts concerning its award, and its change orders
export function eventsRelated(
  state: SumsState,
  ctx: CallContext,
  event: string,
  relation: "amends" | "authorizes",
): Reached {
  const kind = eventKinds(state.time).relations[relation];
  const found = walked(state, ctx, { from: event as Id<string>, to: null, kinds: [kind], at: state.now(), depth: 1 });
  const events = [
    ...new Set(
      found.paths.flatMap((path) => path.hops.filter((hop) => !hop.forward).map((hop) => hop.reaches as EventId)),
    ),
  ]
    .filter((id) => id !== event && eventOf(state.time, ctx, id).ok)
    .sort();
  return { events, cut: cutOf(found) };
}
