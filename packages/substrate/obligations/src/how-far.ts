// How far the instances of an obligation's trigger are looked for. A trigger still to come starts nothing yet, but where
// the due date is counted back from it, as a notice three days before a meeting is, or is a day stated by itself, what
// it starts may be due, and overdue, before its day. How far ahead that can be is said here alone, for the consumer that
// records, for what stands overdue now, and for the reads as of an instant.
import { bounds, due as civilDue, type Lead } from "@civicsmith/found-civil-time";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type DueDate, dueDate } from "@civicsmith/substrate-calendar";
import { dueAsked } from "@civicsmith/substrate-obligation-forms";
import type { ObligationFields, OccurrenceTrigger } from "../contract.ts";
import { fieldsOf, type Held } from "./held.ts";
import {
  comesAt,
  dayOf,
  dueOf,
  dueValue,
  type EventsRead,
  isEndless,
  type Triggers,
  timedFromTrigger,
  triggersOf,
} from "./occurrences.ts";
import { addDays, canonical, dayBand, isCalendarDateText, isObject, secondOf, text } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";

const DAY_MS = 86_400_000;
/** How far ahead of a day a trigger is looked for, in days, beside what its due date is counted back by: two years. */
const AHEAD_DAYS = 731;
/** The last day looked in, short of the last a date can name, so that every day counted on from it is still one. */
const LAST_DAY = "9900-12-31";
/** How many days a due date counted from a day alone may lie off one counted from an event of that day: by its hour, by
 *  a time that starts only on the next open day, or by offices that close on other days. */
export const MARGIN_DAYS = 14;

/** The rule of the places' deadlines that the due date is counted by, or `null` where none is held. */
function ruleOf(state: ObligationsState, { due }: ObligationFields): { readonly [field: string]: unknown } | null {
  if (!("rule" in due)) return null;
  const { deadlines } = state.jurisdiction().view;
  const rule = (Array.isArray(deadlines) ? deadlines : []).find((one) => isObject(one) && one.rule === due.rule);
  return isObject(rule) ? rule : null;
}

/** The most calendar days an amount can come to, by its units: a business day is at least one a week, and a business hour
 *  no more than such a day. */
function mostDays({ amount, units, count }: { readonly [field: string]: unknown }): number {
  if (typeof amount !== "number") return 0;
  if (units === "years") return amount * 366;
  if (units === "months") return amount * 31;
  if (units === "hours") return Math.ceil(amount / 24);
  return units === "business_hours" || count === "business" ? amount * 7 : amount;
}

/** The most days by which the due date can come before its trigger as it is counted back from it, by either text of its
 *  rule; none where it is a day stated by itself, which can come before it too; or `null` where it never does. */
// canon:z3v9ry — Rules count the law's way
function mostBack(state: ObligationsState, fields: ObligationFields): number | null {
  const { due } = fields;
  if (due.basis === "dependency") {
    if (fields.trigger.kind !== "event") return null;
    return mostDays(typeof due.lead === "number" ? { amount: due.lead } : due.lead);
  }
  if (!timedFromTrigger(due)) return 0;
  const rule = ruleOf(state, fields);
  if (rule === null) return null;
  let most: number | null = null;
  for (const one of isObject(rule.amended) ? [rule, { ...rule, ...rule.amended }] : [rule]) {
    if (one.direction !== "backward") continue;
    const more = isObject(one.extension) ? mostDays({ ...one.extension, amount: one.extension.days }) : 0;
    most = Math.max(most ?? 0, mostDays(one) + more);
  }
  return most;
}

/** Two years on from the day, and as many days more. */
function farFrom(day: string, more: number): string {
  const days = (Date.parse(LAST_DAY) - Date.parse(day)) / DAY_MS;
  return addDays(day, Math.min(AHEAD_DAYS + Math.ceil(more), days));
}

/** The last day whose trigger can have started something due by the day given or still to be met: that day; or, where
 *  the due date can come before its trigger, one so far on that what falls due within two years is come to. */
export function lastAhead(state: ObligationsState, fields: ObligationFields, day: string): string {
  const back = mostBack(state, fields);
  return back === null ? day : farFrom(day, back);
}

/** The last day an instance is looked for by its occurrence's key: two years on, or as far as `lastAhead` goes. */
export const lastNamed = (state: ObligationsState, fields: ObligationFields, day: string): string =>
  farFrom(day, mostBack(state, fields) ?? 0);

/** The days whose triggers one text of a rule counts: those before `before`, or from `from` on. A later trigger is never
 *  due earlier among them, though it may be under the text that follows. */
export type Text = { readonly from: string | null; readonly before: string | null };

/** The day from which the text of the rule the due date is counted by reads otherwise, or `null` where none is held. A
 *  time that starts from that day on is counted by the later text, which may end one sooner than an earlier one. */
// canon:9d0fng — Where a source leaves an extension's start open, both readings are counted and the due date is uncertain
export function textChangesOn(state: ObligationsState, fields: ObligationFields): string | null {
  const amended = ruleOf(state, fields)?.amended;
  return isObject(amended) && isCalendarDateText(amended.from) ? amended.from : null;
}

/** A moment that a due date gives, in milliseconds, or `null` where it gives none. */
type Moment = (due: DueDate) => number | null;

/** The moment from which an occurrence with the due date stands overdue: the end of the date, or of the latest day it
 *  may fall on; `null` where it is none that passes. */
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
export const passedAt: Moment = (due) => {
  const value = dueValue(due);
  if (value === null) return null;
  let last = Number.NEGATIVE_INFINITY;
  for (const one of typeof value === "object" && "candidates" in value ? value.candidates : [value]) {
    const span = bounds(one);
    if ("refused" in span || span.latest === null) return null;
    last = Math.max(last, Date.parse(span.latest));
  }
  return last;
};

/** What a due date counted from the day comes to: the moment asked of it, `null` where that is not to be told of a day
 *  alone; and, where it can't be counted for a reason that is not the day's own, that reason. So with one that never
 *  passes, since the closed days of its year aren't known: the year stands beside, as a later year's may be held. */
type Counted = { readonly at: number | null; readonly why: string | null };

const NOT_COUNTED: Counted = { at: null, why: null };

/** What is counted from the day as a day; or from its noon, where a rule counts hours and a day gives it none. */
export function countedOn(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  day: string,
  moment: Moment = passedAt,
): Counted {
  const { due } = fields;
  const zone = state.zone();
  let counted = NOT_COUNTED;
  for (const when of [
    { value: day, precision: "day", zone },
    { value: `${day}T12:00`, precision: "minute", zone },
  ] as const) {
    let answer: DueDate;
    // Calendar counts a lead before an event it holds alone, so here civil time counts it back from the day.
    if (due.basis === "dependency")
      answer = civilDue({ ...due, lead: due.lead as Lead, precedes: when, jurisdiction: state.jurisdiction() });
    else {
      const ask = dueAsked(fields, { kind: "date", ref: day, when, label: null });
      if (ask === null) return NOT_COUNTED;
      const read = dueDate(state.calendar, ctx, ask);
      if (!read.ok) return { at: null, why: read.code };
      answer = read.value;
    }
    const isOfDay =
      "undetermined" in answer && (answer.code === "anchor_undetermined" || answer.code === "rule_not_applicable");
    const why = "undetermined" in answer && !isOfDay ? canonical([answer.code, answer.why]) : null;
    const endless = moment === passedAt && isEndless(dueValue(answer)) ? comesAt(answer) : null;
    const year = endless === null ? null : dayOf(state, secondOf(endless)).slice(0, 4);
    counted = { at: moment(answer), why: year === null ? why : canonical(["last_day_unknown", year]) };
    if (!("undetermined" in answer && answer.code === "anchor_undetermined")) return counted;
  }
  return counted;
}

/** The moment asked of the due date of what a trigger on the day starts, or `null` where that is not to be told of a day
 *  alone, or the day is so near the other text's that it may be counted by that. A later trigger's is never earlier. */
export function momentOn(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  { from, before }: Text,
  day: string,
  moment: Moment = passedAt,
): number | null {
  if (before !== null && day >= addDays(before, -MARGIN_DAYS)) return null;
  if (from !== null && day <= addDays(from, MARGIN_DAYS)) return null;
  return countedOn(state, ctx, fields, day, moment).at;
}

/** The latest day, of those from the first to the last, on which something started may have a due date that has passed
 *  by the moment, or come by it where that is asked; `null` where there is none. */
export function lastDayBy(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  text: Text,
  { first, last }: { readonly first: string; readonly last: string },
  until: number,
  moment: Moment = passedAt,
): string | null {
  const mayHave = (day: string): boolean => {
    const at = momentOn(state, ctx, fields, text, addDays(day, -MARGIN_DAYS), moment);
    return at === null || at <= until;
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

/** The last day in which a trigger may lie whose due date has come by the end of the day given. A rule whose text
 *  changes may give a later trigger the earlier due date, so there it is the last that is looked in at all. */
function lastDue(state: ObligationsState, ctx: CallContext, fields: ObligationFields, day: string, end: number) {
  const last = lastAhead(state, fields, day);
  if (last === day || textChangesOn(state, fields) !== null) return last;
  const days = { first: addDays(day, 1), last };
  return lastDayBy(state, ctx, fields, { from: null, before: null }, days, end - 1, comesAt) ?? day;
}

/** What an obligation's trigger gives, from the day given, to a read as of the instant that names no last day: up to
 *  the instant's day or, where the due date can come first, to the last trigger whose due date has come by then (`to`,
 *  that day). Those whose own day or due date has come are given apart too (`arisen`): between two of them may lie one
 *  for which neither has. One that gives no date is in both. */
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
export async function triggersBy(
  state: ObligationsState,
  ctx: CallContext,
  held: Held,
  from: string,
  asOf: Instant,
  events: EventsRead,
): Promise<{ readonly to: string; readonly given: Triggers; readonly arisen: readonly OccurrenceTrigger[] }> {
  const fields = fieldsOf(held);
  const today = dayOf(state, asOf);
  const span = bounds({ value: today, precision: "day", zone: state.zone() });
  if ("refused" in span || span.latest === null) throw new TypeError("obligations: the instant's day has no end");
  const end = Date.parse(span.latest);
  const last = lastDue(state, ctx, fields, today, end);
  const given = await triggersOf(state, ctx, text(held.row.id), fields, { from, to: last, today }, events);
  const startOf = ({ when }: OccurrenceTrigger): string | null => (when === null ? null : dayBand(when).earliest);
  let to = today;
  const arisen = given.items.filter((one) => {
    const start = startOf(one);
    if (start === null || start <= today) return true;
    const comes = comesAt(dueOf(state, ctx, fields, one, given.resting.get(one.ref) ?? null).due);
    if (comes === null || comes >= end) return false;
    if (start > to) to = start;
    return true;
  });
  const isWithin = (one: OccurrenceTrigger): boolean => {
    const start = startOf(one);
    return start === null || start <= to;
  };
  return { to, given: { ...given, items: given.items.filter(isWithin) }, arisen };
}
