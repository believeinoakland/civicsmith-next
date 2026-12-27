// Ties' read for traversal and its re-derivation: every connection with a node at one end, and every placement in a
// theme, presented in the one shape every owner's relationships take.
import type {
  NeighboursAsk,
  NeighboursCursor,
  NeighboursPage,
  RederiveAsk,
  Relationship,
  RelationshipId,
  RelationshipKindName,
} from "@civicsmith/kernel-dimension";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { Connection, ConnectionKind } from "../contract.ts";
import { HUB_BOUND, heldWith, KINDS, linksWith, testimony } from "./connections.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { rederivePair } from "./derive.ts";
import { toldTo } from "./kept.ts";
import { refuse } from "./outcome.ts";
import { placedAt, type TiesState, text } from "./state.ts";
import { PLACEMENT } from "./tables.ts";

/** Ties dates none of its connections: a connection holds over no stated period, so at any moment asked it is
 *  undetermined, never "always". */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
const UNDATED: Relationship["valid"] = { valid: { from: null, to: null } };

type Item = { readonly order: number; readonly relationship: Relationship };

const cursorOf = (item: Item): NeighboursCursor => `${item.order}:${item.relationship.id}` as NeighboursCursor;

function afterCursor(
  cursor: NeighboursCursor | null,
): { readonly order: number; readonly id: string } | null | undefined {
  if (cursor === null) return null;
  const match = /^([0-8]):(.+)$/.exec(cursor);
  return match === null ? undefined : { order: Number(match[1]), id: match[2] ?? "" };
}

/** The documents a connection rests on: those its passages lie in, and the documents at its ends where its kind is
 *  read from them. */
export function citesOf(connection: Connection): Id<string>[] {
  const documents = connection.cites.map((cited) => cited.document as Id<string>);
  if (connection.kind === "mentioned_together" || connection.kind === "shared_identifier")
    documents.push(connection.from, connection.to);
  if (connection.kind === "source_link") documents.push(connection.from);
  return [...new Set(documents)].sort();
}

/** A connection as a relationship of its kind. */
// canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
export function relationshipOf(connection: Connection, name: RelationshipKindName, at: boolean): Relationship {
  return {
    id: connection.id,
    from: connection.from,
    to: connection.to,
    kind: name,
    owner: PACKAGE_NAME,
    valid: UNDATED,
    grounds: {
      basis: { cites: citesOf(connection) },
      grade: connection.grade,
      ...(connection.ends === null ? {} : { ends: connection.ends }),
    },
    undeterminedAt: at,
    ...(connection.derivation === null ? {} : { derivation: connection.derivation }),
  };
}

/** The memberships with the node at an end (a document placed, or the theme), as relationships from the document to the
 *  theme, graded at D on the placer's word. */
// canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
function placements(
  state: TiesState,
  ctx: CallContext,
  node: string,
  name: RelationshipKindName,
  at: boolean,
  memo: Map<string, boolean>,
): Relationship[] {
  const stands = state.standing();
  return state
    .rows(
      sql`SELECT theme, target_key, document, placed_by, placed_at FROM ${PLACEMENT} WHERE (document = ${node} OR theme = ${node}) AND standing = 'member' AND ended IS NULL ORDER BY seq`,
    )
    .filter((row) => state.sees(ctx, text(row.document), memo) && stands(text(row.document), placedAt(row)))
    .map((row) => ({
      id: `${text(row.theme)}:${text(row.target_key)}` as RelationshipId,
      from: text(row.document) as Id<string>,
      to: text(row.theme) as Id<string>,
      kind: name,
      owner: PACKAGE_NAME,
      valid: UNDATED,
      grounds: {
        basis: { cites: [text(row.document) as Id<string>] },
        grade: testimony(text(row.placed_by) as Actor),
      },
      undeterminedAt: at,
    }));
}

/** The node's relationships of one kind, as the call may see them and is told them. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function setOf(
  state: TiesState,
  ctx: CallContext,
  node: string,
  kind: ConnectionKind,
  name: RelationshipKindName,
  at: boolean,
  memo: Map<string, boolean>,
): Relationship[] {
  if (kind === "theme_member") return placements(state, ctx, node, name, at, memo);
  // A proposed placement belongs to no inquiry, and a hunch is walked only in its own, so none is answered.
  // canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
  // canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
  if (kind === "theme_hunch") return [];
  const told = toldTo(state, ctx);
  const connections =
    kind === "source_link"
      ? linksWith(state, ctx, node, memo)
      : heldWith(state, ctx, node, [kind], memo).flatMap((c) =>
          c.from === node || c.to === node ? (told(c) ?? []) : [],
        );
  return connections.map((connection) => relationshipOf(connection, name, at));
}

/** One page of the node's relationships of the kinds asked, by kind in the order registered and then by id; or, when
 *  the node's set of a kind asked is over the hub bound, the size of that kind's set (the largest, when several are),
 *  with no items. */
// canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export function neighboursOf(
  state: TiesState,
  ctx: CallContext,
  ask: NeighboursAsk,
): Outcome<NeighboursPage, ForeignCode> {
  state.served = true;
  const after = afterCursor(ask.after);
  if (after === undefined) return refuse("position_malformed" as ForeignCode);
  const names = state.names();
  const at = ask.at !== null;
  const memo = new Map<string, boolean>();
  const sets: Item[][] = [];
  KINDS.forEach(({ kind }, order) => {
    const name = names[kind];
    if (ask.kinds !== null && !ask.kinds.includes(name)) return;
    sets.push(setOf(state, ctx, ask.node, kind, name, at, memo).map((relationship) => ({ order, relationship })));
  });
  const hubSize = Math.max(0, ...sets.map((set) => set.length).filter((size) => size > HUB_BOUND));
  if (hubSize > 0) return { ok: true, value: { items: [], next: null, hub: { setSize: hubSize } } };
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

/** A checker's re-derivation of a derived connection: the pair derived again under the derivation cited, or `null`. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export function rederiveOf(
  state: TiesState,
  ctx: CallContext,
  ask: RederiveAsk,
): Outcome<Relationship | null, ForeignCode> {
  state.served = true;
  const again = rederivePair(state, ctx, ask.from, ask.to, ask.derivation);
  if (again === null) return { ok: true, value: null };
  return {
    ok: true,
    value: {
      id: again.id,
      from: ask.from,
      to: ask.to,
      kind: ask.kind,
      owner: PACKAGE_NAME,
      valid: UNDATED,
      grounds: { basis: { cites: [...again.cites] as Id<string>[] }, grade: again.ends.weaker, ends: again.ends },
      undeterminedAt: false,
      derivation: ask.derivation,
    },
  };
}
