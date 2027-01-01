// The day by which a paper is told, beside its sentences and to the AI that is asked of them: the one that the record states, and
// never one that is guessed, nor the day on which a paper came in.
import { dayInWords, type RecordPaper } from "@civicsmith/found-ai-jobs";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { AnswerSearched } from "@civicsmith/slice-answer-check";
import type { State } from "./state.ts";

/** What a run keeps of its papers' days: of each that has one, once; `null` where nobody gives any. */
export type PaperDays = AnswerSearched["days"] | null;

/** The days of some papers, all read at once, beside those of papers `asked` about before: each of these keeps what it had, since an
 *  AI was told of it so. It is asked of papers that the run has read, in the run's own sight. */
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
export function daysWith(
  state: State,
  ctx: CallContext,
  papers: readonly string[],
  { asked, days }: { readonly asked: readonly string[]; readonly days: PaperDays } = { asked: [], days: [] },
): PaperDays {
  const { paperDays } = state.given;
  if (paperDays === undefined) return null;
  const more = papers.filter((paper) => !asked.includes(paper)) as Id<string>[];
  const found = paperDays(ctx, more);
  return [
    ...(days ?? []),
    ...more.flatMap((document, n) => {
      const day = found[n] ?? null;
      return day === null ? [] : [{ document, ...day }];
    }),
  ];
}
/** A paper's day as the job takes it. */
export function dayOf(days: PaperDays, paper: string): Pick<RecordPaper, "day" | "isMeetingDay"> {
  const stated = days?.find(({ document }) => document === paper);
  return stated === undefined
    ? { day: null }
    : { day: dayInWords(stated.day), isMeetingDay: stated.kind === "meeting" };
}

/** Words by which a question asks for what holds now or came last, so that it hangs on the papers' days. "Last year" is a time. */
const ASKS_FOR_NOW =
  /\b(?:latest|newest|most recent(?:ly)?|last(?! (?:year|month|week|quarter|night|spring|summer|fall|autumn|winter)\b)|now|current(?:ly)?|today|at present|presently|so far|still)\b/i;
/** What an answer tells of days: those of the papers that it `shows`, and, where the question hangs on that, of how many of all those
 *  `read` none is known. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function daysTold(
  days: PaperDays,
  question: string,
  { shows, read }: { readonly shows: readonly string[]; readonly read: readonly string[] },
): Pick<AnswerSearched, "days" | "withoutDay"> {
  const isKnown = (paper: string): boolean => days?.some(({ document }) => document === paper) === true;
  return {
    days: (days ?? []).filter(({ document }) => shows.includes(document)),
    withoutDay:
      days === null || !ASKS_FOR_NOW.test(question) ? null : new Set(read.filter((paper) => !isKnown(paper))).size,
  };
}
