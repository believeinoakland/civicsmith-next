// The one walk: breadth first from a node through each owner's read, as of a stated moment, within the bounds, each
// relationship into a node at its shortest level found once as the last hop of a path, and the answer ordered by the
// one fact-based order.

import type { AnswerNonconforming } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { PackageName } from "@civicsmith/kernel-store";
import type {
  ArgumentsMalformed,
  DepthOver,
  HubMet,
  KindUnregistered,
  Traverse,
  Truncation,
  WalkAsk,
  Walked,
} from "../contract.ts";
import { DEPTH_DEFAULT, DEPTH_MAX, NODES_MAX } from "./bounds.ts";
import { type KindEntry, TraverseState } from "./handle.ts";
import { accept, refuse } from "./outcome.ts";
import { comparePaths, type Found, pathOf, type Step, stepOf } from "./paths.ts";
import { readNode } from "./read.ts";

export type WalkCode = ArgumentsMalformed | DepthOver | KindUnregistered | AnswerNonconforming | ForeignCode;

/** A walk's fields before they are checked: as `WalkAsk` states them, the kinds and the moment as text. */
export type LooseAsk = {
  readonly from: unknown;
  readonly to: unknown;
  readonly kinds: unknown;
  readonly at: unknown;
  readonly depth: unknown;
  readonly inquiry?: unknown;
};

/** A walk checked: its ends, the kinds walked grouped by owner, whether they are every kind asked, the moment, the depth
 *  and the inquiry it is in. */
type Checked = {
  readonly from: Id<string>;
  readonly to: Id<string> | null;
  readonly byOwner: ReadonlyMap<PackageName, readonly KindEntry[]>;
  readonly everyKind: boolean;
  readonly at: Instant;
  readonly depth: number;
  readonly inquiry: Id<string> | null;
};

const isNode = (value: unknown): value is Id<string> => typeof value === "string" && value.trim() !== "";

/** Checks a walk's fields, in order: their types and the stated moment, then the kinds asked against the registry,
 *  then the depth's range. Outside an inquiry a hunch kind is left out, and one asked by name leaves the look short of
 *  what was asked. */
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
function check(state: TraverseState, ask: LooseAsk): Outcome<Checked, WalkCode, OffendingItems> {
  if (!isNode(ask.from) || !(ask.to === null || isNode(ask.to))) return refuse("arguments_malformed");
  if (ask.kinds !== null && !(Array.isArray(ask.kinds) && ask.kinds.every((kind) => typeof kind === "string")))
    return refuse("arguments_malformed");
  const inquiry = ask.inquiry ?? null;
  if (inquiry !== null && !isNode(inquiry)) return refuse("arguments_malformed");
  if (typeof ask.at !== "string") return refuse("arguments_malformed");
  const at = parseInstant(ask.at);
  if (!at.ok) return refuse("arguments_malformed");
  const depthAsked = ask.depth;
  if (depthAsked !== null && (typeof depthAsked !== "number" || !Number.isSafeInteger(depthAsked)))
    return refuse("arguments_malformed");

  const registered = state.kinds();
  const asked: readonly unknown[] = ask.kinds === null ? [...registered.keys()] : ask.kinds;
  const walked: KindEntry[] = [];
  let everyKind = true;
  for (const name of new Set(asked)) {
    const kind = typeof name === "string" ? registered.get(name) : undefined;
    if (kind === undefined) return refuse("kind_unregistered", { items: [String(name) as Id<string>] });
    if (kind.class !== "hunch" || inquiry !== null) walked.push(kind);
    else if (ask.kinds !== null) everyKind = false;
  }
  const depth = depthAsked === null ? DEPTH_DEFAULT : depthAsked;
  if (depth < 1 || depth > DEPTH_MAX) return refuse("depth_over");

  const byOwner = new Map<PackageName, KindEntry[]>();
  for (const kind of walked) byOwner.set(kind.owner, [...(byOwner.get(kind.owner) ?? []), kind]);
  return accept({ from: ask.from, to: ask.to, byOwner, everyKind, at: at.value, depth, inquiry });
}

/** Walks an ask whose fields are checked here, for `walk` and for the op alike. */
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
// canon:b5a5re — The read writes nothing, asserts nothing, ranks nothing, and logs no one's exploring
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export function walkLoose(
  traverse: Traverse,
  ctx: CallContext,
  ask: LooseAsk,
): Outcome<Walked, WalkCode, OffendingItems> {
  const state = TraverseState.of(traverse);
  const checked = check(state, ask);
  if (!checked.ok) return checked;
  return run(state, ctx, checked.value);
}

export function walk(traverse: Traverse, ctx: CallContext, ask: WalkAsk): Outcome<Walked, WalkCode, OffendingItems> {
  return walkLoose(traverse, ctx, ask);
}

/** The walk itself. Each level's nodes are read in the order they were reached; a node first reached at a level gets
 *  one path for each relationship into it from the level before, each extending its parent's best path, so every path
 *  answered is a shortest one and whole, though of two equal paths through different middle nodes only the better is
 *  carried beyond them. A walk with an end stops at the level that reaches it; one that does not reach it states the
 *  absence only where the look was complete, and otherwise leaves it undetermined. */
// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
// canon:r6qz6p — A statement of absence names the search level it was found at
function run(
  state: TraverseState,
  ctx: CallContext,
  ask: Checked,
): Outcome<Walked, AnswerNonconforming | ForeignCode, OffendingItems> {
  const kinds = state.kinds();
  const level = new Map<string, number>([[ask.from, 0]]);
  const best = new Map<string, readonly Step[]>([[ask.from, []]]);
  const found: Found[] = [];
  const hubs: HubMet[] = [];
  const cut: Truncation["cut"][number][] = [];
  const removed = new Map<string, RemovedNote>();
  let stoppedAtNodes = false;
  let frontier: Id<string>[] = [ask.from];
  let levels = 0;
  const reached = () => ask.to !== null && level.has(ask.to);

  for (let depth = 0; depth < ask.depth && frontier.length > 0 && !stoppedAtNodes && !reached(); depth++) {
    const next: Id<string>[] = [];
    const into = new Map<string, Step[][]>();
    expanding: for (const node of frontier) {
      const read = readNode(state.reader, ctx, node, ask.at, ask.inquiry, ask.byOwner);
      if (!read.ok) return read;
      hubs.push(...read.value.hubs);
      cut.push(...read.value.cut);
      for (const note of read.value.removed)
        if ((removed.get(note.document)?.on ?? "") < note.on) removed.set(note.document, note);
      const parent = best.get(node) ?? [];
      for (const item of read.value.items) {
        const kind = kinds.get(item.kind);
        if (kind === undefined) continue;
        const step = stepOf(item, node, kind);
        const other = step.hop.reaches;
        if (other === node) continue;
        const seenAt = level.get(other);
        if (seenAt !== undefined && seenAt <= depth) continue;
        if (seenAt === undefined) {
          if (level.size >= NODES_MAX) {
            stoppedAtNodes = true;
            break expanding;
          }
          level.set(other, depth + 1);
          next.push(other);
          into.set(other, []);
        }
        into.get(other)?.push([...parent, step]);
      }
    }
    // Each node of the new level takes its best path, and every path into it is found; a level cut short by the node
    // bound still answers the paths it found, each whole, and the truncation says the set is not.
    for (const node of next) {
      const paths = (into.get(node) ?? []).map((steps) => ({ steps, found: pathOf(steps) }));
      paths.sort((a, b) => comparePaths(a.found, b.found));
      best.set(node, paths[0]?.steps ?? []);
      found.push(...paths.map((path) => path.found));
    }
    frontier = next;
    levels = depth + 1;
  }

  const answered = ask.to === null ? found : found.filter((path) => path.path.hops.at(-1)?.reaches === ask.to);
  answered.sort(comparePaths);
  const atDepth =
    levels === ask.depth && !reached()
      ? frontier
          .map((node) => ({ node, found: pathOf(best.get(node) ?? []) }))
          .sort((a, b) => comparePaths(a.found, b.found))
          .map((entry) => entry.node)
      : [];
  const truncated: Truncation | null = stoppedAtNodes
    ? { bound: "nodes", cut }
    : cut.length > 0
      ? { bound: "fanout", cut }
      : null;
  // An absence is stated only for a look that read every kind asked of every node it expanded: a bound, a hub, a walk
  // of no kind or a hunch kind left out leaves the end's absence undetermined, never "not reached".
  const complete = truncated === null && hubs.length === 0 && ask.byOwner.size > 0 && ask.everyKind;
  const hit = ask.to === null ? null : reached() ? true : complete ? false : null;
  return accept({
    paths: answered.map((path) => path.path),
    reached: hit,
    level: ask.to === null || hit === true ? null : "meaning",
    hubs,
    truncated,
    atDepth,
    visited: level.size,
    at: ask.at,
    depth: ask.depth,
    removed: [...removed.values()].sort((a, b) => (a.document < b.document ? -1 : 1)),
  });
}
