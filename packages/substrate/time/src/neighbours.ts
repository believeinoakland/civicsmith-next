// Time's read for traversal: the participations, the concerns and the relations between events with a node at one end,
// presented in the one shape every owner's relationships take.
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
import type { EventId, EventRelationKind, Role } from "../contract.ts";
import { standingTo } from "./apart.ts";
import { PACKAGE_NAME, RELATION_KINDS, ROLES } from "./declare.ts";
import { attestationSeen, attestationsSeen, namedIn } from "./events.ts";
import { governingGrade } from "./relations.ts";
import { gradeRead, json, text } from "./shapes.ts";
import type { KindNames, TimeState } from "./state.ts";
import { ATTESTATION, CONCERN, DATED_FACT, EVENT, IN_TEXT, PARTICIPANT, RELATION } from "./tables.ts";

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

/** The documents an attestation row cites, or `null` where the call may not see it: a relationship resting on an attestation the call may not see is
 *  withheld, as the event's read withholds it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function citesOf(state: TimeState, ctx: CallContext, row: Row): readonly Id<string>[] | null {
  if (!attestationSeen(state, ctx, row)) return null;
  const out: string[] = [];
  if (row.fact_document !== null && row.fact_document !== undefined) out.push(text(row.fact_document));
  if (row.passage !== null && row.passage !== undefined)
    out.push(json<{ readonly document: string }>(row.passage).document);
  return [...new Set(out)] as Id<string>[];
}

/** Whether the call may see an event: one of its attestations rests on nothing it may not see. */
const eventSeen = (state: TimeState, ctx: CallContext, event: string): boolean =>
  attestationsSeen(state, ctx, event as EventId).length > 0;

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
 *  participation runs from the entity to the event, a concern from the event to what it concerns, and a relation from
 *  its first event to its second. */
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
    sql`SELECT p.id, p.entity, p.event, p.role, a.form, a.grade, a.passage, f.document AS fact_document, a.made_at, a.withdrawn_at, i.in_text, f.author AS fact_author, f.method AS fact_method FROM ${PARTICIPANT} p JOIN ${ATTESTATION} a ON a.id = p.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact LEFT JOIN ${IN_TEXT} i ON i.fact = a.dated_fact JOIN ${EVENT} e ON e.id = p.event WHERE p.replaced_by IS NULL AND e.absorbed_into IS NULL AND (p.entity = ${node} OR p.event = ${node})`,
  );
  for (const row of participations) {
    const name = names.roles[text(row.role) as Role];
    const cites = citesOf(state, ctx, row);
    if (!wanted(name) || cites === null) continue;
    add(
      name,
      relationship(text(row.id), text(row.entity), text(row.event), name, gradeRead(row.grade, row), cites, at),
    );
  }
  const stated = new Set<string>();
  if (wanted(names.concerns)) {
    // An event that the call doesn't see is named by the id it was stated by, and looked for by the one that has it now.
    const stands = standingTo(state, ctx, node);
    for (const row of state.rows(
      sql`SELECT c.event, c.target, c.attestation, a.form, a.passage, f.document AS fact_document, a.made_at, CASE WHEN a.event = c.event THEN a.withdrawn_at END AS withdrawn_at FROM ${CONCERN} c JOIN ${EVENT} e ON e.id = c.event JOIN ${ATTESTATION} a ON a.id = c.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE e.absorbed_into IS NULL AND (c.event = ${node} OR c.target = ${node} OR c.target = ${stands})`,
    )) {
      const event = text(row.event);
      // A concern keeps the sight of the attestation stating it, as a participation does.
      // canon:p80hn5 — A fact from a public document follows that document's visibility
      if (!eventSeen(state, ctx, event) || citesOf(state, ctx, row) === null) continue;
      const naming = { what: "concern", by: text(row.attestation) } as const;
      for (const target of namedIn(state, ctx, event as EventId, text(row.target), naming)) {
        // Stated by several attestations, it is one relationship.
        const id = `${event}>${target}`;
        if (stated.has(id) || (event !== node && target !== node)) continue;
        stated.add(id);
        const grade = governingGrade(state, ctx, event as EventId, null);
        add(names.concerns, relationship(id, event, target, names.concerns, grade, [], at));
      }
    }
  }
  for (const row of state.rows(
    sql`SELECT r.id, r.kind, r.from_event, r.to_event, a.form, a.grade, a.passage, f.document AS fact_document, a.made_at, a.withdrawn_at, i.in_text, f.author AS fact_author, f.method AS fact_method FROM ${RELATION} r JOIN ${ATTESTATION} a ON a.id = r.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact LEFT JOIN ${IN_TEXT} i ON i.fact = a.dated_fact WHERE r.withdrawn_at IS NULL AND (r.from_event = ${node} OR r.to_event = ${node})`,
  )) {
    const name = names.relations[text(row.kind) as EventRelationKind];
    const cites = citesOf(state, ctx, row);
    if (!wanted(name) || cites === null) continue;
    // Told only to who sees both its events, as `relationsOfEvents` and a search tell it.
    // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
    if (![row.from_event, row.to_event].every((end) => eventSeen(state, ctx, text(end)))) continue;
    add(
      name,
      relationship(text(row.id), text(row.from_event), text(row.to_event), name, gradeRead(row.grade, row), cites, at),
    );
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
