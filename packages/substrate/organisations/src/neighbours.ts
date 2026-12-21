// Organisations' read for traversal: the standing lines and identity claims with a node at one end, presented in the
// one shape every owner's relationships take. A member's declared tie is never answered or counted, whoever calls.
import { type Validity, validAt } from "@civicsmith/found-civil-time";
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
import type { Line } from "../contract.ts";
import { CAPACITIES, CLAIM_KINDS, LINE_KINDS, PACKAGE_NAME } from "./declare.ts";
import { claimsOn } from "./identity.ts";
import { isTie, lineView } from "./lines.ts";
import { accept } from "./outcome.ts";
import type { KindNames, OrgState } from "./state.ts";
import { LINE } from "./tables.ts";

/** The hub bound of every kind organisations registers: the exploration's fan-out. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
export const HUB_BOUND = 1000;

/** The relationship kinds in the order registered: one per line kind but `holds`, one per capacity of `holds`, one per
 *  identity claim's kind. */
export function kindsToRegister(): readonly string[] {
  return [
    ...LINE_KINDS.filter((kind) => kind !== "holds").map((kind) => `line_${kind}`),
    ...CAPACITIES.map((capacity) => `line_holds_${capacity}`),
    ...CLAIM_KINDS.map((kind) => `identity_${kind}`),
  ];
}

/** The kind a line is registered under. */
export function kindOfLine(names: KindNames, line: Pick<Line, "kind" | "capacity">): RelationshipKindName {
  const name =
    line.kind === "holds"
      ? names.holds.get(line.capacity ?? "other")
      : names.lines.get(line.kind as Exclude<Line["kind"], "holds">);
  if (name === undefined) throw new TypeError(`organisations: no kind is registered for ${line.kind}`);
  return name;
}

/** A moment as civil time reads an instant: to the second. */
const toSecond = (at: string): string => at.replace(/\.\d+Z$/, "Z");

/** How a validity stands at a moment: `in`, `out`, or `undetermined`. */
function standsAt(valid: Validity, at: string): "in" | "out" | "undetermined" {
  const answer = validAt(valid, toSecond(at));
  return answer === "in" || answer === "out" ? answer : "undetermined";
}

/** The relationships of the kinds asked at the node, as the call sees them, each with the order it is read in. */
function relationshipsAt(
  state: OrgState,
  ctx: CallContext,
  node: string,
  kinds: ReadonlySet<string>,
  at: string | null,
): readonly Relationship[] {
  const names = state.kindNames();
  const out: Relationship[] = [];
  const place = (relationship: Omit<Relationship, "undeterminedAt">, valid: Validity) => {
    const stands = at === null ? "in" : standsAt(valid, at);
    if (stands === "out") return;
    out.push({ ...relationship, undeterminedAt: stands === "undetermined" });
  };
  const rows: readonly Row[] = state.rows(
    sql`SELECT * FROM ${LINE} WHERE (from_entity = ${node} OR to_entity = ${node}) ORDER BY id`,
  );
  for (const row of rows) {
    if (isTie(row)) continue;
    const line = lineView(state, ctx, row, "no ties");
    if (line === null || line.withdrawn !== null || !("entity" in line.from)) continue;
    const kind = kindOfLine(names, line);
    if (!kinds.has(kind)) continue;
    const valid = line.valid as unknown as Validity;
    const grounds = {
      basis: { cites: "passage" in line.basis ? [line.basis.passage.document as Id<string>] : [] },
      grade: line.assertion,
      ...(line.ends === null ? {} : { ends: line.ends }),
    };
    place(
      {
        id: line.id as unknown as RelationshipId,
        from: line.from.entity,
        to: line.to.entity,
        kind,
        owner: PACKAGE_NAME,
        valid,
        grounds,
      },
      valid,
    );
  }
  for (const claim of claimsOn(state, ctx, node)) {
    const kind = names.identity.get(claim.kind);
    if (kind === undefined || !kinds.has(kind)) continue;
    const valid = claim.valid as unknown as Validity;
    const cites =
      "corroborated" in claim.basis
        ? [claim.basis.corroborated.a.document, claim.basis.corroborated.b.document]
        : "name" in claim.basis
          ? [claim.basis.name.a.document, claim.basis.name.b.document]
          : [];
    place(
      {
        id: claim.id as unknown as RelationshipId,
        from: claim.a,
        to: claim.b,
        kind,
        owner: PACKAGE_NAME,
        valid,
        grounds: { basis: { cites: [...new Set(cites)] as Id<string>[] }, grade: claim.grade as Grade },
      },
      valid,
    );
  }
  return out.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** The neighbours read: a page of the node's lines and claims of the kinds asked, holding or undetermined at the
 *  moment asked, never a declared tie; the set's size alone where the node is a hub. Lines are presented here for the
 *  one exploration; organisations walks none itself. */
// canon:g7n2jv — Lines are not walked by this dimension; every chain is a preset of the one exploration
// canon:ttfbje — A member's ties are seen by that member and by administrators
export function neighboursOf(
  state: OrgState,
  ctx: CallContext,
  ask: NeighboursAsk,
): Outcome<NeighboursPage, ForeignCode> {
  const names = state.kindNames();
  const all = [...names.lines.values(), ...names.holds.values(), ...names.identity.values()];
  const kinds = new Set<string>(ask.kinds ?? all);
  const items = relationshipsAt(state, ctx, ask.node, kinds, ask.at);
  if (items.length > HUB_BOUND) return accept({ items: [], next: null, hub: { setSize: items.length } });
  const from = ask.after === null ? 0 : Number(ask.after);
  const page = items.slice(from, from + ask.limit);
  const next = from + ask.limit < items.length ? (String(from + ask.limit) as NeighboursCursor) : null;
  return accept({ items: page, next, hub: null });
}
