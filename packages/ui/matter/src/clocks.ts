// A date that an attached action runs under, in a line: what is due, by whom and when, how that stands, and what sets it.
// How it was counted is told on the action's own page.

import { codeWord, findWord } from "@civicsmith/edge-words";
import { called, day, gap, layout, type Phrase, said, together, undetermined, type View } from "@civicsmith/ui-shell";
import { dateShown } from "./dates.ts";
import type { MatterView } from "./matter-seen.ts";
import { line, lineApart, small, space, wentFrom, wordsOf } from "./parts.ts";
import type { Escalation } from "./pursued-seen.ts";

export type Clock = Escalation["attached"][number]["dates"][number];
type Told = NonNullable<Clock["due"]>;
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
export function dueInLine(told: Told): View {
  if ("due" in told)
    return typeof told.due === "object" && "candidates" in told.due
      ? together(
          undetermined(said("screen.matter.date-uncertain")),
          space,
          line(...told.due.candidates.map((one) => dayTold(one))),
        )
      : dayTold(told.due as Dated);
  if ("nothingOwed" in told) return said(codeWord("calendar", told.nothingOwed));
  return undetermined("undetermined" in told ? becauseOf(told.why as Because) : said("screen.due-date.not-read"));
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

/** Whose the day of a date is, and that it isn't in the words cited for it. One that isn't there is told as nobody's: a day
 *  stated so, and one that a rule counts from an event whose day wasn't found, which is then not told as the
 *  law's. That a date has to come before something else makes it nobody's, and stays. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const whoseDay = ({
  due,
  isDueUnfound,
}: {
  readonly due: Told | null;
  readonly isDueUnfound?: true;
}): { readonly whose: View | null; readonly unfound: View | null } => ({
  whose: due === null || (isDueUnfound === true && due.basisKind !== "dependency") ? null : basisSaid(due),
  unfound: isDueUnfound === true ? said("screen.action.day-not-found") : null,
});

/** What the last day in force is of: the law, or the one provision of it that ended while the rest went on. */
export function lastDayOf({
  exact,
  portion,
}: { readonly exact: boolean } & Partial<Pick<NonNullable<Clock["ended"]>, "portion">>): View {
  if (portion === undefined) return said(exact ? "screen.matter.law-last-day" : "screen.matter.law-last-day-latest");
  const key = exact ? "screen.matter.part-last-day" : "screen.matter.part-last-day-latest";
  return said({ key, values: { path: portion } });
}
/** One date. One that passed is told as passed, and never that a rule wasn't followed; one whose law ended first says so,
 *  with the last day that law, or the provision of it that ended, was in force; and one whose day isn't in the words cited
 *  for it says that. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
export function clockShown(
  view: MatterView,
  { says, due, isDueUnfound, owedBy, stands, ended, metOn, removed, withheld }: Clock,
): View {
  const { whose, unfound } = whoseDay({ due, ...(isDueUnfound === true && { isDueUnfound }) });
  return layout(
    "stack",
    lineApart(
      // Words that are gone from a date were removed for good.
      wordsOf({ gone: "expunged", ...says }),
      due === null ? gap("withheld") : dueInLine(due),
      said(codeWord("action-dates", stands)),
      metOn === null ? null : day(metOn),
      said(codeWord("action-dates", owedBy)),
    ),
    small(
      whose,
      ended === null ? null : together(lastDayOf(ended), space, day(ended.lastDay)),
      unfound,
      withheld ? said("screen.projects.some-withheld") : null,
    ),
    wentFrom(view, removed),
  );
}
