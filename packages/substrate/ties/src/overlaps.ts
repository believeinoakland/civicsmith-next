// Overlaps between two people, derived on read through `substrate/traverse` over the kinds registered for them, and
// never stored.
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { entityOf } from "@civicsmith/substrate-entities";
import { type Hop, type HubMet, walk } from "@civicsmith/substrate-traverse";
import type { ArgumentsMalformed, EndUnknown, Overlap } from "../contract.ts";
import type { OverlapsArgs } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import type { TiesState } from "./state.ts";

type Hubbed = { readonly node: Id<string>; readonly kind: RelationshipKindName; readonly setSize: number };

/** The hops one walk of depth 1 took from a node, by the node reached and the kind. */
function hopsFrom(paths: readonly { readonly hops: readonly Hop[] }[]): Map<string, Hop[]> {
  const out = new Map<string, Hop[]>();
  for (const path of paths) {
    const [hop] = path.hops;
    if (hop === undefined || path.hops.length !== 1) continue;
    const key = `${hop.kind}\u0000${hop.reaches}`;
    out.set(key, [...(out.get(key) ?? []), hop]);
  }
  return out;
}

/** Every overlap between two people at a moment: the nodes both reach in one hop of the same kind, each with the two
 *  hops, whether their validities settle the moment, and the size of the shared set (how many others hold a hop of
 *  that kind to the node then); with every hub met named by its measured size and not walked. */
// canon:np6r98 — An overlap is derived on read, as of a date, as a preset of the one exploration, and never stored
// canon:bb7se1 — Every overlap carries the size of its shared set
// canon:n3kccs — A hub is named "too common to walk" by its measured size
// canon:2ywyyn — Overlap
export async function overlapsRun(
  state: TiesState,
  ctx: CallContext,
  args: OverlapsArgs,
): Promise<
  Outcome<
    {
      readonly overlaps: readonly Overlap[];
      readonly hubs: readonly Hubbed[];
      readonly removed: readonly RemovedNote[];
    },
    ArgumentsMalformed | EndUnknown | ForeignCode,
    OffendingItems
  >
> {
  const at = parseInstant(args.at);
  if (!at.ok) return refuse("arguments_malformed");
  const a = entityOf(state.entities, ctx, args.a);
  const b = entityOf(state.entities, ctx, args.b);
  if (!a.ok || !b.ok) return refuse("end_unknown");
  const kinds = [...state.overlapKinds];
  if (kinds.length === 0 || a.value.id === b.value.id) return accept({ overlaps: [], hubs: [], removed: [] });
  const hubs = new Map<string, Hubbed>();
  const noteHubs = (met: readonly HubMet[]) => {
    for (const hub of met)
      hubs.set(`${hub.node}\u0000${hub.kind}`, { node: hub.node, kind: hub.kind, setSize: hub.setSize });
  };
  // What the walks tell of what went, each letter once with the last day.
  // canon:tnxf4b — The removal of cited material is never silent
  const removed = new Map<string, RemovedNote>();
  const noteRemoved = (told: readonly RemovedNote[]) => {
    for (const note of told) if ((removed.get(note.document)?.on ?? "") < note.on) removed.set(note.document, note);
  };
  const oneHop = (from: Id<string>, asked: readonly RelationshipKindName[], moment: Instant) =>
    walk(state.traverse, ctx, { from, to: null, kinds: asked, at: moment, depth: 1 });
  const fromA = oneHop(a.value.id, kinds, at.value);
  if (!fromA.ok) return refuse(fromA.code as ForeignCode);
  const fromB = oneHop(b.value.id, kinds, at.value);
  if (!fromB.ok) return refuse(fromB.code as ForeignCode);
  noteHubs(fromA.value.hubs);
  noteHubs(fromB.value.hubs);
  noteRemoved([...fromA.value.removed, ...fromB.value.removed]);
  const hopsA = hopsFrom(fromA.value.paths);
  const hopsB = hopsFrom(fromB.value.paths);
  const people = new Set<string>([a.value.id, b.value.id]);
  const out: Overlap[] = [];
  for (const [key, mine] of [...hopsA.entries()].sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0))) {
    const theirs = hopsB.get(key);
    const [first] = mine;
    if (theirs === undefined || first === undefined || people.has(first.reaches)) continue;
    const shared = first.reaches;
    const set = oneHop(shared, [first.kind], at.value);
    if (!set.ok) return refuse(set.code as ForeignCode);
    noteHubs(set.value.hubs);
    noteRemoved(set.value.removed);
    const hub = set.value.hubs.find((met) => met.node === shared && met.kind === first.kind);
    const holders = new Set(set.value.paths.map((path) => path.hops[0]?.reaches).filter((node) => node !== undefined));
    // A hub's measure counts the node's relationships of the kind, the two people's own hops among them, so those are
    // taken off to leave the others alone, as the walked set's count leaves out the two people.
    const setSize =
      hub === undefined
        ? [...holders].filter((node) => !people.has(node)).length
        : Math.max(0, hub.setSize - mine.length - theirs.length);
    for (const hopA of mine)
      for (const hopB of theirs)
        out.push({
          shared,
          kind: first.kind,
          hops: [hopA, hopB],
          undetermined: hopA.undetermined || hopB.undetermined,
          setSize,
        });
  }
  return accept({ overlaps: out, hubs: [...hubs.values()], removed: [...removed.values()] });
}
