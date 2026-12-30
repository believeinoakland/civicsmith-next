// Following a provision across addresses: every key and portion it has been held under, found by walking the standing
// renumberings and recodifications at it, both ways, and at every version of each instrument reached, up to a bound
// that the answer states when it is met. A move of a section moves what lies in it, and one of a part of it that part, so
// each address says what of the provision it holds.
import { type InstrumentKey, type PortionPath, portionRelation } from "@civicsmith/found-passages";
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

/** What a place holds against another: `more` than it, and only a part of it (`less`); `null` where it can't be told that
 *  it holds any of it. */
type Holds = { readonly more: boolean; readonly less: boolean } | null;

/** What was moved, against the portion at `path`; `undefined` where nothing of the one is in the other. */
function movedOf(moved: PortionPath | null, path: PortionPath | null): Holds | undefined {
  if (moved === null || path === null) return { more: path !== null, less: path === null && moved !== null };
  const relation = portionRelation(moved, path, true);
  if (relation === "apart") return undefined;
  return relation === "unsettled" ? null : { more: relation === "within", less: relation === "around" };
}

/** What a new place holds of the provision, by what the old one does and what of that was moved: a part of what holds more
 *  than the provision may be another part. */
const heldAfter = (held: Holds, moved: Holds): Holds =>
  held === null || moved === null || (held.more && moved.less)
    ? null
    : { more: held.more || moved.more, less: held.less || moved.less };

const saidOf = (held: Holds): C.Address["holds"] => {
  if (held === null) return "undetermined";
  return held.less ? "part" : held.more ? "more" : "provision";
};

/** One move at a place: the relation, whether it led away from there, at which version it is recorded there, what was moved
 *  of it, and the end at the other. */
type Move = {
  readonly relation: Relation;
  readonly isLeaving: boolean;
  readonly at: NormId;
  readonly moved: PortionPath | null;
  readonly of: Holds;
  readonly end: Relation["to"];
};

/** How the days of two moves stand: below nought where the first is the earlier, nought where they are of one day or one
 *  event, `null` where that can't be told. */
function daysBetween({ effective: a }: Relation, { effective: b }: Relation): number | null {
  if (a === null || b === null) return null;
  if ("event" in a) return "event" in b && a.event === b.event ? 0 : null;
  if ("event" in b) return null;
  return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
}

/** How much farther from what holds a number the one move is than the other, each its own way: of those that led away the
 *  later, of those that led there the earlier; nought and `null` as `daysBetween`. Of two that go two ways, whether the
 *  one that led there came before the other led away. */
const farther = (one: Move, other: Move): number | null =>
  one.isLeaving ? daysBetween(one.relation, other.relation) : daysBetween(other.relation, one.relation);
const isAbove = (n: number | null): boolean => n !== null && n > 0;
const isBelow = (n: number | null): boolean => n !== null && n < 0;

/** Whether one of the other moves may have taken the provision from what this one moved, or brought it there after: one,
 *  the same way, of something narrower that holds the provision, or may, unless this one was the nearer by its day. */
const isDoubtful = (held: Holds, one: Move, all: readonly Move[]): boolean =>
  all.some((other) => {
    if (other.isLeaving !== one.isLeaving || other.moved === one.moved || isBelow(farther(one, other))) return false;
    if (one.of?.less !== false || !(one.of.more || held?.more)) return false;
    if (other.of === null || other.of.less) return other.of === null || held?.more === true;
    return other.moved !== null && (one.moved === null || portionRelation(one.moved, other.moved, true) === "within");
  });

/** Whether of two moves of one number, or of what lies in it, one led away and the other there, but not first: it may have
 *  been two provisions', as where "4" became "5" on the day that "5" became "6". */
const isOfTwo = (one: Move, other: Move): boolean =>
  one.isLeaving !== other.isLeaving && movedOf(one.moved, other.moved) !== undefined && !isAbove(farther(one, other));

const isWhole = (held: Holds | undefined): boolean => held !== undefined && held !== null && !held.less;

/** Whether what one move is said to have moved had been moved by another before, the same way, or may have been: what left
 *  "5" first was the provision, and what left it later something that came to the number since. Two of one day are of a
 *  provision that was split, or put together. Of two at the place asked, the one recorded at the version asked is its
 *  own. */
function isTaken(one: Move, other: Move, asked: NormId | null): boolean {
  if (one.isLeaving !== other.isLeaving || !(isWhole(other.of) || isWhole(movedOf(other.moved, one.moved))))
    return false;
  const far = farther(one, other);
  if (far === 0) return false;
  if (asked !== null && (one.at === asked) !== (other.at === asked)) return other.at === asked;
  return far === null || far > 0;
}

/** Which of the moves at a place may be another provision's than the one followed there. One that a move led there (`by`)
 *  goes on only the same way, in the order of the days: two that came to one place are two. At the place asked, one that
 *  is recorded at another version is of that version's number, which `isOfAsked` says to be the asked one's or not. */
function anothersAmong(
  all: readonly Move[],
  by: Move | null,
  asked: NormId,
  isOfAsked: (one: Move) => boolean,
): ReadonlySet<Move> {
  const isOn = (one: Move): boolean =>
    by === null ? isOfAsked(one) : one.isLeaving === by.isLeaving && isAbove(farther(one, by));
  // Those that may have been the provision's: one of the day that led there, or before it, was not.
  const near = all.filter((one) => isOn(one) || (by !== null && farther(one, by) === null));
  const isAnothers = (one: Move): boolean =>
    !isOn(one) ||
    near.some((other) => other !== one && isTaken(one, other, by === null ? asked : null)) ||
    (by === null && all.some((other) => isOfTwo(one, other) && !(one.at === asked && other.at !== asked)));
  return new Set(all.filter(isAnothers));
}

/** The first day on which a version was in force, where its declaration states one. */
function firstDay({ period: { start } }: Norm): string | null {
  return start.stated && "date" in start && start.date.precision === "day" ? start.date.value : null;
}

/** A place reached: its instrument, its portion, and what it holds of the provision. */
type Place = { readonly norm: Norm; readonly path: PortionPath | null; readonly holds: Holds };

const isOfOne = (a: Norm, b: Norm): boolean => (keyOf(a) ?? a.id) === (keyOf(b) ?? b.id);

/** Whether a place needs no telling beside one reached: it is that very one, or lies in it or around it and says nothing
 *  nearer of the provision. */
function isTold(place: Place, reached: Place): boolean {
  if (!isOfOne(place.norm, reached.norm)) return false;
  const lies = movedOf(reached.path, place.path);
  if (lies === undefined || lies === null) return false;
  if (!lies.more && !lies.less) return true;
  if (reached.holds === null) return false;
  // Around it.
  if (lies.less) return !reached.holds.less && (place.holds === null || place.holds.more);
  if (reached.path === null && !reached.holds.more) return true;
  return place.holds === null || (place.holds.less && !reached.holds.more);
}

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
  /** Every move at a place, at each version of its instrument, but the one that led there. */
  const movesAt = (place: Place, by: Move | null): readonly Move[] =>
    sameInstrument(place.norm).flatMap((version) => {
      const held = relationsAt(state.norms, ctx, version, "temporal");
      return (held.ok ? held.value : []).flatMap((relation) => {
        if (!moves.has(relation.kind) || relation.id === by?.relation.id) return [];
        const sides = [
          { isLeaving: false, here: relation.from, end: relation.to },
          { isLeaving: true, here: relation.to, end: relation.from },
        ];
        return sides.flatMap(({ isLeaving, here, end }) => {
          const of = here.norm === version ? movedOf(here.path, place.path) : undefined;
          return of === undefined ? [] : [{ relation, isLeaving, at: version, moved: here.path, of, end }];
        });
      });
    });
  /** Whether a version came after another in the line of what superseded what. */
  const isAfter = (later: NormId, earlier: NormId): boolean => {
    for (let at: NormId | null = later; at !== null; ) {
      const version = normOf(state.norms, ctx, at);
      at = version.ok ? version.value.supersedes : null;
      if (at === earlier) return true;
    }
    return false;
  };
  /** Whether a move at the place asked is of the number as the version asked holds it: it is recorded there, or that
   *  version was in force before the number was left, or after it was come to; by its first day, else by the versions'
   *  line. A version that holds a number which was left before it has something else under it. */
  const isOfAsked = ({ relation: { effective }, isLeaving, at }: Move): boolean => {
    if (at === norm) return true;
    const from = firstDay(start.value);
    if (from !== null && effective !== null && "date" in effective)
      return isLeaving ? from < effective.date : effective.date <= from;
    return isLeaving ? isAfter(at, norm) : isAfter(norm, at);
  };
  const first: Place = { norm: start.value, path, holds: { more: false, less: false } };
  const out: C.Address[] = [{ instrument: keyOf(start.value), path, norm, movedBy: null, holds: "provision" }];
  const reached: Place[] = [first];
  // What can't be told waits until all is reached that can.
  type Waiting = { readonly place: Place; readonly by: Move };
  const [sure, unsure]: [Waiting[], Waiting[]] = [[], []];
  const lookAt = (place: Place, by: Move | null): void => {
    const all = movesAt(place, by);
    const anothers = anothersAmong(all, by, norm, isOfAsked);
    for (const one of all) {
      const other = normOf(state.norms, ctx, one.end.norm);
      if (!other.ok) continue;
      const isUntold = anothers.has(one) || isDoubtful(place.holds, one, all);
      const holds = isUntold ? null : heldAfter(place.holds, one.of);
      (holds === null ? unsure : sure).push({ place: { norm: other.value, path: one.end.path, holds }, by: one });
    }
  };
  lookAt(first, null);
  for (let next = sure.shift() ?? unsure.shift(); next !== undefined; next = sure.shift() ?? unsure.shift()) {
    const { place, by } = next;
    if (reached.some((one) => isTold(place, one))) continue;
    if (out.length === ADDRESSES_MAX) return accept({ addresses: out, truncated: true });
    reached.push(place);
    const address = { instrument: keyOf(place.norm), path: place.path, norm: place.norm.id };
    out.push({ ...address, movedBy: by.relation, holds: saidOf(place.holds) });
    lookAt(place, by);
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
