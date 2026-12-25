// One step of the ladder answered: by this program's own readers over the file, by a worker, or from the calibrations.
import {
  type LocalReader,
  localReader,
  type ReadingAnswer,
  type ReadingStep,
  type StepFailed,
} from "@civicsmith/found-reading";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { calibrationFor } from "./calibrations.ts";
import { giveWay } from "./platform.ts";
import { FileSource } from "./source.ts";
import type { State } from "./state.ts";
import type { Run } from "./work.ts";
import { askWorker } from "./workers.ts";

/** What came of a step: its answer; that it failed; that the document went out of use, or is held no more; or that its
 *  bytes have to be judged first, as a worker said so at that instant. */
export type Given =
  | { readonly gave: ReadingAnswer }
  | { readonly failed: StepFailed }
  | { readonly stands: "out" | "gone" }
  | { readonly judge: Instant };

/** A step whose answer the caller has to get; the other two are the caller's own work. */
export type Asking = Exclude<ReadingStep, { readonly ask: "land" | "nothing" }>;

/** A document's file as it stays open between the steps of one run, since opening it costs more than reading on. */
export class OpenFile {
  readonly #source: FileSource;
  readonly #reader: LocalReader;
  constructor(state: State, ctx: CallContext, document: Id<string>, size: number) {
    this.#source = new FileSource(state, ctx, document, size);
    this.#reader = localReader(this.#source, { yieldNow: giveWay });
  }
  async answer(step: Parameters<LocalReader["answer"]>[0]): Promise<Given> {
    this.#source.kept = null;
    const gave = await this.#reader.answer(step);
    const { kept } = this.#source;
    // Whatever a reader made of a file that was not given says nothing of the file.
    // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
    if (kept === "out" || kept === "gone") return { stands: kept };
    if (kept !== null) return { failed: kept };
    const { answer } = gave as { readonly answer: { readonly ok: boolean } };
    return !answer.ok && "again" in answer && "ended" in answer ? { failed: answer as StepFailed } : { gave };
  }
  release(): void {
    this.#reader.release();
  }
}

export async function answerOf(state: State, ctx: CallContext, run: Run, file: OpenFile, step: Asking): Promise<Given> {
  switch (step.ask) {
    case "format":
    case "piece":
    case "structure":
    case "pages":
      return file.answer(step);
    case "calibration":
      return { gave: { to: "calibration", answer: calibrationFor(state, step.engine, step.version) } };
    default:
      return askWorker(state, ctx, run, step);
  }
}
