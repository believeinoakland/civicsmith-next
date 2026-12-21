// Money as the one exploration walks it: each standing fact naming an entity or fund at both ends is a flow from payer to
// payee, holding over the fact's accounting period, graded by its reading with the parties' grades as its ends. Following
// a flow and reading a chain of authority are presets of traverse's walk; money holds no walk of its own.
import { type DateTime, validAt } from "@civicsmith/found-civil-time";
import type {
  Grade,
  NeighboursAsk,
  NeighboursCursor,
  NeighboursPage,
  Relationship,
  RelationshipId,
  RelationshipKindName,
} from "@civicsmith/kernel-dimension";
import { type Id, type Instant, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { entityOf } from "@civicsmith/substrate-entities";
import { type EventId, eventKinds, eventOf } from "@civicsmith/substrate-time";
import { DEPTH_DEFAULT, type Hop, NODES_MAX, type Walked, walk } from "@civicsmith/substrate-traverse";
import type { AccountingPeriod, AuthorityChain, AuthorityHop, MoneyFactId } from "../contract.ts";
import { PACKAGE_NAME, parseFactArgs, parseFollowFlow } from "./declare.ts";
import { concernsOf, factSeen, partiesGrade, readingGrade, seenRow, withdrawnOf } from "./facts.ts";
import { accept, refuse } from "./outcome.ts";
import { rowNow } from "./period.ts";
import { json, text } from "./shapes.ts";
import type { MoneyState } from "./state.ts";
import { FACT } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The flow kind's hub bound: the exploration's fan-out, so an entity paid by more facts is named a hub. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
export const HUB_BOUND = 1000;

/** A fact's flow, as of a moment (or any), or `null` where its period lies outside the moment. A fact whose period is
 *  undetermined holds over no stated span, and at any moment asked its flow is undetermined, never placed by a guess. */
// canon:8ghvb1 — Undetermined is a first-class answer
function flowOf(
  state: MoneyState,
  ctx: CallContext,
  kind: RelationshipKindName,
  row: Row,
  at: Instant | null,
): Relationship | null {
  const period = json<AccountingPeriod>(rowNow(state, ctx, row).period).period as DateTime | null;
  const valid =
    period === null
      ? { valid: { from: null, to: null } }
      : { valid: { from: period.value, to: period.value, precision: period.precision, zone: period.zone } };
  let undetermined = period === null && at !== null;
  if (at !== null && period !== null) {
    const holds = validAt(valid, at);
    if (holds === "out" || (typeof holds === "object" && "refused" in holds)) return null;
    undetermined = holds !== "in";
  }
  const reading = readingGrade(state, row);
  const grade: Grade = { scale: "connection", letter: reading.scale === "capture" ? reading.letter : null };
  const ends = partiesGrade(state, ctx, row);
  const document = row.sight_document === null ? [] : [text(row.sight_document) as Id<string>];
  return {
    id: text(row.id) as RelationshipId,
    from: String(row.payer_entity ?? row.payer_fund) as Id<string>,
    to: String(row.payee_entity ?? row.payee_fund) as Id<string>,
    kind,
    owner: PACKAGE_NAME,
    valid,
    grounds: { basis: { cites: document }, grade, ...(ends === null ? {} : { ends }) },
    undeterminedAt: undetermined,
  };
}

/** Money's read for traversal: one page of the node's flows, payer to payee, standing and seen by the call, holding or
 *  undetermined at the moment asked, by fact id; or, past the hub bound, the size of the node's set. */
// canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
// canon:qyacpe — Following a flow is a preset of the one exploration, each hop cited and graded
export function neighboursOf(
  state: MoneyState,
  ctx: CallContext,
  ask: NeighboursAsk,
): Outcome<NeighboursPage, ForeignCode> {
  const kind = state.flowKind();
  if (ask.kinds !== null && !ask.kinds.includes(kind)) return accept({ items: [], next: null, hub: null });
  const node = ask.node as string;
  const rows = state
    .rows(
      sql`SELECT * FROM ${FACT} WHERE (payer_entity = ${node} OR (payer_entity IS NULL AND payer_fund = ${node}) OR payee_entity = ${node} OR (payee_entity IS NULL AND payee_fund = ${node})) AND COALESCE(payer_entity, payer_fund) IS NOT NULL AND COALESCE(payee_entity, payee_fund) IS NOT NULL ORDER BY id`,
    )
    .filter((row) => withdrawnOf(state, text(row.id)) === null && factSeen(state, ctx, row));
  const items = rows.flatMap((row) => flowOf(state, ctx, kind, row, ask.at) ?? []);
  if (items.length > HUB_BOUND) return accept({ items: [], next: null, hub: { setSize: items.length } });
  const after = ask.after as string | null;
  const listed = items.filter((item) => after === null || (item.id as string) > after);
  const page = listed.slice(0, ask.limit);
  const last = page.at(-1);
  return accept({
    items: page,
    next: listed.length > ask.limit && last !== undefined ? (last.id as string as NeighboursCursor) : null,
    hub: null,
  });
}

/** A walk's refusal that only a defect can cause: money walks only kinds that are registered, from a node it checked. */
function walked(state: MoneyState, ctx: CallContext, ask: Parameters<typeof walk>[2]): Walked {
  const answer = walk(state.traverse, ctx, ask);
  if (!answer.ok) throw new TypeError(`money: a walk over registered kinds was refused (${answer.code})`);
  return answer.value;
}

/** Events a one-hop walk reached, and whether a hub or a bound cut the walk, so that what it did not reach is not
 *  read as absent. */
// canon:r6qz6p — A statement of absence names the search level it was found at
export type Reached = { readonly events: readonly EventId[]; readonly cut: boolean };

/** Whether a walk was cut: a node's set past its hub bound, or a bound of the walk's. */
const cutOf = (found: Walked): boolean => found.hubs.length > 0 || found.truncated !== null;

/** The events concerning an entity that the call may see, through time's `concerns` kind, as of the present. */
export function eventsConcerning(state: MoneyState, ctx: CallContext, entity: string): Reached {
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
  state: MoneyState,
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

/** The events a fact concerns that the call may see. */
export const factEvents = (state: MoneyState, ctx: CallContext, fact: string): readonly EventId[] =>
  concernsOf(state, fact)
    .filter((id) => id.startsWith("EVT-") && eventOf(state.time, ctx, id).ok)
    .map((id) => id as EventId);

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
  state: MoneyState,
  ctx: CallContext,
  event: EventId,
): { readonly hops: readonly AuthorityHop[]; readonly cut: ChainCut | null } {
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
  return { hops: [...hops.values()], cut: CUT_ORDER.find((bound) => cuts.has(bound)) ?? null };
}

/** The chain of authority from each event the fact concerns: the authorizing events held toward it, each hop cited and
 *  graded, with the level searched. */
// canon:fhgtbq — The chain of authority is read with the level searched, and never answers "unauthorized"
// canon:bh5774 — A payment's chain of authority is read through the events that authorize it, each hop cited and graded
// canon:1h5dck — Chain of authority
export async function authorityChainRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<AuthorityChain, "arguments_malformed" | "fact_unknown"> {
  const args = parseFactArgs(given);
  if (!args.ok) return args;
  const row = seenRow(state, ctx, args.value.fact);
  if (row === null) return refuse("fact_unknown");
  const chains = factEvents(state, ctx, text(row.id)).map((event) => {
    const { hops, cut } = chainOf(state, ctx, event);
    return { event, hops, held: hops.length > 0, cut };
  });
  return accept({ fact: text(row.id) as MoneyFactId, chains, level: "meaning" });
}

/** Follows flows from an entity, as of a moment within the period followed: traverse's walk over the flow kind alone. */
// canon:qyacpe — Following a flow is a preset of the one exploration, each hop cited and graded
export async function followFlowRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<Walked, "arguments_malformed" | "entity_unknown" | "depth_over" | "kind_unregistered"> {
  const args = parseFollowFlow(given);
  if (!args.ok) return args;
  const at = parseInstant(args.value.at);
  if (!at.ok) return refuse("arguments_malformed");
  const from = entityOf(state.entities, ctx, args.value.from);
  const to = args.value.to === null ? null : entityOf(state.entities, ctx, args.value.to);
  if (!from.ok || (to !== null && !to.ok)) return refuse("entity_unknown");
  const answer = walk(state.traverse, ctx, {
    from: from.value.id,
    to: to === null ? null : to.ok ? to.value.id : null,
    kinds: [state.flowKind()],
    at: at.value,
    depth: args.value.depth,
  });
  if (answer.ok) return accept(answer.value);
  if (answer.code === "depth_over" || answer.code === "kind_unregistered" || answer.code === "arguments_malformed")
    return refuse(answer.code);
  throw new TypeError(`money: a walk over the flow kind alone was refused (${answer.code})`);
}
