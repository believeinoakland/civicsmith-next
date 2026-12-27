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
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { DocumentId, EntityId, RelationKind, ResolutionMethod } from "../contract.ts";
import { PACKAGE_NAME, RELATION_KINDS } from "./declare.ts";
import { type IsKept, type KeptOf, keptIn, resolutionsApart } from "./kept.ts";
import { refuse } from "./outcome.ts";
import { gradeOf } from "./resolve.ts";
import { citedIfSeen } from "./shapes.ts";
import { type EntitiesState, type KindNames, text } from "./state.ts";
import { RELATION, RESOLUTION } from "./tables.ts";

/** The hub bound of every kind entities registers. */
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export const HUB_BOUND = 1000;

/** A relationship of entities' holds at all times: a declared relation stands until withdrawn and a resolution says
 *  what a document's reference names, so neither has a period. Each is answered timeless, its validity stating no
 *  bound, holding at any moment asked and never marked undetermined. */
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
const TIMELESS: Validity = { valid: { from: null, to: null } };

type Item = { readonly order: number; readonly relationship: Relationship };

const cursorOf = (item: Item): NeighboursCursor => `${item.order}:${item.relationship.id}` as NeighboursCursor;

function afterCursor(
  cursor: NeighboursCursor | null,
): { readonly order: number; readonly id: string } | null | undefined {
  if (cursor === null) return null;
  const match = /^([0-3]):(.+)$/.exec(cursor);
  return match === null ? undefined : { order: Number(match[1]), id: match[2] ?? "" };
}

/** How many standing declared relations of one kind have the node at one end. */
function declaredCount(state: EntitiesState, node: string, kind: RelationKind): number {
  const [row] = state.rows(
    sql`SELECT count(*) AS n FROM ${RELATION} WHERE (from_entity = ${node} OR to_entity = ${node}) AND kind = ${kind} AND withdrawn_at IS NULL`,
  );
  return Number(row?.n ?? 0);
}

/** The declared relations of one kind with the node at one end, standing, as hops ungraded and timeless, each citing
 *  its document where the call may see it. */
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
function declared(
  state: EntitiesState,
  ctx: CallContext,
  node: string,
  kind: RelationKind,
  name: RelationshipKindName,
) {
  const stands = state.standing();
  return state
    .rows(
      sql`SELECT id, from_entity, to_entity, cites, made_at FROM ${RELATION} WHERE (from_entity = ${node} OR to_entity = ${node}) AND kind = ${kind} AND withdrawn_at IS NULL ORDER BY id`,
    )
    .map((row): Relationship => {
      const at = text(row.made_at) as Instant;
      const cited = citedIfSeen(row.cites, (document) => stands(document, at) && state.sees(ctx, document));
      return {
        id: text(row.id) as RelationshipId,
        from: text(row.from_entity) as Id<string>,
        to: text(row.to_entity) as Id<string>,
        kind: name,
        owner: PACKAGE_NAME,
        valid: TIMELESS,
        timeless: true,
        grounds: { basis: { cites: cited === null ? [] : [cited.document as Id<string>] }, grade: null },
        undeterminedAt: false,
      };
    });
}

/** The strongest resolution that the call is given of each entity that a document names of which something is kept from
 *  it or may no longer stand, of those with the node at one end. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function strongestGiven(
  state: EntitiesState,
  isKept: IsKept | null,
  node: string,
  document: DocumentId,
): readonly Row[] {
  const { given } = resolutionsApart(state, isKept, document, document === node ? null : (node as EntityId));
  const first = new Map<string, Row>();
  for (const row of given) if (!first.has(text(row.entity))) first.set(text(row.entity), row);
  return [...first.values()];
}

/** How many documents and entities the node is joined to by resolution, for documents the call may see and by no
 *  reference kept from it: read as one count per document, so the rows themselves are read only for a node within the
 *  hub bound, and of a document of which something is kept or may no longer stand. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:n3kccs — A hub is named "too common to walk" by its measured size
function resolvesCount(state: EntitiesState, ctx: CallContext, keptOf: KeptOf, node: string): number {
  return state
    .rows(
      sql`SELECT document, count(DISTINCT entity) AS n FROM ${RESOLUTION} WHERE document = ${node} OR entity = ${node} GROUP BY document`,
    )
    .reduce((sum, row) => {
      const document = text(row.document) as DocumentId;
      if (!state.sees(ctx, document)) return sum;
      const isKept = keptOf(document);
      const isWhole = isKept === null && state.since(document) === null;
      return sum + (isWhole ? Number(row.n) : strongestGiven(state, isKept, node, document).length);
    }, 0);
}

/** The resolutions with the node at one end, one hop per document and entity at the strongest grade held, from the
 *  document to the entity, for documents the call may see and by no reference kept from it; graded and citing the
 *  document. */
// canon:8wq9qp — The recognizer states how it resolved a reference, and earns A, B or C accordingly
function resolves(state: EntitiesState, ctx: CallContext, keptOf: KeptOf, node: string, name: RelationshipKindName) {
  const rows = state.rows(
    sql`SELECT * FROM (SELECT document, entity, method, author, row_number() OVER (PARTITION BY document, entity ORDER BY rank DESC, made_at, ref_key) AS pick FROM ${RESOLUTION} WHERE document = ${node} OR entity = ${node}) WHERE pick = 1`,
  );
  const inPart = new Map<DocumentId, IsKept | null>();
  const wholly = rows.filter((row) => {
    const document = text(row.document) as DocumentId;
    if (!state.sees(ctx, document)) return false;
    const isKept = keptOf(document);
    const isWhole = isKept === null && state.since(document) === null;
    if (!isWhole) inPart.set(document, isKept);
    return isWhole;
  });
  const partly = [...inPart].flatMap(([document, isKept]) => strongestGiven(state, isKept, node, document));
  return [...wholly, ...partly].map((row): Relationship => {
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
      valid: TIMELESS,
      timeless: true,
      grounds: { basis: { cites: [text(row.document) as Id<string>] }, grade },
      undeterminedAt: false,
    };
  });
}

/** One page of the node's relationships of the kinds asked, by kind in the order registered and then by id; or, when
 *  the node's set of any kind asked is over the hub bound, the size of its set of the kinds asked, with no items, each
 *  set counted before any is read. */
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
  const wanted = (name: RelationshipKindName) => ask.kinds === null || ask.kinds.includes(name);
  const keptOf = keptIn(state, ctx);
  const sizes: number[] = [];
  RELATION_KINDS.forEach((kind) => {
    if (wanted(kinds.declared[kind])) sizes.push(declaredCount(state, ask.node, kind));
  });
  if (wanted(kinds.resolvesTo)) sizes.push(resolvesCount(state, ctx, keptOf, ask.node));
  if (sizes.some((size) => size > HUB_BOUND))
    return { ok: true, value: { items: [], next: null, hub: { setSize: sizes.reduce((n, size) => n + size, 0) } } };
  const sets: Item[][] = [];
  RELATION_KINDS.forEach((kind, order) => {
    const name = kinds.declared[kind];
    if (wanted(name))
      sets.push(declared(state, ctx, ask.node, kind, name).map((relationship) => ({ order, relationship })));
  });
  if (wanted(kinds.resolvesTo))
    sets.push(
      resolves(state, ctx, keptOf, ask.node, kinds.resolvesTo).map((relationship) => ({
        order: RELATION_KINDS.length,
        relationship,
      })),
    );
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
