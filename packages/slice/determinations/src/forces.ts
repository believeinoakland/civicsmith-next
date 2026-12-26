// What it turns on whether a norm was in force on the day of an act, and what of that was changed since a look: told so
// closely that nothing counts by which the answer can't have been another for a while. A look pins what stood then,
// since what was withdrawn or ended since is told of by no read; what stands now is read anew beside it.
import type { PortionPath } from "@civicsmith/found-passages";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  knownThroughOf,
  type NormId,
  normOf,
  overridesAt,
  type Relation,
  relationsAt,
  versionInForce,
} from "@civicsmith/substrate-norms";
import type { ActDay } from "./forms.ts";
import { declared, known, lastOf, type Mark, since, undone } from "./moves.ts";
import { normKey } from "./spelling.ts";
import type { State } from "./state.ts";

type Portion = string | null;
/** What bounds a version, the whole or a portion of it: every event by which it, or a temporal relation that acts on
 *  it, takes effect; and `later`, the later versions of its instrument, any one of which has it in force past the day
 *  its copy is current through; and, at each date that the act is judged at, `known`, the standing records by which it was
 *  known to be in force then, by id alone, since the day one says is its document's and goes with that. What else
 *  bounds it is read of its owner by the norm itself. */
// canon:2fvj3r — Expunging
export type Own = {
  readonly norm: NormId;
  readonly path: Portion;
  readonly events: readonly string[];
  readonly later: readonly Later[];
  readonly known: readonly (readonly string[])[];
};
type Later = { readonly norm: NormId; readonly events: readonly string[] };
/** What an override turns on: what bounds the overriding portion, and whether that excludes the day; and each thing that
 *  ends the override, a later revision (`norm`) or an event, with whether it has ended it by the day. */
type Overriding = Own & { readonly id: string; readonly isOut: boolean; readonly ends: readonly End[] };
type End = { readonly norm: NormId | null; readonly events: readonly string[]; readonly hasEnded: boolean };
/** All that it turns on whether a version was in force: what bounds it, and what overrides the portion of it. */
export type Force = Own & { readonly overrides: readonly Overriding[] };

/** The dates an act is judged at: both ends of its day, each once. */
const datesOf = (day: ActDay): readonly string[] => (day === "undated" ? [] : [...new Set([day.first, day.last])]);
const isGiven = <T>(one: T | undefined): one is T => one !== undefined;
/** The events by which a norm's own period begins and ends. */
function periodEvents(state: State, norm: NormId, ctx: CallContext): readonly string[] {
  const held = normOf(state.given.norms, ctx, norm);
  if (!held.ok) return [];
  const { start, end } = held.value.period;
  return [start, end].flatMap((bound) => (bound.stated && "event" in bound ? [bound.event] : []));
}

/** The standing temporal relations that act on a version, or on the portion of it. */
export function actingOn(state: State, norm: NormId, path: Portion, ctx: CallContext): readonly Relation[] {
  const relations = relationsAt(state.given.norms, ctx, norm, "temporal");
  return (relations.ok ? relations.value : []).filter(
    ({ to }) => to.norm === norm && (to.path === null || to.path === path),
  );
}
/** Both are read by the whole record's sight, for what is so. */
export function ownOf(state: State, norm: NormId, path: Portion, day: ActDay): Own {
  const { norms, whole } = state.given;
  const ctx = whole();
  const starting = actingOn(state, norm, path, ctx).flatMap(({ effective }) =>
    effective !== null && "event" in effective ? [effective.event] : [],
  );
  const later = new Map<NormId, Later>();
  for (const date of datesOf(day)) {
    const own = versionInForce(norms, ctx, { norm, date });
    for (const { id } of own.ok ? own.value.laterVersions : [])
      later.set(id, { norm: id, events: periodEvents(state, id, ctx) });
  }
  const records = knownThroughOf(norms, ctx, norm);
  const standing = records.ok ? records.value.filter(({ withdrawn }) => withdrawn === null) : [];
  return {
    norm,
    path,
    events: [...new Set([...periodEvents(state, norm, ctx), ...starting])],
    later: [...later.values()],
    known: datesOf(day).map((date) => standing.filter(({ through }) => through >= date).map(({ id }) => id)),
  };
}
export function forceOf(state: State, norm: NormId, path: Portion, day: ActDay): Force {
  const { norms, whole } = state.given;
  const ctx = whole();
  const overrides = new Map<string, Overriding>();
  for (const date of path === null ? [] : datesOf(day)) {
    const held = overridesAt(norms, ctx, { norm, path: path as PortionPath, date });
    for (const { override, own, ends } of held.ok ? held.value : []) {
      const { id, by } = override;
      const before = overrides.get(id);
      const isOut = own === "not_in_force" && (before?.isOut ?? true);
      const ended = ends.map(({ by: end, ended: has }): End => {
        const hasEnded = has === "yes" && (before?.ends.every((one) => !isEnd(one, end) || one.hasEnded) ?? true);
        return "event" in override.until
          ? { norm: null, events: [end], hasEnded }
          : { norm: end as NormId, events: periodEvents(state, end as NormId, ctx), hasEnded };
      });
      overrides.set(id, { ...ownOf(state, by.norm, by.path, day), id, isOut, ends: ended });
    }
  }
  return { ...ownOf(state, norm, path, day), overrides: [...overrides.values()] };
}
const isEnd = (one: End, end: string): boolean => one.norm === end || (one.norm === null && one.events.includes(end));

/** What was changed since a look, each change by its place in the feed that tells it. */
type Places = readonly string[];
/** What was changed since a look of what bounds a version: `stood` as the look pinned it, where it did; and whether it
 *  counts too that the version was known to be in force, which by itself never says that one was not. */
type OwnMoved = (stood: Own | undefined, now: Own, isKnownAsked: boolean) => Places;
/** The same of a version with what overrides it; and `mayFail`, whether it may have been out of force, or overridden,
 *  for a while since. */
type ForceMoved = (stood: Force | undefined, now: Force, isKnownAsked: boolean) => ForceChanged;
type ForceChanged = { readonly places: Places; readonly mayFail: boolean };

/** Reads what was changed since a look, by the day the act has now, and, where it was moved since, by what was pinned of
 *  the day it had then. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
export function changesSince(
  state: State,
  mark: Mark,
  day: ActDay,
  isActMoved: boolean,
): { readonly own: OwnMoved; readonly force: ForceMoved } {
  const { norms, whole } = state.given;
  const [told, dated] = [since(state, "norms", mark), since(state, "dates", mark)];
  const inNorms = (things: readonly string[]): Places => told.of(new Set(things)).map((at) => `norms ${at}`);
  const inDates = (events: readonly string[]): Places => dated.of(new Set(events)).map((at) => `dates ${at}`);

  /** Where it came to be known, or ceased to be, that a version was in force on a date by a member's records. One added
   *  beside another that says so too changes nothing, nor does one of a version whose end is stated. */
  const knownMoved = (stood: Own | undefined, norm: NormId): Places => {
    const held = normOf(norms, whole(), norm);
    const records = knownThroughOf(norms, whole(), norm);
    if (!held.ok || held.value.period.end.stated || !records.ok) return [];
    const isRead = new Set<string>(records.value.map(({ id }) => id));
    // No read gives a record any more whose document is gone.
    const gone = [...new Set(told.within(known(norm)).map(({ thing }) => lastOf(thing)))]
      .filter((id) => !isRead.has(id))
      .map((id) => ({ id, through: null, isWithdrawn: true }));
    const each = [
      ...records.value.map((one) => ({ id: one.id, through: one.through, isWithdrawn: one.withdrawn !== null })),
      ...gone,
    ].map((one) => {
      const at = told.of(new Set([one.id]));
      // One that stood at the look was told of since by its withdrawal alone, and one made since by its making first.
      return { ...one, at, isOld: at.length === (one.isWithdrawn ? 1 : 0) };
    });
    type Known = (typeof each)[number];
    /** Whether a record had it known at a date, `null` where nothing tells any more: so of one made since a look, of a day
     *  that the act has no more; and of one that came and went with its document. */
    type Says = (one: Known) => boolean | null;
    const pinned =
      (n: number): Says =>
      ({ id, isOld }) =>
        !isOld || stood === undefined ? null : (stood.known[n]?.includes(id) ?? false);
    const now = datesOf(day).map(
      (date, n): Says =>
        (one) =>
          one.through !== null ? one.through >= date : isActMoved ? null : pinned(n)(one),
    );
    const then = isActMoved ? (stood?.known ?? [null]).map((_, n) => pinned(n)) : [];
    /** The changes by which none had it known before or after, among some of them. */
    const turning = (among: readonly Known[]): Places => {
      const steps = among.flatMap(({ at, isWithdrawn }) =>
        at.map((place, n) => ({ place, by: isWithdrawn && n === at.length - 1 ? -1 : 1 })),
      );
      let standing = among.filter(({ isOld }) => isOld).length;
      const turned: string[] = [];
      for (const { place, by } of steps.sort((one, other) => one.place - other.place)) {
        if (standing === 0 || standing + by === 0) turned.push(`norms ${place}`);
        standing += by;
      }
      return turned;
    };
    return [...now, ...then].flatMap((says) => {
      const saying = each.filter((one) => says(one) === true);
      // What may have said so counts as it would by itself, and hides nothing that turned without it.
      const maybe = each.filter((one) => says(one) === null);
      return [saying, ...maybe.map((one) => [...saying, one])].flatMap(turning);
    });
  };
  const laterMoved = (stood: readonly Later[], now: readonly Later[]): Places => {
    const each = [...stood, ...now].map(({ norm, events }) => [...inNorms([declared(norm)]), ...inDates(events)]);
    return each.some((places) => places.length === 0) ? [] : each.flat();
  };
  const own: OwnMoved = (stood, now, isKnownAsked) => {
    const { norm, path } = now;
    return [
      ...inNorms([normKey(norm, null), normKey(norm, path)]),
      ...inDates([...(stood?.events ?? []), ...now.events]),
      ...(isKnownAsked ? [...knownMoved(stood, norm), ...laterMoved(stood?.later ?? [], now.later)] : []),
    ];
  };

  /** Whether something kept an override from displacing the portion all the while: it was over at the look, or what it
   *  is by was out of force, and nothing was changed since that could undo that. Where the act was on another day at the
   *  look, or the override is newer, that is told only by what was changed in no way at all. */
  const isIdle = (stood: Overriding | undefined, now: Overriding | undefined): boolean => {
    const isAsPinned = stood !== undefined && !isActMoved;
    const one = isAsPinned ? stood : (now ?? stood);
    if (one === undefined) return true;
    if (inDates(one.events).length > 0) return one.ends.some((end) => end.norm === null && isOverStill(end));
    const keys = [normKey(one.norm, null), normKey(one.norm, one.path)];
    const isOutStill = one.isOut && inNorms(isAsPinned ? keys.map(undone) : keys).length === 0;
    return isOutStill || one.ends.some(isOverStill);
  };
  const isOverStill = (end: End): boolean => end.hasEnded && endMoved(end).length === 0;
  const endMoved = ({ norm, events }: End): Places => [
    ...(norm === null ? [] : inNorms([declared(norm)])),
    ...inDates(events),
  ];
  const force: ForceMoved = (stood, now, isKnownAsked) => {
    const ids = new Set([...(stood?.overrides ?? []), ...now.overrides].map(({ id }) => id));
    const displacing = [...ids]
      .map((id) => [stood, now].map((at) => at?.overrides.find((one) => one.id === id)))
      .filter(([before, after]) => !isIdle(before, after));
    const bounds = own(stood, now, isKnownAsked);
    return {
      places: [
        ...bounds,
        ...displacing.flatMap(([before, after]) => {
          const read = after ?? before;
          const ends = [before, after].filter(isGiven).flatMap((one) => one.ends);
          return read === undefined ? [] : [...own(before, read, true), ...ends.flatMap(endMoved)];
        }),
      ],
      mayFail: bounds.length > 0 || displacing.length > 0,
    };
  };
  return { own, force };
}
