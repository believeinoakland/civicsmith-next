// Moments and local days: what a member gives as a time, the zone a day is read in, and how a due date stands against
// the present. A day is `YYYY-MM-DD`, so that days are compared as text.
import {
  bounds,
  type DateTime,
  type DueAnswer,
  isCalendarDate,
  localDay,
  overdueOn,
  type When,
} from "@civicsmith/found-civil-time";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { AsJson } from "@civicsmith/substrate-entities";
import type { DueDate } from "@civicsmith/substrate-time";
import { DAY_MS } from "./limits.ts";
import type { ActionState } from "./state.ts";
import { isObject, isText } from "./values.ts";

/** What orders a thing no moment can be told of: after everything that has one. */
export const UNDATED = 2 ** 46;
const within = (ms: number): number => Math.max(-UNDATED + 1, Math.min(UNDATED - 1, ms));

// canon:sqnf2v — No jurisdiction in the product's code
export function zoneOf(state: ActionState): string {
  const zone: unknown = state.given.jurisdiction().view.time_zone;
  return isObject(zone) && typeof zone.value === "string" ? zone.value : "UTC";
}

/** The local day an instant falls on, in the team's own zone or the one given. */
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
export function dayOf(state: ActionState, instant: string, zone = zoneOf(state)): string {
  const day = localDay(instantAt(Date.parse(instant), "second"), zone);
  return typeof day === "string" ? day : instant.slice(0, 10);
}
export const dayNow = (state: ActionState): string => dayOf(state, instantAt(state.now(), "second"));
export const asDay = (state: ActionState, day: string): DateTime => ({
  value: day,
  precision: "day",
  zone: zoneOf(state),
});

/** The instants a local day begins and ends at. */
export function edgesOf(state: ActionState, day: string): { readonly from: Instant; readonly to: Instant } {
  const { first, last } = spanOf(asDay(state, day));
  const start = first ?? Date.parse(`${day}T00:00:00Z`);
  return { from: instantAt(start, "second"), to: instantAt(last ?? start + DAY_MS, "second") };
}

/** The first instant a moment covers and the first after it, in milliseconds, `null` where either can't be told. */
export function spanOf(when: When | AsJson<When>): { readonly first: number | null; readonly last: number | null } {
  const span = bounds(when as When);
  if ("refused" in span) return { first: null, last: null };
  const ms = (at: string | null) => (at === null ? null : Date.parse(at));
  return { first: ms(span.earliest), last: ms(span.latest) };
}
/** What orders a thing among others by its moment. */
export const figureOf = (when: When | AsJson<When>): number => {
  const { first, last } = spanOf(when);
  const at = first ?? last;
  return at === null ? UNDATED : within(at);
};

/** A moment from outside, `null` for one that is none the calendar reads. */
export function whenGiven(value: unknown): When | null {
  if (typeof value !== "string" && !isObject(value)) return null;
  if (isObject(value)) {
    const { value: at, precision, zone, ...rest } = value;
    if (!isText(at) || !isText(zone) || Object.keys(rest).length > 0) return null;
    if (typeof precision !== "string" || !["day", "minute", "second", "edtf"].includes(precision)) return null;
  }
  return "refused" in bounds(value as When) ? null : (value as When);
}
/** A moment that has begun: something said to have happened never lies ahead. */
export function pastGiven(state: ActionState, value: unknown): When | null {
  const when = whenGiven(value);
  if (when === null) return null;
  const { first } = spanOf(when);
  return first !== null && first > state.now() ? null : when;
}
export const isDayPast = (state: ActionState, day: string): boolean => isCalendarDate(day) && day <= dayNow(state);
export const isDayAhead = (state: ActionState, day: string): boolean => isCalendarDate(day) && day >= dayNow(state);

/** A moment as a local date-time, for whoever takes no bare instant. */
export const asDateTime = (when: AsJson<When>): DateTime =>
  typeof when === "string"
    ? { value: when.replace(/(?:\.\d+)?Z$/, ""), precision: "second", zone: "UTC" }
    : (when as DateTime);

// ---- due dates ----

type Counted = Extract<DueAnswer, { readonly due: unknown }>;
export const isCounted = (due: DueDate | AsJson<DueDate>): due is Counted => "due" in due;
const candidates = ({ due }: Counted): readonly DateTime[] => ("candidates" in due ? due.candidates : [due]);
/** The first and the last date-time a due date may be, the same where it is certain; `null` where it can't be told. */
export function endsOf(due: DueDate | AsJson<DueDate>): readonly [first: DateTime, last: DateTime] | null {
  const dates = isCounted(due) ? candidates(due) : [];
  const [first, last] = [dates[0], dates.at(-1)];
  return first === undefined || last === undefined ? null : [first, last];
}
/** The local day a date-time falls on, by its own zone. */
export function dayIn(state: ActionState, at: DateTime): string {
  if (at.precision !== "edtf") return at.value.slice(0, 10);
  const { last } = spanOf(at);
  return last === null ? at.value : dayOf(state, instantAt(last - 1, "millisecond"), at.zone);
}

/** Whether a due date has passed, by the last it may be: from the first until then it is possibly overdue. */
// canon:7m3k4f — Dates are computed in the office's local day
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
export function passedNow(
  state: ActionState,
  due: DueDate,
): "pending" | "possibly_overdue" | "overdue" | "undetermined" {
  if (!isCounted(due)) return "undetermined";
  const stands = overdueOn({ due: due.due, at: instantAt(state.now(), "second"), side: "body" });
  if (typeof stands === "string") return stands === "overdue" ? "overdue" : "pending";
  return "undetermined" in stands && stands.code === "possibly_overdue" ? "possibly_overdue" : "undetermined";
}
