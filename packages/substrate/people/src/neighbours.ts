// People's read for traversal: the standing identity claims with a node at one end, presented in the one shape every
// owner's relationships take.
import { type Validity, validAt } from "@civicsmith/found-civil-time";
import type {
  NeighboursAsk,
  NeighboursCursor,
  NeighboursPage,
  Relationship,
  RelationshipId,
} from "@civicsmith/kernel-dimension";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { CLAIM_KINDS, PACKAGE_NAME } from "./declare.ts";
import { claimsOn } from "./identity.ts";
import { accept } from "./outcome.ts";
import type { PeopleState } from "./state.ts";

/** The hub bound of every kind people registers: the exploration's fan-out. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
export const HUB_BOUND = 1000;

/** The name each kind is registered under, in the order registered: one per identity claim's kind. */
export const kindsToRegister = (): readonly string[] => CLAIM_KINDS.map((kind) => `identity_${kind}`);

/** A moment as civil time reads an instant: to the second. */
const toSecond = (at: string): string => at.replace(/\.\d+Z$/, "Z");

/** How a validity stands at a moment: `in`, `out`, or `undetermined`. */
function standsAt(valid: Validity, at: string): "in" | "out" | "undetermined" {
  const answer = validAt(valid, toSecond(at));
  return answer === "in" || answer === "out" ? answer : "undetermined";
}

/** The relationships of the kinds asked at the node, as the call sees them, in the order of their ids. */
function relationshipsAt(
  state: PeopleState,
  ctx: CallContext,
  node: string,
  kinds: ReadonlySet<string>,
  at: string | null,
): readonly Relationship[] {
  const names = state.kindNames();
  const out: Relationship[] = [];
  for (const claim of claimsOn(state, ctx, node)) {
    const kind = names.get(claim.kind);
    if (kind === undefined || !kinds.has(kind)) continue;
    const valid = claim.valid as unknown as Validity;
    const stands = at === null ? "in" : standsAt(valid, at);
    if (stands === "out") continue;
    const cites =
      "corroborated" in claim.basis
        ? [claim.basis.corroborated.a.document, claim.basis.corroborated.b.document]
        : "name" in claim.basis
          ? [claim.basis.name.a.document, claim.basis.name.b.document]
          : [];
    out.push({
      id: claim.id as unknown as RelationshipId,
      from: claim.a,
      to: claim.b,
      kind,
      owner: PACKAGE_NAME,
      valid,
      grounds: { basis: { cites: [...new Set(cites)] as Id<string>[] }, grade: claim.grade },
      undeterminedAt: stands === "undetermined",
    });
  }
  return out.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** The neighbours read: a page of the node's claims of the kinds asked, holding or undetermined at the moment asked;
 *  the set's size alone where the node is a hub. */
export function neighboursOf(
  state: PeopleState,
  ctx: CallContext,
  ask: NeighboursAsk,
): Outcome<NeighboursPage, ForeignCode> {
  const kinds = new Set<string>(ask.kinds ?? state.kindNames().values());
  const items = relationshipsAt(state, ctx, ask.node, kinds, ask.at);
  if (items.length > HUB_BOUND) return accept({ items: [], next: null, hub: { setSize: items.length } });
  const from = ask.after === null ? 0 : Number(ask.after);
  const page = items.slice(from, from + ask.limit);
  const next = from + ask.limit < items.length ? (String(from + ask.limit) as NeighboursCursor) : null;
  return accept({ items: page, next, hub: null });
}
