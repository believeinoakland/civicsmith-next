// Which runs are asked as a job through the exchange (`found/ai-jobs`), and by what way such a run goes. It is settled as the run
// begins and kept with its work, so that a release in between turns no run that is under way.
import { inLine } from "@civicsmith/found-ai-exchange";
import { JOBS_OFFERED, type JobName } from "@civicsmith/found-ai-jobs";
import type { AskedFor } from "@civicsmith/slice-run-kinds";
import { isRequest } from "./requests.ts";
import type { Run } from "./runs.ts";
import type { State } from "./state.ts";

/** The job that a run of what is asked is, or `null` where it goes the way of its part: only a question without an earlier turn
 *  that doesn't begin as a request to write something, and only where that job may start here. One of signs that nobody sees is none that a job takes. */
// canon:3axwg0 — No team is offered a job through the exchange until the final rules are approved and the job is tested under them
export const jobFor = (state: State, asked: AskedFor): JobName | null =>
  asked.is === "ask" &&
  asked.before.length === 0 &&
  inLine(asked.words) !== "" &&
  !isRequest(asked.words) &&
  (state.given.jobs ?? JOBS_OFFERED).includes("answer_from_record")
    ? "answer_from_record"
    : null;

/** By which way of `nextStep` a run goes. */
export const wayOf = ({ work }: Pick<Run, "work">): "exchange" | undefined =>
  (work?.job ?? null) === null ? undefined : "exchange";
