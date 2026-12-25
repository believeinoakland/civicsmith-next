// The occurrences that stand overdue as a call is made. No due date is held, so each is derived at the read, under the
// call's own sight, and none is taken from what was recorded. The instances of each obligation's trigger are gone
// through backward, a stretch of days at a time, and only until those found are sure to come before all that is left.
import { bounds, due as civilDue, type Lead } from "@civicsmith/found-civil-time";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { type DueDate, dueDate } from "@civicsmith/substrate-calendar";
import type * as C from "../contract.ts";
import type { InForceRead, ObligationFields, ObligationId, OverdueOccurrence, SourceUnread } from "../contract.ts";
import { fieldsOf, type Held, inForceOn, periodOf, seenHeld } from "./held.ts";
import {
  askOf,
  dayOf,
  deriveOccurrence,
  dueValue,
  governingMatch,
  instantOf,
  isKey,
  occurrenceKey,
  timedFromTrigger,
  triggersOf,
  windowStart,
} from "./occurrences.ts";
import { accept, refuse } from "./outcome.ts";
import { addDays, canonical, pageLimit, secondOf, text } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { OBLIGATION } from "./tables.ts";
import { benchmarkedFor } from "./transitions.ts";

const DAY_MS = 86_400_000;
/** The first stretch of days gone through at once, and the longest, each being twice the one before. */
const STRETCH_DAYS = 31;
const STRETCH_MAX = 124;
/** How far ahead of the day a trigger is looked for whose due date comes before it, in days: two years. */
const AHEAD_DAYS = 731;
/** How many days a due date counted from a day alone may lie off one counted from an event of that day: by its hour, or
 *  by a holiday a member corrected. */
const MARGIN_DAYS = 5;

/** An obligation's trigger as it is gone through: the days still to look in, how many at the next step, and the latest
 *  moment at which an occurrence still to be found may have come overdue. */
type Walk = {
  readonly held: Held;
  readonly id: ObligationId;
  readonly fields: ObligationFields;
  readonly inForce: InForceRead;
  readonly from: string;
  readonly seen: Set<string>;
  to: string | null;
  days: number;
  left: number;
};

/** The moment from which an occurrence with the due date stands overdue: the end of the date, or of the latest day it
 *  may fall on; `null` where it is none that passes. */
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
function passedAt(due: DueDate): number | null {
  const value = dueValue(due);
  if (value === null) return null;
  let last = Number.NEGATIVE_INFINITY;
  for (const one of typeof value === "object" && "candidates" in value ? value.candidates : [value]) {
    const span = bounds(one);
    if ("refused" in span || span.latest === null) return null;
    last = Math.max(last, Date.parse(span.latest));
  }
  return last;
}

/** The moment at which what a trigger on the day starts comes overdue, or `null` where that is not to be told of a day
 *  alone. A later trigger's is never earlier. */
function passedOn(state: ObligationsState, ctx: CallContext, fields: ObligationFields, day: string): number | null {
  const when = { value: day, precision: "day", zone: state.zone() } as const;
  const { due } = fields;
  // Calendar counts a lead before an event it holds alone, so here civil time counts it back from the day.
  if (due.basis === "dependency")
    return passedAt(civilDue({ ...due, lead: due.lead as Lead, precedes: when, jurisdiction: state.jurisdiction() }));
  const ask = askOf(fields, { kind: "date", ref: day, when, label: null });
  if (ask === null) return null;
  const counted = dueDate(state.calendar, ctx, ask);
  return counted.ok ? passedAt(counted.value) : null;
}

/** The latest moment at which anything started on the day or before it comes overdue. */
function latestBy(state: ObligationsState, ctx: CallContext, fields: ObligationFields, day: string): number {
  const after = addDays(day, MARGIN_DAYS);
  const passed = passedOn(state, ctx, fields, after);
  if (passed !== null) return passed;
  // What must come before an event is due before it.
  return fields.due.basis === "dependency" ? Date.parse(`${after}T00:00:00Z`) : Number.POSITIVE_INFINITY;
}

/** The latest day, of those from the first to the last, on which something started may have come overdue by the moment;
 *  `null` where there is none. */
function lastDayBy(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  first: string,
  last: string,
  until: number,
): string | null {
  const mayHave = (day: string): boolean => {
    const passed = passedOn(state, ctx, fields, addDays(day, -MARGIN_DAYS));
    return passed === null || passed <= until;
  };
  if (!mayHave(first)) return null;
  let [low, high] = [0, Math.round((Date.parse(last) - Date.parse(first)) / DAY_MS)];
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (mayHave(addDays(first, middle))) low = middle;
    else high = middle - 1;
  }
  return addDays(first, low);
}

/** Where the walk through an obligation's trigger begins, for what came overdue by the moment. A due date counted from
 *  the trigger may come before it, so days ahead are looked in too. */
function walkOf(state: ObligationsState, ctx: CallContext, held: Held, asOf: Instant, until: number): Walk {
  const fields = fieldsOf(held);
  const today = dayOf(state, asOf);
  const from = windowStart(state, held, today);
  const ahead = timedFromTrigger(fields.due) ? addDays(today, AHEAD_DAYS) : today;
  const to = lastDayBy(state, ctx, fields, from, ahead, until);
  return {
    held,
    id: text(held.row.id) as ObligationId,
    fields,
    inForce: inForceOn(state, ctx, fields, today, periodOf(state, ctx, fields)),
    from,
    seen: new Set(),
    to,
    days: STRETCH_DAYS,
    left: to === null ? Number.NEGATIVE_INFINITY : latestBy(state, ctx, fields, to),
  };
}

/** Goes one stretch of days further back, and answers what stands overdue of it as of the instant. An occurrence the call
 *  sees matched is met, met late, discharged or undetermined, and never overdue, so it is not derived. An event that
 *  gives no date starts one that can be overdue only by a date stated. */
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
async function step(
  state: ObligationsState,
  ctx: CallContext,
  walk: Walk,
  asOf: Instant,
  miss: (one: SourceUnread) => void,
): Promise<readonly OverdueOccurrence[]> {
  const { id, fields, held } = walk;
  const last = walk.to as string;
  const start = addDays(last, 1 - walk.days);
  const first = start > walk.from ? start : walk.from;
  walk.to = first === walk.from ? null : addDays(first, -1);
  walk.days = Math.min(walk.days * 2, STRETCH_MAX);
  walk.left = walk.to === null ? Number.NEGATIVE_INFINITY : latestBy(state, ctx, fields, walk.to);
  const { items, unread, resting } = await triggersOf(
    state,
    ctx,
    id,
    fields,
    first,
    last,
    "concerning",
    !timedFromTrigger(fields.due),
  );
  unread.forEach(miss);
  const version = Number(held.row.version);
  const found: OverdueOccurrence[] = [];
  for (const trigger of items) {
    const key = occurrenceKey(id, trigger.kind, trigger.ref);
    if (walk.seen.has(key)) continue;
    walk.seen.add(key);
    if (governingMatch(state, ctx, id, key, asOf) !== null) continue;
    const rests = resting.get(trigger.ref) ?? null;
    const one = deriveOccurrence(state, ctx, id, version, fields, trigger, asOf, walk.inForce, rests);
    one.unread.forEach(miss);
    if (one.occurrence.state !== "overdue") continue;
    const passed = passedAt(one.occurrence.due as unknown as DueDate);
    if (passed === null) throw new TypeError("obligations: an occurrence is overdue with no due date that passed");
    found.push({ obligation: id, version, occurrence: one.occurrence, since: secondOf(passed) as Instant });
  }
  return found;
}

/** An overdue occurrence's place in the order they are answered in: what it says of itself. */
type Place = { readonly since: string; readonly obligation: string; readonly key: string };

const placeOf = ({ since, obligation, occurrence }: OverdueOccurrence): Place => ({
  since,
  obligation,
  key: occurrence.key,
});

/** The latest to come overdue first, and those of one moment by their obligations and keys. */
const inOrder = (a: Place, b: Place): number => {
  if (a.since !== b.since) return a.since > b.since ? -1 : 1;
  if (a.obligation !== b.obligation) return a.obligation < b.obligation ? -1 : 1;
  return a.key === b.key ? 0 : a.key < b.key ? -1 : 1;
};

/** The place a position names, or `null` where it is not of the form this read makes. */
function placeAt(position: string): Place | null {
  let named: unknown;
  try {
    named = JSON.parse(position);
  } catch {
    return null;
  }
  if (!Array.isArray(named) || named.length !== 3) return null;
  const [since, obligation, key] = named;
  return instantOf(since) === null || typeof obligation !== "string" || !isKey(key) ? null : { since, obligation, key };
}

/** The adopted obligations the call may see, but those of a person under a law that is a benchmark for them today. */
// canon:sdy0jj — A departure is called nonconforming or violated only against a norm that binds the body; against a benchmark it is a comparison
function adopted(state: ObligationsState, ctx: CallContext, named: Held | null): readonly Held[] {
  const benchmarked = benchmarkedFor(state, ctx);
  const held =
    named === null
      ? state
          .rows(sql`SELECT id FROM ${OBLIGATION} WHERE withdrawn_at IS NULL ORDER BY id`)
          .flatMap(({ id }) => seenHeld(state, ctx, id) ?? [])
      : [named].filter(({ row }) => row.withdrawn_at === null);
  return held.filter(({ row }) => !benchmarked(text(row.id)));
}

/** A page of the occurrences that stand overdue as of now. Each round goes back to a moment twice as far as the last,
 *  in every obligation, and all that came overdue after that moment is then found. A position is what the last
 *  occurrence answered says of itself, so it holds though that one was met since. */
// canon:4ahvgz — Every read of occurrences names the date it is read as of
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export async function overdueNowRead(
  state: ObligationsState,
  ctx: CallContext,
  ask: Parameters<typeof C.overdueNow>[2],
): Promise<Outcome<C.OverdueNow, "arguments_malformed" | "obligation_unknown" | "position_malformed">> {
  const limit = pageLimit(ask.limit);
  if (limit === null) return refuse("arguments_malformed");
  const named = ask.obligation === null ? null : seenHeld(state, ctx, ask.obligation);
  if (ask.obligation !== null && named === null) return refuse("obligation_unknown");
  const after = ask.after === null ? null : placeAt(ask.after);
  if (ask.after !== null) {
    const isOne = after !== null && (ask.obligation === null || ask.obligation === after.obligation);
    if (!isOne || seenHeld(state, ctx, after.obligation) === null) return refuse("position_malformed");
  }
  const asOf = state.now();
  const until = after === null ? Date.parse(asOf) : Date.parse(after.since);
  const unread: SourceUnread[] = [];
  const miss = (one: SourceUnread): void => {
    if (!unread.some((x) => x.source === one.source && x.why === one.why && x.code === one.code)) unread.push(one);
  };
  const walks = adopted(state, ctx, named).map((held) => walkOf(state, ctx, held, asOf, until));
  const found: OverdueOccurrence[] = [];
  for (let days = STRETCH_DAYS; ; days *= 2) {
    const back = until - days * DAY_MS;
    for (const walk of walks)
      while (walk.to !== null && walk.left > back) found.push(...(await step(state, ctx, walk, asOf, miss)));
    const isWhole = walks.every((walk) => walk.to === null);
    const sure = found.filter(
      (one) => (isWhole || Date.parse(one.since) > back) && (after === null || inOrder(after, placeOf(one)) < 0),
    );
    if (!isWhole && sure.length <= limit) continue;
    const items = sure.sort((a, b) => inOrder(placeOf(a), placeOf(b))).slice(0, limit);
    const end = items.at(-1);
    const next = sure.length > limit && end !== undefined ? placeOf(end) : null;
    return accept({
      asOf,
      items,
      next: next === null ? null : canonical([next.since, next.obligation, next.key]),
      unread,
    });
  }
}
