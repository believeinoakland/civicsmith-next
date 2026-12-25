// How a due date was counted, step by step: what sets it, the day it is counted from, what was counted and passed over,
// and where the days themselves don't settle it, both candidates.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { DueDate } from "@civicsmith/substrate-calendar";
import type { AsJson } from "@civicsmith/substrate-entities";
import {
  called,
  figure,
  fold,
  layout,
  list,
  type Phrase,
  paragraph,
  said,
  strong,
  together,
  undetermined,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import { dateShown, gapless, wordFor } from "./parts.ts";

export type DueTold = AsJson<DueDate>;
type Settled = Extract<DueTold, { readonly due: unknown }>;
type Dated = Exclude<Settled["due"], { readonly candidates: unknown }>;
type RuleTold = Extract<Settled, { readonly basisKind: "rule" }>;
type Trace = RuleTold["trace"];
type Counted = Pick<Trace, "skipped" | "roll">;
type Reason = Extract<DueTold, { readonly undetermined: true }>["why"];
type Given = Trace["anchor"];

/** A date as it was counted, with its time and zone where it has one. */
// canon:5zvp8j — Every wait says by when; dates are written out, and times carry their zone
export function dayTold(given: Given | Dated): View {
  if (typeof given === "string") return dateShown(given);
  const { value, precision, zone } = given;
  if (precision === "edtf" || precision === "day") return dateShown(value);
  return together(dateShown(value.slice(0, 10)), called(`, ${value.slice(11, 16)} ${zone}`));
}

/** Text a profile states, where it is text: a citation, a condition. */
const textOf = (given: unknown): string | null => (typeof given === "string" && given.trim() !== "" ? given : null);

const withFills = ({ code, fills }: { readonly code: string; readonly fills: Readonly<Record<string, string>> }) => {
  const key = wordFor("civil-time", code);
  return key === null ? null : said({ key, values: fills } as Phrase);
};
const becauseOf = (why: Reason): View => withFills(why) ?? said("screen.due-date.because-unworded");

const skippedSaid = (one: Counted["skipped"][number]): View =>
  one.why === "weekend"
    ? said(codeWord("civil-time", one.weekday))
    : one.why === "closure"
      ? together(
          said(codeWord("civil-time", "closure")),
          one.name === null ? null : together(called(", "), called(one.name)),
        )
      : together(
          said(codeWord("civil-time", "tolled")),
          called(": "),
          dayTold(one.from),
          called(" – "),
          dayTold(one.to),
        );

/** The days passed over, and the closed last days that moved the date on, each with why. */
// canon:ysr1g8 — The member sees how the due date was counted
const passedOver = ({ skipped, roll }: Counted): readonly View[] => [
  ...skipped.map((one) =>
    together(said("screen.due-date.not-counted"), gapless, dayTold(one.day), called(": "), skippedSaid(one)),
  ),
  ...roll.map(({ from, to, passed }) =>
    together(
      said("screen.due-date.moved"),
      gapless,
      dayTold(from),
      called(" → "),
      dayTold(to),
      ...passed.flatMap((one) => [called(" · "), dayTold(one.day), called(": "), skippedSaid(one)]),
    ),
  ),
];

const UNITS: Readonly<Record<string, WordKey>> = {
  hours: "screen.due-date.unit-hours",
  days: "screen.due-date.unit-days",
  business_days: "screen.due-date.unit-business-days",
  business_hours: "screen.due-date.unit-business-hours",
  months: "screen.due-date.unit-months",
  years: "screen.due-date.unit-years",
};
const unitSaid = (units: string, count: string | null): View =>
  units === "days" && (count === "calendar" || count === "business")
    ? said(codeWord("civil-time", count))
    : UNITS[units] !== undefined
      ? said(UNITS[units])
      : called(units);

const STARTS: Readonly<Record<string, WordKey>> = {
  received: "screen.due-date.starts-received",
  sent: "screen.due-date.starts-sent",
  service: "screen.due-date.starts-service",
};

/** What a note of the count says already. */
const NOTED: readonly string[] = ["unconfirmed", "corrected"];
function ruleSteps(trace: Trace): readonly ViewPart[] {
  const { rule, citation, anchor, starts, amount, units, count, direction, receipt, cutoff, extension, calendar } =
    trace;
  const cites = textOf(citation);
  return [
    together(
      said("screen.due-date.basis"),
      gapless,
      cites === null ? called(textOf(rule) ?? "") : called(cites),
      cites === null ? together(called(" · "), said("screen.due-date.not-cited")) : null,
    ),
    together(said(STARTS[textOf(starts) ?? ""] ?? "screen.due-date.counted-from"), gapless, dayTold(anchor)),
    receipt === undefined
      ? null
      : together(said(codeWord("civil-time", receipt.rule)), called(": "), dayTold(receipt.to)),
    cutoff === undefined
      ? null
      : together(
          said({ key: "screen.due-date.cutoff", values: { time: cutoff.time } }),
          gapless,
          dayTold(cutoff.from),
          called(" → "),
          dayTold(cutoff.to),
        ),
    together(
      said(direction === "backward" ? "screen.due-date.counted-back" : "screen.due-date.counted"),
      gapless,
      figure(amount),
      gapless,
      unitSaid(units, count),
    ),
    ...passedOver(trace),
    ...trace.notes.map(withFills),
    // canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
    ...(calendar?.entries ?? [])
      .filter(({ status }) => !NOTED.includes(status))
      .map(({ year, status }) =>
        together(
          said({ key: "screen.due-date.calendar", values: { year: String(year) } }),
          gapless,
          said(codeWord("civil-time", status)),
        ),
      ),
    ...(calendar?.notes ?? []).map(withFills),
    extension === undefined
      ? null
      : "undetermined" in extension
        ? together(said("screen.due-date.extension"), gapless, undetermined(becauseOf(extension.why)))
        : together(
            said("screen.due-date.extension"),
            gapless,
            figure(extension.days),
            gapless,
            unitSaid("days", extension.count),
            textOf(extension.when) === null ? null : together(called(" · "), called(textOf(extension.when) ?? "")),
            textOf(extension.citation) === null
              ? null
              : together(called(" · "), called(textOf(extension.citation) ?? "")),
          ),
  ].filter((one) => one !== null);
}

/** What was noted while it was counted, where anything was. */
const notesOf = (told: DueTold): Trace["notes"] => ("trace" in told && "notes" in told.trace ? told.trace.notes : []);
/** The notes by which a rule itself can be read two ways, each reading giving a day. */
const READINGS: readonly string[] = ["month_day_missing", "extension_start_open", "rule_amended_open"];
/** The day it is due, or, where that is left open, both days given for it, and why: a rule that can be read two ways gives
 *  one day or the other; a count from something not known to the day may fall anywhere from the first to the last. */
// canon:2nbjma — Where the law leaves the day uncertain, the member sees "Undetermined" with both candidate dates
export function dueSaid(due: Settled["due"], notes: Trace["notes"]): View {
  if (!("candidates" in due)) return dayTold(due);
  const codes = notes.map(({ code }) => code as string);
  const isSpan = codes.includes("anchor_spans_days");
  const isReadTwoWays = codes.some((code) => READINGS.includes(code));
  const isEither = isReadTwoWays && !isSpan;
  const days = due.candidates.flatMap((one, nth) =>
    nth === 0 ? [dayTold(one)] : [called(isEither ? " · " : " – "), dayTold(one)],
  );
  const why = isEither
    ? "screen.due-date.uncertain"
    : isSpan && !isReadTwoWays
      ? "screen.due-date.uncertain-span"
      : "screen.due-date.uncertain-other";
  return together(undetermined(said(why)), gapless, ...days);
}

/** Whose day a stated one is: the body's own, or one that a decision or a report states of it. */
export type StatedBy = "body" | "court" | "recommendation";
const STATED = {
  body: "screen.due-date.set-by-commitment",
  court: "screen.due-date.set-by-order",
  recommendation: "screen.due-date.set-by-report",
} as const satisfies Readonly<Record<StatedBy, WordKey>>;
/** What sets it, in words: only a rule is a deadline the law sets. */
// canon:fgdedr — Only a rule may be called a deadline the law sets
// canon:9080e6 — The member sees the due date's basis
export const basisSaid = (kind: DueTold["basisKind"], by: StatedBy = "body"): View =>
  said(
    kind === "rule"
      ? "screen.due-date.set-by-law"
      : kind === "commitment"
        ? STATED[by]
        : kind === "dependency"
          ? "screen.due-date.set-by-dependency"
          : "screen.due-date.set-by-window",
  );

/** How it was worked out, whichever way it was: `by`, whose day a stated one is; and `cited`, the passage that states it. */
export function workedOut(told: DueTold, by: StatedBy = "body", cited: ViewPart = null): View {
  const basis = basisSaid(told.basisKind, by);
  if ("nothingOwed" in told) return together(basis, layout("note", said(codeWord("time", told.nothingOwed))));
  if ("undetermined" in told)
    return together(
      paragraph(basis),
      undetermined(becauseOf(told.why)),
      ...(told.also ?? []).map((why) => undetermined(becauseOf(why))),
    );
  if ("refused" in told) return together(paragraph(basis), undetermined(said("screen.due-date.not-read")));
  const due = together(strong(said("screen.due-date.falls-due")), gapless, dueSaid(told.due, notesOf(told)));
  if (told.basisKind === "dependency")
    return list(
      [
        basis,
        together(said("screen.due-date.comes-before"), gapless, dayTold(told.trace.precedes)),
        textOf(told.trace.why) === null ? null : written(textOf(told.trace.why) ?? ""),
        ...ruleSteps(told.trace).slice(2),
        due,
      ].filter((one) => one !== null),
      { numbered: true },
    );
  // canon:f1g411 — Every due date carries its basis kind from the start
  if (told.basisKind !== "rule")
    return list(
      [basis, cited === null ? null : together(said("screen.due-date.stated-in"), gapless, cited), due].filter(
        (one) => one !== null,
      ),
      { numbered: true },
    );
  const { trace, extension, observed = [] } = told;
  return together(
    list([basis, ...ruleSteps(trace), due], { numbered: true }),
    extension === undefined
      ? null
      : layout("note", said("screen.due-date.extended-due"), gapless, dueSaid(extension.due, trace.notes)),
    trace.amended === undefined
      ? null
      : fold("amended", "screen.due-date.amended", list(ruleSteps(trace.amended), { numbered: true })),
    ...observed.map((one, nth) =>
      fold(
        `observed-${nth}`,
        codeWord("civil-time", one.label),
        "due" in one
          ? together(dueSaid(one.due, one.trace.notes), list(ruleSteps(one.trace), { numbered: true }))
          : "undetermined" in one
            ? undetermined(becauseOf(one.why))
            : undetermined(said("screen.due-date.not-read")),
      ),
    ),
  );
}

/** A due date in a line, wherever one is named: its day, or why it has none. */
export const dueInLine = (told: DueTold): View =>
  "due" in told
    ? dueSaid(told.due, notesOf(told))
    : "nothingOwed" in told
      ? said(codeWord("time", told.nothingOwed))
      : "undetermined" in told
        ? undetermined(becauseOf(told.why))
        : undetermined(said("screen.due-date.not-read"));
