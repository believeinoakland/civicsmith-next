// The calendar file of the dates of some actions: text in the iCalendar form (RFC 5545), made at each asking.

import type { CallContext } from "@civicsmith/kernel-ops";
import type { DueDate } from "@civicsmith/substrate-calendar";
import type * as C from "../contract.ts";
import { goesOn, inOrder } from "./dates.ts";
import { type Days, dayAfter, daysOf, toSecond } from "./days.ts";
import { Eyes } from "./eyes.ts";
import type { HeldClock } from "./held.ts";
import { datedActions } from "./held.ts";
import { remindedOf } from "./reminders.ts";
import { clockHeld } from "./shown.ts";
import { isSession, type State } from "./state.ts";
import { accept, isObject, refuse } from "./values.ts";
import { countedFrom, isConfirmed, traceOf } from "./worked-out.ts";

/** A value of a file: its reserved marks written as the form has them, and no line break left bare. */
const escaped = (words: string): string => words.replace(/[\\;,]/g, "\\$&").replace(/\r\n|\r|\n/g, "\\n");
/** A line folded at 75 octets, none of its characters cut. */
function folded(line: string): string {
  const parts: string[] = [];
  let [part, size] = ["", 0];
  for (const one of line) {
    const code = one.codePointAt(0) ?? 0;
    const more = code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
    if (size + more > 74) {
      parts.push(part);
      [part, size] = ["", 0];
    }
    part += one;
    size += more;
  }
  return [...parts, part].join("\r\n ");
}
const plain = (day: string): string => day.replaceAll("-", "");
const said = (value: unknown): string | null => (typeof value === "string" && value.trim() !== "" ? value : null);

/** What sets a date, in words: the law with its citation, and whoever else's day never as the law's. Of a day that wasn't
 *  found in the words cited for it (`isUnfound`), a rule is named as what it is counted by, and a law that was to state the
 *  day itself as what it was entered by; any other that its passage was to give is nobody's, `null`. */
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
function dueBy(kind: C.ClockBasis, shown: C.ClockHeld, trace: Readonly<Record<string, unknown>>): string | null {
  const isUnfound = shown.isDueUnfound === true;
  if (isUnfound && "cites" in kind && kind.basis !== "rule") return null;
  if (kind.basis === "rule") {
    const cited = [said(trace.citation), said(shown.law?.citation.words)].filter((one) => one !== null);
    const law = cited.length === 0 ? null : [...new Set(cited)].join("; ");
    if (!isUnfound) return `Due by law: ${law ?? "its citation can't be shown"}.`;
    return "cites" in kind
      ? `Entered as a day that a law or an order states itself: ${law ?? "its citation can't be shown"}.`
      : `Counted by ${law ?? "a rule whose citation can't be shown"}.`;
  }
  if (kind.basis === "commitment") {
    if (!("statedBy" in kind)) return "Due by the body's own commitment. No law sets this day.";
    return kind.statedBy === "report"
      ? "A report recommends this day. No law sets it."
      : "A contract states this day, which binds its parties. No law sets it.";
  }
  if (kind.basis === "dependency") {
    const why = shown.basis !== null && "why" in shown.basis ? said(shown.basis.why) : null;
    return `It must be done before something else can happen${why === null ? "" : `: ${why}`}. No law sets this day.`;
  }
  return kind.basis === "window"
    ? "The team set this day itself. No law sets it."
    : "The other side stated this day. No law sets it.";
}
/** Of a date whose day was found missing, which says so whosever day it is. */
const UNFOUND =
  "A day that it goes by can't be found in the words cited for it: they don't give it, as they were read, or they were removed.";
/** Whether a member confirmed the calendar that business days were counted on. */
function countedOn(trace: Readonly<Record<string, unknown>>): string | null {
  const confirmed = isConfirmed(trace);
  if (confirmed === null) return null;
  return confirmed
    ? "It is counted in business days, on a calendar that a member confirmed."
    : "It is counted in business days, on a calendar that no member has confirmed.";
}
/** What leaves a day open that is told by a note of the count alone. */
// canon:8ghvb1 — Undetermined is a first-class answer
const OPEN: Readonly<Record<string, string>> = {
  receipt_rule_open: "whether the office counts what comes to it as received on a later day isn't known",
  receipt_rule_own:
    "the office counts what comes to it as received on a later day by a rule of its own, and the law doesn't say so",
  business_days_open: "the law counts business days and doesn't say whose",
  office_closures_open:
    "a last day on which the office is closed moves to its next open day, and this office's closed days aren't known",
  office_lines_open:
    "it isn't known for certain which body, if any, the office was part of then, and so whose closed days count",
  month_day_missing: "the month in which the time ends has no such day",
};
/** That a date is uncertain, between which days, and why: each reason that its count tells. */
function uncertain({ first, last }: Days, trace: Readonly<Record<string, unknown>>): string | null {
  if (first === last) return null;
  const [from, to] = countedFrom(trace) ?? ["", ""];
  const delay = isObject(trace.startDelay) ? trace.startDelay : null;
  const notes = Array.isArray(trace.notes) ? trace.notes.filter(isObject) : [];
  const whys = [
    trace.amended === undefined ? null : "the rule's text changes while the time runs",
    delay === null
      ? null
      : `its time may start up to ${delay.days} ${delay.count} days after the receipt, where ${delay.when} (${delay.citation})`,
    // The days a late start adds are told above. What they were added to is uncertain where the start covers several days.
    delay !== null && notes.some(({ code }) => code === "anchor_spans_days")
      ? "the day of the receipt isn't known exactly"
      : null,
    delay === null && from !== to ? `the day it is counted from lies between ${from} and ${to}` : null,
    ...new Set(notes.map(({ code }) => OPEN[String(code)] ?? null)),
  ].filter((one) => one !== null);
  const why = whys.length === 0 ? "the day it goes by isn't known exactly" : whys.join(", and because ");
  return `It is uncertain: it may fall on any day from ${first} to ${last}, because ${why}.`;
}

/** One date as an entry of the file, over every day it may fall on; `null` where no day is told. */
function entryOf(eyes: Eyes, date: HeldClock, asOf: string): readonly string[] | null {
  const shown = clockHeld(eyes, date);
  const due = shown?.due as DueDate | null | undefined;
  const days = due && "due" in due ? daysOf(due.due) : null;
  if (shown === null || !due || days === null) return null;
  const trace = traceOf(due);
  const about = [
    dueBy(date.basis, shown, trace),
    shown.isDueUnfound === true ? UNFOUND : null,
    countedOn(trace),
    uncertain(days, trace),
    shown.owedBy === "us" ? "The team owes this." : null,
    shown.owedBy === "them" ? "The other side owes this." : null,
  ].filter((one) => one !== null);
  return [
    "BEGIN:VEVENT",
    `UID:${date.clock}`,
    `DTSTAMP:${asOf.replace(/[-:]/g, "")}`,
    `DTSTART;VALUE=DATE:${plain(days.first)}`,
    `DTEND;VALUE=DATE:${plain(dayAfter(days.last))}`,
    `SUMMARY:${escaped(shown.says.words ?? "A date whose words were removed")}`,
    `DESCRIPTION:${escaped(about.join(" "))}`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
  ];
}

/** The actions a member's own file is of: those under way that they started or answer for, or set a reminder on. */
function ownActions(eyes: Eyes): readonly string[] {
  const { state, ctx } = eyes;
  const reminded = new Set(remindedOf(state, ctx.caller));
  return datedActions(state, null).filter((id) => {
    const one = eyes.action(id);
    return (
      one !== null && goesOn(eyes, id) && (one.by === ctx.caller || one.contact === ctx.caller || reminded.has(id))
    );
  });
}

// canon:hjf749 — A member may download a one-off file of their own deadlines; a subscription feed is rejected
export async function deadlinesFileRun(
  state: State,
  ctx: CallContext,
  { actions }: { readonly actions: readonly string[] | null },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const eyes = new Eyes(state, ctx);
  if (actions?.some((id) => eyes.action(id) === null)) return refuse("action_unknown");
  const asOf = state.instant();
  const stamp = toSecond(asOf);
  const all = inOrder(eyes, actions === null ? ownActions(eyes) : [...new Set(actions)]);
  const running = all.filter(({ reading }) => reading.stands === "pending" || reading.stands === "possibly_overdue");
  const lines = [
    ...["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Civicsmith//Dates of actions//EN", "CALSCALE:GREGORIAN"],
    `X-WR-CALDESC:${escaped(`The dates of the team's actions, as of ${stamp}. This file doesn't change by itself.`)}`,
    ...running.flatMap(({ date }) => entryOf(eyes, date, stamp) ?? []),
    "END:VCALENDAR",
  ];
  return accept({
    file: `${lines.map(folded).join("\r\n")}\r\n`,
    asOf,
    undated: all.filter(({ reading }) => reading.stands === "undetermined").length,
  });
}
