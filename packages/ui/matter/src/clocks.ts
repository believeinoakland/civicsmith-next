// A date an action runs under, in a line: what is due, by whom and when, how that stands, and what sets it. How it was
// counted is told on the action's own page.

import { codeWord, findWord } from "@civicsmith/edge-words";
import type { ClockHeld } from "@civicsmith/slice-action-dates";
import type { DueDate } from "@civicsmith/substrate-calendar";
import type { AsJson } from "@civicsmith/substrate-entities";
import { called, day, gap, type Phrase, said, together, undetermined, type View } from "@civicsmith/ui-shell";
import { dateShown } from "./dates.ts";
import { line, sentences, small, space, wordsOf } from "./parts.ts";

type Told = AsJson<DueDate>;
type Settled = Extract<Told, { readonly due: unknown }>["due"];
type Dated = Exclude<Settled, { readonly candidates: unknown }>;

/** A day as it was counted, with its time and zone where it has one. */
// canon:5zvp8j — Every wait says by when; dates are written out, and times carry their zone
function dayTold(given: Dated): View {
  if (typeof given === "string") return dateShown(given);
  const { value, precision, zone } = given;
  return precision === "edtf" || precision === "day"
    ? dateShown(value)
    : together(dateShown(value.slice(0, 10)), called(`, ${value.slice(11, 16)} ${zone}`));
}
type Because = { readonly code: string; readonly fills: Readonly<Record<string, string>> };
const becauseOf = ({ code, fills }: Because): View => {
  const key = findWord(`civil-time.${code}`)?.key ?? null;
  return said(key === null ? "screen.due-date.because-unworded" : ({ key, values: fills } as Phrase));
};
/** The day it is due; or, where that is left open, the days it may be; or why it has none. */
// canon:2nbjma — Where the law leaves the day uncertain, the member sees "Undetermined" with both candidate dates
function dueInLine(told: Told): View {
  if ("due" in told)
    return "candidates" in told.due
      ? together(
          undetermined(said("screen.matter.date-uncertain")),
          space,
          ...told.due.candidates.flatMap((one, nth) => (nth === 0 ? [dayTold(one)] : [called(" · "), dayTold(one)])),
        )
      : dayTold(told.due);
  if ("nothingOwed" in told) return said(codeWord("calendar", told.nothingOwed));
  return undetermined("undetermined" in told ? becauseOf(told.why) : said("screen.due-date.not-read"));
}
/** What sets it: only a rule is a deadline the law sets, and a stated day is told as whose it is. */
// canon:fgdedr — Only a rule may be called a deadline the law sets
// canon:vgb53y — A stage's timeline is the clock entries on its attached actions, each with its basis; a stage with none says so
const basisSaid = (told: Told): View =>
  said(
    "statedBy" in told
      ? codeWord("civil-time", told.statedBy)
      : told.basisKind === "rule"
        ? "screen.due-date.set-by-law"
        : "screen.due-date.set-by-dependency",
  );

/** One date. One that passed is told as passed, and never as a breach. */
// canon:4vgeqc — A missed date is shown as a question with its derivation until a member determines noncompliance
export const clockSaid = ({ says, due, owedBy, stands, metOn, withheld }: ClockHeld): View =>
  together(
    wordsOf({ gone: "expunged", ...says }),
    called(": "),
    line(
      due === null ? gap("withheld") : dueInLine(due),
      said(codeWord("action-dates", stands)),
      metOn === null ? null : day(metOn),
      said(codeWord("action-dates", owedBy)),
    ),
    small(due === null ? null : basisSaid(due), withheld ? sentences(said("screen.projects.some-withheld")) : null),
  );
