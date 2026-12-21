// Obligations as the one exploration walks them: who owes each obligation and holds each power, to whom each is owed
// (evidenced by the member's adoption, graded as their testimony), and, derived on request, the events a member matched
// to an occurrence and the events a member linked to a power, each as known on the date asked.
import {
  derivedRelationshipId,
  type Grade,
  type NeighboursAsk,
  type NeighboursCursor,
  type NeighboursPage,
  type RederiveAsk,
  type Relationship,
  type RelationshipId,
} from "@civicsmith/kernel-dimension";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { eventOf } from "@civicsmith/substrate-time";
import { PACKAGE_NAME } from "./declare.ts";
import { passagesCited } from "./fields.ts";
import { fieldsOf, type Held, latestLinks, seenHeld } from "./held.ts";
import { accept } from "./outcome.ts";
import { secondOf, text } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { MATCH, OBLIGATION, USE_LINK } from "./tables.ts";

/** Each kind's hub bound: the exploration's fan-out. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
export const HUB_BOUND = 1000;

const MET_BY = "obligations/met-by/1: a member's match of the event to an occurrence, governing as of the date";
const USED_IN = "obligations/used-in/1: a member's link of the event to the power, standing as of the date";

/** A grade a member's act earns: their testimony. */
const testimony = (by: string): Grade => ({ scale: "testimony", letter: "D", author: by as Actor });

/** What an obligation's adoption cites: the norm or clause's contract it rests on and the documents of its passages. */
function cites(held: Held): readonly Id<string>[] {
  const fields = fieldsOf(held);
  const out = new Set<string>(passagesCited(fields).map((one) => one.document));
  if (fields.source.kind === "norm" || fields.source.kind === "court") out.add(fields.source.norm);
  if (fields.source.kind === "clause") out.add(fields.source.contract);
  return [...out] as Id<string>[];
}

/** A relationship an adoption evidences, holding while the obligation stands. */
function adopted(
  state: ObligationsState,
  kind: "owes" | "owedTo" | "holdsPower",
  held: Held,
  from: string,
  to: string,
) {
  const name = state.names()[kind];
  return {
    id: `${text(held.row.id)}:${name}` as RelationshipId,
    from: from as Id<string>,
    to: to as Id<string>,
    kind: name,
    owner: PACKAGE_NAME,
    valid: { valid: { from: null, to: null } },
    grounds: { basis: { cites: cites(held) }, grade: testimony(text(held.row.adopted_by)) },
    undeterminedAt: false,
    timeless: true as const,
  } satisfies Relationship;
}

/** A derived relationship, as of the instant. */
function derived(
  state: ObligationsState,
  kind: "metBy" | "usedIn",
  from: string,
  to: string,
  asOf: string,
  by: string,
): Relationship {
  const name = state.names()[kind];
  const derivation = { method: kind === "metBy" ? MET_BY : USED_IN, asOf };
  return {
    id: derivedRelationshipId(name, from as Id<string>, to as Id<string>, derivation),
    from: from as Id<string>,
    to: to as Id<string>,
    kind: name,
    owner: PACKAGE_NAME,
    valid: { valid: { from: null, to: null } },
    grounds: { basis: { cites: [to as Id<string>] }, grade: testimony(by) },
    undeterminedAt: false,
    derivation,
    timeless: true,
  };
}

/** The events a member's governing matches meet an obligation's occurrences with, as known at the instant, each with
 *  who made the match. */
function metBy(state: ObligationsState, ctx: CallContext, obligation: string, asOf: string): Map<string, string> {
  const latest = new Map<string, Record<string, unknown>>();
  for (const row of state.rows(
    sql`SELECT * FROM ${MATCH} WHERE obligation = ${obligation} AND made_at <= ${asOf} ORDER BY seq`,
  ))
    latest.set(text(row.occurrence), row);
  const out = new Map<string, string>();
  for (const row of latest.values())
    if (row.event !== null && eventOf(state.time, ctx, row.event).ok) out.set(text(row.event), text(row.author));
  return out;
}

/** The events standing linked to a power as known at the instant, each with who linked it. */
function usedIn(state: ObligationsState, ctx: CallContext, power: string, asOf: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const [event, act] of latestLinks(state, power, asOf))
    if (act.linked && eventOf(state.time, ctx, event).ok) out.set(event, act.by);
  return out;
}

/** Every relationship at a node the call may see, as known at the instant. */
function relationshipsAt(state: ObligationsState, ctx: CallContext, node: string, asOf: string): Relationship[] {
  const out: Relationship[] = [];
  const standing = (held: Held | null): held is Held => held !== null && held.row.withdrawn_at === null;
  const ofObligation = (held: Held) => {
    const fields = fieldsOf(held);
    const id = text(held.row.id);
    out.push(adopted(state, fields.modality === "power" ? "holdsPower" : "owes", held, fields.obligor, id));
    if (fields.obligee !== null) out.push(adopted(state, "owedTo", held, id, fields.obligee));
    for (const [event, by] of metBy(state, ctx, id, asOf)) out.push(derived(state, "metBy", id, event, asOf, by));
    if (fields.modality === "power")
      for (const [event, by] of usedIn(state, ctx, id, asOf)) out.push(derived(state, "usedIn", id, event, asOf, by));
  };
  if (node.startsWith("DUT-")) {
    const held = seenHeld(state, ctx, node);
    if (standing(held)) ofObligation(held);
  } else {
    const ids = new Set<string>();
    for (const row of state.rows(sql`SELECT id FROM ${OBLIGATION} WHERE obligor = ${node} OR obligee = ${node}`))
      ids.add(text(row.id));
    for (const row of state.rows(sql`SELECT DISTINCT obligation FROM ${MATCH} WHERE event = ${node}`))
      ids.add(text(row.obligation));
    for (const row of state.rows(sql`SELECT DISTINCT obligation FROM ${USE_LINK} WHERE event = ${node}`))
      ids.add(text(row.obligation));
    for (const id of [...ids].sort()) {
      const held = seenHeld(state, ctx, id);
      if (standing(held)) ofObligation(held);
    }
  }
  return out.filter((one) => one.from === node || one.to === node);
}

/** Obligations' read for traversal: one page of the node's relationships of the kinds asked, as known at the moment
 *  asked (or now), by id; or, past the hub bound, the size of the node's set. */
// canon:7sqce2 — An office's powers are among what the one exploration walks, each hop cited and graded
// canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
export function neighboursOf(
  state: ObligationsState,
  ctx: CallContext,
  ask: NeighboursAsk,
): Outcome<NeighboursPage, ForeignCode> {
  const asOf = ask.at ?? state.now();
  const items = relationshipsAt(state, ctx, ask.node, asOf)
    .filter((one) => ask.kinds === null || ask.kinds.includes(one.kind))
    .sort((a, b) => (a.id < b.id ? -1 : 1));
  if (items.length > HUB_BOUND) return accept({ items: [], next: null, hub: { setSize: items.length } });
  const after = ask.after as string | null;
  const listed = items.filter((one) => after === null || (one.id as string) > after);
  const page = listed.slice(0, ask.limit);
  const last = page.at(-1);
  return accept({
    items: page,
    next: listed.length > ask.limit && last !== undefined ? (last.id as string as NeighboursCursor) : null,
    hub: null,
  });
}

/** Derives again a relationship of a derived kind as of the date its derivation names, or answers none. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export function rederiveOf(
  state: ObligationsState,
  ctx: CallContext,
  ask: RederiveAsk,
): Outcome<Relationship | null, ForeignCode> {
  const names = state.names();
  const asOf = /^\d{4}-\d{2}-\d{2}$/.test(ask.derivation.asOf)
    ? `${ask.derivation.asOf}T23:59:59Z`
    : secondOf(Date.parse(ask.derivation.asOf));
  if (Number.isNaN(Date.parse(asOf))) return accept(null);
  const kind = ask.kind === names.metBy ? "metBy" : ask.kind === names.usedIn ? "usedIn" : null;
  if (kind === null || ask.derivation.method !== (kind === "metBy" ? MET_BY : USED_IN)) return accept(null);
  const held = seenHeld(state, ctx, ask.from);
  if (held === null) return accept(null);
  const events =
    kind === "metBy" ? metBy(state, ctx, text(held.row.id), asOf) : usedIn(state, ctx, text(held.row.id), asOf);
  const by = events.get(ask.to);
  if (by === undefined) return accept(null);
  return accept(derived(state, kind, text(held.row.id), ask.to, ask.derivation.asOf, by));
}
