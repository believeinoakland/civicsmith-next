// Calendar's read for traversal: the placements with a node at one end, each from the item placed to the entity its
// instance follows, in the one shape every owner's relationships take.
import type { Validity } from "@civicsmith/found-civil-time";
import type { Grade, NeighboursAsk, Relationship, RelationshipId } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import { text } from "./shapes.ts";
import type { CalendarState } from "./state.ts";
import { PLACEMENT } from "./tables.ts";
import { eventGrade, eventIdOf, eventListed } from "./time.ts";

/** A placement states no period, so at any moment asked it is undetermined, never "always". */
const UNDATED: Validity = { valid: { from: null, to: null } };

/** Every placement of the node, or in an instance following it, that the call may see, each once. An event is given by
 *  the id it stands under, though it was placed as one since merged into it. */
// canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function placementsOf(state: CalendarState, ctx: CallContext, ask: NeighboursAsk): readonly Relationship[] {
  const kind = state.kind();
  if (ask.kinds !== null && !ask.kinds.includes(kind)) return [];
  const node = ask.node as string;
  const standing = eventIdOf(node) === null ? null : eventListed(state.time, ctx, ask.node);
  const placedAs = canonicalJson(standing?.id === node ? [node, ...standing.aliases] : [node]);
  const found = new Map<string, Relationship>();
  for (const row of state.rows(
    sql`SELECT progression, stage, item, entity FROM ${PLACEMENT} WHERE item IN (SELECT value FROM json_each(${placedAs})) OR entity = ${node}`,
  )) {
    const placed = text(row.item);
    const event = eventIdOf(placed) === null ? null : eventListed(state.time, ctx, placed as Id<string>);
    if (event === null && !(eventIdOf(placed) === null && state.sees(ctx, placed))) continue;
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
