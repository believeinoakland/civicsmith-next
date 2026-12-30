// What was in force on a date: each version read against its stated period, the events that bound it, the adopted
// temporal relations that end it or move it to another place, the captures its start rests on, a member's known-
// through record, a codifier's current-through date and the overrides of a portion; and an instrument's versions read
// together, two that both cover the date answered undetermined, naming both. Writes nothing. Dates are compared as
// local days, each bound in its own zone; an imprecise bound is read as its band of days and never guessed.
import type { DateTime } from "@civicsmith/found-civil-time";
import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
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
} from "./norms.ts";
import { accept, refuse } from "./outcome.ts";
import { overrideFrom, relationSeen } from "./relations.ts";
import { type Bearing, withRemoved } from "./removed.ts";
import { retrievalsBetween } from "./retrieval.ts";
import { addDays, calendarDate, canonical, dayBand, json, text, textOrNull } from "./shapes.ts";
import { type Asker, madeAt, NO_SIGHT, NormsState } from "./state.ts";
import { KNOWN, NORM, OVERRIDE, RELATION, WITHDRAWAL } from "./tables.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** The days a bound or an event may fall on, both included, each `null` where the band is open there. */
type Days = { readonly earliest: string | null; readonly latest: string | null };

/** A bound read as days: its band, not stated, or an event with no date the call may read. */
type Read = { readonly days: Days } | { readonly unstated: true } | { readonly undated: EventId };

/** The days an event's when covers, or `null` where it has none the call may read. */
function eventDays(state: NormsState, ctx: Asker, event: string): Days | null {
  const when = state.whenOf(ctx, event);
  return when === null ? null : dayBand(when);
}

function readBound(state: NormsState, ctx: Asker, bound: BoundHeld): Read {
  if (!bound.stated) return { unstated: true };
  if ("event" in bound) {
    const days = eventDays(state, ctx, bound.event);
    return days === null ? { undated: bound.event } : { days };
  }
  return { days: dayBand(bound.date as AsJson<DateTime>) };
}

const decided = (
  answer: C.InForceAnswer["answer"],
  reason: C.InForceReason,
  version: string | null,
): C.InForceAnswer => ({ answer, reason, version: version as C.NormId | null });

/** Whether the fact stands. */
const notWithdrawn = (state: NormsState, id: unknown) =>
  state.rows(sql`SELECT fact FROM ${WITHDRAWAL} WHERE fact = ${text(id)}`).length === 0;

/** A temporal relation's end of a version: the band of last days it may leave the version in force (`first` the
 *  earliest, `last` the latest, `null` where the band is open), or the event with no date it rests on. One that `moves` it
 *  ends nothing: the version goes on at another place, and from then on it can't be told here whether it stands. */
type RelationEnd =
  | { readonly id: string; readonly moves: boolean; readonly first: string | null; readonly last: string | null }
  | { readonly id: string; readonly undated: EventId };

/** Whether a relation is of a kind that moves a law to another place and ends nothing. */
function isMove(state: NormsState, row: Row): boolean {
  const role = state.kindInfo.get(text(row.kind) as RelationshipKindName)?.role;
  return role === "renumbers" || role === "recodifies";
}

const dayBefore = (day: string | null): string | null => (day === null ? null : addDays(day, -1));

/** The adopted temporal relations acting on the version (on the whole, or on the portion asked) the call may see, by
 *  `relationSeen`: each with the band of last days it leaves the version in force, read from its effective date or
 *  from its event's band of days, or the event with no date it rests on. */
// canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
function relationEnds(state: NormsState, ctx: Asker, norm: string, path: string | null): readonly RelationEnd[] {
  const rows = state.rows(
    sql`SELECT * FROM ${RELATION} WHERE to_norm = ${norm} AND set_name = 'temporal' ORDER BY coalesce(place, write_order)`,
  );
  const out: RelationEnd[] = [];
  for (const row of rows) {
    const toPath = textOrNull(row.to_path);
    if (toPath !== null && toPath !== path) continue;
    if (!notWithdrawn(state, row.id) || !relationSeen(state, ctx, row)) continue;
    const [id, moves] = [text(row.id), isMove(state, row)];
    const effective = row.effective === null ? null : json<{ date?: string; event?: EventId }>(row.effective);
    if (effective?.date !== undefined) {
      const last = addDays(effective.date, -1);
      out.push({ id, moves, first: last, last });
    } else if (effective?.event !== undefined) {
      const days = eventDays(state, ctx, effective.event);
      if (days === null || (days.earliest === null && days.latest === null)) out.push({ id, undated: effective.event });
      else out.push({ id, moves, first: dayBefore(days.earliest), last: dayBefore(days.latest) });
    }
  }
  return out;
}

/** What ends a version, or a portion of it: its period's end as read, the relations that end it, and over both the band
 *  of last days they may leave it in force (`first` the earliest, `last` the latest, `null` where none is known), whether
 *  one of them is a band with no earliest day, so that it may have ended on any day before (`open`), and the relation
 *  that gives the latest, `null` where the period's end does. A move gives a first day and never a last; nor does an end
 *  that may come with a move, since a law that is recodified is repealed where it stood on the day it goes on elsewhere. */
type Ending = {
  readonly stated: Read;
  readonly relations: readonly RelationEnd[];
  readonly first: string | null;
  readonly last: string | null;
  readonly open: boolean;
  readonly boundBy: string | null;
};

/** What ends the version, or the portion of it: the one place it is worked out, for a call or with no sight. */
// canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
function endingOf(state: NormsState, ctx: Asker, row: Row, path: string | null): Ending {
  const stated = readBound(state, ctx, boundSeen(state, ctx, json<PeriodHeld>(row.period).end, madeAt(row)));
  const relations = relationEnds(state, ctx, text(row.id), path);
  /** Whether an end, by the band of its last days, may be that of a move. */
  const isOfMove = (from: string | null, to: string | null): boolean =>
    relations.some(
      (one) =>
        "first" in one &&
        one.moves &&
        (from === null || one.last === null || from <= one.last) &&
        (to === null || one.first === null || one.first <= to),
    );
  // A source may give as its last day the very day of the move.
  const isMoved = "days" in stated && isOfMove(dayBefore(stated.days.earliest), stated.days.latest);
  let last: string | null = "days" in stated && !isMoved ? stated.days.latest : null;
  let first: string | null = "days" in stated ? stated.days.earliest : null;
  let open = "days" in stated && first === null;
  let boundBy: string | null = null;
  for (const one of relations)
    if ("first" in one) {
      if (one.last !== null && (last === null || one.last < last) && !isOfMove(one.first, one.last)) {
        last = one.last;
        boundBy = one.id;
      }
      if (one.first === null) open = true;
      else if (first === null || one.first < first) first = one.first;
    }
  return { stated, relations, first, last, open, boundBy };
}

/** Whether the latest day on which what ends a version may leave it in force is before the date. */
const isOver = ({ last }: Ending, date: string): boolean => last !== null && date > last;

/** Whether the end of the version, the whole of it, has come by the date, with no sight; `false` where its text is not
 *  held. */
// canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
export const endedBy = (state: NormsState, row: Row, date: string): boolean =>
  json<C.Held>(row.held).state === "text" && isOver(endingOf(state, NO_SIGHT, row, null), date);

/** The standing known-through records of the version the call may see, by `knownSeen`, the latest date first. */
const knownRows = (state: NormsState, ctx: CallContext, norm: Row): readonly Row[] =>
  state
    .rows(sql`SELECT * FROM ${KNOWN} WHERE norm = ${text(norm.id)} ORDER BY through DESC, write_order DESC`)
    .filter((row) => notWithdrawn(state, row.id) && knownSeen(state, ctx, norm, row));

/** The latest date a standing known-through record of the version names, with the record. */
function knownThrough(
  state: NormsState,
  ctx: CallContext,
  norm: Row,
): { readonly id: string; readonly through: string } | null {
  const [row] = knownRows(state, ctx, norm);
  return row === undefined ? null : { id: text(row.id), through: text(row.through) };
}

/** The versions of the instrument the call may see, oldest declared first. */
export function versionRows(state: NormsState, ctx: CallContext, key: string): readonly Row[] {
  return state
    .rows(sql`SELECT * FROM ${NORM} WHERE instrument = ${key} ORDER BY coalesce(place, write_order)`)
    .filter((row) => state.normRow(ctx, row.id) !== null);
}

/** The days a version may have started on, as the call may read them: those of its period's start, or, where that
 *  states none, those its two captures leave; `null` where neither gives any. */
// canon:yvha88 — What a period rests on is recorded: a cited passage, or an enactment event
// canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
function startDays(state: NormsState, ctx: CallContext, row: Row): Days | null {
  const start = readBound(state, ctx, periodSeen(state, ctx, row).start);
  if ("days" in start) return start.days;
  const captures = "unstated" in start ? captureDays(state, ctx, row) : null;
  if (captures === null) return null;
  return { earliest: captures.after === null ? null : addDays(captures.after, 1), latest: captures.through };
}

/** The versions of the instrument held and seen that start later than the copy's current-through date. */
function laterVersions(state: NormsState, ctx: CallContext, row: Row, through: string): readonly Row[] {
  if (row.instrument === null) return [];
  return versionRows(state, ctx, text(row.instrument)).filter((other) => {
    const earliest = other.id === row.id ? null : (startDays(state, ctx, other)?.earliest ?? null);
    return earliest !== null && earliest > through;
  });
}

/** The date a codifier's copy is current through, where the date asked is past it; else `null`. */
// canon:4wr2yx — A date past a codifier's current-through date, with no later version held, is undetermined, never in force
function pastThrough(state: NormsState, ctx: CallContext, row: Row, date: string): string | null {
  const copy = copySeen(state, ctx, row);
  const through = copy.declared === "codifier" ? (copy.currentThrough?.date ?? null) : null;
  return through !== null && date > through ? through : null;
}

/** One version against a date, or a portion of it, the overrides of that portion included. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
function versionAt(state: NormsState, ctx: CallContext, row: Row, path: string | null, date: string): C.InForceAnswer {
  const answer = boundedAt(state, ctx, row, path, date);
  if (path === null || answer.answer === "not_in_force" || "textNotHeld" in answer.reason) return answer;
  return overriddenAt(state, ctx, text(row.id), path, date) ?? answer;
}

/** One version, or a portion of it, against a date, by what bounds it alone. */
// canon:z17m3g — "In force on this date?" has four answers, each with its reason
// canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
// canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
// canon:7fzqj5 — A cited or not-found entry is never a measure, and its in-force answer is undetermined
// canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
// canon:4wr2yx — A date past a codifier's current-through date, with no later version held, is undetermined, never in force
function boundedAt(state: NormsState, ctx: CallContext, row: Row, path: string | null, date: string): C.InForceAnswer {
  const id = text(row.id);
  const held = json<C.Held>(row.held);
  if (held.state !== "text") return decided("undetermined", { textNotHeld: held.state }, null);
  const period = periodSeen(state, ctx, row);
  const start = readBound(state, ctx, period.start);
  const ending = endingOf(state, ctx, row, path);
  const { stated: end, first, boundBy } = ending;
  const captures = captureDays(state, ctx, row);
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
  if ("undated" in start) answer = decided("undetermined", { eventUndated: start.undated }, null);
  else if ("unstated" in start && captures === null)
    answer = decided("undetermined", { boundNotStated: "start" }, null);
  else if ("days" in start && (start.days.latest === null || date < start.days.latest))
    answer = decided("undetermined", { boundNotStated: "start" }, null);
  else if (captures !== null && (captures.through === null || date < captures.through))
    answer = decided("undetermined", { boundNotStated: "start" }, null);
  const undatedEnd = ending.relations.find((one) => "undated" in one);
  if (answer === null && undatedEnd !== undefined && "undated" in undatedEnd)
    answer = decided("undetermined", { eventUndated: undatedEnd.undated }, null);
  if (answer === null && "undated" in end) answer = decided("undetermined", { eventUndated: end.undated }, null);
  const moved = ending.relations.find((one) => "first" in one && one.moves && (one.first === null || date > one.first));
  if (answer === null && moved !== undefined) answer = decided("undetermined", { movedBy: moved.id as C.FactId }, null);
  if (answer === null && (ending.open || (first !== null && date > first)))
    answer = decided("undetermined", { boundNotStated: "end" }, null);
  if (answer === null && first === null) {
    const known = knownThrough(state, ctx, row);
    answer =
      known !== null && date <= known.through
        ? decided("in_force", { knownThrough: known.id as C.FactId }, id)
        : decided("undetermined", { boundNotStated: "end" }, null);
  }
  if (answer === null) answer = decided("in_force", { covered: period }, id);
  // A codifier's copy speaks only through its current-through date.
  const past = pastThrough(state, ctx, row, date);
  if (answer.answer === "in_force" && past !== null && laterVersions(state, ctx, row, past).length === 0)
    answer = decided("undetermined", { pastCurrentThrough: past }, null);
  return answer;
}

const ofDates = (norm: Row): Bearing => ({ norm, path: null, only: "dates" });

/** The others of its instrument that a version is read beside past the date its copy is current through, one of which may
 *  start later. */
const besideIt = (state: NormsState, ctx: CallContext, row: Row, date: string): readonly Bearing[] =>
  pastThrough(state, ctx, row, date) === null
    ? []
    : instrumentRows(state, ctx, row)
        .filter((one) => one.id !== row.id)
        .map(ofDates);

/** What an in-force answer read of these versions rests on: each of them, and, for each override of the portion that the
 *  call may see, the norm that overrides it and the revisions of that one that may end it. */
// canon:tnxf4b — The removal of cited material is never silent
function bearingOn(
  state: NormsState,
  ctx: CallContext,
  rows: readonly Row[],
  path: string | null,
  date: string,
): readonly Bearing[] {
  const over = path === null ? [] : rows.flatMap((row) => [...overridesOn(state, ctx, text(row.id), path, date)]);
  return [
    ...rows.flatMap((row) => [{ norm: row, path }, ...besideIt(state, ctx, row, date)]),
    ...over.flatMap(({ row, ends }) => {
      const by = state.normRow(ctx, row.by_norm);
      if (by === null) return [];
      const revisions = ends.map((one) => state.normRow(ctx, one.by)).filter((one) => one !== null);
      const own: Bearing = { norm: by, path: text(row.by_path), only: "own" };
      return [own, ...besideIt(state, ctx, by, date), ...revisions.map(ofDates)];
    }),
  ];
}

/** One version's own answer on a date, with the known-through records and the later versions it rests on. */
export function versionInForce(
  norms: C.Norms,
  ctx: CallContext,
  ask: { readonly norm: C.NormId; readonly date: string },
): Outcome<C.VersionInForce, C.NormUnknown | C.DateMalformed> {
  const state = NormsState.of(norms).serve();
  if (!calendarDate(ask.date)) return refuse("date_malformed");
  const row = state.normRow(ctx, ask.norm);
  if (row === null) return refuse("norm_unknown");
  const answer = versionAt(state, ctx, row, null, ask.date);
  const isKnown = "knownThrough" in answer.reason;
  const past = answer.answer === "in_force" ? pastThrough(state, ctx, row, ask.date) : null;
  return accept({
    answer: withRemoved(state, ctx, () => bearingOn(state, ctx, [row], null, ask.date), answer),
    knownThrough: isKnown
      ? knownRows(state, ctx, row)
          .filter((one) => text(one.through) >= ask.date)
          .map((one) => knownFrom(state, ctx, one))
      : [],
    laterVersions: past === null ? [] : laterVersions(state, ctx, row, past).map((one) => normFrom(state, ctx, one)),
  });
}

/** How a norm stands over a stretch of days: `in` where it is the version in force on one of them; `out` where, on
 *  each, its own bounds or a relation exclude it, or its instrument's in-force answer is another version or none; else
 *  `undetermined`. */
export type HeldOver = "in" | "out" | "undetermined";

/** The days on which `boundedAt`'s answer for a version, or a portion of it, may change: where its start's band begins
 *  and ends, the same of its captures, and the day after each last day its end, a relation, any known-through record or
 *  a current-through date leaves it. Every known-through record counts, not the latest alone: whoever leaves one out
 *  falls back on an earlier. */
function turns(state: NormsState, ctx: CallContext, row: Row, path: string | null): readonly string[] {
  const start = readBound(state, ctx, periodSeen(state, ctx, row).start);
  const { stated: end, relations } = endingOf(state, ctx, row, path);
  const captured = captureDays(state, ctx, row);
  const begins = [...("days" in start ? [start.days.earliest, start.days.latest] : []), captured?.through ?? null];
  const lasts = [
    captured?.after ?? null,
    ...("days" in end ? [end.days.earliest, end.days.latest] : []),
    ...relations.flatMap((one) => ("first" in one ? [one.first, one.last] : [])),
    ...knownRows(state, ctx, row).map((one) => text(one.through)),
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
  const met = competing.flatMap((one) => turns(state, ctx, one, null)).filter((day) => day > from && day <= to);
  const over = new Map<string, HeldOver>(rows.map((one) => [text(one.id), "out"]));
  for (const day of new Set([from, ...met])) {
    const answers = answersAt(state, ctx, competing, null, competing, day);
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
 *  and by the later's; `null` for one resting on none the call may see. */
// canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
function captureDays(
  state: NormsState,
  ctx: CallContext,
  row: Row,
): { readonly after: string | null; readonly through: string | null } | null {
  const basis = basisSeen(state, ctx, row);
  if (basis === null || !("captures" in basis)) return null;
  const [earlier, later] = basis.captures;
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
function laterThan(state: NormsState, ctx: CallContext, row: Row, other: Row): Come {
  if (other.supersedes === row.id) return "no";
  const [start, from] = [startDays(state, ctx, row), startDays(state, ctx, other)];
  if (from?.earliest != null) {
    const end = readBound(state, ctx, periodSeen(state, ctx, row).end);
    if (start?.latest != null && start.latest <= from.earliest) return "no";
    if ("days" in end && end.days.latest !== null && end.days.latest < from.earliest) return "no";
  }
  if (row.supersedes === other.id && start !== null && canonical(start) === canonical(from)) return "no";
  return start?.earliest != null && from?.latest != null && start.earliest > from.latest ? "yes" : "undetermined";
}

/** Each norm that may be a later revision of the overriding norm's own key: a version of its instrument the call may
 *  see, or, where it has no key, the norm that supersedes it. */
// canon:3nfd2b — Norms that share an instrument key are its versions
function revisionRows(state: NormsState, ctx: CallContext, norm: Row): readonly Row[] {
  const next = successorOf(state, ctx, text(norm.id));
  const alone = [norm, next === null ? null : state.normRow(ctx, next)].filter((one) => one !== null);
  return competingOf(norm.instrument === null ? alone : instrumentRows(state, ctx, norm)).filter(
    (one) => one.id !== norm.id,
  );
}

/** Each of these, by which an override until one ends, and whether it has by the date: it starts later and has
 *  started. */
const revisionsOf = (state: NormsState, ctx: CallContext, norm: Row, date: string): C.OverrideHeld["ends"] =>
  revisionRows(state, ctx, norm).map((one) => {
    const both = [comeBy(startDays(state, ctx, one), date), laterThan(state, ctx, one, norm)];
    const ended = both.includes("no") ? "no" : both.includes("undetermined") ? "undetermined" : "yes";
    return { by: text(one.id) as C.NormId, ended };
  });

/** The standing overrides of a version's portion the call may see, by a norm it may see, the first recorded first, each
 *  with the overriding norm and the event that ends it (`null` where a later revision does). */
function overridesSeen(
  state: NormsState,
  ctx: CallContext,
  norm: string,
  path: string,
): readonly { readonly row: Row; readonly by: Row; readonly event: EventId | null }[] {
  return state
    .rows(sql`SELECT * FROM ${OVERRIDE} WHERE target_norm = ${norm} AND target_path = ${path} ORDER BY write_order`)
    .flatMap((row) => {
      if (!notWithdrawn(state, row.id) || factSeen(state, ctx, text(row.id)) === null) return [];
      const by = state.normRow(ctx, row.by_norm);
      return by === null ? [] : [{ row, by, event: json<{ event?: EventId }>(row.until).event ?? null }];
    });
}

/** The standing overrides of a version's portion, as `overridesSeen` finds them: each with what the overriding
 *  portion's own bounds answer on the date, and with what ends it. */
// canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
function* overridesOn(
  state: NormsState,
  ctx: CallContext,
  norm: string,
  path: string,
  date: string,
): Iterable<Omit<C.OverrideHeld, "override"> & { readonly row: Row }> {
  for (const { row, by, event } of overridesSeen(state, ctx, norm, path)) {
    const own = boundedAt(state, ctx, by, text(row.by_path), date).answer;
    const ends =
      event === null
        ? revisionsOf(state, ctx, by, date)
        : [{ by: event, ended: comeBy(eventDays(state, ctx, event), date) }];
    yield { row, own, ends };
  }
}

/** How the version's portion is overridden on the date, or `null` where nothing overrides it: by a portion the call may
 *  see whose own bounds don't exclude it, until an event, or a later revision of its own key, has come. The first
 *  recorded that overrides it answers; only where none does, the first of which that can't be told. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
function overriddenAt(
  state: NormsState,
  ctx: CallContext,
  norm: string,
  path: string,
  date: string,
): C.InForceAnswer | null {
  let unsure: C.InForceAnswer | null = null;
  for (const { row, own, ends } of overridesOn(state, ctx, norm, path, date)) {
    if (own === "not_in_force" || ends.some(({ ended }) => ended === "yes")) continue;
    const overriddenBy = { norm: text(row.by_norm) as C.NormId, path: text(row.by_path) as PortionPath };
    if (own === "in_force" && ends.every(({ ended }) => ended === "no"))
      return decided("overridden", { overriddenBy }, norm);
    unsure ??= decided("undetermined", { overriddenBy }, null);
  }
  return unsure;
}

export const overridesAt: typeof C.overridesAt = (norms, ctx, { norm, path, date }) => {
  const state = NormsState.of(norms).serve();
  if (!calendarDate(date)) return refuse("date_malformed");
  const row = state.normRow(ctx, norm);
  if (row === null) return refuse("norm_unknown");
  if (!holdsPortion(state, ctx, row, path)) return refuse("portion_unknown");
  return accept(
    [...overridesOn(state, ctx, norm, path, date)].map(({ row: held, ...on }) => ({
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

/** Whether the version holds a portion at the path the call may see, by `portionSeen`. */
const holdsPortion = (state: NormsState, ctx: CallContext, row: Row, path: string) =>
  portionSeen(state, ctx, row, portionRow(state, text(row.id), path));

/** The norm alone where it has no key, else its instrument's versions the call may see. */
const instrumentRows = (state: NormsState, ctx: CallContext, row: Row): readonly Row[] =>
  row.instrument === null ? [row] : versionRows(state, ctx, text(row.instrument));

/** One version's own answer, and whether it holds what is asked about: always where that is the whole. */
type VersionAnswer = { readonly id: C.NormId; readonly answer: C.InForceAnswer; readonly holds: boolean };

/** Each version's own answer on a date: of the portion where it holds it, else of the whole of it. */
const answersAt = (
  state: NormsState,
  ctx: CallContext,
  rows: readonly Row[],
  path: string | null,
  holding: readonly Row[],
  date: string,
): readonly VersionAnswer[] =>
  rows.map((row) => {
    const holds = holding.includes(row);
    return { id: text(row.id) as C.NormId, answer: versionAt(state, ctx, row, holds ? path : null, date), holds };
  });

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
  // A law that was moved says so, though earlier versions of it are held, or nobody would learn where it went. Asked of
  // another version, the answer names the one that was moved, since the relation alone doesn't.
  const [open] = unsure;
  if (covering.length === 0 && unsure.length === 1 && open?.id === asked && "movedBy" in open.answer.reason)
    return open.answer;
  if (covering.length > 1) return decided("undetermined", { versionsCover: covering.map((v) => v.id) }, null);
  if (covering.length + unsure.length > 0)
    return decided("undetermined", { noVersionDecides: [...covering, ...unsure].map((v) => v.id) }, null);
  return answers.at(-1)?.answer ?? decided("undetermined", { noVersionDecides: [] }, null);
}

/** The days on which an override of a version's portion may begin or cease to displace it: those of the overriding
 *  portion's own bounds, and both days between which what ends it comes. */
const overrideTurns = (state: NormsState, ctx: CallContext, norm: string, path: string): readonly string[] =>
  overridesSeen(state, ctx, norm, path).flatMap(({ row, by, event }) => {
    const ends =
      event === null
        ? revisionRows(state, ctx, by).map((one) => startDays(state, ctx, one))
        : [eventDays(state, ctx, event)];
    return [
      ...turns(state, ctx, by, text(row.by_path)),
      ...ends.flatMap((days) => [days?.earliest ?? [], days?.latest ?? []].flat()),
    ];
  });

/** The days on which what `inForce`, `versionInForce` or `overridesAt` answers may turn, of every version of the
 *  norm's instrument, one that competes no more included: `overridesAt` answers of that one too. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export const inForceTurns: typeof C.inForceTurns = (norms, ctx, { norm, path }) => {
  const state = NormsState.of(norms).serve();
  const row = state.normRow(ctx, norm);
  if (row === null) return refuse("norm_unknown");
  if (path !== null && !holdsPortion(state, ctx, row, path)) return refuse("portion_unknown");
  const days = instrumentRows(state, ctx, row).flatMap((one) =>
    path === null || !holdsPortion(state, ctx, one, path)
      ? turns(state, ctx, one, null)
      : [...turns(state, ctx, one, path), ...overrideTurns(state, ctx, text(one.id), path)],
  );
  // The day after the last a calendar holds is none.
  return accept({ days: [...new Set(days.filter(calendarDate))].sort() });
};

/** What was in force on a date: of the norm alone where it has no key, else of its instrument's versions. */
// canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
// canon:7twzkr — The in-force read writes nothing
export function inForceOf(
  state: NormsState,
  ctx: CallContext,
  ask: C.InForceAsk,
): Outcome<C.InForceAnswer, C.NormUnknown | C.PortionUnknown | C.DateMalformed> {
  if (!calendarDate(ask.date)) return refuse("date_malformed");
  const path = ask.path;
  let rows: readonly Row[];
  if ("norm" in ask) {
    const row = state.normRow(ctx, ask.norm);
    if (row === null) return refuse("norm_unknown");
    if (path !== null && !holdsPortion(state, ctx, row, path)) return refuse("portion_unknown");
    rows = instrumentRows(state, ctx, row);
  } else rows = versionRows(state, ctx, ask.instrument);
  const holding = path === null ? rows : rows.filter((row) => holdsPortion(state, ctx, row, path));
  if (path !== null && holding.length === 0) return refuse("portion_unknown");
  const competing = competingOf(rows);
  const asked = "norm" in ask ? ask.norm : null;
  const answer = amongVersions(answersAt(state, ctx, competing, path, holding, ask.date), asked);
  return accept(withRemoved(state, ctx, () => bearingOn(state, ctx, competing, path, ask.date), answer));
}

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
): Answer<C.InForceAnswer, C.ArgumentsMalformed | C.NormUnknown | C.PortionUnknown | C.DateMalformed> {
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
  return norm !== null
    ? inForceOf(state, ctx, { norm: norm as C.NormId, path, date })
    : inForceOf(state, ctx, { instrument: instrument as never, path, date });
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
