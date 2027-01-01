// Calendar's read for traversal: the placements with a node at one end, each from the item placed to the entity its
// instance follows, in the one shape every owner's relationships take.
import type { Validity } from "@civicsmith/found-civil-time";
import type {
  Grade,
  NeighboursAsk,
  NeighboursCursor,
  NeighboursPage,
  Relationship,
  RelationshipId,
} from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { eventGrade, eventListed } from "@civicsmith/substrate-time";
import { PACKAGE_NAME } from "./declare.ts";
import { placingSeen } from "./placed.ts";
import { text } from "./shapes.ts";
import type { CalendarState } from "./state.ts";
import { PLACEMENT } from "./tables.ts";
import { eventIdOf } from "./time.ts";

/** The hub bound of calendar's kind: the exploration's fan-out. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
export const HUB_BOUND = 1000;

/** The form of a position: the id of the last placement answered. */
const POSITION = /^.+>.+:.+:.+$/;

/** A placement states no period, so at any moment asked it is undetermined, never "always". */
const UNDATED: Validity = { valid: { from: null, to: null } };

/** Every placement of the node, or in an instance following it, that the call is told of (`placingSeen`), each once. An
 *  event is given by the id it stands under, though it was placed as one since merged into it. */
// canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
// canon:p80hn5 — A fact from a public document follows that document's visibility
function placementsOf(
  state: CalendarState,
  ctx: CallContext,
  ask: Omit<NeighboursAsk, "after" | "limit">,
): readonly Relationship[] {
  const kind = state.kind();
  if (ask.kinds !== null && !ask.kinds.includes(kind)) return [];
  const node = ask.node as string;
  const standing = eventIdOf(node) === null ? null : eventListed(state.time, ctx, ask.node);
  const placedAs = canonicalJson(standing?.id === node ? [node, ...standing.aliases] : [node]);
  const found = new Map<string, Relationship>();
  for (const row of state.rows(
    sql`SELECT progression, stage, item, entity, made_at FROM ${PLACEMENT} WHERE item IN (SELECT value FROM json_each(${placedAs})) OR entity = ${node}`,
  )) {
    const placed = text(row.item);
    const { isTold, event } = placingSeen(state, ctx, row);
    if (!isTold || (event === null && !(eventIdOf(placed) === null && state.sees(ctx, placed)))) continue;
    const item = event?.id ?? placed;
    const entity = text(row.entity);
    if (item !== node && entity !== node) continue;
    const grade: Grade = event === null ? { scale: "connection", letter: null } : eventGrade(event);
    // A placement is named by what it places and where, never by its number, which counts those of items not seen.
    // canon:dcw5xt — An id carries no count and is never issued again
    const id = `${item}>${entity}:${text(row.progression)}:${text(row.stage)}`;
    found.set(id, {
      id: id as RelationshipId,
      from: item as Id<string>,
      to: entity as Id<string>,
      kind,
      owner: PACKAGE_NAME,
      valid: UNDATED,
      grounds: { basis: { cites: [] }, grade },
      undeterminedAt: ask.at !== null,
    });
  }
  return [...found.values()];
}

/** One page of the node's placements, by id; or, where they are more than the hub bound, how many, with no items. */
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export function neighboursOf(
  state: CalendarState,
  ctx: CallContext,
  { after, limit, ...ask }: NeighboursAsk,
): Outcome<NeighboursPage, ForeignCode> {
  if (after !== null && !POSITION.test(after)) return { ok: false, code: "position_malformed" as ForeignCode };
  const placed = placementsOf(state, ctx, ask);
  if (placed.length > HUB_BOUND) return { ok: true, value: { items: [], next: null, hub: { setSize: placed.length } } };
  const ordered = placed
    .filter((one) => after === null || (one.id as string) > after)
    .sort((a, b) => (a.id < b.id ? -1 : 1));
  const items = ordered.slice(0, limit);
  const last = items[items.length - 1];
  const next = ordered.length > limit && last !== undefined ? (last.id as string as NeighboursCursor) : null;
  return { ok: true, value: { items, next, hub: null } };
}
