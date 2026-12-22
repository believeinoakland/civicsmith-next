// Time's read for traversal: the participations, the concerns, the relations between events and the placements with
// a node at one end, presented in the one shape every owner's relationships take.
import type { Validity } from "@civicsmith/found-civil-time";
import type {
  Grade,
  NeighboursAsk,
  NeighboursCursor,
  NeighboursPage,
  Relationship,
  RelationshipId,
  RelationshipKindName,
} from "@civicsmith/kernel-dimension";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { EventRelationKind, Role } from "../contract.ts";
import { PACKAGE_NAME, RELATION_KINDS, ROLES } from "./declare.ts";
import { governingGrade } from "./relations.ts";
import { json, text } from "./shapes.ts";
import type { KindNames, TimeState } from "./state.ts";
import { ATTESTATION, CONCERN, DATED_FACT, EVENT, PARTICIPANT, PLACEMENT, RELATION } from "./tables.ts";

/** The hub bound of every kind time registers: the exploration's fan-out, so a vote with more voters is named a hub,
 *  never walked in part. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
export const HUB_BOUND = 1000;

/** Time's relationships hold over no period the registry reads: a fact about a happening is dated by the happening,
 *  which a walk compares through sequence, so at any moment asked each is undetermined, never "always". */
const UNDATED: Validity = { valid: { from: null, to: null } };

/** A grade as a hop carries it: an attestation's capture letter is read as how the connection was established, on the
 *  connection scale, since a walk never carries the capture scale; testimony stays testimony. */
export function hopGrade(grade: Grade): Grade {
  return grade.scale === "capture" ? { scale: "connection", letter: grade.letter } : grade;
}

type Item = { readonly order: number; readonly relationship: Relationship };

/** The kinds in the order they are registered and read. */
export function kindOrder(names: KindNames): readonly RelationshipKindName[] {
  return [
    ...ROLES.map((role) => names.roles[role]),
    names.concerns,
    ...RELATION_KINDS.map((kind) => names.relations[kind]),
    names.placed,
  ];
}

const cursorOf = (item: Item): NeighboursCursor => `${item.order}:${item.relationship.id}` as NeighboursCursor;

function afterCursor(
  cursor: NeighboursCursor | null,
): { readonly order: number; readonly id: string } | null | undefined {
  if (cursor === null) return null;
  const match = /^(\d{1,2}):(.+)$/.exec(cursor);
  return match === null ? undefined : { order: Number(match[1]), id: match[2] ?? "" };
}

/** The documents an attestation row cites, or `null` where the call may not see one of them, or where it rests on a
 *  dated fact no longer held (its document purged): a relationship resting on an attestation the call may not see is
 *  withheld, as the event's read withholds it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function citesOf(state: TimeState, ctx: CallContext, row: Row): readonly Id<string>[] | null {
  if (row.form === "dated_fact" && (row.fact_document === null || row.fact_document === undefined)) return null;
  const out: string[] = [];
  if (row.fact_document !== null && row.fact_document !== undefined) out.push(text(row.fact_document));
  if (row.passage !== null && row.passage !== undefined)
    out.push(json<{ readonly document: string }>(row.passage).document);
  const cited = [...new Set(out)];
  return cited.every((document) => state.sees(ctx, document)) ? (cited as Id<string>[]) : null;
}

/** Whether the call may see an event: one of its attestations rests on nothing it may not see. */
function eventSeen(state: TimeState, ctx: CallContext, event: string): boolean {
  return state
    .rows(
      sql`SELECT a.form, a.passage, f.document AS fact_document FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.event = ${event}`,
    )
    .some((row) => citesOf(state, ctx, row) !== null);
}

const relationship = (
  id: string,
  from: string,
  to: string,
  kind: RelationshipKindName,
  grade: Grade,
  cites: readonly Id<string>[],
  at: boolean,
): Relationship => ({
  id: id as RelationshipId,
  from: from as Id<string>,
  to: to as Id<string>,
  kind,
  owner: PACKAGE_NAME,
  valid: UNDATED,
  grounds: { basis: { cites }, grade: hopGrade(grade) },
  undeterminedAt: at,
});

/** One page of the node's relationships of the kinds asked, by kind in the order registered and then by id; or, when
 *  the node's set of any kind asked is over the hub bound, the size of its set of the kinds asked, with no items. A
 *  participation runs from the entity to the event, a concern from the event to what it concerns, a relation from its
 *  first event to its second, and a placement from the item placed to the entity its instance follows. */
// canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export function neighboursOf(
  state: TimeState,
  names: KindNames,
  ctx: CallContext,
  ask: NeighboursAsk,
): Outcome<NeighboursPage, ForeignCode> {
  const after = afterCursor(ask.after);
  if (after === undefined) return { ok: false, code: "position_malformed" as ForeignCode };
  const at = ask.at !== null;
  const node = ask.node as string;
  const wanted = (name: RelationshipKindName) => ask.kinds === null || ask.kinds.includes(name);
  const orderOf = new Map(kindOrder(names).map((name, index) => [name, index]));
  const items: Item[] = [];
  const add = (name: RelationshipKindName, made: Relationship) =>
    items.push({ order: orderOf.get(name) ?? 0, relationship: made });
  const participations = state.rows(
    sql`SELECT p.id, p.entity, p.event, p.role, a.form, a.grade, a.passage, f.document AS fact_document FROM ${PARTICIPANT} p JOIN ${ATTESTATION} a ON a.id = p.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact JOIN ${EVENT} e ON e.id = p.event WHERE p.replaced_by IS NULL AND e.absorbed_into IS NULL AND (p.entity = ${node} OR p.event = ${node})`,
  );
  for (const row of participations) {
    const name = names.roles[text(row.role) as Role];
    const cites = citesOf(state, ctx, row);
    if (!wanted(name) || cites === null) continue;
    add(name, relationship(text(row.id), text(row.entity), text(row.event), name, json<Grade>(row.grade), cites, at));
  }
  if (wanted(names.concerns))
    for (const row of state.rows(
      sql`SELECT c.event, c.target, a.form, a.passage, f.document AS fact_document FROM ${CONCERN} c JOIN ${EVENT} e ON e.id = c.event JOIN ${ATTESTATION} a ON a.id = c.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE e.absorbed_into IS NULL AND (c.event = ${node} OR c.target = ${node})`,
    )) {
      const event = text(row.event);
      // A concern keeps the sight of the attestation stating it, as a participation does.
      // canon:p80hn5 — A fact from a public document follows that document's visibility
      if (!eventSeen(state, ctx, event) || citesOf(state, ctx, row) === null) continue;
      add(
        names.concerns,
        relationship(
          `${event}>${text(row.target)}`,
          event,
          text(row.target),
          names.concerns,
          governingGrade(state, null, event as never),
          [],
          at,
        ),
      );
    }
  for (const row of state.rows(
    sql`SELECT r.id, r.kind, r.from_event, r.to_event, a.form, a.grade, a.passage, f.document AS fact_document FROM ${RELATION} r JOIN ${ATTESTATION} a ON a.id = r.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE r.withdrawn_at IS NULL AND (r.from_event = ${node} OR r.to_event = ${node})`,
  )) {
    const name = names.relations[text(row.kind) as EventRelationKind];
    const cites = citesOf(state, ctx, row);
    if (!wanted(name) || cites === null) continue;
    add(
      name,
      relationship(text(row.id), text(row.from_event), text(row.to_event), name, json<Grade>(row.grade), cites, at),
    );
  }
  if (wanted(names.placed))
    for (const row of state.rows(
      sql`SELECT progression, stage, item, entity FROM ${PLACEMENT} WHERE item = ${node} OR entity = ${node}`,
    )) {
      const item = text(row.item);
      if (item.startsWith("EVT-") ? !eventSeen(state, ctx, item) : !state.sees(ctx, item)) continue;
      const grade: Grade = item.startsWith("EVT-")
        ? governingGrade(state, null, item as never)
        : { scale: "connection", letter: null };
      // A placement is named by what it places and where, never by its number, which counts those of items not seen.
      // canon:dcw5xt — An id carries no count and is never issued again
      const id = `${item}>${text(row.entity)}:${text(row.progression)}:${text(row.stage)}`;
      add(names.placed, relationship(id, item, text(row.entity), names.placed, grade, [], at));
    }
  const sizes = new Map<number, number>();
  for (const item of items) sizes.set(item.order, (sizes.get(item.order) ?? 0) + 1);
  if ([...sizes.values()].some((size) => size > HUB_BOUND))
    return { ok: true, value: { items: [], next: null, hub: { setSize: items.length } } };
  const ordered = items
    .sort((a, b) =>
      a.order !== b.order
        ? a.order - b.order
        : a.relationship.id < b.relationship.id
          ? -1
          : a.relationship.id > b.relationship.id
            ? 1
            : 0,
    )
    .filter(
      (item) =>
        after === null || item.order > after.order || (item.order === after.order && item.relationship.id > after.id),
    );
  const page = ordered.slice(0, ask.limit);
  const last = page[page.length - 1];
  return {
    ok: true,
    value: {
      items: page.map((item) => item.relationship),
      next: ordered.length > ask.limit && last !== undefined ? cursorOf(last) : null,
      hub: null,
    },
  };
}
