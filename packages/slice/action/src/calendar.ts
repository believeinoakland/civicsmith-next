// The one-off file of a member's own deadlines, in the iCalendar form (RFC 5545). It leaves Civicsmith once saved, so
// it carries its own few fixed words, as a published case does, and they stand here alone.

import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Action, isEnded } from "./action.ts";
import { type Clock, clockShown, clocksOf } from "./clocks.ts";
import { type Answer, accept, refuse, refuseOf } from "./outcome.ts";
import { Eyes, Sight } from "./sight.ts";
import { type ActionState, isSession } from "./state.ts";
import { ACTION, CLOCK, REMINDER } from "./tables.ts";
import { isObject, type Loose } from "./values.ts";
import { dayIn, endsOf, isCounted } from "./when.ts";

const TITLE = "Deadlines";
const SAYS = {
  untitled: "A deadline whose words were removed",
  law: "Set by law.",
  cited: (law: string) => `Set by law: ${law}.`,
  commitment: "Due by the office's own commitment, not by law.",
  dependency: "Due by what it must come before, not by law.",
  window: "The team's own date, not one the law sets.",
  other_side: "Stated by the other side, not set by law.",
  confirmed: "Counted in business days. A member confirmed the calendar.",
  unconfirmed: "Counted in business days. No member has confirmed the calendar.",
  uncertain: "The date is uncertain: it lies between the days shown",
} as const;
/** Why a count leaves a date uncertain, by the code its trace notes. */
const WHY: Readonly<Record<string, string>> = {
  anchor_spans_days: "the time it is counted from covers more than one day",
  month_day_missing: "the month it falls in has no such day",
  anchor_twice: "the time it is counted from occurs twice that day",
  extension_start_open: "the law leaves open when an extension starts",
  rule_amended_open: "the law changes while the time runs",
};

// What both runtimes give and the language does not declare.
declare const TextEncoder: new () => { encode(text: string): Uint8Array };

/** A text value's backslash, semicolon, comma and line breaks, escaped as the form asks. */
const escaped = (value: string): string =>
  value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\r|\n/g, "\\n");
/** A line folded at 75 octets, never inside a character. */
function folded(line: string): string {
  const size = (text: string) => new TextEncoder().encode(text).length;
  if (size(line) <= 75) return line;
  const out = [""];
  let [held, most] = [0, 75];
  for (const char of line) {
    if (held + size(char) > most) {
      out.push("");
      [held, most] = [0, 74];
    }
    out[out.length - 1] += char;
    held += size(char);
  }
  return out.join("\r\n ");
}
const compact = (day: string): string => day.replaceAll("-", "");
const dayAfter = (day: string): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

/** Whether a member confirmed what a count in business days rests on; `null` for one not counted so. */
// canon:ppmm1n — A profile's deadline is counted in calendar or business days, saying whether a member confirmed the holiday calendar
// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
function isConfirmed(due: C.ClockShown["due"]): boolean | null {
  const trace = traceOf(due);
  if (trace === null || trace.count !== "business") return null;
  const calendar: unknown = trace.calendar;
  const entries: unknown = isObject(calendar) ? calendar.entries : null;
  if (!Array.isArray(entries) || entries.length === 0) return false;
  return entries.every((one) => isObject(one) && (one.status === "confirmed" || one.governs === "correction"));
}
const traceOf = (due: C.ClockShown["due"]): Loose | null => {
  const trace: unknown = due !== null && "trace" in due ? due.trace : null;
  return isObject(trace) ? trace : null;
};
/** Why a date is uncertain, in the words above. */
function whyUncertain(due: C.ClockShown["due"]): string {
  const notes: unknown = traceOf(due)?.notes;
  const why = (Array.isArray(notes) ? notes : []).flatMap((one) =>
    isObject(one) && typeof one.code === "string" ? (WHY[one.code] ?? []) : [],
  );
  return why.length === 0 ? "" : `, since ${[...new Set(why)].join(" and ")}`;
}

// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
function described({ basis, law, due }: C.ClockShown, isUncertain: boolean): string {
  const by =
    basis.basis !== "rule"
      ? SAYS[basis.basis]
      : law?.citation.words == null
        ? SAYS.law
        : SAYS.cited(law.citation.words);
  const confirmed = isConfirmed(due);
  const calendar = confirmed === null ? [] : [confirmed ? SAYS.confirmed : SAYS.unconfirmed];
  return [by, ...calendar, ...(isUncertain ? [`${SAYS.uncertain}${whyUncertain(due)}.`] : [])].join(" ");
}

type Event = {
  readonly id: string;
  readonly says: string;
  readonly from: string;
  readonly to: string;
  readonly description: string;
};
function fileOf(events: readonly Event[], asOf: Instant): string {
  const stamp = `${asOf.slice(0, 19).replace(/[-:]/g, "")}Z`;
  const lines = [
    ...["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Civicsmith//Deadlines//EN", "CALSCALE:GREGORIAN"],
    ...["METHOD:PUBLISH", `X-WR-CALNAME:${TITLE}`, `X-WR-CALDESC:${escaped(`As of ${asOf}`)}`],
    // A whole day has no zone in this form: it is the day as the office's own calendar reads it.
    ...events.flatMap(({ id, says, from, to, description }) => [
      "BEGIN:VEVENT",
      `UID:${escaped(id)}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(from)}`,
      `DTEND;VALUE=DATE:${compact(dayAfter(to))}`,
      `SUMMARY:${escaped(says)}`,
      `DESCRIPTION:${escaped(description)}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ];
  return `${lines.map(folded).join("\r\n")}\r\n`;
}

// canon:hjf749 — A member may download a one-off file of their own deadlines; a subscription feed is rejected
export async function fileRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly actions: readonly string[] | null },
): Answer<
  { readonly file: string; readonly asOf: Instant; readonly undated: number },
  "not_a_session" | C.ActionUnknown
> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const eyes = new Eyes(state, ctx);
  const me = ctx.caller;
  const ids =
    args.actions ??
    state
      .rows(
        sql`SELECT action FROM ${ACTION} WHERE by_actor = ${me} OR contact = ${me} OR action IN (SELECT c.action FROM ${CLOCK} c JOIN ${REMINDER} r ON r.clock = c.clock WHERE r.member = ${me} AND r.on_day IS NOT NULL) ORDER BY n`,
      )
      .map((row) => String(row.action));
  const events: Event[] = [];
  let undated = 0;
  for (const id of new Set(ids)) {
    const action: Action | null = eyes.action(id);
    if (action === null) {
      if (args.actions !== null) return refuseOf("action_unknown", [id]);
      continue;
    }
    if (isEnded(action.state)) continue;
    for (const clock of clocksOf(state, action.id) as readonly Clock[]) {
      if (clock.settled !== null) continue;
      const shown = clockShown(new Sight(eyes, action.project), action, clock);
      if (shown.stands === "undetermined") undated += 1;
      const ends = shown.due === null || !isCounted(shown.due) ? null : endsOf(shown.due);
      if (ends === null || (shown.stands !== "pending" && shown.stands !== "possibly_overdue")) continue;
      const [from, to] = [dayIn(state, ends[0]), dayIn(state, ends[1])];
      const says = shown.says.words ?? SAYS.untitled;
      events.push({ id: `${clock.id}@civicsmith`, says, from, to, description: described(shown, from !== to) });
    }
  }
  const asOf = state.instant();
  return accept({ file: fileOf(events, asOf), asOf, undated });
}
