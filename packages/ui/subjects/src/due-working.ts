// How a due date was counted, step by step: what sets it, the day it is counted from, what was counted and passed over,
// and where the days themselves don't settle it, both candidates.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { DueDate } from "@civicsmith/substrate-calendar";
import type { AsJson } from "@civicsmith/substrate-entities";
import type { InForceAnswer } from "@civicsmith/substrate-norms";
import type { InForceRead, Obligation, Occurrence } from "@civicsmith/substrate-obligations";
import {
  called,
  explained,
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
import { dateShown, dayDoubt, gapless, inLine, wordFor } from "./parts.ts";
import { recordedBy } from "./standard-page.ts";

export type DueTold = AsJson<DueDate>;
type Settled = Extract<DueTold, { readonly due: unknown }>;
type Dated = Exclude<Settled["due"], { readonly candidates: unknown }>;
type RuleTold = Exclude<Extract<Settled, { readonly basisKind: "rule" }>, { readonly statedBy: unknown }>;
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

/** How many days after what starts it a duty itself says that it is due. */
export const daysSaid = ({ days, count }: { readonly days: number; readonly count: string }): View =>
  together(figure(days), gapless, unitSaid("days", count));

const STARTS: Readonly<Record<string, WordKey>> = {
  received: "screen.due-date.starts-received",
  sent: "screen.due-date.starts-sent",
  service: "screen.due-date.starts-service",
};

/** What a note of the count says already. */
const NOTED: readonly string[] = ["unconfirmed", "corrected"];
/** The notes by which the day of receipt is one of two. */
const RECEIPTS: readonly string[] = ["receipt_rule_open", "receipt_rule_own"];
/** A move of the day of receipt that may not hold, so it is told as one reading and never as what was counted. */
const receivedLater = ({ from, to }: { readonly from: string; readonly to: string }): View =>
  together(said("screen.due-date.received-later"), gapless, dayTold(from), called(" → "), dayTold(to));
/** Each once: two closure lists of one year are told in the same words. */
const once = <T>(given: readonly T[], same: (one: T) => string): readonly T[] => [
  ...new Map(given.map((one) => [same(one), one])).values(),
];
function ruleSteps(trace: Trace): readonly ViewPart[] {
  const { rule, citation, anchor, starts, amount, units, count, direction, receipt, cutoff, extension, calendar } =
    trace;
  const cites = textOf(citation);
  const isReceiptOpen = trace.notes.some(({ code }) => RECEIPTS.includes(code));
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
      : isReceiptOpen
        ? receivedLater(receipt)
        : together(said(codeWord("civil-time", receipt.rule)), called(": "), dayTold(receipt.to)),
    cutoff === undefined
      ? null
      : isReceiptOpen
        ? receivedLater(cutoff)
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
    ...once(calendar?.entries ?? [], ({ year, status }) => `${year} ${status}`)
      .filter(({ status }) => !NOTED.includes(status))
      .map(({ year, status }) =>
        together(
          said({ key: "screen.due-date.calendar", values: { year: String(year) } }),
          gapless,
          said(codeWord("civil-time", status)),
        ),
      ),
    ...once(calendar?.notes ?? [], ({ code, fills }) => `${code} ${fills.year}`).map(withFills),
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
/** The notes by which there are two readings, each giving a day: of the rule itself, or of the day of receipt. */
const READINGS: readonly string[] = [
  "month_day_missing",
  "extension_start_open",
  "rule_amended_open",
  "last_day_closed",
  ...RECEIPTS,
];
/** The notes by which the day may be any between the first and the last. */
const RANGES: readonly string[] = [
  "start_may_be_later",
  "business_days_open",
  "office_closures_open",
  "office_lines_open",
  "office_lines_unknown",
  "last_day_unknown",
];
/** Those by which it isn't known whose closed days count, since it isn't of which body the office was part. */
const LINES: readonly string[] = ["office_lines_open", "office_lines_unknown"];
/** The day it is due, or, where that is left open, both days given for it, and why: one thing that can be read two ways
 *  gives one day or the other; several at once, or a count from something not known to the day, may give a day between
 *  the first and the last. */
// canon:2nbjma — Where the law leaves the day uncertain, the member sees "Undetermined" with both candidate dates
export function dueSaid(due: Settled["due"], notes: Trace["notes"]): View {
  if (!("candidates" in due)) return dayTold(due);
  const codes = notes.map(({ code }) => code as string);
  const isSpan = codes.includes("anchor_spans_days");
  const open = [...new Set(codes.filter((code) => READINGS.includes(code) || RANGES.includes(code)))];
  const isEither = open.length === 1 && !RANGES.includes(open[0] ?? "") && !isSpan;
  const days = due.candidates.flatMap((one, nth) =>
    nth === 0 ? [dayTold(one)] : [called(isEither ? " · " : " – "), dayTold(one)],
  );
  const why = isEither
    ? RECEIPTS.includes(open[0] ?? "")
      ? "screen.due-date.uncertain-receipt"
      : "screen.due-date.uncertain"
    : isSpan && open.length === 0
      ? "screen.due-date.uncertain-span"
      : !isSpan && open.length > 0 && open.every((code) => LINES.includes(code))
        ? "screen.due-date.uncertain-office"
        : "screen.due-date.uncertain-other";
  return together(undetermined(said(why)), gapless, ...days);
}

/** What is said beside the day on which one time falls due: that the words cited for it weren't found to give it, or that
 *  this can't be told; or else that they weren't found to give a day it is counted from. Nothing where no day is told, nor
 *  where the reason beside its state says so already; but that may speak of another day than one of which it can't be told. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const doubtOnDue = (
  { due, reason, isDueUnfound }: Pick<Occurrence, "due" | "reason" | "isDueUnfound">,
  dueInText: boolean | null | undefined,
): ViewPart =>
  !("due" in due) || (reason === "due_day_not_found" && dueInText !== null)
    ? null
    : (dayDoubt(dueInText) ?? (isDueUnfound === undefined ? null : said("screen.due-date.day-not-found")));

/** What sets it, in words: only a rule is a deadline the law sets; and a stated day is told as whose it
 *  is, by the words for `StatedBy` alone. */
// canon:fgdedr — Only a rule may be called a deadline the law sets
// canon:9080e6 — The member sees the due date's basis
export const basisSaid = (told: DueTold): View =>
  said(
    "statedBy" in told
      ? codeWord("civil-time", told.statedBy)
      : told.basisKind === "rule"
        ? "screen.due-date.set-by-law"
        : "screen.due-date.set-by-dependency",
  );

/** The same of a day that may not have been found in the words cited for it. Then it is told as nobody's, one that a rule
 *  counts from such a day too. That it has to come before something else makes it nobody's, and stays. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
const whoseSaid = (told: DueTold, isUnfound: boolean): View | null =>
  isUnfound && told.basisKind !== "dependency" ? null : basisSaid(told);

/** What was noted while an extended date was counted: of the date it extends, then of the extension. */
const extendedNotes = ({ notes, extension }: Trace): Trace["notes"] =>
  extension === undefined || "undetermined" in extension ? notes : [...notes, ...extension.notes];

/** How it was worked out, whichever way it was; `cited` is the passage that states a stated day, and `doubt` what is said
 *  where a passage wasn't found to give a day that it goes by, or where this can't be told. Where it was found not to
 *  (`isUnfound`), that alone is said, and not whose day it is. Nothing falls due of a prohibition. */
export function workedOut(
  told: DueTold,
  {
    cited = null,
    doubt = null,
    isUnfound = false,
    isOfProhibition = false,
  }: {
    readonly cited?: ViewPart;
    readonly doubt?: ViewPart;
    readonly isUnfound?: boolean;
    readonly isOfProhibition?: boolean;
  } = {},
): View {
  const basis = whoseSaid(told, isUnfound);
  const doubted = doubt === null ? null : layout("note", doubt);
  if ("nothingOwed" in told)
    return together(basis, doubted, layout("note", said(codeWord("calendar", told.nothingOwed))));
  if ("undetermined" in told)
    return together(
      basis === null ? null : paragraph(basis),
      doubted,
      undetermined(becauseOf(told.why)),
      ...(told.also ?? []).map((why) => undetermined(becauseOf(why))),
    );
  if ("refused" in told)
    return together(basis === null ? null : paragraph(basis), doubted, undetermined(said("screen.due-date.not-read")));
  const word = isOfProhibition ? "screen.due-date.its-day" : "screen.due-date.falls-due";
  const due = together(strong(said(word)), gapless, dueSaid(told.due, notesOf(told)), doubted);
  if (told.basisKind === "dependency")
    return list(
      [
        basis,
        together(said("screen.due-date.comes-before"), gapless, dayTold(told.trace.precedes)),
        textOf(told.trace.why) === null ? null : explained(textOf(told.trace.why)),
        ...ruleSteps(told.trace).slice(2),
        due,
      ].filter((one) => one !== null),
      { numbered: true },
    );
  // canon:f1g411 — Every due date carries its basis kind from the start
  if (told.basisKind !== "rule" || "statedBy" in told)
    return list(
      [
        basis,
        cited === null ? null : together(said("screen.due-date.stated-in"), gapless, cited),
        // Where so many days after another are stated, how they were counted; the first step would cite a rule.
        ...("amount" in told.trace ? ruleSteps(told.trace).slice(1) : []),
        due,
      ].filter((one) => one !== null),
      { numbered: true },
    );
  const { trace, extension, observed = [] } = told;
  return together(
    list(
      [basis, ...ruleSteps(trace), due].filter((one) => one !== null),
      { numbered: true },
    ),
    extension === undefined
      ? null
      : layout("note", said("screen.due-date.extended-due"), gapless, dueSaid(extension.due, extendedNotes(trace))),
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

/** That what a duty rests on ended before the day, so that nothing is owed any more, with the last day it was in force, or
 *  the latest day that may have been; nothing where it didn't end. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
export const endedSaid = (ended: Occurrence["derivation"]["sourceEnded"]): View | null =>
  ended === undefined
    ? null
    : together(
        said(ended.exact ? "screen.subject.source-ended" : "screen.subject.source-ended-latest"),
        gapless,
        dateShown(ended.lastDay),
      );

/** A due date in a line, wherever one is named: its day, or why it has none. */
export const dueInLine = (told: DueTold): View =>
  "due" in told
    ? dueSaid(told.due, notesOf(told))
    : "nothingOwed" in told
      ? said(codeWord("calendar", told.nothingOwed))
      : "undetermined" in told
        ? undetermined(becauseOf(told.why))
        : undetermined(said("screen.due-date.not-read"));

/** The words of its source that a duty or a power was entered by, with who entered them and when, and that its text wasn't
 *  found to have them or that this can't be told; neither where it rests on no paper: on another duty, or on a practice
 *  that cites nothing. */
// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
// canon:8ghvb1 — Undetermined is a first-class answer
export function clauseSaid({
  adoption: { clause, by, at, inText },
  fields: { source },
}: Pick<Obligation, "adoption"> & { readonly fields: Pick<Obligation["fields"], "source"> }): View {
  const hasPaper = source.kind !== "dependency" && !(source.kind === "practice" && source.cites.length === 0);
  const doubt = !hasPaper
    ? null
    : inText === false
      ? said("screen.subject.words-not-found")
      : inText === null
        ? undetermined(said("screen.subject.words-untold"))
        : null;
  return together(written(clause), layout("note", inLine(doubt, recordedBy(by, at))));
}

/** The rule that displaced another, or may have, as an answer names it. */
export const displacedBy = (read: InForceRead): readonly string[] =>
  "answer" in read && "overriddenBy" in read.answer.reason ? [read.answer.reason.overriddenBy.norm] : [];
/** That rule by name, where it was read. */
type OtherRule = (norm: string) => ViewPart;

/** Whether what a duty or a power rests on was in force on the day it was asked of; and the rule that took its place, or
 *  may have. */
export const forceSaid = (read: InForceRead, named: OtherRule): View =>
  "answer" in read
    ? inLine(answerSaid(read.answer), ...displacedBy(read).map(named))
    : said(codeWord("obligations", read.heldAs));
export const answerSaid = ({ answer, reason }: Pick<InForceAnswer, "answer" | "reason">): View =>
  answer === "undetermined"
    ? undetermined(said(whyUntold(reason)))
    : said(codeWord("norms.in-force-answer.answer", answer));
/** Beside a time that is late, that it isn't known whether what the duty rests on was in force on the day that counts,
 *  with why, and, where it can be named, the rule that may have taken its place; nothing where that is known, or where the
 *  time is not late. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const doubtOnForce = (at: Occurrence["state"], read: InForceRead, named?: OtherRule): View | null =>
  (at === "overdue" || at === "met_late") && "answer" in read && read.answer.answer === "undetermined"
    ? inLine(
        said("screen.due-date.force-beside"),
        said(whyUntold(read.answer.reason)),
        ...(named === undefined ? [] : displacedBy(read).map(named)),
      )
    : null;
/** Why it can't be told whether it was in force: that it began or ended is stated nowhere, that it was moved to another
 *  place in the code or changed in part, that another rule may have taken its place, that what enacted it was taken back,
 *  or something else. */
export const whyUntold = (reason: InForceAnswer["reason"]): Phrase =>
  "boundNotStated" in reason
    ? reason.boundNotStated === "start"
      ? "screen.standard.start-untold"
      : "screen.standard.end-untold"
    : "movedBy" in reason
      ? "screen.due-date.source-moved"
      : "partChanged" in reason
        ? "screen.due-date.source-changed-in-part"
        : "overriddenBy" in reason
          ? "screen.due-date.source-displaced"
          : "takenBackBy" in reason
            ? "screen.due-date.source-taken-back"
            : "screen.due-date.force-untold";
