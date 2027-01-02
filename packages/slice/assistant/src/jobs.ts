// Which runs are asked as a job through the exchange (`found/ai-jobs`), and by what way such a run goes. It is settled as the run
// begins and kept with its work, so that a release in between turns no run that is under way.
import { inLine } from "@civicsmith/found-ai-exchange";
import { JOBS_OFFERED, type JobName } from "@civicsmith/found-ai-jobs";
import type { AskedFor, SaidBefore } from "@civicsmith/slice-run-kinds";
import { lastOf } from "./former.ts";
import { isRequest } from "./requests.ts";
import { type Run, runKept } from "./runs.ts";
import type { State } from "./state.ts";

/** The most characters of a question and the one before it together, so that both fit a message beside its papers. */
const BOTH = 40_000;
/** Whether a question goes with the turn before it as a job: where the last that was sent may be `told`, was a question of a member's
 *  and no request, and was asked of the papers, whether or not any of their words stand as its answer. "Shorter, please" behind a letter is asked as ever. */
function goesOn(state: State, words: string, before: readonly SaidBefore[], told: readonly SaidBefore[]): boolean {
  const last = lastOf(before);
  return (
    last !== null &&
    told.some(({ run }) => run === last.run) &&
    runKept(state, last.run)?.openedBy === "ask" &&
    inLine(last.question) !== "" &&
    !isRequest(last.question) &&
    last.hasQuotes &&
    (last.quotes.length === 0 || last.quotes.some(({ quote }) => inLine(quote) !== "")) &&
    words.length + last.question.length <= BOTH
  );
}

/** The job that a run of what is asked is, or `null` where it goes the way of its part: only a question that doesn't begin as a
 *  request to write something, and that has no turn before it or goes with the last one; and only where that job may start here. One of
 *  signs that nobody sees is none that a job takes. `told` are the turns before it that may be told. */
// canon:3axwg0 — No team is offered a job through the exchange until the final rules are approved and the job is tested under them
export const jobFor = (state: State, asked: AskedFor, told: readonly SaidBefore[]): JobName | null =>
  asked.is === "ask" &&
  inLine(asked.words) !== "" &&
  !isRequest(asked.words) &&
  (state.given.jobs ?? JOBS_OFFERED).includes("answer_from_record") &&
  (asked.before.length === 0 || goesOn(state, asked.words, asked.before, told))
    ? "answer_from_record"
    : null;
/** What goes along of the turns that may be told: to a job the last one alone, and else each without the quotes, whose words it has. */
export const goesAlong = (job: JobName | null, told: readonly SaidBefore[]): readonly SaidBefore[] =>
  job === null
    ? told.map(({ by, words, run }) => ({ by, words, run }))
    : told.filter(({ run }) => run === lastOf(told)?.run);

/** By which way of `nextStep` a run goes. */
export const wayOf = ({ work }: Pick<Run, "work">): "exchange" | undefined =>
  (work?.job ?? null) === null ? undefined : "exchange";
