// How often a progression's stage was met late, over what the whole team may see: the meetings a body held whose minutes
// appeared more than so many days after, of how many. A case is an item placed in the stage the late one presupposes;
// what was placed in the late stage belongs to a case only where something held says so.
import { bounds, type DateTime, isCalendarDate, localDay } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { EntityId, Page } from "@civicsmith/substrate-entities";
import {
  dateGiven,
  eventListed,
  type TeamDocument,
  type TeamEvent,
  type TeamTime,
  teamTime,
} from "@civicsmith/substrate-time";
import type { LateStageAsked, LateStageCase, LateStageCount, LateStageMeasure } from "../contract.ts";
import { entityHeld } from "./acts.ts";
import { zoneGoverned } from "./local-facts.ts";
import { accept, refuse } from "./outcome.ts";
import { isOpenPlacing } from "./placed.ts";
import { definition, followed, latestOf, stageDue } from "./progressions.ts";
import { idText, text } from "./shapes.ts";
import type { CalendarState } from "./state.ts";
import { PLACEMENT } from "./tables.ts";
import { eventIdOf } from "./time.ts";

export const LATE_STAGE = "late_stage" as const;
/** The most cases one measure counts: past it no count is given, since a part of them would be told as the whole. */
const LATE_STAGE_CASES_MAX = 2000;
/** The most days a stage may be asked late by. */
const DAYS_MAX = 3650;
/** The most cases one page of them holds. */
const PAGE_MAX = 500;

/** What is asked, judged against what is held now. */
type Judged = {
  readonly progression: string;
  readonly stage: string;
  readonly presupposed: string;
  readonly days: number;
  readonly since: string | null;
  readonly entity: EntityId | null;
};

/** What is asked as it can be counted, or `null`: the current version of the progression holds the stage, which
 *  presupposes one other; the days are a whole number; the entity, where one is named, is registered and of a kind the
 *  progression follows; and nothing else is asked. */
// canon:s0whc2 — A measure's scope is defined by the registry, never hand-picked
function judged(state: CalendarState, ctx: CallContext, asked: LateStageAsked): Judged | null {
  const { scope, since, asks } = asked;
  const { stage: key, days } = asks;
  if (Object.keys(asks).length !== 2 || typeof key !== "string" || typeof days !== "number") return null;
  if (!Number.isInteger(days) || days < 0 || days > DAYS_MAX) return null;
  if (scope.progression === null || (since !== null && !isCalendarDate(since))) return null;
  const def = definition(state, scope.progression, null);
  const stage = def?.stages.find((one) => one.key === key);
  const [presupposed, ...others] = stage?.after ?? [];
  if (def === null || presupposed === undefined || others.length > 0) return null;
  const entity = scope.entity === null ? null : entityHeld(state, ctx, scope.entity);
  if (scope.entity !== null && (entity === null || !followed(state, ctx, def, entity))) return null;
  return { progression: def.key, stage: key, presupposed, days, since, entity };
}

/** The first and the last local day a date may fall on, each `null` where it states none. */
type Days = { readonly first: string | null; readonly last: string | null };

const NO_DAY: Days = { first: null, last: null };

/** A day stated as a day is that day wherever it is read; any other date falls on the jurisdiction's local days. */
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
function daysOf(state: CalendarState, when: DateTime | null): Days {
  if (when === null) return NO_DAY;
  if (when.precision === "day") return { first: when.value, last: when.value };
  const span = bounds(when);
  if ("refused" in span) return NO_DAY;
  const zone = when.precision === "edtf" ? when.zone : (zoneGoverned(state) ?? when.zone);
  const day = (instant: string | null, back: number): string | null => {
    if (instant === null) return null;
    const read = localDay(instantAt(Date.parse(instant) - back, "second"), zone);
    return typeof read === "string" ? read : null;
  };
  // A span ends at the first instant after it, so its last day is that of the second before.
  return { first: day(span.earliest, 0), last: day(span.latest, 1000) };
}

/** The days one thing may have fallen on, where it states several dates: from the earliest to the latest, since which
 *  of them it was is not told; an end no date bounds is open. */
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
// canon:8ghvb1 — Undetermined is a first-class answer
function joined(dates: readonly Days[]): Days {
  const end = (of: (one: Days) => string | null, at: 0 | -1): string | null => {
    const ends = dates.map(of);
    return ends.includes(null) ? null : ((ends as string[]).sort().at(at) ?? null);
  };
  return { first: end((one) => one.first, 0), last: end((one) => one.last, -1) };
}

/** The days a document may have been published on, by the dates it states of that; it has no when of its own. */
// canon:m5d9k3 — A stage is timed from the event's own date, never from when the team captured the document
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
const publishedOn = (state: CalendarState, { published }: TeamDocument): Days =>
  joined(published.map((date) => daysOf(state, date as DateTime)));

/** The days an event may have fallen on, as the whole team sees it; no day where it was put off or canceled, or where the
 *  passage cited for its day was found not to give it. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:8ghvb1 — Undetermined is a first-class answer
const heldOn = (state: CalendarState, event: TeamEvent): Days =>
  event.isDayUnfound === true ? NO_DAY : daysOf(state, dateGiven(event) as DateTime | null);

/** Something placed in the late stage: the days it may have appeared on, what it is said to belong to, and whether that
 *  names any event, one the team does not see among them. */
type Later = { readonly item: string; readonly on: Days; readonly of: ReadonlySet<string>; readonly names: boolean };

/** A placed event or document as the whole team may see it. An event belongs to what it concerns or answers; a
 *  document, to the events it attests. */
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
function laterOf(state: CalendarState, team: TeamTime, item: Id<string>): Later | null {
  if (eventIdOf(item) === null) {
    const document = team.document(item);
    if (document === null) return null;
    const { attests } = document;
    return { item, on: publishedOn(state, document), of: new Set(attests), names: attests.length > 0 };
  }
  const event = team.event(item);
  if (event === null) return null;
  const of = new Set<string>([...event.concerns, ...event.answers]);
  const names = event.namesUnseen || [...of].some((id) => eventIdOf(id) !== null);
  return { item: event.id, on: heldOn(state, event), of, names };
}

/** One thing the late stage was owed for: the days it may have fallen on, and what belongs to it of the late stage. */
type Case = { readonly days: Days; readonly later: Map<string, Later> };

/** The latest day a stage may be met on without being late, counted from a day on the local calendar. */
function lastDay(state: CalendarState, from: string, days: number): string | null {
  if (days === 0) return from;
  const zone = zoneGoverned(state) ?? "UTC";
  const due = stageDue(state, { due: "after", amount: days, unit: "days" }, { value: from, precision: "day", zone });
  return due === null ? null : latestOf(due).value;
}

/** Whether a case bears lateness out: late where everything belonging to it appeared, on every reading of its dates,
 *  after the last day; on time where anything appeared by then; else it cannot be told, as where nothing was placed,
 *  which says that the team placed nothing and never that nothing appeared, or as for a meeting put off, whose new day
 *  is not known. What is dated before the case itself settles nothing. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:r6qz6p — A statement of absence names the search level it was found at
function bears(state: CalendarState, one: Case, asked: Judged, today: string): LateStageCase["bears"] {
  const { first, last } = one.days;
  if (first === null || last === null) return "undetermined";
  if (asked.since !== null && first < asked.since) return "undetermined";
  const soonest = lastDay(state, first, asked.days);
  const latest = lastDay(state, last, asked.days);
  if (soonest === null || latest === null) return "undetermined";
  const dates = [...one.later.values()]
    .map((later) => later.on)
    .filter((date) => date.first === null || date.first <= today)
    .map((date) => (date.last !== null && date.last < first ? NO_DAY : date));
  if (dates.some((date) => date.last !== null && date.last <= soonest)) return "against";
  return dates.length > 0 && dates.every((date) => date.first !== null && date.first > latest) ? "out" : "undetermined";
}

/** Every case in the scope as of the instant, by its item's id in order, with how it bears; or `null` where they are
 *  more than one measure counts. An event canceled owes nothing and is none; so is one dated after the instant, or
 *  before the day counted from. One item placed in two instances is one case. What was placed in the late stage belongs
 *  to the cases it names. Where it names no event at all, it belongs to the one item its instance holds in the stage
 *  presupposed, a case or not; where that holds several, or where the event it names is no case, to none, since what
 *  concerns another meeting says nothing of this one. None is late in an instance of which something placed in the late
 *  stage was withdrawn, as the whole team saw it: that can't be told, until a member takes it out. One withdrawn from the
 *  stage presupposed still counts for how many that held, so that nothing comes to belong to another for it. Only a placing
 *  open to the whole team counts for anything (`isOpenPlacing`). */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:jh23xx — A measured pattern: the legitimate form of what a verdict would be
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:p80hn5 — A fact from a public document follows that document's visibility
function casesOf(
  state: CalendarState,
  ctx: CallContext,
  asked: Judged,
  asOf: Instant,
): readonly LateStageCase[] | null {
  const team = teamTime(state.time, ctx);
  const zone = zoneGoverned(state) ?? "UTC";
  const now = localDay(instantAt(Date.parse(asOf), "second"), zone);
  if (typeof now !== "string") return null;
  const held = state.rows(
    sql`SELECT entity, stage, item, made_at FROM ${PLACEMENT} WHERE progression = ${asked.progression} AND (${asked.entity} IS NULL OR entity = ${asked.entity}) AND stage IN (SELECT value FROM json_each(${canonicalJson([asked.stage, asked.presupposed])})) ORDER BY entity, seq`,
  );
  const rows = held.filter((row) => isOpenPlacing(state, ctx, team, row));
  const cases = new Map<string, Case | null>();
  let counted = 0;
  const instances = new Map<
    string,
    { readonly held: Set<string>; readonly gone: Set<string>; readonly later: string[] }
  >();
  /** The instances in whose late stage something was placed of which what was open to the team was withdrawn. */
  const withdrawn = new Set<string>();
  for (const row of rows) {
    const entity = text(row.entity);
    const instance = instances.get(entity) ?? { held: new Set<string>(), gone: new Set<string>(), later: [] };
    instances.set(entity, instance);
    const isWithdrawn = eventIdOf(text(row.item)) !== null && team.withdrawn(text(row.item) as Id<string>);
    if (row.stage === asked.stage) {
      if (isWithdrawn) withdrawn.add(entity);
      instance.later.push(text(row.item));
      continue;
    }
    const placed = text(row.item) as Id<string>;
    if (isWithdrawn) instance.gone.add(placed);
    const event = eventIdOf(placed) === null ? null : team.event(placed);
    const document = eventIdOf(placed) === null ? team.document(placed) : null;
    if (event === null && document === null) continue;
    const id = event?.id ?? placed;
    if (!cases.has(id)) {
      const days = event !== null ? heldOn(state, event) : document !== null ? publishedOn(state, document) : NO_DAY;
      const outside =
        event?.status === "canceled" ||
        (days.first !== null && days.first > now) ||
        (asked.since !== null && days.last !== null && days.last < asked.since);
      cases.set(id, outside ? null : { days, later: new Map() });
      if (!outside) counted += 1;
      if (counted > LATE_STAGE_CASES_MAX) return null;
    }
    instance.held.add(id);
  }
  /** The cases beside which something was withdrawn that may have been there in time. */
  const beside = new Set([...instances].flatMap(([entity, { held }]) => (withdrawn.has(entity) ? [...held] : [])));
  for (const { held, gone, later } of instances.values())
    for (const item of later) {
      const one = laterOf(state, team, item as Id<string>);
      if (one === null) continue;
      const named = [...one.of].filter((id) => cases.has(id));
      const alone = !one.names && held.size + gone.size === 1;
      for (const id of alone ? held : named) cases.get(id)?.later.set(one.item, one);
    }
  return [...cases]
    .flatMap(([id, one]): readonly LateStageCase[] => {
      if (one === null) return [];
      const how = bears(state, one, asked, now);
      // canon:8ghvb1 — Undetermined is a first-class answer
      return [{ item: id as Id<string>, bears: how === "out" && beside.has(id) ? "undetermined" : how }];
    })
    .sort((a, b) => (a.item < b.item ? -1 : 1));
}

// canon:jh23xx — A measured pattern: the legitimate form of what a verdict would be
// canon:q38tsa — A measure is reported whichever way it cuts
export const lateStageOf = (serve: () => CalendarState): LateStageMeasure => ({
  judge: (ctx, asked) => judged(serve(), ctx, asked) !== null,
  measure: (ctx, asked, asOf): LateStageCount | null => {
    const state = serve();
    const what = judged(state, ctx, asked);
    const cases = what === null ? null : casesOf(state, ctx, what, asOf);
    if (cases === null) return null;
    const count = (bearing: LateStageCase["bears"]) => cases.filter((one) => one.bears === bearing).length;
    return { holds: count("out"), of: cases.length, undetermined: count("undetermined") };
  },
  observations: (ctx, asked, after, limit): Outcome<Page<LateStageCase>, "position_malformed"> => {
    const state = serve();
    if (after !== null && idText(after) === null) return refuse("position_malformed");
    const what = judged(state, ctx, asked);
    const cases = what === null ? null : casesOf(state, ctx, what, state.now());
    // The cases counted are open to the whole team; one an assistant's or another narrow sight does not reach is left
    // out all the same.
    const seen = (cases ?? []).filter(
      ({ item }) =>
        (after === null || item > after) &&
        (eventIdOf(item) === null ? state.sees(ctx, item) : eventListed(state.time, ctx, item) !== null),
    );
    const items = seen.slice(0, Math.max(1, Math.min(Math.trunc(limit) || 1, PAGE_MAX)));
    return accept({ items, next: seen.length > items.length ? (items.at(-1)?.item ?? null) : null });
  },
});
