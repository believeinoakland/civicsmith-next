// What bounds the norms by which another binds an office on the day of an act, and what of that was changed since a look:
// told so closely that nothing counts by which the answer can't have been another for a while. A look pins what stood then,
// since what was withdrawn or ended since is told of by no read; what stands now is read anew beside it.
import { type PortionPath, portionRelation } from "@civicsmith/found-passages";
import type { CallContext } from "@civicsmith/kernel-ops";
import { daysToAsk } from "@civicsmith/substrate-norm-binding";
import {
  inForceTurns,
  knownThroughOf,
  type Norm,
  type NormId,
  normOf,
  type Relation,
  relationsAt,
  versionInForce,
} from "@civicsmith/substrate-norms";
import type { ActDay } from "./forms.ts";
import { datesOfEvents, declared, known, lastOf, type Mark, since, WITHDRAWN } from "./moves.ts";
import { normKey } from "./spelling.ts";
import type { State } from "./state.ts";
import { readAs } from "./values.ts";

type Portion = string | null;
/** What bounds a version, the whole or a portion of it: every event by which it, or a temporal relation that acts on
 *  it, takes effect; and `later`, the later versions of its instrument, any one of which has it in force past the day
 *  its copy is current through; and, at each date that the act is judged at, `known`, the standing records by which it was
 *  known to be in force then, by id alone, since the day one says is its document's and goes with that. What else
 *  bounds it is read of its owner by the norm itself. `asRule`: what was done to any part of the whole bears, as where it
 *  isn't known by which section a law imposes a norm. */
// canon:2fvj3r — Expunging
export type Own = {
  readonly norm: NormId;
  readonly path: Portion;
  readonly asRule: boolean;
  readonly events: readonly string[];
  readonly later: readonly Later[];
  readonly known: readonly (readonly string[])[];
};
type Later = { readonly norm: NormId; readonly events: readonly string[] };
export const ownKey = ({ norm, path, asRule }: Pick<Own, "norm" | "path" | "asRule">): string =>
  `${asRule ? "any part of " : ""}${normKey(norm, path)}`;
/** The dates an act is judged at: both ends of its day, each once. */
const datesOf = (day: ActDay): readonly string[] => (day === "undated" ? [] : [...new Set([day.first, day.last])]);
/** Whether an act is known only to several days, between which too it may turn whether a version was in force. */
const isSeveral = (day: ActDay): boolean => day !== "undated" && day.first !== day.last;
/** The dates it is judged at with those between on which that may turn. They are asked on alone, and never pinned, for a
 *  place in a list that such days make moves with each record. */
function turningDates(
  { given: { norms, whole } }: State,
  { norm, path, asRule }: Pick<Own, "norm" | "path" | "asRule">,
  day: ActDay,
): readonly string[] {
  if (day === "undated" || !isSeveral(day)) return datesOf(day);
  const turns = inForceTurns(norms, whole(), { norm, path: path as PortionPath | null, asRule });
  return daysToAsk(day, turns.ok ? [turns.value] : []);
}
/** The events by which a norm's own period begins and ends. */
function periodEvents(state: State, norm: NormId, ctx: CallContext): readonly string[] {
  const held = normOf(state.given.norms, ctx, norm);
  if (!held.ok) return [];
  const { start, end } = held.value.period;
  return [start, end].flatMap((bound) => (bound.stated && "event" in bound ? [bound.event] : []));
}

/** The events by which a norm was enacted or at which it starts: that one of them was reversed bears on its force. */
export function votesOf(state: State, norm: string, ctx: CallContext): readonly string[] {
  const held = normOf(state.given.norms, ctx, norm as NormId);
  if (!held.ok) return [];
  const { period, basis } = held.value;
  const enactment = basis !== null && "enactment" in basis ? basis.enactment : null;
  return [
    ...(period.start.stated && "event" in period.start ? [period.start.event] : []),
    ...(enactment !== null && "event" in enactment ? [enactment.event] : []),
  ];
}

/** The kinds of norm that are laws, whose sections are numbered apart: "5.1" isn't in "5". */
const LAWS: readonly Norm["kind"][] = ["statute", "regulation", "ordinance"];
/** Whether what is done to a portion of a norm, or, for `null`, to the whole of it, is done to the one at `path` too: to
 *  one that holds it, or lies in it, or of which the numbering doesn't say; and never to one beside it. Of the whole by which
 *  something is judged (`asRule`), what is done to any is. */
// canon:xhmky6 — Portion, of an instrument
export function reaching(
  { given: { norms, whole } }: State,
  norm: string,
  path: Portion,
  asRule = false,
): (other: Portion) => boolean {
  if (path === null) return (other) => asRule || other === null;
  const held = normOf(norms, whole(), norm as NormId);
  const isLaw = held.ok && LAWS.includes(held.value.kind);
  return (other) => other === null || portionRelation(path as PortionPath, other as PortionPath, isLaw) !== "apart";
}
/** The standing temporal relations that act on a version, or on the portion of it. */
export function actingOn(
  state: State,
  norm: NormId,
  path: Portion,
  ctx: CallContext,
  asRule = false,
): readonly Relation[] {
  const relations = relationsAt(state.given.norms, ctx, norm, "temporal");
  const reaches = reaching(state, norm, path, asRule);
  return (relations.ok ? relations.value : []).filter(({ to }) => to.norm === norm && reaches(to.path));
}
/** Both are read by the whole record's sight, for what is so. */
export function ownOf(state: State, norm: NormId, path: Portion, day: ActDay, asRule = false): Own {
  const { norms, whole } = state.given;
  const ctx = whole();
  const starting = actingOn(state, norm, path, ctx, asRule).flatMap(({ effective }) =>
    effective !== null && "event" in effective ? [effective.event] : [],
  );
  const later = new Map<NormId, Later>();
  for (const date of turningDates(state, { norm, path, asRule }, day)) {
    const own = versionInForce(norms, ctx, { norm, date });
    for (const { id } of own.ok ? own.value.laterVersions : [])
      later.set(id, { norm: id, events: periodEvents(state, id, ctx) });
  }
  const records = knownThroughOf(norms, ctx, norm);
  const standing = records.ok ? records.value.filter(({ withdrawn }) => withdrawn === null) : [];
  return {
    norm,
    path,
    asRule,
    events: [...new Set([...periodEvents(state, norm, ctx), ...starting])],
    later: [...later.values()],
    known: datesOf(day).map((date) => standing.filter(({ through }) => through >= date).map(({ id }) => id)),
  };
}
/** What was changed since a look, each change by its place in the feed that tells it. */
type Places = readonly string[];
/** What was changed since a look of what bounds a version: `stood` as the look pinned it, where it did. */
type OwnMoved = (stood: Own | undefined, now: Own) => Places;
/** Reads what was changed since a look, by the day the act has now, and, where it was moved since, by what was pinned of
 *  the day it had then. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export function changesSince(state: State, mark: Mark, day: ActDay, isActMoved: boolean): OwnMoved {
  const { norms, whole } = state.given;
  const [told, dated] = [since(state, "norms", mark), since(state, "dates", mark)];
  const reversed = since(state, "reversals", mark);
  const inNorms = (things: readonly string[]): Places => told.of(new Set(things)).map((at) => `norms ${at}`);
  const inDates = (events: readonly string[]): Places => dated.of(datesOfEvents(events)).map((at) => `dates ${at}`);
  const isWithdrawn = dated.within(WITHDRAWN).length > 0;
  /** That one of these, or a vote by which one of the norms was enacted, was reversed, or that this was withdrawn, or the
   *  event that did it. */
  const inReversals = (events: readonly string[], made: () => readonly NormId[]): Places => {
    if (!reversed.any && !isWithdrawn) return [];
    const votes = made().flatMap((one) => votesOf(state, one, whole()));
    return [
      ...reversed.of(new Set([...events, ...votes])).map((at) => `reversals ${at}`),
      ...(isWithdrawn ? inDates(votes) : []),
    ];
  };

  /** Where it came to be known, or ceased to be, that a version was in force on a date by a member's records. One added
   *  beside another that says so too changes nothing, nor does one of a version whose end is stated. Of an act of several
   *  days each record that reaches it counts by itself, since a day between may have been known by that one alone. */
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
    if (isSeveral(day) || (isActMoved && (stood?.known.length ?? 0) > 1))
      return each
        .filter(({ through }) => isActMoved || through === null || day === "undated" || through >= day.first)
        .flatMap(({ at }) => at.map((place) => `norms ${place}`));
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
  return (stood, now) => {
    const { norm, path, asRule } = now;
    const reaches = reaching(state, norm, path, asRule);
    const ofPortions = told
      .ofPortions(norm)
      .filter(({ thing }) => reaches(readAs<[string, Portion]>(thing)[1]))
      .map(({ position }) => `norms ${position}`);
    return [
      ...new Set([...inNorms([normKey(norm, null)]), ...ofPortions]),
      ...inDates([...(stood?.events ?? []), ...now.events]),
      ...inReversals([...(stood?.events ?? []), ...now.events], () => [
        norm,
        ...actingOn(state, norm, path, whole(), asRule).map(({ from }) => from.norm),
        ...[...(stood?.later ?? []), ...now.later].map((one) => one.norm),
      ]),
      ...knownMoved(stood, norm),
      ...laterMoved(stood?.later ?? [], now.later),
    ];
  };
}
