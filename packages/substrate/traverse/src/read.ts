// One node's neighbours across the owners of the kinds walked: each owner read page by page to the end of the node's
// set, a hub named by its set size, and a kind's set past the fan-out bound left unwalked and named.
import {
  type AnswerNonconforming,
  type DimensionsReader,
  NEIGHBOURS_PAGE_MAX,
  type NeighboursCursor,
  neighbours,
  type Relationship,
  relationshipsRemoved,
} from "@civicsmith/kernel-dimension";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { PackageName } from "@civicsmith/kernel-store";
import type { HubMet } from "../contract.ts";
import { FANOUT_MAX } from "./bounds.ts";
import type { KindEntry } from "./handle.ts";
import { accept, refuse } from "./outcome.ts";

/** What one node's reading met: the relationships to walk, the hubs, the kinds cut by the fan-out bound, and what the
 *  call is told went of its relationships. */
export type NodeRead = {
  readonly items: readonly Relationship[];
  readonly hubs: readonly HubMet[];
  readonly cut: readonly { readonly node: Id<string>; readonly kind: KindEntry["name"] }[];
  readonly removed: readonly RemovedNote[];
};

type Pages = { readonly hub: number } | { readonly items: readonly Relationship[] };

/** The registry's code for an answer that breaks the read's promise, which traverse's contract also lists for an
 *  owner's pages that together break it. */
const NONCONFORMING: AnswerNonconforming = "answer_nonconforming";

/** A refusal of the registry or of an owner, carried as a foreign code: traverse cannot name those contracts' codes. */
const carried = (code: string): Outcome<never, ForeignCode> => refuse(code as ForeignCode);

/** Every page of one owner's neighbours of a node for the kinds asked: its hub's set size, or its items. The owner
 *  answers a hub for any set past its kind's bound, so the items together never pass the sum of the bounds asked;
 *  pages that do, that repeat a position or that give one relationship twice break the read's promise, and are refused
 *  whole as the registry refuses one page. */
function pages(
  reader: DimensionsReader,
  ctx: CallContext,
  owner: PackageName,
  node: Id<string>,
  at: Instant,
  inquiry: Id<string> | null,
  kinds: readonly KindEntry[],
): Outcome<Pages, AnswerNonconforming | ForeignCode> {
  const most = kinds.reduce((sum, kind) => sum + kind.hubBound, 0);
  const names = kinds.map((kind) => kind.name);
  const items: Relationship[] = [];
  const seen = new Set<string>();
  const positions = new Set<string>();
  let after: NeighboursCursor | null = null;
  for (;;) {
    const page = neighbours(reader, ctx, owner, {
      node,
      kinds: names,
      at,
      after,
      limit: NEIGHBOURS_PAGE_MAX,
      inquiry,
    });
    if (!page.ok) return carried(page.code);
    if (page.value.hub !== null)
      return after === null ? accept({ hub: page.value.hub.setSize }) : refuse(NONCONFORMING);
    for (const item of page.value.items) {
      if (seen.has(item.id)) return refuse(NONCONFORMING);
      seen.add(item.id);
      items.push(item);
    }
    if (items.length > most) return refuse(NONCONFORMING);
    const next = page.value.next;
    if (next === null) return accept({ items });
    if (positions.has(next)) return refuse(NONCONFORMING);
    positions.add(next);
    after = next;
  }
}

/** Reads one node through every owner of the kinds walked, in the order given, in the inquiry the walk is in. A hub answer names no kind, so when it
 *  answers several kinds asked together, each is asked again alone: only a kind that is a hub alone is named and left
 *  unexpanded, and its other kinds are walked. */
// canon:n3kccs — A hub is named "too common to walk" by its measured size
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
export function readNode(
  reader: DimensionsReader,
  ctx: CallContext,
  node: Id<string>,
  at: Instant,
  inquiry: Id<string> | null,
  byOwner: ReadonlyMap<PackageName, readonly KindEntry[]>,
): Outcome<NodeRead, AnswerNonconforming | ForeignCode> {
  const items: Relationship[] = [];
  const hubs: HubMet[] = [];
  const cut: { node: Id<string>; kind: KindEntry["name"] }[] = [];
  const removed: RemovedNote[] = [];
  for (const [owner, kinds] of byOwner) {
    const together = pages(reader, ctx, owner, node, at, inquiry, kinds);
    if (!together.ok) return together;
    let read: Relationship[] = [];
    if ("items" in together.value) read = [...together.value.items];
    else if (kinds.length === 1 && kinds[0] !== undefined) {
      hubs.push({ node, owner, kind: kinds[0].name, setSize: together.value.hub });
    } else {
      for (const kind of kinds) {
        const alone = pages(reader, ctx, owner, node, at, inquiry, [kind]);
        if (!alone.ok) return alone;
        if ("hub" in alone.value) hubs.push({ node, owner, kind: kind.name, setSize: alone.value.hub });
        else read.push(...alone.value.items);
      }
    }
    // Where every kind asked is a hub nothing is listed, so nothing is missing from what is.
    // canon:tnxf4b — The removal of cited material is never silent
    if (hubs.filter((hub) => hub.owner === owner).length < kinds.length)
      removed.push(
        ...relationshipsRemoved(reader, ctx, owner, { node, kinds: kinds.map(({ name }) => name), inquiry }),
      );
    // A kind's set past the fan-out bound is not walked at all, so no part of it passes for the whole.
    for (const kind of kinds) {
      const ofKind = read.filter((item) => item.kind === kind.name);
      if (ofKind.length > FANOUT_MAX) {
        cut.push({ node, kind: kind.name });
        read = read.filter((item) => item.kind !== kind.name);
      }
    }
    items.push(...read);
  }
  return accept({ items, hubs, cut, removed });
}
