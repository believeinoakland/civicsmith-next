// How a question reads and what was read in a document, as a question of a rule gives it and as the form gives it before
// anything is brought to it.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  day,
  type FactShown,
  origin,
  type Phrase,
  said,
  sideBySide,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { dateShown } from "./dates.ts";
import { figureText } from "./figures.ts";
import { documentsFound, type Found, type Known, type MatterView } from "./matter-seen.ts";
import { joined, line, space } from "./parts.ts";
import type { Question, Rule } from "./rule-seen.ts";

export type Read = NonNullable<Question["reads"]>;
type Shown = Read["shown"][number];
/** What one question is drawn from, and whether the reader may bring something to it. */
export type Of = {
  readonly view: MatterView;
  readonly known: Known;
  readonly rule: Rule;
  readonly question: Question;
  readonly mayAct: boolean;
};

export const daysSaid = (days: readonly string[]): View => joined(days.map(dateShown), "; ");
/** A few words, then what they are said of. */
export const naming = (words: Phrase, ...of: readonly (View | null)[]): View => together(said(words), space, ...of);

/** What the comparison that the determination drew on found for a question that nobody has brought to it; the documents of
 *  it; and what is said of one of them wherever it is named, where a machine found it. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function foundFor({
  known: {
    judged: { comparison },
  },
  rule,
  question,
}: Of): {
  readonly all: readonly Found[];
  readonly documents: readonly string[];
  readonly says: (document: string) => View | null;
} {
  const all = (comparison?.found ?? []).filter(
    (one) =>
      String(one.norm) === String(rule.norm) &&
      String(one.portion) === String(rule.portion) &&
      one.question === question.question,
  );
  const documents = all.flatMap(({ lays }) => documentsFound(lays));
  return {
    all,
    documents: [...new Set(documents)],
    says: (document) =>
      comparison?.machine === true && documents.includes(document)
        ? line(origin({ by: "machine" }), said("screen.matter.comparison-found-says"))
        : null,
  };
}

/** How it reads: yes, no, not known, or the day it gives; nothing where that is withheld. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function readingOf(read: Read | null): View | null {
  if (read === null) return null;
  const given = read.shown.flatMap(({ value, day: on }) => (value !== null && "day" in value ? [value.day] : [on]));
  const days = [...new Set(given.filter((one) => one !== null))];
  return read.reads === "day_only" && days.length > 0 ? daysSaid(days) : said(`screen.matter.reads-${read.reads}`);
}
/** Why a paper, or a question, gives no answer. That your team has no word that counts on who gave a paper says by its code
 *  both that no word stands, as none was given or it was taken back, and that a day said can't be. Where no word stands on
 *  any paper it is said of, and a member could give one, only the first is said. Of a paper that an office is said to have
 *  given already, or of which nobody may say it, the code's own words stand. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export function whyWord(code: Read["why"][number], question: Pick<Question, "laid" | "reads"> | null): Phrase {
  const papers = (question?.reads?.gave ?? [])
    .filter(({ why }) => why === "handing_unsaid")
    .map(({ by }) => question?.laid.find(({ laid }) => String(laid) === by)?.handed ?? null);
  const isUnsaid =
    papers.length > 0 &&
    papers.every((one) => one !== null && one.said === null && one.known === null && one.closed === null);
  return code === "handing_unsaid" && isUnsaid
    ? "screen.matter.because-handing-unsaid"
    : codeWord("rule-questions", code);
}
/** Why it isn't known, each reason in its words; `question`, the one it is of, `null` for how one would read that isn't
 *  brought yet. */
export const whyCodes = (
  { why }: Pick<Read, "why">,
  question: Pick<Question, "laid" | "reads"> | null,
): readonly View[] =>
  why.map((code) =>
    said(
      code === "shown_both_ways"
        ? "screen.matter.both-ways"
        : code === "evidence_removed"
          ? "screen.matter.held-by-removal"
          : whyWord(code, question),
    ),
  );

/** What was read. */
export function valueRead(value: Shown["value"]): View {
  if (value === null) return said("screen.matter.record-silent");
  if ("figure" in value) return called(figureText(value.figure));
  if ("day" in value) return dateShown(value.day);
  return "words" in value ? written(value.words) : said({ key: "screen.matter.votes-read", values: value.votes });
}
/** One way that the documents show it: which answer; what was read; and under it the day, and what that is held against. */
function wayShown({ reads, value, day: on, against, by }: Shown): FactShown {
  const isDay = value !== null && "day" in value;
  const under = [
    on === null || isDay ? null : naming("screen.matter.on-day", dateShown(on)),
    against === null
      ? null
      : naming(
          "screen.matter.held-against",
          "limit" in against ? called(figureText(against.limit)) : dateShown(against.day),
        ),
    "looked" in by
      ? together(
          said("screen.matter.looked-from"),
          space,
          day(by.from),
          called(" – "),
          day(by.to),
          called(" · "),
          said({ key: "screen.matter.looked-held", values: { days: by.held } }),
        )
      : null,
  ].filter((one) => one !== null);
  return {
    name: `screen.matter.reads-${reads}`,
    value: naming("screen.matter.read-there", valueRead(value)),
    ...(under.length > 0 && { says: line(...under) }),
  };
}

/** Whether all that the documents show gives one answer: of a question that isn't known all the same, that is only what it
 *  would read if the rest were sure. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const isOneWay = ({ shown }: Pick<Read, "shown">): boolean =>
  new Set(shown.map(({ reads, day: on }) => (reads === "day_only" ? on : reads))).size === 1;

/** The ways beside each other, each as wide as the next, four in one box at most: none is the first. */
// canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
export const waysShown = (ways: readonly Shown[]): readonly View[] =>
  ways.flatMap((_, at) => (at % 4 === 0 ? [sideBySide(ways.slice(at, at + 4).map(wayShown))] : []));
