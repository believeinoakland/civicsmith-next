// Entities' read for traversal: the declared relations and the resolutions with a node at one end, presented in the
// one shape every owner's relationships take.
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
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { DocumentId, RelationKind, ResolutionMethod } from "../contract.ts";
import { PACKAGE_NAME, RELATION_KINDS } from "./declare.ts";
import { refuse } from "./outcome.ts";
import { gradeOf } from "./resolve.ts";
import { type EntitiesState, type KindNames, text } from "./state.ts";
import { RELATION, RESOLUTION } from "./tables.ts";

/** The hub bound of every kind entities registers. */
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export const HUB_BOUND = 1000;

/** A relationship of entities' holds over no stated period: the registry dates neither a declared relation nor a
 *  resolution, so at any moment asked it is undetermined, never "always". */
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
const UNDATED: Validity = { valid: { from: null, to: null } };

type Item = { readonly order: number; readonly relationship: Relationship };

const cursorOf = (item: Item): NeighboursCursor => `${item.order}:${item.relationship.id}` as NeighboursCursor;

function afterCursor(
  cursor: NeighboursCursor | null,
): { readonly order: number; readonly id: string } | null | undefined {
  if (cursor === null) return null;
  const match = /^([0-3]):(.+)$/.exec(cursor);
  return match === null ? undefined : { order: Number(match[1]), id: match[2] ?? "" };
}

/** The declared relations of one kind with the node at one end, standing, as hops ungraded and undated. */
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
function declared(state: EntitiesState, node: string, kind: RelationKind, name: RelationshipKindName, at: boolean) {
  return state
    .rows(
      sql`SELECT id, from_entity, to_entity, cites FROM ${RELATION} WHERE (from_entity = ${node} OR to_entity = ${node}) AND kind = ${kind} AND withdrawn_at IS NULL ORDER BY id`,
    )
    .map(
      (row): Relationship => ({
        id: text(row.id) as RelationshipId,
        from: text(row.from_entity) as Id<string>,
        to: text(row.to_entity) as Id<string>,
        kind: name,
        owner: PACKAGE_NAME,
        valid: UNDATED,
        grounds: {
          basis: {
            cites: row.cites === null ? [] : [(JSON.parse(text(row.cites)) as { document: Id<string> }).document],
          },
          grade: null,
        },
        undeterminedAt: at,
      }),
    );
}

/** The resolutions with the node at one end, one hop per document and entity at the strongest grade held, from the
 *  document to the entity, for documents the call may see; graded and citing the document. */
// canon:8wq9qp — The recognizer states how it resolved a reference, and earns A, B or C accordingly
function resolves(state: EntitiesState, ctx: CallContext, node: string, name: RelationshipKindName, at: boolean) {
  const rows = state.rows(
    sql`SELECT * FROM (SELECT document, entity, method, author, row_number() OVER (PARTITION BY document, entity ORDER BY rank DESC, made_at, ref_key) AS pick FROM ${RESOLUTION} WHERE document = ${node} OR entity = ${node}) WHERE pick = 1 ORDER BY document, entity`,
  );
  return rows
    .filter((row) => state.sees(ctx, text(row.document) as DocumentId))
    .map((row): Relationship => {
      const grade: Grade = gradeOf(
        text(row.method) as ResolutionMethod,
        row.author === null ? null : (text(row.author) as Actor),
      );
      return {
        id: `${text(row.document)}>${text(row.entity)}` as RelationshipId,
        from: text(row.document) as Id<string>,
        to: text(row.entity) as Id<string>,
        kind: name,
        owner: PACKAGE_NAME,
        valid: UNDATED,
        grounds: { basis: { cites: [text(row.document) as Id<string>] }, grade },
        undeterminedAt: at,
      };
    });
}

/** One page of the node's relationships of the kinds asked, by kind in the order registered and then by id; or, when
 *  the node's set of any kind asked is over the hub bound, the size of its set of the kinds asked, with no items. */
// canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export function neighboursOf(
  state: EntitiesState,
  kinds: KindNames,
  ctx: CallContext,
  ask: NeighboursAsk,
): Outcome<NeighboursPage, ForeignCode> {
  const after = afterCursor(ask.after);
  if (after === undefined) return refuse("position_malformed" as ForeignCode);
  const undetermined = ask.at !== null;
  const wanted = (name: RelationshipKindName) => ask.kinds === null || ask.kinds.includes(name);
  const sets: Item[][] = [];
  RELATION_KINDS.forEach((kind, order) => {
    const name = kinds.declared[kind];
    if (wanted(name))
      sets.push(declared(state, ask.node, kind, name, undetermined).map((relationship) => ({ order, relationship })));
  });
  if (wanted(kinds.resolvesTo))
    sets.push(
      resolves(state, ctx, ask.node, kinds.resolvesTo, undetermined).map((relationship) => ({
        order: RELATION_KINDS.length,
        relationship,
      })),
    );
  if (sets.some((set) => set.length > HUB_BOUND))
    return { ok: true, value: { items: [], next: null, hub: { setSize: sets.reduce((n, set) => n + set.length, 0) } } };
  const byId = (a: Item, b: Item) =>
    a.relationship.id < b.relationship.id ? -1 : a.relationship.id > b.relationship.id ? 1 : 0;
  const ordered = sets
    .flatMap((set) => [...set].sort(byId))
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
