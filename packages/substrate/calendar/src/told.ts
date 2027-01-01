// A deadline told to whoever counts and compares no days themselves, as the assistant: the day something falls due, what
// it was counted from, and how that stands to a day. The count is the one that a page is given (`due.ts`).
import { bounds, type DateTime, type Due, isCalendarDate, localDay, type When } from "@civicsmith/found-civil-time";
import { instantAt, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { eventOf, isDayUnfound } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { parseWorkOutDeadline } from "./declare.ts";
import { dueAskOf, dueDateRun, eventGone, eventWhen } from "./due.ts";
import { localToday, zoneGoverned } from "./local-facts.ts";
import { accept, refuse } from "./outcome.ts";
import type { CalendarState } from "./state.ts";
import { eventIdOf } from "./time.ts";

type Refused = Outcome<
  JsonValue,
  "arguments_malformed" | "rule_unknown" | "event_unknown" | "entity_unknown" | "date_malformed" | "when_stale",
  OffendingItems
>;
/** The first and the last day that something may be on; `null` for an end nobody can say. */
type Span = readonly [first: string | null, last: string | null];

/** The days a date-time may be on, in its own zone. */
// canon:7m3k4f — Dates are computed in the office's local day
function daysOf({ value, precision, zone }: DateTime): Span {
  if (precision !== "edtf") return [value.slice(0, 10), value.slice(0, 10)];
  const span = bounds({ value, precision, zone });
  if ("refused" in span) return [null, null];
  const day = (at: string | null, back: number): string | null => {
    const local = at === null ? null : localDay(instantAt(Date.parse(at) - back, "second"), zone);
    return typeof local === "string" ? local : null;
  };
  // What it covers ends at the first instant after it.
  return [day(span.earliest, 0), day(span.latest, 1000)];
}
const candidatesOf = (due: Due): readonly DateTime[] => ("candidates" in due ? due.candidates : [due]);
const spanOf = (due: Due): Span => {
  const spans = candidatesOf(due).map(daysOf);
  return [spans[0]?.[0] ?? null, spans.at(-1)?.[1] ?? null];
};
const told = ([first, last]: Span): C.DaysTold | null =>
  first === null || last === null ? null : first === last ? first : [first, last];

/** What is told, as it crosses the door. */
const asJson = (answer: C.DeadlineTold): JsonValue => JSON.parse(JSON.stringify(answer)) as JsonValue;

/** The day of what a count began from, where the count names none. */
const dayOf = (anchor: When): C.DaysTold | null => (typeof anchor === "string" ? null : told(daysOf(anchor)));

/** How a span of days stands to a day: whole before or after it, the day itself, or not to be said. */
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
// canon:8ghvb1 — Undetermined is a first-class answer
function standing([first, last]: Span, on: string | null): C.DayStanding {
  if (on === null) return "undetermined";
  if (first !== null && on < first) return "before";
  if (last !== null && on > last) return "after";
  return first !== null && first === last ? "on_the_day" : "undetermined";
}

/** The same with the extension that the rule allows; `null` where it allows none, and not where its day can't be told. */
// canon:8ghvb1 — Undetermined is a first-class answer
function longerOf(answer: C.DueDate, on: string | null): C.DeadlineTold["longer"] {
  const extended = "trace" in answer && "extension" in answer.trace ? answer.trace.extension : undefined;
  const longer = "extension" in answer ? answer.extension : undefined;
  if (extended === undefined && longer === undefined) return null;
  const days: Span = longer === undefined ? [null, null] : spanOf(longer.due);
  const counted =
    extended === undefined || "undetermined" in extended
      ? null
      : ({ amount: extended.days, days: extended.count === "business" ? "business" : "calendar" } as const);
  return { due: told(days), counted, stands: standing(days, on) };
}

/** The due date by the rule, or the day itself where none is named. */
function counted(state: CalendarState, ctx: CallContext, { from, rule, office }: C.DeadlineAsked) {
  const event = eventIdOf(from);
  if (event === null && !isCalendarDate(from)) return refuse("date_malformed");
  if (rule !== null) {
    const ask = dueAskOf(state, ctx, {
      basis: "rule",
      rule,
      anchor: event === null ? { at: from } : { event },
      office,
    });
    if (typeof ask === "string") return refuse(ask);
    const answer = dueDateRun(state, ctx, ask);
    if (answer.ok) return accept({ answer: answer.value, removed: eventGone(state, ctx, ask) });
    if (answer.code === "venue_unknown") throw new TypeError("calendar: an office was taken for a venue");
    return refuse(answer.code);
  }
  if (office !== null) return refuse("arguments_malformed");
  const held = event === null ? null : eventWhen(state, ctx, event, "rule");
  if (typeof held === "string") return refuse(held);
  const removed =
    event === null ? [] : eventGone(state, ctx, { basis: "rule", rule: "", anchor: { event }, office: null });
  if (held !== null && "settled" in held) return accept({ answer: held.settled, removed });
  const ask = dueAskOf(state, ctx, { basis: "window", date: held === null ? from : held.when });
  if (typeof ask === "string") return refuse(ask);
  const answer = dueDateRun(state, ctx, ask);
  if (!answer.ok) throw new TypeError("calendar: a day stated was counted from something");
  return accept({ answer: answer.value, removed });
}

/** Whether something is counted from an event, or due on its day, whose cited passage was found not to give that day. */
// canon:8ghvb1 — Undetermined is a first-class answer
function isFromUnfound(state: CalendarState, ctx: CallContext, from: string): boolean {
  const event = eventIdOf(from) === null ? null : eventOf(state.time, ctx, from);
  return event?.ok === true && isDayUnfound(state.time, ctx, event.value);
}

/** Answers when something falls due and how that stands to a day: the one asked of, or today where the date falls. */
// canon:6kg9g3 — Who does what in time and events: the member, the system and the assistant
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
export async function workOutDeadlineRun(state: CalendarState, ctx: CallContext, given: unknown): Promise<Refused> {
  const args = parseWorkOutDeadline(given);
  if (!args.ok) return args;
  if (args.value.on !== null && !isCalendarDate(args.value.on)) return refuse("date_malformed");
  const read = counted(state, ctx, args.value);
  if (!read.ok) return read;
  const { answer, removed } = read.value;
  // By a day that no paper gives nobody is told that a deadline is over.
  const isUnfound = "due" in answer && isFromUnfound(state, ctx, args.value.from);
  const due = "due" in answer && !isUnfound ? answer.due : null;
  const zone = due === null ? zoneGoverned(state) : (candidatesOf(due)[0]?.zone ?? null);
  const today = zone === null ? localToday(state) : localDay(instantAt(state.nowMs(), "second"), zone);
  const on = args.value.on ?? (typeof today === "string" ? today : null);
  const common = { on, removed };
  if (due === null) {
    const isOwed = !("nothingOwed" in answer);
    const why = isUnfound
      ? ("anchor_undated" satisfies C.StageUndetermined)
      : "undetermined" in answer
        ? answer.why.code
        : "refused" in answer
          ? answer.refused
          : null;
    const none = { due: null, hour: null, countedFrom: null, counted: null, longer: null, calendar: [], notes: [] };
    return accept(asJson({ ...none, ...common, stands: isOwed ? "undetermined" : "nothing_owed", why }));
  }
  const [at] = candidatesOf(due);
  const isTimed = at !== undefined && !("candidates" in due) && at.precision !== "day" && at.precision !== "edtf";
  const trace = "trace" in answer && "amount" in answer.trace ? answer.trace : null;
  const days = spanOf(due);
  return accept(
    asJson({
      due: told(days),
      hour: isTimed ? at.value.slice(11, 16) : null,
      countedFrom: trace === null ? null : (trace.anchorDay ?? dayOf(trace.anchor)),
      counted:
        trace === null
          ? null
          : {
              amount: trace.amount,
              units: trace.units,
              days: trace.count === "business" || trace.units.startsWith("business") ? "business" : "calendar",
              direction: trace.direction,
            },
      longer: longerOf(answer, on),
      calendar: [...new Set((trace?.calendar?.entries ?? []).map(({ status }) => status))],
      notes: [...new Set([...(trace?.notes ?? []), ...(trace?.calendar?.notes ?? [])].map(({ code }) => code))],
      ...common,
      stands: standing(days, on),
      why: told(days) === null ? "due_open_end" : null,
    }),
  );
}
