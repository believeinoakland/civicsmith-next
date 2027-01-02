// What was in force on a date: each version read against its stated period, the events that bound it, the adopted
// temporal relations that end it or move it to another place, the captures its start rests on, a member's known-
// through record, a codifier's current-through date, whether the vote that enacted it was taken back and the overrides of
// a portion; and an instrument's versions read together, two that both cover the date answered undetermined, naming
// both. Writes nothing. Dates are compared as local days, each bound in its own zone; an imprecise bound is read as its
// band of days and never guessed.
import type { DateTime } from "@civicsmith/found-civil-time";
import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { AsJson } from "@civicsmith/substrate-entities";
import type { EventId } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { parseInForceAt } from "./declare.ts";
import { factSeen, knownFrom } from "./facts.ts";
import {
  type BoundHeld,
  basisSeen,
  boundSeen,
  copySeen,
  knownSeen,
  normFrom,
  type PeriodHeld,
  periodSeen,
  portionRow,
  portionSeen,
  successorOf,
  withdrawnAt,
} from "./norms.ts";
import { accept, refuse } from "./outcome.ts";
import { type Asked, alike, isLeftOut, reaching, reachOf, WHOLE } from "./portions.ts";
import { overrideFrom, relationSeen } from "./relations.ts";
import { type Bearing, withRemoved } from "./removed.ts";
import { retrievalsBetween } from "./retrieval.ts";
import { addDays, calendarDate, canonical, dayBand, json, text, textOrNull } from "./shapes.ts";
import { type Asker, madeAt, NO_SIGHT, NormsState } from "./state.ts";
import { KNOWN, NORM, OVERRIDE, RELATION, WITHDRAWAL } from "./tables.ts";
import {
  enactmentTakenBack,
  endTakenBack,
  ofEvents,
  signOn,
  statedEndTakenBack,
  type Taking,
  undoneAmong,
  withUndone,
} from "./taken-back.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** The days a bound or an event may fall on, both included, each `null` where the band is open there. */
type Days = { readonly earliest: string | null; readonly latest: string | null };

/** A bound read as days: its band, not stated, or an event with no date the call may read, `null` for one that was lost to
 *  it (`isLost`). */
type Read = { readonly days: Days } | { readonly unstated: true } | { readonly undated: EventId | null };

/** The days an event's when covers, or `null` where it has none the call may read. */
function eventDays(state: NormsState, ctx: Asker, event: string): Days | null {
  const when = state.whenOf(ctx, event);
  return when === null ? null : dayBand(when);
}

/** A version's start or its end as the call may read it. An event that counts for nothing for whoever asks has no day, and
 *  what only such a document states isn't stated. */
function readBound(state: NormsState, ctx: Asker, row: Row, name: "start" | "end", asked: Asked): Read {
  const bound: BoundHeld = boundSeen(state, ctx, json<PeriodHeld>(row.period)[name], madeAt(row));
  if ("withdrawn" in bound) return { undated: null };
  if (!bound.stated || ("cites" in bound && isLeftOut(asked, bound.cites.document))) return { unstated: true };
  if ("event" in bound) {
    const days = isLeftOut(asked, bound.event) ? null : eventDays(state, ctx, bound.event);
    return days === null ? { undated: bound.event } : { days };
  }
  return { days: dayBand(bound.date as AsJson<DateTime>) };
}

/** The one day that a start is stated to be, `null` for none, or for one known only to a band. */
const firstDay = (start: Read): string | null =>
  "days" in start && start.days.earliest === start.days.latest ? start.days.latest : null;

const decided = (
  answer: C.InForceAnswer["answer"],
  reason: C.InForceReason,
  version: string | null,
): C.InForceAnswer => ({ answer, reason, version: version as C.NormId | null });

/** That an event behind a version has no date the call may read; of one that was lost to it, that the version doesn't
 *  decide, and no more: by "not stated" a policy is read as one that stands still. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const byUndated = (state: NormsState, ctx: CallContext, row: Row, event: EventId | null): C.InForceAnswer =>
  decided(
    "undetermined",
    event === null ? { noVersionDecides: [text(row.id) as C.NormId] } : { eventUndated: state.knownAs(ctx, event) },
    null,
  );

/** Whether the fact stands. */
const notWithdrawn = (state: NormsState, id: unknown) =>
  state.rows(sql`SELECT fact FROM ${WITHDRAWAL} WHERE fact = ${text(id)}`).length === 0;

/** A temporal relation's end of a version: the band of last days it may leave the version in force (`first` the
 *  earliest, `last` the latest, `null` where the band is open), or the event with no date it rests on. One that `moves` it
 *  ends nothing: the version goes on at another place, and from then on it can't be told here whether it stands. `at` is
 *  the portion that it acts on, `null` for the whole; `by`, the norm that does it; `event`, the one it goes by, if any; and
 *  `repeals`, whether it repeals. */
type RelationEnd =
  | {
      readonly id: string;
      readonly by: string;
      readonly event: EventId | null;
      readonly at: string | null;
      readonly moves: boolean;
      readonly repeals: boolean;
      readonly first: string | null;
      readonly last: string | null;
    }
  | { readonly id: string; readonly by: string; readonly moves: boolean; readonly undated: EventId | null };

/** Whether a relation is of a kind that moves a law to another place and ends nothing. */
function isMove(state: NormsState, row: Row): boolean {
  const role = state.kindInfo.get(text(row.kind) as RelationshipKindName)?.role;
  return role === "renumbers" || role === "recodifies";
}

const dayBefore = (day: string | null): string | null => (day === null ? null : addDays(day, -1));

/** The adopted temporal relations acting on the version, or on what is asked of it, that the call may see, by
 *  `relationSeen`: each with the band of last days it leaves the version in force, read from its effective date or
 *  from its event's band of days, or the event with no date it rests on. Those of `ends` act on all that is asked; those of
 *  `doubts` on a part of it, or on something that it may be part of, or amend a portion that holds it, by which it isn't
 *  known whether it reads as it did. */
// canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
// canon:8ghvb1 — Undetermined is a first-class answer
function relationEnds(
  state: NormsState,
  ctx: Asker,
  norm: Row,
  asked: Asked,
): { readonly ends: readonly RelationEnd[]; readonly doubts: readonly RelationEnd[] } {
  const rows = state.rows(
    sql`SELECT * FROM ${RELATION} WHERE to_norm = ${text(norm.id)} AND set_name = 'temporal' ORDER BY coalesce(place, write_order)`,
  );
  const [ends, doubts]: [RelationEnd[], RelationEnd[]] = [[], []];
  for (const { row, reach } of reaching(norm, rows, "to_path", asked)) {
    if (!notWithdrawn(state, row.id) || !relationSeen(state, ctx, row) || isLeftOut(asked, text(row.id))) continue;
    const role = state.kindInfo.get(text(row.kind) as RelationshipKindName)?.role;
    const out = reach === "all" || (reach === "within" && role !== "amends") ? ends : doubts;
    const [id, by, at] = [text(row.id), text(row.from_norm), textOrNull(row.to_path)];
    const effective = row.effective === null ? null : json<{ date?: string; event?: EventId }>(row.effective);
    const did = { id, by, at, event: effective?.event ?? null, moves: isMove(state, row), repeals: role === "repeals" };
    if (effective?.date !== undefined) {
      const last = addDays(effective.date, -1);
      out.push({ ...did, first: last, last });
    } else if (effective?.event !== undefined) {
      if (!state.seesEvent(ctx, effective.event, madeAt(row))) {
        out.push({ id, by, moves: did.moves, undated: null });
        continue;
      }
      const days = isLeftOut(asked, effective.event) ? null : eventDays(state, ctx, effective.event);
      if (days === null || (days.earliest === null && days.latest === null))
        out.push({ id, by, moves: did.moves, undated: effective.event });
      else out.push({ ...did, first: dayBefore(days.earliest), last: dayBefore(days.latest) });
    }
  }
  return { ends, doubts };
}

/** Whether the date is past the earliest day on which a relation may leave the version as it was. */
const isPast = (one: RelationEnd, date: string): boolean => "first" in one && (one.first === null || date > one.first);

/** What ends a version, or a portion of it: its period's end as read, the relations that end it, and over both the band
 *  of last days they may leave it in force (`first` the earliest, `last` the latest, `null` where none is known), whether
 *  one of them is a band with no earliest day, so that it may have ended on any day before (`open`), and the relation
 *  that gives the latest, `null` where the period's end does; and `repealed` and `stops`, the last day that a repeal
 *  leaves it, and that its stated end does, each `null` where none does for certain. A move gives a first day and never a last; nor does an end
 *  that may come with a move, of a part of it too, since a law that is recodified is repealed where it stood on the day it
 *  goes on elsewhere. Nor does the end of a section from which what is asked, or a portion that holds it, may have been
 *  moved by then: it had left. Nor, from the day on which that may have been, does an end that a later vote took back:
 *  `undone` is that vote, of an end that was past. What only leaves a doubt (`relationEnds`) stands apart, or the days before it would read as though
 *  an end were known. */
type Ending = {
  readonly stated: Read;
  readonly relations: readonly RelationEnd[];
  readonly doubts: readonly RelationEnd[];
  readonly first: string | null;
  readonly last: string | null;
  readonly open: boolean;
  readonly boundBy: string | null;
  readonly repealed: string | null;
  readonly stops: string | null;
  readonly undone: EventId | null;
};

/** What ends the version, or what is asked of it, as a day has it (`null` for none, by which no end is taken back): the one
 *  place it is worked out, for a call or with no sight, which reads nothing of what took an end back. */
// canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
// canon:8ghvb1 — Undetermined is a first-class answer
function endingOf(state: NormsState, ctx: Asker, row: Row, asked: Asked, date: string | null): Ending {
  const end = boundSeen(state, ctx, json<PeriodHeld>(row.period).end, madeAt(row));
  const stated = readBound(state, ctx, row, "end", asked);
  let undone: EventId | null = null;
  /** Whether an end that was past by the day had been taken back by then, or may have been. */
  const isUndone = (last: string | null, of: Parameters<typeof endTakenBack>[3]): boolean => {
    if (date === null || ctx === NO_SIGHT || last === null || date <= last) return false;
    const by = signOn(endTakenBack(state, ctx, row, of, asked), asked, date);
    undone ??= by?.event ?? null;
    return by !== null;
  };
  const { ends: relations, doubts } = relationEnds(state, ctx, row, asked);
  /** Whether an end, by the band of its last days, may be that of a move. */
  const isOfMove = (from: string | null, to: string | null): boolean =>
    [...relations, ...doubts].some(
      (one) =>
        "first" in one &&
        one.moves &&
        (from === null || one.last === null || from <= one.last) &&
        (to === null || one.first === null || one.first <= to),
    );
  /** Whether a portion of the section that this ends, by which what is asked goes, may have left it by then. */
  const hasLeft = (one: Extract<RelationEnd, { readonly first: unknown }>): boolean =>
    relations.some(
      (move) =>
        "first" in move &&
        move.moves &&
        move.at !== null &&
        reachOf(row, one.at, { path: move.at as PortionPath }) === "within" &&
        (move.first === null || one.last === null || move.first <= one.last),
    );
  // A source may give as its last day the very day of the move.
  const isMoved = "days" in stated && isOfMove(dayBefore(stated.days.earliest), stated.days.latest);
  const given = "days" in stated && !isMoved ? stated.days.latest : null;
  const stops = isUndone(given, { event: end.stated && "event" in end ? end.event : null, by: null }) ? null : given;
  let last: string | null = stops;
  let repealed: string | null = null;
  let first: string | null = "days" in stated ? stated.days.earliest : null;
  let open = "days" in stated && first === null;
  let boundBy: string | null = null;
  for (const one of relations)
    if ("first" in one) {
      if (one.last !== null && !isOfMove(one.first, one.last) && !hasLeft(one) && !isUndone(one.last, one)) {
        if (one.repeals && (repealed === null || one.last < repealed)) repealed = one.last;
        if (last === null || one.last < last) {
          last = one.last;
          boundBy = one.id;
        }
      }
      if (one.first === null) open = true;
      else if (first === null || one.first < first) first = one.first;
    }
  return { stated, relations, doubts, first, last, open, boundBy, repealed, stops, undone };
}

/** Whether the latest day on which what ends a version may leave it in force is before the date. */
const isOver = ({ last }: Ending, date: string): boolean => last !== null && date > last;

/** That it isn't known of a portion that was withdrawn, or what rests on its number would read as settled by words that
 *  nobody stands by. */
// canon:8ghvb1 — Undetermined is a first-class answer
const byWithdrawn = (path: PortionPath): C.InForceAnswer => decided("undetermined", { provisionWithdrawn: path }, null);

export const endOn: typeof C.endOn = (norms, ctx, { norm, path, date, asRule = false, uncounted }) => {
  const state = NormsState.of(norms).serve();
  if (!calendarDate(date)) return refuse("date_malformed");
  const row = state.normRow(ctx, norm);
  if (row === null) return refuse("norm_unknown");
  const withdrawn = withdrawnAt(state, ctx, row, path);
  const of = withdrawn === null ? { path, asRule } : WHOLE;
  const ending = endingOf(state, ctx, row, { ...of, uncounted }, date);
  if (isOver(ending, date))
    return accept(decided("not_in_force", { excludedBy: "end", boundBy: ending.boundBy as C.FactId | null }, null));
  if (withdrawn !== null) return accept(byWithdrawn(withdrawn));
  const { stated } = ending;
  const all = [...ending.relations, ...ending.doubts];
  /** Whether one may have come: one whose event counts for nothing on any day, and one that nothing dates on none. */
  const mayHaveCome = (one: RelationEnd): boolean =>
    "undated" in one ? one.undated !== null && uncounted.has(one.undated) : isPast(one, date);
  const moved = all.find((one) => one.moves && mayHaveCome(one));
  if (moved !== undefined) return accept(decided("undetermined", { movedBy: moved.id as C.FactId }, null));
  const isStatedPast =
    "undated" in stated
      ? stated.undated !== null && uncounted.has(stated.undated)
      : "days" in stated && (stated.days.earliest === null || date > stated.days.earliest);
  if (isStatedPast || all.some(mayHaveCome)) return accept(decided("undetermined", { boundNotStated: "end" }, null));
  const undated = [stated, ...all].find((one) => "undated" in one);
  return accept(undated !== undefined && "undated" in undated ? byUndated(state, ctx, row, undated.undated) : null);
};

/** Whether the end of the version, the whole of it, has come by the date, with no sight; `false` where its text is not
 *  held. Once a context over the whole record is given (`TextsRead`), an end counts only where everybody who sees the norm
 *  sees one, and that it was taken back only where they all see that: what is shown by this, as that a policy is watched
 *  no more, or again, would tell the others of a paper that they may not see. */
// canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function endedBy(state: NormsState, row: Row, date: string): boolean {
  if (json<C.Held>(row.held).state !== "text") return false;
  if (!isOver(endingOf(state, NO_SIGHT, row, WHOLE, date), date)) return false;
  const whole = state.texts?.whole();
  if (whole === undefined) return true;
  const seenBy = wholeRestriction(state.record, text(row.id) as Id<string>);
  const sights = seenBy === null ? [[]] : seenBy.map((project) => [project]);
  const seen = sights.map((projects) => {
    const sight = { projects, skeleton: [], administers: false };
    return endingOf(state, { ...whole, sight } as unknown as CallContext, row, WHOLE, date);
  });
  const isStanding = (one: Ending): boolean => isOver(one, date);
  return seen.every((one) => isStanding(one) || one.undone !== null) && (seen.length === 0 || seen.some(isStanding));
}

/** The standing known-through records of the version that the call may see, by `knownSeen`, and that count, the latest date
 *  first. */
const knownRows = (state: NormsState, ctx: CallContext, norm: Row, asked: Asked): readonly Row[] =>
  state
    .rows(sql`SELECT * FROM ${KNOWN} WHERE norm = ${text(norm.id)} ORDER BY through DESC, write_order DESC`)
    .filter(
      (row) => notWithdrawn(state, row.id) && !isLeftOut(asked, text(row.id)) && knownSeen(state, ctx, norm, row),
    );

/** The latest date a standing known-through record of the version that counts names, with the record. */
function knownThrough(
  state: NormsState,
  ctx: CallContext,
  norm: Row,
  asked: Asked,
): { readonly id: string; readonly through: string } | null {
  const [row] = knownRows(state, ctx, norm, asked);
  return row === undefined ? null : { id: text(row.id), through: text(row.through) };
}

/** The versions of the instrument the call may see, oldest declared first. */
export function versionRows(state: NormsState, ctx: CallContext, key: string): readonly Row[] {
  return state
    .rows(sql`SELECT * FROM ${NORM} WHERE instrument = ${key} ORDER BY coalesce(place, write_order)`)
    .filter((row) => state.normRow(ctx, row.id) !== null);
}

/** The days a version may have started on, as the call may read them: those of its period's start, or, where that
 *  states none, those its two captures leave; `null` where neither gives any that counts. */
// canon:yvha88 — What a period rests on is recorded: a cited passage, or an enactment event
// canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
function startDays(state: NormsState, ctx: CallContext, row: Row, asked: Asked): Days | null {
  const start = readBound(state, ctx, row, "start", asked);
  if ("days" in start) return start.days;
  const captures = "unstated" in start ? captureDays(state, ctx, row, asked) : null;
  if (captures === null) return null;
  return { earliest: captures.after === null ? null : addDays(captures.after, 1), latest: captures.through };
}

/** The versions of the instrument held and seen, and that count, that start later than the copy's current-through date. */
function laterVersions(state: NormsState, ctx: CallContext, row: Row, asked: Asked, through: string): readonly Row[] {
  if (row.instrument === null) return [];
  return versionRows(state, ctx, text(row.instrument)).filter((other) => {
    const isNone = other.id === row.id || isLeftOut(asked, text(other.id));
    const earliest = isNone ? null : (startDays(state, ctx, other, asked)?.earliest ?? null);
    return earliest !== null && earliest > through;
  });
}

/** The date a codifier's copy is current through, where the date asked is past it; else `null`, as where only a document
 *  that counts for nothing gives that date. */
// canon:4wr2yx — A date past a codifier's current-through date, with no later version held, is undetermined, never in force
function pastThrough(state: NormsState, ctx: CallContext, row: Row, asked: Asked, date: string): string | null {
  const { declared, currentThrough: through } = copySeen(state, ctx, row);
  if (declared !== "codifier" || through === null || isLeftOut(asked, through.cites.document)) return null;
  return date > through.date ? through.date : null;
}

/** One version, or what is asked of it, against a date, the overrides that reach that included. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
function versionAt(state: NormsState, ctx: CallContext, row: Row, asked: Asked, date: string): C.InForceAnswer {
  const answer = boundedAt(state, ctx, row, asked, date);
  if (answer.answer === "not_in_force" || "textNotHeld" in answer.reason || "provisionWithdrawn" in answer.reason)
    return answer;
  return overriddenAt(state, ctx, row, asked, date) ?? answer;
}

/** One version, or what is asked of it, against a date, by what bounds it alone. A portion that was withdrawn is surely not
 *  in force where the whole isn't; else that isn't known. */
// canon:z17m3g — "In force on this date?" has four answers, each with its reason
// canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
// canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
// canon:7fzqj5 — A cited or not-found entry is never a measure, and its in-force answer is undetermined
// canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
// canon:4wr2yx — A date past a codifier's current-through date, with no later version held, is undetermined, never in force
function boundedAt(state: NormsState, ctx: CallContext, row: Row, asked: Asked, date: string): C.InForceAnswer {
  const id = text(row.id);
  const held = json<C.Held>(row.held);
  if (held.state !== "text") return decided("undetermined", { textNotHeld: held.state }, null);
  const withdrawn = withdrawnAt(state, ctx, row, asked.path);
  if (withdrawn !== null) {
    const whole = boundedAt(state, ctx, row, { ...WHOLE, ...alike(asked) }, date);
    return whole.answer === "not_in_force" ? whole : byWithdrawn(withdrawn);
  }
  const period = periodSeen(state, ctx, row);
  const start = readBound(state, ctx, row, "start", asked);
  const ending = endingOf(state, ctx, row, asked, date);
  const { stated: end, first, boundBy } = ending;
  const captures = captureDays(state, ctx, row, asked);
  // A stated bound that excludes the date decides first.
  if ("days" in start && start.days.earliest !== null && date < start.days.earliest)
    return decided("not_in_force", { excludedBy: "start", boundBy: null }, null);
  if (captures?.after != null && date <= captures.after)
    return decided("not_in_force", { excludedBy: "start", boundBy: null }, null);
  if (isOver(ending, date))
    return decided("not_in_force", { excludedBy: "end", boundBy: boundBy as C.FactId | null }, null);
  // Then each bound needed to decide must be read: the start from the period, or, where it states none, from the two
  // captures the version rests on.
  let answer: C.InForceAnswer | null = null;
  if ("undated" in start) answer = byUndated(state, ctx, row, start.undated);
  else if ("unstated" in start && captures === null)
    answer = decided("undetermined", { boundNotStated: "start" }, null);
  else if ("days" in start && (start.days.latest === null || date < start.days.latest))
    answer = decided("undetermined", { boundNotStated: "start" }, null);
  else if (captures !== null && (captures.through === null || date < captures.through))
    answer = decided("undetermined", { boundNotStated: "start" }, null);
  const undatedEnd = ending.relations.find((one) => "undated" in one);
  if (answer === null && undatedEnd !== undefined && "undated" in undatedEnd)
    answer = byUndated(state, ctx, row, undatedEnd.undated);
  if (answer === null && "undated" in end) answer = byUndated(state, ctx, row, end.undated);
  const movedBy = (all: readonly RelationEnd[]) => all.find((one) => "first" in one && one.moves && isPast(one, date));
  const [moved, partMoved] = [movedBy(ending.relations), movedBy(ending.doubts)];
  if (answer === null && moved !== undefined) answer = decided("undetermined", { movedBy: moved.id as C.FactId }, null);
  if (answer === null && partMoved !== undefined)
    answer = decided("undetermined", { partChanged: partMoved.id as C.FactId }, null);
  if (answer === null && ending.undone !== null) answer = decided("undetermined", { takenBackBy: ending.undone }, null);
  if (answer === null && (ending.open || (first !== null && date > first)))
    answer = decided("undetermined", { boundNotStated: "end" }, null);
  if (answer === null && first === null) {
    const known = knownThrough(state, ctx, row, asked);
    const by = known?.id as C.FactId;
    // On the one day it is stated to start no end is needed: the start's own words answer it, below.
    if (known !== null && date <= known.through) answer = decided("in_force", { knownThrough: by }, id);
    else if (date !== firstDay(start)) {
      const last = known === null ? {} : { lastKnown: { on: known.through, by } };
      answer = decided("undetermined", { boundNotStated: "end", ...last }, null);
    }
  }
  // What counts for nothing isn't named either.
  const told = (bound: C.PeriodBound, read: Read): C.PeriodBound =>
    bound.stated && "unstated" in read ? { stated: false, removed: [] } : bound;
  if (answer === null)
    answer = decided("in_force", { covered: { start: told(period.start, start), end: told(period.end, end) } }, id);
  // A codifier's copy speaks only through its current-through date.
  const past = pastThrough(state, ctx, row, asked, date);
  if (answer.answer === "in_force" && past !== null && laterVersions(state, ctx, row, asked, past).length === 0)
    answer = decided("undetermined", { pastCurrentThrough: past }, null);
  if (answer.answer !== "in_force") return answer;
  // What a later vote that took back the one by which it was enacted left of it isn't told by any of these.
  const undone = signOn(enactmentTakenBack(state, ctx, row), asked, date);
  if (undone !== null) return decided("undetermined", { takenBackBy: undone.event }, null);
  // What was done to a part of it, or to something it may be part of, is asked last: no end by it is firm.
  const changed = ending.doubts.find((one) => isPast(one, date));
  if (changed !== undefined) return decided("undetermined", { partChanged: changed.id as C.FactId }, null);
  const undatedChange = ending.doubts.find((one) => "undated" in one);
  return undatedChange !== undefined && "undated" in undatedChange
    ? byUndated(state, ctx, row, undatedChange.undated)
    : answer;
}

const ofDates = (norm: Row): Bearing => ({ norm, asked: WHOLE, only: "dates" });

/** The others of its instrument that a version is read beside past the date its copy is current through, one of which may
 *  start later. */
const besideIt = (state: NormsState, ctx: CallContext, row: Row, asked: Asked, date: string): readonly Bearing[] =>
  pastThrough(state, ctx, row, asked, date) === null
    ? []
    : instrumentRows(state, ctx, row)
        .filter((one) => one.id !== row.id)
        .map(ofDates);

/** What an in-force answer read of these versions rests on: each of them, and, for each override that the
 *  call may see and that may reach what is asked, the norm that overrides it and the revisions of that one that may end it. */
// canon:tnxf4b — The removal of cited material is never silent
function bearingOn(
  state: NormsState,
  ctx: CallContext,
  rows: readonly Row[],
  asked: Asked,
  date: string,
): readonly Bearing[] {
  const over = rows.flatMap((row) => [...overridesOn(state, ctx, row, asked, date)]);
  return [
    ...rows.flatMap((row) => [{ norm: row, asked }, ...besideIt(state, ctx, row, asked, date)]),
    ...over.flatMap(({ row, ends }) => {
      const by = state.normRow(ctx, row.by_norm);
      if (by === null) return [];
      const revisions = ends.map((one) => state.normRow(ctx, one.by)).filter((one) => one !== null);
      const own: Bearing = { norm: by, asked: byPortion(row), only: "own" };
      return [own, ...besideIt(state, ctx, by, asked, date), ...revisions.map(ofDates)];
    }),
  ];
}

/** The corrections of a version that the call may see and that count, step after step to the last: each norm that supersedes
 *  the one before and is declared its correction, or doesn't start later. One that counts for nothing is stepped over: what
 *  the next says that it corrects is that one, so it is a correction of the last that counted only where it shares its key
 *  and surely doesn't start later. */
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
function correctionsOf(state: NormsState, ctx: CallContext, row: Row, asked: Asked): readonly Row[] {
  const found: Row[] = [];
  let last = row;
  for (let id = successorOf(state, ctx, text(row.id)); id !== null; id = successorOf(state, ctx, id)) {
    const next = state.normRow(ctx, id);
    if (next === null) break;
    if (isLeftOut(asked, id)) continue;
    const isNext = next.supersedes === last.id;
    if (!isNext && (next.instrument === null || next.instrument !== last.instrument)) break;
    if (!(isNext && Number(next.corrects) === 1) && laterThan(state, ctx, next, last, asked) !== "no") break;
    found.push(next);
    last = next;
  }
  return found;
}

/** The versions that one supersedes, step after step, to the first that doesn't count: none of them is later than it. */
export function supersededBy(state: NormsState, ctx: CallContext, row: Row, asked: Asked): readonly Row[] {
  const found: Row[] = [];
  for (let one = row; one.supersedes !== null; ) {
    const before = state.normRow(ctx, one.supersedes);
    if (before === null || isLeftOut(asked, text(before.id))) break;
    found.push(before);
    one = before;
  }
  return found;
}

/** Whether a relation whose event has no day may have come by the date: not before the first day on which the norm that
 *  makes it may have started. */
function undatedMayHaveCome(
  state: NormsState,
  ctx: CallContext,
  one: RelationEnd,
  asked: Asked,
  date: string,
): boolean {
  if (!("undated" in one)) return false;
  const from = startOfActing(state, ctx, one, asked);
  return from === null || date >= from;
}
/** Whether a norm states a bound at an event. That one which counts for nothing goes by that event only its own text tells,
 *  where a day that it cites is told by the document cited. */
const isAtEvent = (norm: Row, name: "start" | "end"): boolean => "event" in json<PeriodHeld>(norm.period)[name];

/** The first day on which the norm that makes a relation may have started, `null` where that can't be told, as of one that
 *  counts for nothing and starts at an event. */
function startOfActing(state: NormsState, ctx: CallContext, { by }: RelationEnd, asked: Asked): string | null {
  const norm = state.normRow(ctx, by);
  return norm === null || (isLeftOut(asked, by) && isAtEvent(norm, "start"))
    ? null
    : (startDays(state, ctx, norm, asked)?.earliest ?? null);
}

/** Whether a version, or what is asked of it, had ended by a date, by its own declaration: for certain by a repeal, or by
 *  its stated last day, unless a later version may have begun, since that one ends the stated period of the one before
 *  and may say the same still. Whatever else may have ended or changed it leaves that open. `among` are the versions
 *  that are no later ones: its corrections, each asked by itself, and what it superseded. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
function endedAt(
  state: NormsState,
  ctx: CallContext,
  row: Row,
  asked: Asked,
  date: string,
  among: ReadonlySet<string>,
): C.VersionInForce["ended"] {
  if (withdrawnAt(state, ctx, row, asked.path) !== null)
    return endedAt(state, ctx, row, { ...WHOLE, ...alike(asked) }, date, among) === "yes" ? "yes" : "not_known";
  const ending = endingOf(state, ctx, row, asked, date);
  if (ending.repealed !== null && date > ending.repealed) return "yes";
  if (revisionsOf(state, ctx, row, asked, date).some(({ by, ended }) => ended !== "no" && !among.has(by)))
    return "not_known";
  if (ending.stops !== null && date > ending.stops) return "yes";
  if ("undated" in ending.stated || ending.open || (ending.first !== null && date > ending.first)) return "not_known";
  if (ending.doubts.some((one) => isPast(one, date))) return "not_known";
  if ([...ending.relations, ...ending.doubts].some((one) => undatedMayHaveCome(state, ctx, one, asked, date)))
    return "not_known";
  if (signOn(enactmentTakenBack(state, ctx, row), asked, date) !== null) return "not_known";
  const isDisplaced = [...overridesOn(state, ctx, row, asked, date)].some(
    ({ own, ends }) => own !== "not_in_force" && !ends.some(({ ended }) => ended === "yes"),
  );
  return isDisplaced ? "not_known" : "no";
}

/** The same of the version and of each of its corrections, that can't be told where they differ. */
function endedOf(state: NormsState, ctx: CallContext, row: Row, asked: Asked, date: string): C.VersionInForce["ended"] {
  const corrections = correctionsOf(state, ctx, row, asked);
  const among = new Set([row, ...corrections, ...supersededBy(state, ctx, row, asked)].map(({ id }) => text(id)));
  const [own, ...others] = [row, ...corrections].map((one) =>
    endedAt(state, ctx, one, one === row ? asked : askedOfCorrection(state, ctx, one, asked), date, among),
  );
  return own !== undefined && others.every((one) => one === own) ? own : "not_known";
}
/** What is asked of a correction: the portion where it holds that; else its whole, by which something is judged. */
const askedOfCorrection = (state: NormsState, ctx: CallContext, row: Row, asked: Asked): Asked =>
  asked.path === null || holdsPortion(state, ctx, row, asked.path)
    ? asked
    : { path: null, asRule: true, ...alike(asked) };

/** One version's own answer on a date, with the known-through records and the later versions it rests on. */
export function versionInForce(
  norms: C.Norms,
  ctx: CallContext,
  ask: Parameters<typeof C.versionInForce>[2],
): ReturnType<typeof C.versionInForce> {
  const state = NormsState.of(norms).serve();
  if (!calendarDate(ask.date)) return refuse("date_malformed");
  const row = state.normRow(ctx, ask.norm);
  if (row === null) return refuse("norm_unknown");
  const { path = null, asRule = false } = ask;
  if (path !== null && !listsPortion(state, ctx, row, path)) return refuse("portion_unknown");
  const asked = { path, asRule, ...alike(ask) };
  const answer = versionAt(state, ctx, row, asked, ask.date);
  const isKnown = "knownThrough" in answer.reason;
  const past = answer.answer === "in_force" ? pastThrough(state, ctx, row, asked, ask.date) : null;
  return accept({
    answer: withRemoved(state, ctx, () => bearingOn(state, ctx, [row], asked, ask.date), answer),
    ended: endedOf(state, ctx, row, asked, ask.date),
    knownThrough: isKnown
      ? knownRows(state, ctx, row, asked)
          .filter((one) => text(one.through) >= ask.date)
          .map((one) => knownFrom(state, ctx, one))
      : [],
    laterVersions:
      past === null ? [] : laterVersions(state, ctx, row, asked, past).map((one) => normFrom(state, ctx, one)),
  });
}

/** How a norm stands over a stretch of days: `in` where it is the version in force on one of them; `out` where, on
 *  each, its own bounds or a relation exclude it, or its instrument's in-force answer is another version or none; else
 *  `undetermined`. */
export type HeldOver = "in" | "out" | "undetermined";

/** The days on which `boundedAt`'s answer for a version, or a portion of it, may change: where its start's band begins
 *  and ends, the day after that, the same of its captures, the first day of a norm that acts on it at an event with no day, and the day after each last day its end, a relation, any known-through record or
 *  a current-through date leaves it; and the first on which a later vote may have taken back the one that enacted it, or
 *  what ended it or an override of it. Every
 *  known-through record counts, not the latest alone: whoever leaves one out falls back on an earlier. */
function turns(state: NormsState, ctx: CallContext, row: Row, asked: Asked): readonly string[] {
  const start = readBound(state, ctx, row, "start", asked);
  const { stated: end, relations, doubts } = endingOf(state, ctx, row, asked, null);
  const captured = captureDays(state, ctx, row, asked);
  const begins = [
    ...("days" in start ? [start.days.earliest, start.days.latest] : []),
    captured?.through ?? null,
    ...[...relations, ...doubts].flatMap((one) => ("undated" in one ? startOfActing(state, ctx, one, asked) : [])),
    ...undoingsOf(state, ctx, row).flatMap(({ from, until = null }) => [from, until]),
  ];
  const lasts = [
    captured?.after ?? null,
    // With no end stated, the day it is stated to start is told apart from those after it.
    "unstated" in end ? firstDay(start) : null,
    ...("days" in end ? [end.days.earliest, end.days.latest] : []),
    ...[...relations, ...doubts].flatMap((one) => ("first" in one ? [one.first, one.last] : [])),
    ...knownRows(state, ctx, row, asked).map((one) => text(one.through)),
    copySeen(state, ctx, row).currentThrough?.date ?? null,
  ];
  return [...begins, ...lasts.map((day) => (day === null ? null : addDays(day, 1)))].filter((day) => day !== null);
}

/** How the norm, and with it every version of its instrument the call may see, stands over the days from one to
 *  another, both included, by norm: each day as `inForceOf` answers it of the instrument, read on the first day and on
 *  each on which an answer for one of the versions may change. */
// canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
export function heldOver(
  state: NormsState,
  ctx: CallContext,
  row: Row,
  from: string,
  to: string,
): ReadonlyMap<string, HeldOver> {
  const rows = instrumentRows(state, ctx, row);
  const competing = competingOf(rows);
  const met = competing.flatMap((one) => turns(state, ctx, one, WHOLE)).filter((day) => day > from && day <= to);
  const over = new Map<string, HeldOver>(rows.map((one) => [text(one.id), "out"]));
  for (const day of new Set([from, ...met])) {
    const answers = answersAt(state, ctx, competing, WHOLE, competing, day);
    const { answer, version } = amongVersions(answers);
    const excluded = new Set(answers.filter((one) => one.answer.answer === "not_in_force").map((one) => one.id));
    for (const [id, before] of over) {
      if (before === "in" || excluded.has(id as C.NormId)) continue;
      if (answer === "in_force" && version === id) over.set(id, "in");
      else if (answer === "undetermined") over.set(id, "undetermined");
    }
  }
  return over;
}

/** The days a version resting on two captures starts between: after the earlier's last retrieval before the later's,
 *  and by the later's; `null` for one resting on none the call may see, or on one that doesn't count. */
// canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
function captureDays(
  state: NormsState,
  ctx: CallContext,
  row: Row,
  asked: Asked,
): { readonly after: string | null; readonly through: string | null } | null {
  const basis = basisSeen(state, ctx, row);
  if (basis === null || !("captures" in basis)) return null;
  const [earlier, later] = basis.captures;
  if (basis.captures.some(({ document }) => isLeftOut(asked, document))) return null;
  return retrievalsBetween(state, ctx, earlier.document, later.document);
}

/** Whether something that may fall on any of the days has come by the date. */
type Come = "yes" | "no" | "undetermined";

// canon:84kats — An imprecise date is held as a band, graded, and never guessed
function comeBy(days: Days | null, date: string): Come {
  if (days?.latest != null && date >= days.latest) return "yes";
  return days?.earliest != null && date < days.earliest ? "no" : "undetermined";
}

/** Whether a version is a later revision of another of its key: it starts later. One declared to correct the other, or
 *  corrected by it, starts when it does, and is none. */
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
function laterThan(state: NormsState, ctx: CallContext, row: Row, other: Row, asked: Asked): Come {
  if (other.supersedes === row.id) return "no";
  const [start, from] = [startDays(state, ctx, row, asked), startDays(state, ctx, other, asked)];
  if (from?.earliest != null) {
    const end = readBound(state, ctx, row, "end", asked);
    if (start?.latest != null && start.latest <= from.earliest) return "no";
    if ("days" in end && end.days.latest !== null && end.days.latest < from.earliest) return "no";
  }
  if (row.supersedes === other.id && start !== null && canonical(start) === canonical(from)) return "no";
  return start?.earliest != null && from?.latest != null && start.earliest > from.latest ? "yes" : "undetermined";
}

/** Each norm that may be a later revision of the overriding norm's own key: a version of its instrument the call may
 *  see and that counts, or, where it has no key, the norm that supersedes it. One that doesn't count takes no entry's place
 *  either. */
// canon:3nfd2b — Norms that share an instrument key are its versions
function revisionRows(state: NormsState, ctx: CallContext, norm: Row, asked: Asked): readonly Row[] {
  const next = successorOf(state, ctx, text(norm.id));
  const alone = [norm, next === null ? null : state.normRow(ctx, next)].filter((one) => one !== null);
  const all = norm.instrument === null ? alone : instrumentRows(state, ctx, norm);
  return competingOf(countedOf(all, norm.id, asked)).filter((one) => one.id !== norm.id);
}

/** Whether what ends an override has by the date: not for certain once a later vote may have taken it back. */
const stillEnded = (come: Come, all: () => readonly C.Undoing[], asked: Asked, date: string): Come =>
  come === "yes" && signOn(all(), asked, date) !== null ? "undetermined" : come;

/** Each of these, by which an override until one ends, and whether it has by the date: it starts later and has
 *  started. */
const revisionsOf = (
  state: NormsState,
  ctx: CallContext,
  norm: Row,
  asked: Asked,
  date: string,
): C.OverrideHeld["ends"] =>
  revisionRows(state, ctx, norm, asked).map((one) => {
    const both = [comeBy(startDays(state, ctx, one, asked), date), laterThan(state, ctx, one, norm, asked)];
    const ended = both.includes("no") ? "no" : both.includes("undetermined") ? "undetermined" : "yes";
    const undone = () => enactmentTakenBack(state, ctx, one);
    return { by: text(one.id) as C.NormId, ended: stillEnded(ended, undone, asked, date) };
  });

/** The portion by which an override displaces another, asked of the norm that overrides. */
const byPortion = (row: Row): Asked => ({ path: text(row.by_path) as PortionPath });

/** The standing overrides that reach what is asked of a version, or may, that the call may see, by a norm it may see, the
 *  first recorded first, but any that counts for nothing by its own id: each with the overriding norm, the event that ends
 *  it (`null` where a later revision does, or one that was lost to the call, told by `isLost`), and whether it surely
 *  reaches all that is asked. */
// canon:8ghvb1 — Undetermined is a first-class answer
function overridesSeen(
  state: NormsState,
  ctx: CallContext,
  norm: Row,
  asked: Asked,
): readonly {
  readonly row: Row;
  readonly by: Row;
  readonly event: EventId | null;
  readonly isLost: boolean;
  readonly isAll: boolean;
}[] {
  if (asked.path === null && asked.asRule !== true) return [];
  const rows = state.rows(sql`SELECT * FROM ${OVERRIDE} WHERE target_norm = ${text(norm.id)} ORDER BY write_order`);
  return reaching(norm, rows, "target_path", asked).flatMap(({ row, reach }) => {
    if (!notWithdrawn(state, row.id) || factSeen(state, ctx, text(row.id)) === null) return [];
    if (isLeftOut(asked, text(row.id))) return [];
    const by = state.normRow(ctx, row.by_norm);
    const event = json<{ event?: EventId }>(row.until).event ?? null;
    const isLost = event !== null && state.isLost(ctx, event, madeAt(row));
    return by === null ? [] : [{ row, by, event: isLost ? null : event, isLost, isAll: reach !== "part" }];
  });
}

/** The same, each with what the overriding portion's own bounds answer on the date, at most that it isn't known where the
 *  override may not reach all that is asked, or its norm counts for nothing, unless a paper that counts says that this one
 *  wasn't in force; and with what ends it, of which it isn't known either whether it is a later version of such a norm. */
// canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
function* overridesOn(
  state: NormsState,
  ctx: CallContext,
  norm: Row,
  asked: Asked,
  date: string,
): Iterable<Omit<C.OverrideHeld, "override"> & { readonly row: Row }> {
  for (const { row, by, event, isLost, isAll } of overridesSeen(state, ctx, norm, asked)) {
    const isUntold = isLeftOut(asked, text(by.id));
    const { answer, reason } = boundedAt(state, ctx, by, { ...byPortion(row), ...alike(asked) }, date);
    const isExcluded = "excludedBy" in reason && (reason.boundBy !== null || !isAtEvent(by, reason.excludedBy));
    const isOpen = isUntold ? !isExcluded : answer === "in_force" && !isAll;
    const own = isOpen ? "undetermined" : answer;
    const ends: C.OverrideHeld["ends"] =
      event === null
        ? isLost
          ? [{ by: text(by.id) as C.NormId, ended: "undetermined" }]
          : revisionsOf(state, ctx, by, asked, date).map((one) => (isUntold ? { ...one, ended: "undetermined" } : one))
        : [
            {
              by: state.knownAs(ctx, event),
              ended: stillEnded(
                comeBy(isLeftOut(asked, event) ? null : eventDays(state, ctx, event), date),
                () => ofEvents(state, ctx, [event]),
                asked,
                date,
              ),
            },
          ];
    yield { row, own, ends };
  }
}

/** All that took back a vote by which it is told whether a version stood, or a portion of it: that enacted it, or that ended
 *  it, a part of it or an override of it, where that reaches what is asked: of the whole of it and every part, unless less
 *  is. `taking`: how what took an event back is read. */
function undoingsOf(
  state: NormsState,
  ctx: CallContext,
  norm: Row,
  asked: Asked = { path: null, asRule: true },
  taking?: Taking,
): ReturnType<typeof ofEvents> {
  const { ends, doubts } = relationEnds(state, ctx, norm, asked);
  const all = [
    ...enactmentTakenBack(state, ctx, norm, taking),
    ...statedEndTakenBack(state, ctx, norm, taking),
    ...[...ends, ...doubts].flatMap((one) =>
      "first" in one && !one.moves ? endTakenBack(state, ctx, norm, one, WHOLE, taking) : [],
    ),
    ...overridesSeen(state, ctx, norm, asked).flatMap(({ by, event, isLost }) =>
      event === null
        ? (isLost ? [] : revisionRows(state, ctx, by, WHOLE)).flatMap((one) =>
            enactmentTakenBack(state, ctx, one, taking),
          )
        : ofEvents(state, ctx, [event], taking),
    ),
  ];
  return [...new Map(all.map((one) => [`${one.relation} ${one.next ?? ""} ${one.after ?? ""}`, one])).values()];
}

export const takenBack: typeof C.takenBack = (norms, ctx, of) => {
  const state = NormsState.of(norms).serve();
  if (typeof of !== "string") return ofEvents(state, ctx, of);
  const row = state.normRow(ctx, of);
  return row === null ? [] : undoingsOf(state, ctx, row);
};

/** How what is asked of the version is overridden on the date, or `null` where nothing overrides it: by a portion the call
 *  may see whose own bounds don't exclude it, until an event, or a later revision of its own key, has come, and whose norm
 *  isn't one that counts as none (`without`), which is asked of one that may displace it alone. The first
 *  recorded that overrides it answers; only where none does, the first of which that can't be told. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
function overriddenAt(
  state: NormsState,
  ctx: CallContext,
  norm: Row,
  asked: Asked,
  date: string,
): C.InForceAnswer | null {
  let unsure: C.InForceAnswer | null = null;
  for (const { row, own, ends } of overridesOn(state, ctx, norm, asked, date)) {
    if (own === "not_in_force" || ends.some(({ ended }) => ended === "yes")) continue;
    const overriddenBy = { norm: text(row.by_norm) as C.NormId, path: text(row.by_path) as PortionPath };
    if (asked.without?.(overriddenBy.norm) === true) continue;
    if (own === "in_force" && ends.every(({ ended }) => ended === "no"))
      return decided("overridden", { overriddenBy }, text(norm.id));
    unsure ??= decided("undetermined", { overriddenBy }, null);
  }
  return unsure;
}

export const overridesAt: typeof C.overridesAt = (norms, ctx, { norm, path, date, ...counting }) => {
  const state = NormsState.of(norms).serve();
  if (!calendarDate(date)) return refuse("date_malformed");
  const row = state.normRow(ctx, norm);
  if (row === null) return refuse("norm_unknown");
  if (path !== null && !listsPortion(state, ctx, row, path)) return refuse("portion_unknown");
  return accept(
    [...overridesOn(state, ctx, row, { path, asRule: true, ...alike(counting) }, date)].map(({ row: held, ...on }) => ({
      override: overrideFrom(state, ctx, held),
      ...on,
    })),
  );
};

/** Those of an instrument's versions that compete on a date: all but a cited or not-found entry that another of them
 *  superseded, once its text was found. */
// canon:395eea — When the text is found, a norm holding it supersedes the cited or not-found entry
const competingOf = (rows: readonly Row[]): readonly Row[] =>
  rows.filter((row) => row.held_state === "text" || !rows.some((next) => next.supersedes === row.id));

/** Those of a norm's versions that count for whoever asks, the norm asked of always (`asked`, `null` for none). */
const countedOf = (rows: readonly Row[], norm: unknown, asked: Asked): readonly Row[] =>
  rows.filter((row) => row.id === norm || !isLeftOut(asked, text(row.id)));

/** Whether the version holds a portion at the path the call may see, by `portionSeen`. */
const holdsPortion = (state: NormsState, ctx: CallContext, row: Row, path: string) =>
  portionSeen(state, ctx, row, portionRow(state, text(row.id), path));
/** The same, or that it was withdrawn there: what names it still is answered, and never by its words. */
const listsPortion = (state: NormsState, ctx: CallContext, row: Row, path: PortionPath) =>
  holdsPortion(state, ctx, row, path) || withdrawnAt(state, ctx, row, path) !== null;

/** The norm alone where it has no key, else its instrument's versions the call may see. */
const instrumentRows = (state: NormsState, ctx: CallContext, row: Row): readonly Row[] =>
  row.instrument === null ? [row] : versionRows(state, ctx, text(row.instrument));

/** One version's own answer, and whether it holds what is asked about: always where that is the whole. */
type VersionAnswer = { readonly id: C.NormId; readonly answer: C.InForceAnswer; readonly holds: boolean };

/** What is asked of one of the versions: the same where it holds that, else the whole of it. */
const askedOf = (row: Row, asked: Asked, holding: readonly Row[]): Asked =>
  holding.includes(row) ? asked : { ...WHOLE, ...alike(asked) };

/** Each version's own answer on a date, as `askedOf` asks it. */
const answersAt = (
  state: NormsState,
  ctx: CallContext,
  rows: readonly Row[],
  asked: Asked,
  holding: readonly Row[],
  date: string,
): readonly VersionAnswer[] =>
  rows.map((row) => {
    const answer = versionAt(state, ctx, row, askedOf(row, asked, holding), date);
    return { id: text(row.id) as C.NormId, answer, holds: holding.includes(row) };
  });

/** Whether an answer is undetermined by what another law, or a later vote, did to the version, or to a part of it, or by
 *  the portion having been withdrawn. */
const isByAct = (reason: C.InForceReason): boolean =>
  ["movedBy", "partChanged", "overriddenBy", "takenBackBy", "provisionWithdrawn"].some((one) => one in reason);

/** The one answer of an instrument's competing versions on a date, from each one's own. A version in force that holds
 *  no such portion doesn't decide of it: the portion may stand there unrecorded. `asked` is the version asked of, where
 *  one is. */
// canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
// canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
function amongVersions(answers: readonly VersionAnswer[], asked: string | null = null): C.InForceAnswer {
  const [only] = answers;
  if (answers.length === 1 && only !== undefined) return only.answer;
  const covering = answers.filter((one) => one.answer.answer === "in_force" || one.answer.answer === "overridden");
  const unsure = answers.filter((one) => one.answer.answer === "undetermined");
  const [one] = covering;
  if (covering.length === 1 && unsure.length === 0 && one?.holds) return one.answer;
  // A law that was moved, changed in part, taken back or overridden says so, though earlier versions of it are held, or
  // nobody would learn by what. Asked of another version, the answer names the one that was, since the relation alone doesn't.
  const [open] = unsure;
  if (covering.length === 0 && unsure.length === 1 && open?.id === asked && isByAct(open.answer.reason))
    return open.answer;
  if (covering.length > 1) return decided("undetermined", { versionsCover: covering.map((v) => v.id) }, null);
  if (covering.length + unsure.length > 0)
    return decided("undetermined", { noVersionDecides: [...covering, ...unsure].map((v) => v.id) }, null);
  return answers.at(-1)?.answer ?? decided("undetermined", { noVersionDecides: [] }, null);
}

/** The days on which an override that reaches what is asked of a version may begin or cease to displace it: those of the overriding
 *  portion's own bounds, and both days between which what ends it comes. */
const overrideTurns = (state: NormsState, ctx: CallContext, norm: Row, asked: Asked): readonly string[] =>
  overridesSeen(state, ctx, norm, asked).flatMap(({ row, by, event, isLost }) => {
    const ends =
      event === null
        ? (isLost ? [] : revisionRows(state, ctx, by, asked)).map((one) => startDays(state, ctx, one, asked))
        : [eventDays(state, ctx, event)];
    return [
      ...turns(state, ctx, by, byPortion(row)),
      ...ends.flatMap((days) => [days?.earliest ?? [], days?.latest ?? []].flat()),
    ];
  });

/** The days on which what `inForce`, `versionInForce` or `overridesAt` answers may turn, of every version of the
 *  norm's instrument, one that competes no more included: `overridesAt` answers of that one too. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export const inForceTurns: typeof C.inForceTurns = (norms, ctx, { norm, path, asRule = false }) => {
  const state = NormsState.of(norms).serve();
  const row = state.normRow(ctx, norm);
  if (row === null) return refuse("norm_unknown");
  if (path !== null && !listsPortion(state, ctx, row, path)) return refuse("portion_unknown");
  const days = instrumentRows(state, ctx, row).flatMap((one) => {
    const asked = path === null || listsPortion(state, ctx, one, path) ? { path, asRule } : WHOLE;
    return [...turns(state, ctx, one, asked), ...overrideTurns(state, ctx, one, asked)];
  });
  // Whether it had ended turns on its corrections too, of another key or none, and on when a norm that supersedes it starts.
  for (const one of correctionsOf(state, ctx, row, WHOLE)) {
    const asked = askedOfCorrection(state, ctx, one, { path, asRule });
    days.push(...turns(state, ctx, one, asked), ...overrideTurns(state, ctx, one, asked));
  }
  const own = [row, ...correctionsOf(state, ctx, row, WHOLE)];
  for (const one of own.flatMap((version) => revisionRows(state, ctx, version, WHOLE))) {
    const start = startDays(state, ctx, one, WHOLE);
    days.push(...[start?.earliest ?? [], start?.latest ?? []].flat());
  }
  // The day after the last a calendar holds is none.
  return accept({ days: [...new Set(days.filter(calendarDate))].sort() });
};

/** The versions that compete for what is asked: of the norm alone where it has no key, else its instrument's; those of them
 *  that hold the portion asked about; and the norm asked of, `null` for none. */
// canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
function versionsAsked(
  state: NormsState,
  ctx: CallContext,
  ask: C.InForceAsk,
): Outcome<
  { readonly competing: readonly Row[]; readonly holding: readonly Row[]; readonly asked: C.NormId | null },
  C.NormUnknown | C.PortionUnknown | C.DateMalformed
> {
  if (!calendarDate(ask.date)) return refuse("date_malformed");
  const path = ask.path;
  let held: readonly Row[];
  if ("norm" in ask) {
    const row = state.normRow(ctx, ask.norm);
    if (row === null) return refuse("norm_unknown");
    if (path !== null && !listsPortion(state, ctx, row, path)) return refuse("portion_unknown");
    held = instrumentRows(state, ctx, row);
  } else held = versionRows(state, ctx, ask.instrument);
  const asked = "norm" in ask ? ask.norm : null;
  const rows = countedOf(held, asked, ask);
  const holding = path === null ? rows : rows.filter((row) => listsPortion(state, ctx, row, path));
  if (path !== null && holding.length === 0) return refuse("portion_unknown");
  return accept({ competing: competingOf(rows), holding, asked });
}

/** What was in force on a date, by the versions that compete for it. */
// canon:7twzkr — The in-force read writes nothing
export function inForceOf(
  state: NormsState,
  ctx: CallContext,
  ask: C.InForceAsk,
): Outcome<C.InForceAnswer, C.NormUnknown | C.PortionUnknown | C.DateMalformed> {
  const read = versionsAsked(state, ctx, ask);
  if (!read.ok) return read;
  const { competing, holding, asked } = read.value;
  const answer = amongVersions(answersAt(state, ctx, competing, ask, holding, ask.date), asked);
  return accept(withRemoved(state, ctx, () => bearingOn(state, ctx, competing, ask, ask.date), answer));
}

export const undoneOn: typeof C.undoneOn = (norms, ctx, ask) => {
  const state = NormsState.of(norms).serve();
  if ("events" in ask)
    return calendarDate(ask.date)
      ? accept(undoneAmong(ofEvents(state, ctx, ask.events, withUndone), ask.date))
      : refuse("date_malformed");
  const read = versionsAsked(state, ctx, ask);
  if (!read.ok) return read;
  const { competing, holding } = read.value;
  const all = competing.flatMap((row) => undoingsOf(state, ctx, row, askedOf(row, ask, holding), withUndone));
  return accept(undoneAmong(all, ask.date));
};

export function inForce(
  norms: C.Norms,
  ctx: CallContext,
  ask: C.InForceAsk,
): Outcome<C.InForceAnswer, C.NormUnknown | C.PortionUnknown | C.DateMalformed> {
  return inForceOf(NormsState.of(norms).serve(), ctx, ask);
}

/** The op: a norm or an instrument's key (one of the two), a portion's path or `null`, and a date. */
export async function inForceAtRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.InForceTold, C.ArgumentsMalformed | C.NormUnknown | C.PortionUnknown | C.DateMalformed> {
  const args = parseInForceAt(given);
  if (!args.ok) return args;
  const { norm, instrument, date } = args.value;
  if ((norm === null) === (instrument === null)) return refuse("arguments_malformed");
  let path: PortionPath | null = null;
  if (args.value.path !== null) {
    const parsed = parsePortionPath(args.value.path);
    if (!parsed.ok) return refuse("arguments_malformed");
    path = parsed.path;
  }
  const ask: C.InForceAsk =
    norm !== null ? { norm: norm as C.NormId, path, date } : { instrument: instrument as never, path, date };
  const answer = inForceOf(state, ctx, ask);
  const undone = undoneOn(state as unknown as C.Norms, ctx, ask);
  return answer.ok && undone.ok && undone.value.length > 0 ? accept({ ...answer.value, undone: undone.value }) : answer;
}

/** The read calendar's slot takes: the in-force read over a whole norm, by the day the date-time falls on in its zone; a
 *  date-time spanning several days is undetermined; an id naming no norm the call may see is `null`. What the answer is
 *  told went goes with it. */
export function inForceResolver(norms: C.Norms): (
  ctx: CallContext,
  norm: Id<string>,
  at: AsJson<DateTime>,
) => Outcome<
  {
    readonly inForce: "in" | "out" | "undetermined";
    readonly version: Id<string> | null;
    readonly removed: readonly RemovedNote[];
  } | null,
  ForeignCode
> {
  const state = NormsState.of(norms);
  return (ctx, norm, at) => {
    state.serve();
    if (state.normRow(ctx, norm) === null) return accept(null);
    const band = dayBand(at);
    if (band.earliest === null || band.earliest !== band.latest)
      return accept({ inForce: "undetermined", version: null, removed: [] });
    const answer = inForceOf(state, ctx, { norm: norm as C.NormId, path: null, date: band.earliest });
    if (!answer.ok) return refuse(answer.code as ForeignCode);
    const read = answer.value.answer;
    return accept({
      inForce: read === "in_force" ? "in" : read === "not_in_force" ? "out" : "undetermined",
      version: answer.value.version,
      removed: answer.value.removed ?? [],
    });
  };
}
