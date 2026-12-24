// The ladder's work: a document's first reading, a request to read all of it or some pages again, and a request's pages by
// a model, each driven step by step, landed and ended alike.
import { nextStep, type ReadingStep, type StatedWhy } from "@civicsmith/found-reading";
import type { CallContext } from "@civicsmith/kernel-ops";
import { ENDED_BY_PLATFORM, type Held, type Worker, type Workers } from "../queue.ts";
import type { State } from "../state.ts";
import { SECOND } from "../values.ts";
import { goesOn, ladderFor, owedOf, runOf } from "./begin.ts";
import { type Ends, endReading, stoppedAt } from "./end.ts";
import { land } from "./land.ts";
import { letGo } from "./pdf.ts";
import type { Run } from "./run.ts";
import { isLocal, take } from "./steps.ts";

/** How long a turn goes on, once its file is open, with what the file itself gives after it has landed a piece: to open a
 *  large file anew for each costs more than to read it on, and others wait their turn. */
const GOES_ON = 5 * SECOND;

async function drive(run: Run): Promise<void> {
  const { state, until } = run;
  for (let hasLanded = false; ; ) {
    const step: ReadingStep = nextStep(run.ladder.machine);
    if (step.ask === "nothing") {
      // What the end reads takes memory of its own.
      letGo(run);
      return endReading(run, step.finished);
    }
    // A page the OCR worker or a model reads is a turn of its own, so that a long scan holds up nobody else's request.
    // What was read is landed whatever the time, since a turn that never landed would read it for ever.
    const isTime = state.now() < (hasLanded ? Math.min(until, run.openedAt + GOES_ON) : until);
    if (step.ask !== "land" && !(isTime && (!hasLanded || isLocal(step)))) return goesOn(run);
    if (step.ask !== "land") {
      if (!(await take(run, step))) return;
      continue;
    }
    const landed = await land(run, step.piece);
    if (typeof landed === "object") return giveUp(run, landed.givenUp);
    if (!landed) return;
    hasLanded = true;
  }
}

/** Ends a reading by a code, taking nothing it came to for what the document says. */
function giveUp(run: Run, code: string): Promise<void> {
  letGo(run);
  const why: StatedWhy = code === ENDED_BY_PLATFORM ? { why: code } : { why: "reader-failed", code };
  return endReading(run, { ...stoppedAt(run, code), stated: why });
}

const worker: Worker = {
  turn: async (state, ctx, held, until) => {
    const owed = owedOf(state, ctx, held);
    if (owed === null) return;
    const run = runOf(state, ctx, held, until, owed);
    if (run === null) return;
    if ("ended" in run) return stop(state, ctx, held, run.ended, false);
    try {
      await drive(run);
    } finally {
      letGo(run);
    }
  },
  end: (state, ctx, held, code) => stop(state, ctx, held, code, true),
};
/** Ends a reading that can't go on, by the code given; `null` where everything asked for was done. One whose machine has
 *  nothing more to ask, as where only what comes after its last piece failed, ends as it would have. `isThrown`: its
 *  turn threw as often as it may. */
async function stop(state: State, ctx: CallContext, held: Held, code: string | null, isThrown: boolean): Promise<void> {
  const owed = owedOf(state, ctx, held);
  if (owed === null) return;
  const found = ladderFor(state, ctx, held, owed);
  if (found === null) return;
  const { machine, carried } = found;
  const isSpent = carried.isSpent || isThrown;
  const at = { ...owed, state, ctx, held };
  const step = machine === null ? null : nextStep(machine);
  // All its steps passed, so nothing stopped the text short.
  if (step?.ask === "nothing") return endReading({ ...at, ladder: found }, step.finished, isThrown);
  const run: Ends = { ...at, ladder: { ...found, carried: { ...carried, isSpent, failed: code ?? carried.failed } } };
  return endReading(run, stoppedAt(run, code ?? "nothing-read"), isThrown);
}

/** `first`: a document's first reading, begun or gone on with. `again`: a request to read all of it, or some pages, by
 *  the OCR worker. `transcription`: a request's pages, by a model; its one step that isn't as another reading's is
 *  `transcribed` (`transcription.ts`), whose try is a `once` of `beginTry`. A turn first asks whether the work is still
 *  owed: that the document is in use (else it is put off with no instant), no register's file, and not read already. */
export const ladderWorkers: Pick<Workers, "first" | "again" | "transcription"> = {
  first: worker,
  again: worker,
  transcription: worker,
};
