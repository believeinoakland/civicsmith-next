// Obligations as the one exploration walks them: who owes each obligation and holds each power, to whom each is owed
// (evidenced by the member's adoption, graded as their testimony, holding from the adoption to any withdrawal), and, derived on request, the events a member matched
// to an occurrence and the events a member linked to a power, each as known on the date asked.

import { type Validity, validAt } from "@civicsmith/found-civil-time";
import {
  derivedRelationshipId,
  type Grade,
  type Grounds,
  type NeighboursAsk,
  type NeighboursCursor,
  type NeighboursPage,
  type RederiveAsk,
  type Relationship,
  type RelationshipId,
} from "@civicsmith/kernel-dimension";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { namedIn } from "@civicsmith/substrate-obligation-forms";
import { eventOf } from "@civicsmith/substrate-time";
import { matchCame } from "./came.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { fieldsOf, goneNow, type Held, seenHeld, usesSeen } from "./held.ts";
import { governingOf } from "./matches.ts";
import { matchedTo } from "./named.ts";
import { isProhibition, matchSeen } from "./occurrences.ts";
import { accept } from "./outcome.ts";
import { canonical, secondOf, text } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { MATCH, OBLIGATION, USE_LINK } from "./tables.ts";

/** Each kind's hub bound: the exploration's fan-out. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
export const HUB_BOUND = 1000;

const MET_BY = "obligations/met-by/1: a member's match of the event to an occurrence, governing as of the date";
const USED_IN = "obligations/used-in/1: a member's link of the event to the power, standing as of the date";

/** A grade a member's act earns: their testimony. */
const testimony = (by: string): Grade => ({ scale: "testimony", letter: "D", author: by as Actor });

/** What an obligation's adoption cites: the norm or clause's contract it rests on and the documents of its passages that
 *  are held still. */
function cites(held: Held): readonly Id<string>[] {
  const fields = fieldsOf(held);
  const gone = goneNow(held);
  const out = new Set<string>(
    namedIn(fields)
      .passages.map((one) => one.document)
      .filter((one) => (gone.get(one)?.limitedTo ?? null) === null),
  );
  if (fields.source.kind === "norm" || fields.source.kind === "court") out.add(fields.source.norm);
  if (fields.source.kind === "clause") out.add(fields.source.contract);
  return [...out] as Id<string>[];
}

/** The grounds of an adopted obligation: what its adoption cites, as the testimony of the member who adopted it. */
export const groundsOf = (held: Held): Grounds => ({
  basis: { cites: cites(held) },
  grade: testimony(text(held.row.adopted_by)),
});

/** When an obligation stands: from its adoption to its withdrawal, or with no end stated while it stands, read in
 *  UTC to the second. */
export const standingOf = (held: Held): Validity => ({
  valid: {
    from: text(held.row.adopted_at),
    to: held.row.withdrawn_at === null ? null : text(held.row.withdrawn_at),
    precision: "instant",
    zone: "UTC",
  },
});

/** Whether an obligation stands at the moment asked, or may: `null` where it does not (adopted later, or withdrawn by
 *  then); `true` where whether it stands is undetermined (no end is stated while it stands). Asked at no moment, every
 *  obligation stood at some moment. */
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
function standsAt(held: Held, at: Instant | null): { readonly undetermined: boolean } | null {
  if (at === null) return { undetermined: false };
  const answer = validAt(standingOf(held), at.replace(/\.\d{3}Z$/, "Z"));
  if (answer === "in") return { undetermined: false };
  if (answer === "out" || "refused" in answer) return null;
  return { undetermined: true };
}

/** A relationship an adoption evidences, holding while the obligation stands. */
function adopted(
  state: ObligationsState,
  kind: "owes" | "owedTo" | "holdsPower",
  held: Held,
  from: string,
  to: string,
  undetermined: boolean,
): Relationship {
  const name = state.names()[kind];
  return {
    id: `${text(held.row.id)}:${name}` as RelationshipId,
    from: from as Id<string>,
    to: to as Id<string>,
    kind: name,
    owner: PACKAGE_NAME,
    valid: standingOf(held),
    grounds: groundsOf(held),
    undeterminedAt: undetermined,
  };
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

/** The events a member's governing matches meet the occurrences with that the call reads of an obligation, as known at the
 *  instant, each by the id it stands under, with who made the match: one that has surely happened by then, or that has no
 *  day. Whoever sees such an event, and not what set its occurrence off, is told of no line. Nothing meets a prohibition,
 *  so what a member matched to one is none of these. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function metBy(state: ObligationsState, ctx: CallContext, held: Held, asOf: string): Map<string, string> {
  const out = new Map<string, string>();
  if (isProhibition(fieldsOf(held))) return out;
  for (const { rows, corrects } of matchedTo(state, ctx, held, asOf)) {
    const { match } = governingOf(rows, (one) => matchSeen(state, ctx, one), corrects);
    const isMet = match !== null && match.event !== null && matchCame(state, ctx, match, asOf) === "yes";
    const event = isMet ? eventOf(state.time, ctx, match.event) : null;
    if (event?.ok === true && match !== null) out.set(event.value.id, match.by);
  }
  return out;
}

/** The events standing linked to a power as known at the instant, each by the id it stands under, with who linked it. */
function usedIn(state: ObligationsState, ctx: CallContext, power: string, asOf: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const [event, { act }] of usesSeen(state, ctx, power, asOf)) if (act.linked) out.set(event, act.by);
  return out;
}

/** Every relationship at a node the call may see, holding or undetermined at the moment asked (any moment where
 *  `null`), the derived ones as known at the instant. */
function relationshipsAt(
  state: ObligationsState,
  ctx: CallContext,
  node: string,
  at: Instant | null,
  asOf: string,
): Relationship[] {
  const out: Relationship[] = [];
  const ofObligation = (held: Held | null) => {
    if (held === null) return;
    const stands = standsAt(held, at);
    if (stands === null) return;
    const fields = fieldsOf(held);
    const id = text(held.row.id);
    const kind = fields.modality === "power" ? "holdsPower" : "owes";
    out.push(adopted(state, kind, held, fields.obligor, id, stands.undetermined));
    if (fields.obligee !== null) out.push(adopted(state, "owedTo", held, id, fields.obligee, stands.undetermined));
    for (const [event, by] of metBy(state, ctx, held, asOf)) out.push(derived(state, "metBy", id, event, asOf, by));
    if (fields.modality === "power")
      for (const [event, by] of usedIn(state, ctx, id, asOf)) out.push(derived(state, "usedIn", id, event, asOf, by));
  };
  if (node.startsWith("DUT-")) ofObligation(seenHeld(state, ctx, node));
  else {
    const ids = new Set<string>();
    for (const row of state.rows(sql`SELECT id FROM ${OBLIGATION} WHERE obligor = ${node} OR obligee = ${node}`))
      ids.add(text(row.id));
    // An act may have named the event by the id of one since merged into it.
    const event = eventOf(state.time, ctx, node);
    const named = canonical(event.ok ? [node, ...event.value.aliases] : [node]);
    for (const row of state.rows(
      sql`SELECT obligation FROM ${MATCH} WHERE event IN (SELECT value FROM json_each(${named})) UNION SELECT obligation FROM ${USE_LINK} WHERE event IN (SELECT value FROM json_each(${named}))`,
    ))
      ids.add(text(row.obligation));
    for (const id of [...ids].sort()) ofObligation(seenHeld(state, ctx, id));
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
  const items = relationshipsAt(state, ctx, ask.node, ask.at, asOf)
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
  const events = kind === "metBy" ? metBy(state, ctx, held, asOf) : usedIn(state, ctx, text(held.row.id), asOf);
  // One that names an event since merged into another is derived again by the id that one stands under.
  const event = eventOf(state.time, ctx, ask.to);
  const by = event.ok ? events.get(event.value.id) : undefined;
  if (by === undefined) return accept(null);
  return accept(derived(state, kind, text(held.row.id), ask.to, ask.derivation.asOf, by));
}
