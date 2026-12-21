// Following a provision across addresses: every key and portion it has been held under, found by walking the standing
// renumberings and recodifications at it, both ways, and at every version of each instrument reached, up to a bound
// that the answer states when it is met.
import type { InstrumentKey, PortionPath } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import {
  type Norm,
  type NormId,
  type NormUnknown,
  normOf,
  normsOfKinds,
  type PortionUnknown,
  portionOf,
  type Relation,
  relationsAt,
} from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { type CodesOf, LAW_KINDS, parseAddressesOf } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { pathOrWhole } from "./shapes.ts";
import { LawState } from "./state.ts";

/** The most addresses one read answers: a walk over relations is bounded, and says when it stopped (`gqk82v`). */
// canon:gqk82v — Relations between norms are cited, graded claims, walked only in the one bounded exploration
export const ADDRESSES_MAX = 50;

/** The instrument's key a norm is held under, or `null` where it has none. */
const keyOf = (norm: Norm): InstrumentKey | null => ("key" in norm.instrument ? norm.instrument.key : null);

/** Whether a relation's end at a norm stands for the provision at `path`: an end naming the whole norm, or a
 *  provision asked as the whole norm, stands for any of its portions. */
const stands = (end: PortionPath | null, path: PortionPath | null): boolean =>
  path === null || end === null || end === path;

/** The norms the call may see of law's kinds, by instrument key: each instrument's versions. Read once per walk, and
 *  only when an address reached has a key. */
function versionsByKey(state: LawState, ctx: CallContext): Map<string, NormId[]> {
  const out = new Map<string, NormId[]>();
  let after: NormId | null = null;
  for (;;) {
    const page = normsOfKinds(state.norms, ctx, { kinds: LAW_KINDS, after, limit: 500 });
    if (!page.ok) throw new TypeError(`law: the core refused law's own listing (${page.code})`);
    for (const norm of page.value.items) {
      const key = keyOf(norm);
      if (key === null) continue;
      const held = out.get(key);
      if (held === undefined) out.set(key, [norm.id]);
      else held.push(norm.id);
    }
    if (page.value.next === null) return out;
    after = page.value.next as NormId;
  }
}

/** Every address the provision has been held under, the one asked from first, at most `ADDRESSES_MAX`. The walk keeps a
 *  set of the addresses reached, so it ends on any record, a cycle included; it stops at the bound, and says so where
 *  an address is left unread. */
// canon:psn3md — Recodification is followed across addresses, and a provision answers every key and portion it was held under
// canon:m2e783 — A notice that cited law changed follows the provision across addresses
// canon:gqk82v — Relations between norms are cited, graded claims, walked only in the one bounded exploration
export function addresses(
  law: C.Law,
  ctx: CallContext,
  norm: NormId,
  path: PortionPath | null,
): Outcome<C.Addresses, NormUnknown | PortionUnknown> {
  const state = LawState.of(law);
  const start = normOf(state.norms, ctx, norm);
  if (!start.ok) return start;
  if (path !== null) {
    const portion = portionOf(state.norms, ctx, norm, path);
    if (!portion.ok) return refuse(portion.code);
  }
  const kinds = state.kinds();
  const moves = new Set<string>([kinds.renumbers, kinds.recodifies]);
  let versions: Map<string, NormId[]> | null = null;
  const sameInstrument = (at: Norm): readonly NormId[] => {
    const key = keyOf(at);
    if (key === null) return [at.id];
    versions ??= versionsByKey(state, ctx);
    const all = versions.get(key) ?? [];
    return all.includes(at.id) ? all : [at.id, ...all];
  };
  const placeOf = (at: Norm, where: PortionPath | null) => `${keyOf(at) ?? at.id}\u0000${where ?? ""}`;
  const out: C.Address[] = [{ instrument: keyOf(start.value), path, norm, movedBy: null }];
  const reached = new Set<string>([placeOf(start.value, path)]);
  const queue: { readonly norm: Norm; readonly path: PortionPath | null }[] = [{ norm: start.value, path }];
  for (let next = queue.shift(); next !== undefined; next = queue.shift()) {
    for (const version of sameInstrument(next.norm)) {
      const held = relationsAt(state.norms, ctx, version, "temporal");
      if (!held.ok) continue;
      for (const relation of held.value) {
        if (!moves.has(relation.kind)) continue;
        const ends: Relation["to"][] = [];
        if (relation.from.norm === version && stands(relation.from.path, next.path)) ends.push(relation.to);
        if (relation.to.norm === version && stands(relation.to.path, next.path)) ends.push(relation.from);
        for (const end of ends) {
          const other = normOf(state.norms, ctx, end.norm);
          if (!other.ok) continue;
          const place = placeOf(other.value, end.path);
          // A portion of an address reached as a whole is that address.
          if (reached.has(place) || reached.has(placeOf(other.value, null))) continue;
          if (out.length === ADDRESSES_MAX) return accept({ addresses: out, truncated: true });
          reached.add(place);
          out.push({ instrument: keyOf(other.value), path: end.path, norm: end.norm, movedBy: relation });
          queue.push({ norm: other.value, path: end.path });
        }
      }
    }
  }
  return accept({ addresses: out, truncated: false });
}

export async function addressesOfRun(
  state: LawState,
  ctx: CallContext,
  given: unknown,
): Promise<Outcome<C.Addresses, CodesOf<typeof C.addressesOf>, OffendingItems>> {
  const args = parseAddressesOf(given);
  if (!args.ok) return args;
  const path = pathOrWhole(args.value.path);
  if (path === undefined) return refuse("arguments_malformed");
  const held: object = state;
  return addresses(held as C.Law, ctx, args.value.norm as NormId, path);
}
