// The bodies by which it is told whether a norm binds an office, and what the corrections of offices since a look did to
// that. An office that was corrected and the one read in its place are one body (`substrate/norm-binding`), so a norm
// comes to bind, or ceases to, by a correction of the body that adopted it as by one of the office itself; and no feed
// tells of a correction.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EntityId } from "@civicsmith/substrate-entities";
import { type BodyBound, bodiesBound } from "@civicsmith/substrate-norm-binding";
import type { NormId } from "@civicsmith/substrate-norms";
import { lastOfficeAct, type OfficeReading, officeReadings } from "@civicsmith/substrate-organisations";
import type { State } from "./state.ts";

/** What a look pins of it: the place of the last act on any office by then, and the bodies. */
export type BodiesPin = { readonly act: number; readonly bodies: readonly BodyBound[] };

export function bodiesOf(state: State, ctx: CallContext, norm: string): readonly BodyBound[] {
  const read = bodiesBound(state.given.bindings, ctx, norm as NormId);
  return read.ok ? read.value : [];
}
export const bodiesPinned = (state: State, norm: string): BodiesPin => ({
  act: lastOfficeAct(state.given.organisations),
  bodies: bodiesOf(state, state.given.whole(), norm),
});
/** Whether any office was corrected, or a correction taken back, since an act. */
const isAnySince = (state: State, act: number): boolean => lastOfficeAct(state.given.organisations) !== act;

/** How an office was read at an act, and each reading since. */
function readingsFrom(state: State, office: string, act: number): readonly OfficeReading[] {
  const all = officeReadings(state.given.organisations, office as EntityId);
  return all.slice(all.findLastIndex((one) => one.act <= act));
}
/** Each office read in an office's place since an act. */
export const readSince = (state: State, office: string, act: number): readonly OfficeReading[] =>
  isAnySince(state, act) ? readingsFrom(state, office, act).slice(1) : [];

/** A body that was the office for a part alone of the time since a look, with the acts since by which it was read as
 *  another. */
export type Unsteady = BodyBound & { readonly acts: readonly number[] };
/** Those of a norm, by the bodies pinned and those it has now. One that was read as the office all the while, whatever
 *  either was corrected to, or never, is none of them; and the office itself never is, by its own id. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export function unsteadyBodies(state: State, office: string, norm: string, stood: BodiesPin): readonly Unsteady[] {
  if (!isAnySince(state, stood.act)) return [];
  const ours = readingsFrom(state, office, stood.act);
  const were = new Set(ours.map((one) => one.office));
  const bodies = new Map<string, BodyBound>();
  for (const one of [...stood.bodies, ...bodiesOf(state, state.given.whole(), norm)])
    if (one.binds || !bodies.has(one.body)) bodies.set(one.body, one);
  bodies.delete(office);
  return [...bodies.values()].flatMap((one) => {
    const its = readingsFrom(state, one.body, stood.act);
    const isInStep =
      its.length === ours.length &&
      its.every(({ office: read, act }, n) => read === ours[n]?.office && (n === 0 || act === ours[n]?.act));
    if (isInStep || !its.some(({ office: read }) => were.has(read))) return [];
    return [{ ...one, acts: its.slice(1).map(({ act }) => act) }];
  });
}
