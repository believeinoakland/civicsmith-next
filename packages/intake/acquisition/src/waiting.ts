// What a run does about a step that gave nothing: it waits for another try, or says that there is none to wait for.
import type { StepFailed } from "@civicsmith/found-reading";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Waited } from "./saved.ts";
import { done, type State } from "./state.ts";
import type { Asking, Stands } from "./stepping.ts";
import { givenUp, isGivenUp, JUDGING, mayTryAgain, UNDER_WAY, waitAfter } from "./trying.ts";
import { after } from "./values.ts";
import { type Came, inWork, type Run, standStill } from "./work.ts";

const WORKERS: readonly Asking["ask"][] = ["pdf-worker", "ocr-worker", "transcriber"] satisfies readonly Waited[];
const isWorkers = (ask: Asking["ask"]): ask is Extract<Waited, Asking["ask"]> => WORKERS.includes(ask);

/** What a failure waits for that is no business of the step's alone, `null` where it is. */
const waitsFor = (ask: Asking["ask"], failed: StepFailed): Waited | null =>
  failed.unavailable === true ? "file" : isWorkers(ask) && !failed.ended ? ask : null;

/** The failure of a step that isn't tried once more, `null` for one that is still to be tried: a worker that didn't answer
 *  through all the tries of a step before is asked once for each that follows, however that try ends. */
export function over(run: Run, ask: Asking["ask"], silent: readonly Waited[]): StepFailed | null {
  const isOver = isGivenUp(run.tries) || (run.tries > 1 && isWorkers(ask) && silent.includes(ask));
  return isOver ? givenUp(run.work.stalled, isWorkers(ask)) : null;
}
/** Whether a failure is waited out: it may pass, the step has a try left, and nobody has waited for the same in vain
 *  before. */
export function isWaitedOut(run: Run, ask: Asking["ask"], failed: StepFailed, silent: readonly Waited[]): boolean {
  const waited = waitsFor(ask, failed);
  return failed.again && mayTryAgain(run.tries) && (waited === null || !silent.includes(waited));
}
/** What is waited for no more once a step has ended, by its last failure, `null` where it gave. */
export function silentAfter(
  silent: readonly Waited[],
  ask: Asking["ask"],
  failed: StepFailed | null,
): readonly Waited[] {
  if (ask === "calibration") return silent;
  if (failed === null) return silent.filter((one) => one !== ask && one !== "file");
  const waited = failed.again || isWorkers(ask) ? waitsFor(ask, failed) : null;
  return waited === null || silent.includes(waited) ? silent : [...silent, waited];
}

function still(state: State, ctx: CallContext, run: Run, tries: number, code: string, wait: number): Came {
  const stood = inWork(state, ctx, run, (tx) => {
    standStill(tx, run, tries, code, after(state.now(), wait));
    return done;
  });
  return stood.ok ? "stops" : stood.code;
}
/** Has the work stand still until a step that failed is tried again. */
export const tryLater = (state: State, ctx: CallContext, run: Run, failed: StepFailed): Came =>
  still(state, ctx, run, run.tries, failed.code, waitAfter(run.tries));

/** What a run comes to by a step that has no answer; while the bytes are being judged no try is counted. */
export function stand(state: State, ctx: CallContext, run: Run, stands: Stands): Came {
  switch (stands) {
    case "out":
      return "document_not_in_use";
    case "gone":
      return "document_unknown";
    case "lost":
      return "work_lost";
    case "altered":
      return stands;
    default:
      return still(state, ctx, run, run.tries - 1, UNDER_WAY, JUDGING);
  }
}
