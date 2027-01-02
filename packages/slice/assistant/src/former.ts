// The question before a question, where the two are asked as one matter of the papers. Whatever a device sent of it only says what to
// look for: who asked it, in which run, and whether it may be told, the run's own row says.
// canon:7z23py — Transcripts are internal notes, never in the record
import { inLine } from "@civicsmith/found-ai-exchange";
import type { AskedFor, SaidBefore } from "@civicsmith/slice-run-kinds";

export type Quoted = NonNullable<SaidBefore["quotes"]>[number];
/** The last turn: the run that it was said in, what its member asked there, and the papers' words that answered it. `hasQuotes`: it was
 *  sent with a list of these, if only an empty one, as where no sentence of theirs stands as its answer; an older page sends none. */
export type Former = {
  readonly run: string;
  readonly question: string;
  readonly quotes: readonly Quoted[];
  readonly hasQuotes: boolean;
};

/** The turn that was sent last. One that stands before it never takes its place, whatever is lacking of it. */
export function lastOf(before: readonly SaidBefore[]): Former | null {
  const run = before.at(-1)?.run;
  if (run === undefined) return null;
  const turns = before.filter((one) => one.run === run);
  const answers = turns.flatMap(({ by, quotes }) => (by === "assistant" && quotes !== undefined ? [quotes] : []));
  return {
    run,
    question: turns.findLast(({ by }) => by === "member")?.words ?? "",
    quotes: answers.flat(),
    hasQuotes: answers.length > 0,
  };
}
/** What a run that is asked as a job has before its question. Of a turn that it may have no more nothing is left there. */
export function formerIn(asked: AskedFor | null): Former | null {
  const former = asked?.is === "ask" ? lastOf(asked.before) : null;
  return former === null || inLine(former.question) === "" ? null : former;
}
