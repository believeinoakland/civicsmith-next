// The occurrences that stand overdue as a call is made. No due date is held, so each is derived at the read, under the
// call's own sight, and none is taken from what was recorded. The instances of each obligation's trigger are gone
// through backward, a stretch of days at a time, and only until those found are sure to come before all that is left, or
// the call has gone through as many as one call takes, and its page then ends where it has got to.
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
import { addDays, canonical, isCalendarDateText, isObject, pageLimit, secondOf, text } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { OBLIGATION } from "./tables.ts";
import { benchmarkedFor } from "./transitions.ts";

const DAY_MS = 86_400_000;
/** The first stretch of days gone through at once, and the longest: each is twice the one before where that held
 *  few, and half of it where that held more than a call goes through. */
const STRETCH_DAYS = 31;
const STRETCH_MAX = 124;
const STRETCH_FEW = 100;
/** How many instances of triggers a call goes through before it ends its page where it has got to; a stretch counts as
 *  one more, so that many obligations with nothing to derive end a page too. */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
const LOOK_MAX = 200;
/** How far ahead of the day a trigger is looked for whose due date comes before it, in days: two years. */
const AHEAD_DAYS = 731;
/** How many days a due date counted from a day alone may lie off one counted from an event of that day: by its hour, by
 *  a time that starts only on the next open day, or by offices that close on other days. */
const MARGIN_DAYS = 14;
/** How many days further on a due date is looked for that bounds the earlier ones, where none is counted from a day. */
const FURTHER_DAYS = [0, 30, 120, 360];

/** The days whose triggers one text of a rule counts: those before `before`, or from `from` on. A later trigger is never
 *  due earlier among them, though it may be under the text that follows. */
type Text = { readonly from: string | null; readonly before: string | null };

/** An obligation's trigger as it is gone through, over the days that one text of its rule counts: the days still to look
 *  in, how many at the next step, and the latest moment at which an occurrence still to be found may have come overdue. */
type Walk = {
  readonly held: Held;
  readonly id: ObligationId;
  readonly fields: ObligationFields;
  readonly inForce: () => InForceRead;
  readonly text: Text;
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

/** What a due date counted from the day comes to: the moment it passes, `null` where that is not to be told of a day
 *  alone; and, where it can't be counted for a reason that is not the day's own, that reason. */
type Counted = { readonly passed: number | null; readonly why: string | null };

const NOT_COUNTED: Counted = { passed: null, why: null };

/** What is counted from the day as a day; or from its noon, where a rule counts hours and a day gives it none. */
function countedOn(state: ObligationsState, ctx: CallContext, fields: ObligationFields, day: string): Counted {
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
      const ask = askOf(fields, { kind: "date", ref: day, when, label: null });
      if (ask === null) return NOT_COUNTED;
      const read = dueDate(state.calendar, ctx, ask);
      if (!read.ok) return { passed: null, why: read.code };
      answer = read.value;
    }
    const isOfDay =
      "undetermined" in answer && (answer.code === "anchor_undetermined" || answer.code === "rule_not_applicable");
    const why = "undetermined" in answer && !isOfDay ? canonical([answer.code, answer.why]) : null;
    counted = { passed: passedAt(answer), why };
    if (!("undetermined" in answer && answer.code === "anchor_undetermined")) return counted;
  }
  return counted;
}

/** The moment at which what a trigger on the day starts comes overdue, or `null` where that is not to be told of a day
 *  alone, or the day is so near the other text's that it may be counted by that. A later trigger's is never earlier. */
function passedOn(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  { from, before }: Text,
  day: string,
): number | null {
  if (before !== null && day >= addDays(before, -MARGIN_DAYS)) return null;
  if (from !== null && day <= addDays(from, MARGIN_DAYS)) return null;
  return countedOn(state, ctx, fields, day).passed;
}

/** The latest moment at which anything started on the day or before it, and counted by the text, comes overdue. */
function latestBy(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  text: Text,
  day: string,
): number {
  const after = addDays(day, MARGIN_DAYS);
  for (const further of FURTHER_DAYS) {
    const passed = passedOn(state, ctx, fields, text, addDays(after, further));
    if (passed !== null) return passed;
  }
  // What must come before an event is due before it.
  return fields.due.basis === "dependency" ? Date.parse(`${after}T00:00:00Z`) : Number.POSITIVE_INFINITY;
}

/** The latest day, of those from the first to the last, on which something started may have come overdue by the moment;
 *  `null` where there is none. */
function lastDayBy(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  text: Text,
  first: string,
  last: string,
  until: number,
): string | null {
  const mayHave = (day: string): boolean => {
    const passed = passedOn(state, ctx, fields, text, addDays(day, -MARGIN_DAYS));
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

/** The day from which the text of the rule the due date is counted by reads otherwise, or `null` where none is held. A
 *  time that starts from that day on is counted by the later text, which may end one sooner than an earlier one. */
// canon:9d0fng — Where a source leaves an extension's start open, both readings are counted and the due date is uncertain
function textChangesOn(state: ObligationsState, { due }: ObligationFields): string | null {
  if (!("rule" in due)) return null;
  const { deadlines } = state.jurisdiction().view;
  const rule = (Array.isArray(deadlines) ? deadlines : []).find((one) => isObject(one) && one.rule === due.rule);
  if (!isObject(rule) || !isObject(rule.amended)) return null;
  return isCalendarDateText(rule.amended.from) ? rule.amended.from : null;
}

/** Where the walks through an obligation's trigger begin, for what came overdue by the moment: one, or one for each text
 *  of its rule. A due date counted from the trigger may come before it, so days ahead are looked in too. There is none
 *  where no due date can be counted, for the same reason on the first day and the last. */
function walksOf(state: ObligationsState, ctx: CallContext, held: Held, asOf: Instant, until: number): readonly Walk[] {
  const fields = fieldsOf(held);
  const today = dayOf(state, asOf);
  const from = windowStart(state, held, today);
  const ahead = timedFromTrigger(fields.due) ? addDays(today, AHEAD_DAYS) : today;
  const changes = textChangesOn(state, fields);
  const texts: readonly Text[] =
    changes === null
      ? [{ from: null, before: null }]
      : [
          { from: null, before: changes },
          { from: changes, before: null },
        ];
  let read: InForceRead | null = null;
  const inForce = (): InForceRead => {
    read ??= inForceOn(state, ctx, fields, today, periodOf(state, ctx, fields));
    return read;
  };
  const shared = { held, id: text(held.row.id) as ObligationId, fields, inForce, seen: new Set<string>() };
  return texts.flatMap((one) => {
    const first = one.from !== null && one.from > from ? one.from : from;
    const last = one.before !== null && one.before <= ahead ? addDays(one.before, -1) : ahead;
    if (first > last) return [];
    const { why } = countedOn(state, ctx, fields, first);
    if (why !== null && why === countedOn(state, ctx, fields, last).why) return [];
    const to = lastDayBy(state, ctx, fields, one, first, last, until);
    if (to === null) return [];
    const left = latestBy(state, ctx, fields, one, to);
    return [{ ...shared, text: one, from: first, to, days: STRETCH_DAYS, left }];
  });
}

/** Goes one stretch of days further back, and answers what stands overdue of it as of the instant, and how many
 *  instances it went through. An occurrence the call sees matched is met, met late, discharged or undetermined, and
 *  never overdue, so it is not derived. An event that gives no date starts one that can be overdue only by a date
 *  stated. */
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
async function step(
  state: ObligationsState,
  ctx: CallContext,
  walk: Walk,
  asOf: Instant,
  miss: (one: SourceUnread) => void,
): Promise<{ readonly found: readonly OverdueOccurrence[]; readonly looked: number }> {
  const { id, fields, held } = walk;
  const last = walk.to as string;
  const start = addDays(last, 1 - walk.days);
  const first = start > walk.from ? start : walk.from;
  walk.to = first === walk.from ? null : addDays(first, -1);
  walk.left = walk.to === null ? Number.NEGATIVE_INFINITY : latestBy(state, ctx, fields, walk.text, walk.to);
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
  if (items.length < STRETCH_FEW) walk.days = Math.min(walk.days * 2, STRETCH_MAX);
  else if (items.length > LOOK_MAX) walk.days = Math.max(Math.floor(walk.days / 2), 1);
  const version = Number(held.row.version);
  const found: OverdueOccurrence[] = [];
  for (const trigger of items) {
    const key = occurrenceKey(id, trigger.kind, trigger.ref);
    if (walk.seen.has(key)) continue;
    walk.seen.add(key);
    if (governingMatch(state, ctx, id, key, asOf) !== null) continue;
    const rests = resting.get(trigger.ref) ?? null;
    const one = deriveOccurrence(state, ctx, id, version, fields, trigger, asOf, walk.inForce(), rests);
    one.unread.forEach(miss);
    if (one.occurrence.state !== "overdue") continue;
    const passed = passedAt(one.occurrence.due as unknown as DueDate);
    if (passed === null) throw new TypeError("obligations: an occurrence is overdue with no due date that passed");
    found.push({ obligation: id, version, occurrence: one.occurrence, since: secondOf(passed) as Instant });
  }
  return { found, looked: items.length };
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

/** The position of a place: of the last occurrence answered; or, where the page ended before it was full, of the moment
 *  all was looked for down to, which comes before every occurrence overdue since it. */
const positionAt = ({ since, obligation, key }: Place): string => canonical([since, obligation, key]);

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
  if (instantOf(since) === null || typeof obligation !== "string") return null;
  return isKey(key) || (key === "" && obligation === "") ? { since, obligation, key } : null;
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

/** A page of the occurrences that stand overdue as of now. Each round goes further back in the obligation where the
 *  latest may still be found, and all that came overdue after that moment is then known. The page ends once it is full,
 *  or once enough was gone through and it has got past where the last one ended, which an obligation whose every due date
 *  is one moment, or can't be told of a day, lets it do only at its end. A position is a moment, or what the
 *  last occurrence answered says of itself, so it holds though that one was met since. */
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
    if (after === null) return refuse("position_malformed");
    const isOne = ask.obligation === null || ask.obligation === after.obligation;
    if (after.obligation !== "" && (!isOne || seenHeld(state, ctx, after.obligation) === null))
      return refuse("position_malformed");
  }
  const asOf = state.now();
  const until = after === null ? Date.parse(asOf) : Date.parse(after.since);
  const unread: SourceUnread[] = [];
  const miss = (one: SourceUnread): void => {
    if (!unread.some((x) => x.source === one.source && x.why === one.why && x.code === one.code)) unread.push(one);
  };
  const walks = adopted(state, ctx, named).flatMap((held) => walksOf(state, ctx, held, asOf, until));
  const found: OverdueOccurrence[] = [];
  let looked = 0;
  for (;;) {
    const next = walks.reduce<Walk | null>(
      (most, one) => (one.to === null || (most !== null && most.left >= one.left) ? most : one),
      null,
    );
    const back = next === null ? Number.NEGATIVE_INFINITY : next.left;
    const sure = found.filter(
      (one) => Date.parse(one.since) > back && (after === null || inOrder(after, placeOf(one)) < 0),
    );
    const isFull = sure.length > limit;
    const isPart = next !== null && looked >= LOOK_MAX && back < until;
    if (next !== null && !isFull && !isPart) {
      const stretch = await step(state, ctx, next, asOf, miss);
      found.push(...stretch.found);
      looked += stretch.looked + 1;
      continue;
    }
    const items = sure.sort((a, b) => inOrder(placeOf(a), placeOf(b))).slice(0, limit);
    const last = items.at(-1);
    const end = isFull && last !== undefined ? placeOf(last) : null;
    const reached = isPart ? { since: secondOf(Math.floor(back / 1000) * 1000), obligation: "", key: "" } : null;
    const place = end ?? reached;
    return accept({ asOf, items, next: place === null ? null : positionAt(place), unread });
  }
}
