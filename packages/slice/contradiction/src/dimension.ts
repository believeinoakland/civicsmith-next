// The one relationship this package derives: what two sides are of, joined while the two may conflict and both are held.
import {
  type DimensionDeclaration,
  derivedRelationshipId,
  type NeighboursPage,
  type Relationship,
} from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { type Candidate, candidateRead, isNoConflict, removedSeen, seesWhole, standingOf } from "./candidate.ts";
import { sidesWent, togetherOf } from "./given-way.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { orderAfter, positionAt } from "./positions.ts";
import { thingOf } from "./sides.ts";
import { Eyes } from "./sight.ts";
import type { ContradictionState } from "./state.ts";
import { stoodAt } from "./stood.ts";
import { CANDIDATE, SIDE } from "./tables.ts";

export const TENSION = { name: "in_tension_with", graded: true, hubBound: 1000, class: "derived" } as const;
/** The method of every one, whose version changes with what it joins or leaves out. */
const METHOD = "contradiction/in-tension/1";

/** The candidates one thing is an end of that a call may see, dismissed ones apart: each that it may walk, or, with
 *  `lost`, each a side of which is held no more. */
// canon:f5jk3n — A connection the machine proposes carries only the grade the record earns from how the link is established
function* walked(eyes: Eyes, node: string, lost = false): Generator<Candidate> {
  const rows = eyes.state.rows(
    sql`SELECT * FROM ${CANDIDATE} WHERE gave_way = 0 AND candidate IN (SELECT candidate FROM ${SIDE} WHERE question = ${node} OR document = ${node} OR norm = ${node} OR fact = ${node}) ORDER BY n`,
  );
  for (const row of rows) {
    const one = candidateRead(eyes.state, row);
    const [from, to] = [thingOf(one.a), thingOf(one.b)];
    // An amount or a rule is no end by the document that states it, and what is of one thing alone joins nothing.
    if (from === to || (from !== node && to !== node)) continue;
    if (isNoConflict(one) || !seesWhole(eyes, one)) continue;
    if ((eyes.isHeld(one.a) && eyes.isHeld(one.b)) === lost) continue;
    if (standingOf(eyes, one).state !== "dismissed") yield one;
  }
}

// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
function relationshipOf(state: ContradictionState, one: Candidate, isAt: boolean): Relationship {
  const kind = state.tension;
  if (kind === null) throw new TypeError("contradiction: its kind of relationship is not registered");
  const [from, to] = [thingOf(one.a), thingOf(one.b)];
  const derivation = { method: METHOD, asOf: one.at };
  return {
    id: derivedRelationshipId(kind, from, to, derivation),
    from,
    to,
    kind,
    owner: PACKAGE_NAME,
    valid: { valid: { from: null, to: null } },
    grounds: { basis: { cites: [] }, grade: { scale: "connection", letter: null } },
    undeterminedAt: isAt,
    derivation,
  };
}

/** What the call is told went of the conflicts at a thing that join it to nothing any more, a side having gone with a
 *  letter's file or with a document that is gone. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
function tensionsRemoved(state: ContradictionState, ctx: CallContext, node: string): readonly RemovedNote[] {
  if (bundlesGaveWay(state.given.record, ctx).size === 0) return [];
  const eyes = new Eyes(state, ctx);
  const byFile = [...walked(eyes, node, true)].filter(({ id, at }) => sidesWent(state, id, at));
  return togetherOf([...byFile.map(({ id }) => removedSeen(eyes, id)), stoodAt(eyes, node)]);
}

// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
export const declarationOf = (state: ContradictionState): DimensionDeclaration => ({
  recordTypes: [],
  relationshipKinds: [TENSION],
  neighbours: (ctx: CallContext, ask) => {
    const none: NeighboursPage = { items: [], next: null, hub: null };
    if (ask.kinds !== null && !ask.kinds.some((kind) => kind === state.tension)) return accept(none);
    const list = ["neighbours", ask.node];
    const from = orderAfter(state, list, ask.after, 0);
    if (!from.ok) return refuse("position_malformed" as ForeignCode);
    // Two found at one instant between the same two things are one relationship.
    const all = new Map<string, { readonly n: number; readonly item: Relationship }>();
    for (const one of walked(new Eyes(state, ctx), ask.node)) {
      const item = relationshipOf(state, one, ask.at !== null);
      if (!all.has(item.id)) all.set(item.id, { n: one.n, item });
    }
    if (all.size > TENSION.hubBound) return accept({ ...none, hub: { setSize: all.size } });
    const rest = [...all.values()].filter(({ n }) => n > from.value);
    const page = rest.slice(0, ask.limit);
    const last = page.at(-1);
    const next = last === undefined || page.length === rest.length ? null : positionAt(state, list, last.n);
    return accept({ items: page.map(({ item }) => item), next: next as NeighboursPage["next"], hub: null });
  },
  removed: (ctx, { node }) => tensionsRemoved(state, ctx, node),
  rederive: (ctx: CallContext, { from, to, derivation }) => {
    if (derivation.method !== METHOD) return accept(null);
    for (const one of walked(new Eyes(state, ctx), from as Id<string>))
      if (one.at === derivation.asOf && thingOf(one.a) === from && thingOf(one.b) === to)
        return accept(relationshipOf(state, one, false));
    return accept(null);
  },
});
