// The chain of authority above a money fact: what authorized the events it concerns, hop by hop up time's `authorizes`
// relations, each a one-hop walk of traverse's.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { factOf, factsWent, type MoneyFactId } from "@civicsmith/substrate-money";
import { type EventId, eventKinds, eventsRemoved } from "@civicsmith/substrate-time";
import { DEPTH_DEFAULT, type Hop, NODES_MAX } from "@civicsmith/substrate-traverse";
import type { AuthorityChain, AuthorityHop } from "../contract.ts";
import { parseAuthorityChain } from "./declare.ts";
import { walked } from "./events.ts";
import { accept, refuse } from "./outcome.ts";
import { oneEach } from "./reading.ts";
import type { SumsState } from "./state.ts";

/** A bound that cut the chain of authority: `nodes` stops the whole walk; `fanout` and `hub` leave one node's set
 *  unwalked while the rest goes on; `depth` leaves the last level unexpanded. */
type ChainCut = "depth" | "fanout" | "hub" | "nodes";

/** Which bound the chain answers where several met it: `nodes` first, which stopped the walk, then a node left
 *  unwalked by fan-out or as a hub, then the depth. */
const CUT_ORDER: readonly ChainCut[] = ["nodes", "fanout", "hub", "depth"];

/** The authorizing hops held toward one event: walked level by level, one hop at a time through traverse's walk over
 *  time's `authorizes` kind, following only hops walked against their relationship (from the event authorized to the
 *  one authorizing it), so an event the chain's events authorize is never part of it. A one-hop walk cannot be cut by
 *  depth, so the walk's own bounds are kept here, as traverse keeps them: `DEPTH_DEFAULT` levels and `NODES_MAX` nodes
 *  stop it; a node whose set is cut by the fan-out bound, or that is a hub, is left unwalked and named, and the other
 *  nodes and levels are walked on. */
// canon:bh5774 — A payment's chain of authority is read through the events that authorize it, each hop cited and graded
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
// canon:n3kccs — A hub is named "too common to walk" by its measured size
function chainOf(
  state: SumsState,
  ctx: CallContext,
  event: EventId,
): { readonly hops: readonly AuthorityHop[]; readonly cut: ChainCut | null; readonly reached: ReadonlySet<string> } {
  const kind = eventKinds(state.time).relations.authorizes;
  const hops = new Map<string, AuthorityHop>();
  const visited = new Set<string>([event]);
  const cuts = new Set<ChainCut>();
  let level: readonly string[] = [event];
  for (let depth = 0; level.length > 0 && !cuts.has("nodes"); depth++) {
    if (depth === DEPTH_DEFAULT) {
      cuts.add("depth");
      break;
    }
    const next: string[] = [];
    walking: for (const node of level) {
      const found = walked(state, ctx, {
        from: node as Id<string>,
        to: null,
        kinds: [kind],
        at: state.now(),
        depth: 1,
      });
      if (found.hubs.length > 0) cuts.add("hub");
      if (found.truncated !== null) cuts.add(found.truncated.bound);
      const against = found.paths.flatMap((path) => path.hops).filter((hop: Hop) => !hop.forward);
      for (const hop of against) {
        if (!hops.has(hop.id))
          hops.set(hop.id, {
            to: hop.leaves as EventId,
            from: hop.reaches as EventId,
            relation: hop.id as unknown as Id<string>,
            cites: hop.cites,
            grade: hop.presented.presented === "graded" ? hop.presented.grade : { scale: "connection", letter: null },
          });
        if (visited.has(hop.reaches)) continue;
        if (visited.size >= NODES_MAX) {
          cuts.add("nodes");
          break walking;
        }
        visited.add(hop.reaches);
        next.push(hop.reaches);
      }
    }
    level = next;
  }
  return { hops: [...hops.values()], cut: CUT_ORDER.find((bound) => cuts.has(bound)) ?? null, reached: visited };
}

/** What the call is told went of a chain of authority: of the events that the fact concerns, which `concerns` leaves out
 *  once they are gone, and of those authorizing any event the chains reached, or of what said that they do. */
// canon:tnxf4b — The removal of cited material is never silent
function chainRemoved(
  state: SumsState,
  ctx: CallContext,
  fact: MoneyFactId,
  reached: ReadonlySet<string>,
): readonly RemovedNote[] {
  if (bundlesGaveWay(state.record, ctx).size === 0) return [];
  return oneEach([
    ...factsWent(state.money, ctx, { together: [fact] }),
    ...[...reached].flatMap((to) =>
      eventsRemoved(state.time, ctx, { to: to as Id<string>, relation: "authorizes" }, "party"),
    ),
  ]);
}

/** The chain of authority from each event the fact concerns: the authorizing events held toward it, each hop cited and
 *  graded, with the level searched. */
// canon:fhgtbq — The chain of authority is read with the level searched, and never answers "unauthorized"
// canon:bh5774 — A payment's chain of authority is read through the events that authorize it, each hop cited and graded
// canon:1h5dck — Chain of authority
export async function authorityChainRun(
  state: SumsState,
  ctx: CallContext,
  given: unknown,
): Promise<Outcome<AuthorityChain, "arguments_malformed" | "fact_unknown", OffendingItems>> {
  const args = parseAuthorityChain(given);
  if (!args.ok) return args;
  const fact = factOf(state.money, ctx, args.value.fact);
  if (!fact.ok) return refuse("fact_unknown");
  const all = new Set<string>();
  const events = fact.value.concerns.filter((id) => id.startsWith("EVT-")) as readonly string[] as readonly EventId[];
  const chains = events.map((event) => {
    const { hops, cut, reached } = chainOf(state, ctx, event);
    for (const one of reached) all.add(one);
    return { event, hops, held: hops.length > 0, cut };
  });
  return accept({
    fact: fact.value.id,
    chains,
    level: "meaning",
    removed: chainRemoved(state, ctx, fact.value.id, all),
  });
}
