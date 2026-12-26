// The one relationship this package derives: what two sides are of, joined while the two may conflict and both are held.
import {
  type DimensionDeclaration,
  derivedRelationshipId,
  type NeighboursPage,
  type Relationship,
} from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { type Candidate, candidateRead, isNoConflict, isOfKept, placeOf, seesWhole, standingOf } from "./candidate.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { orderAfter, positionAt } from "./positions.ts";
import { thingOf } from "./sides.ts";
import { Eyes } from "./sight.ts";
import type { ContradictionState } from "./state.ts";
import { CANDIDATE, SIDE } from "./tables.ts";

export const TENSION = { name: "in_tension_with", graded: true, hubBound: 1000, class: "derived" } as const;
/** The method of every one, whose version changes with what it joins or leaves out. */
const METHOD = "contradiction/in-tension/1";

/** The candidates one thing is an end of that a call may walk. */
// canon:f5jk3n — A connection the machine proposes carries only the grade the record earns from how the link is established
function* walked(eyes: Eyes, node: string): Generator<Candidate> {
  const rows = eyes.state.rows(
    sql`SELECT * FROM ${CANDIDATE} WHERE gave_way = 0 AND candidate IN (SELECT candidate FROM ${SIDE} WHERE question = ${node} OR document = ${node} OR norm = ${node} OR fact = ${node}) ORDER BY n`,
  );
  for (const row of rows) {
    const one = candidateRead(row);
    const [from, to] = [thingOf(one.a), thingOf(one.b)];
    // An amount or a rule is no end by the document that states it, and what is of one thing alone joins nothing.
    if (from === to || (from !== node && to !== node)) continue;
    if (isNoConflict(one) || !seesWhole(eyes, one) || !eyes.isHeld(one.a) || !eyes.isHeld(one.b)) continue;
    if (standingOf(eyes, one).state !== "dismissed") yield one;
  }
}

/** What a relationship is derived as of: when its candidate was raised; or, where that is kept from the call, the day of
 *  the asking, since whether the two stand beside each other is worked out anew then. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
const asOfFor = (eyes: Eyes, one: Candidate): string =>
  isOfKept(eyes, one) ? eyes.state.instant().slice(0, 10) : one.at;
/** Whether one derived as of a date or an instant is that of a candidate still. */
const isAsOf = (eyes: Eyes, one: Candidate, asOf: string): boolean =>
  isOfKept(eyes, one) ? /^\d{4}-\d{2}-\d{2}$/.test(asOf) : one.at === asOf;

// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
function relationshipOf(state: ContradictionState, one: Candidate, asOf: string, isAt: boolean): Relationship {
  const kind = state.tension;
  if (kind === null) throw new TypeError("contradiction: its kind of relationship is not registered");
  const [from, to] = [thingOf(one.a), thingOf(one.b)];
  const derivation = { method: METHOD, asOf };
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
    const eyes = new Eyes(state, ctx);
    const met = [...walked(eyes, ask.node)].map((one) => ({ one, n: placeOf(eyes, one) }));
    for (const { one, n } of met.sort((first, second) => first.n - second.n)) {
      const item = relationshipOf(state, one, asOfFor(eyes, one), ask.at !== null);
      if (!all.has(item.id)) all.set(item.id, { n, item });
    }
    if (all.size > TENSION.hubBound) return accept({ ...none, hub: { setSize: all.size } });
    const rest = [...all.values()].filter(({ n }) => n > from.value);
    const page = rest.slice(0, ask.limit);
    const last = page.at(-1);
    const next = last === undefined || page.length === rest.length ? null : positionAt(state, list, last.n);
    return accept({ items: page.map(({ item }) => item), next: next as NeighboursPage["next"], hub: null });
  },
  rederive: (ctx: CallContext, { from, to, derivation }) => {
    if (derivation.method !== METHOD) return accept(null);
    const eyes = new Eyes(state, ctx);
    for (const one of walked(eyes, from as Id<string>))
      if (isAsOf(eyes, one, derivation.asOf) && thingOf(one.a) === from && thingOf(one.b) === to)
        return accept(relationshipOf(state, one, derivation.asOf, false));
    return accept(null);
  },
});
