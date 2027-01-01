// The bodies by which it is told whether a norm binds an office, and what the corrections of offices since a look did to
// that. An office that was corrected and the one read in its place are one body (`substrate/norm-binding`), so a norm
// comes to bind, or ceases to, by a correction of the body that adopted it as by one of the office itself; and no feed
// tells of a correction.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EntityId } from "@civicsmith/substrate-entities";
import { type BodyBound, bodiesBound, outsideAll } from "@civicsmith/substrate-norm-binding";
import type { NormId, NormKind } from "@civicsmith/substrate-norms";
import { lastOfficeAct, type OfficeReading, officeReadings } from "@civicsmith/substrate-organisations";
import type { Eyes } from "./eyes.ts";
import { isOffice, officeNow } from "./spelling.ts";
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
export const isAnySince = (state: State, act: number): boolean => lastOfficeAct(state.given.organisations) !== act;

/** How an office was read at an act, and each reading since. */
function readingsFrom(state: State, office: string, act: number): readonly OfficeReading[] {
  const all = officeReadings(state.given.organisations, office as EntityId);
  return all.slice(all.findLastIndex((one) => one.act <= act));
}
/** Each office read in an office's place since an act. */
export const readSince = (state: State, office: string, act: number): readonly OfficeReading[] =>
  isAnySince(state, act) ? readingsFrom(state, office, act).slice(1) : [];

/** The acts since a look by which two offices came to be read as one, or ceased to, by the readings of each. */
function turnsBetween(ours: readonly OfficeReading[], its: readonly OfficeReading[], since: number): readonly number[] {
  const isOne = (act: number): boolean => {
    const [us, it] = [ours, its].map((all) => all.findLast((read) => read.act <= act)?.office);
    return us === it;
  };
  const acts = [...new Set([...ours, ...its].map(({ act }) => act).filter((act) => act > since))].sort((a, b) => a - b);
  return acts.filter((act, n) => isOne(act) !== isOne(acts[n - 1] ?? since));
}

/** A body that was the office for a part alone of the time since a look, with each act on the body itself by which it came
 *  to be read as the office, or ceased to. */
export type Unsteady = BodyBound & { readonly acts: readonly number[] };
/** Those of a norm, by the bodies pinned and those it has now. One that was read as the office all the while, whatever
 *  either was corrected to, or never, is none of them; and the office itself never is, by its own id. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export function unsteadyBodies(state: State, office: string, norm: string, stood: BodiesPin): readonly Unsteady[] {
  if (!isAnySince(state, stood.act)) return [];
  const ours = readingsFrom(state, office, stood.act);
  const oursAt = new Set(ours.slice(1).map(({ act }) => act));
  const bodies = new Map<string, BodyBound>();
  for (const one of [...stood.bodies, ...bodiesOf(state, state.given.whole(), norm)])
    if (one.binds || !bodies.has(one.body)) bodies.set(one.body, one);
  bodies.delete(office);
  return [...bodies.values()].flatMap((one) => {
    const turns = turnsBetween(ours, readingsFrom(state, one.body, stood.act), stood.act);
    return turns.length === 0 ? [] : [{ ...one, acts: turns.filter((act) => !oursAt.has(act)) }];
  });
}

/** A body by which a norm holds for the parts of it; one that the office was part of at a look, or, by the `fact` named, all
 *  of whose norms the office or such a one is outside of; and each act since by which the two came to be read as one body,
 *  or ceased to: neither the line nor the fact is another for it, so no other change tells. */
export type Turned = {
  readonly body: string;
  readonly with: string;
  readonly fact: string | null;
  readonly acts: readonly number[];
};
/** A body that issued a norm of a kind or adopted it, and whether it holds for the parts of that body by it: a standard
 *  that it only issued doesn't, and bears on an office that is outside all of that body alone. */
export type Holder = { readonly body: string; readonly kind: NormKind; readonly forParts: boolean };
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export function turnedSince(
  { state, ctx }: Pick<Eyes, "state" | "ctx">,
  office: string,
  above: ReadonlySet<string>,
  holders: () => readonly Holder[],
  act: number,
): readonly Turned[] {
  if (!isAnySince(state, act)) return [];
  const isOurs = isOffice(state, office);
  const up = new Set([...above].map((one) => officeNow(state, one) as string));
  const outside = outsideAll(state.given.bindings, ctx).filter(
    ({ body }) => isOurs(body) || up.has(officeNow(state, body)),
  );
  const compared = [
    ...[...above].map((body) => ({ with: body, fact: null, kinds: null })),
    ...outside.map(({ allOf, fact, kinds }) => ({ with: allOf as string, fact: fact as string, kinds })),
  ];
  if (compared.length === 0) return [];
  return holders().flatMap(({ body, kind, forParts }) => {
    const its = readingsFrom(state, body, act);
    return compared.flatMap(({ kinds, ...one }) => {
      if (one.with === body || kinds?.includes(kind) === false || (one.fact === null && !forParts)) return [];
      const acts = turnsBetween(readingsFrom(state, one.with, act), its, act);
      return acts.length === 0 ? [] : [{ body, ...one, acts }];
    });
  });
}
