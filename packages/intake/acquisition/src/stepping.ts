// One step of the ladder answered: by this program's own readers over the file, by a worker, or from the calibrations.
import type { OpenedPdf } from "@civicsmith/found-formats-pdf";
import {
  type LocalReader,
  localReader,
  type PagesStep,
  type ReadingAnswer,
  type ReadingStep,
  type StepFailed,
  type TranscriberStep,
} from "@civicsmith/found-reading";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { calibrationFor } from "./calibrations.ts";
import { openWhole, type PagesRead, readByPage } from "./pdf.ts";
import { giveWay } from "./platform.ts";
import { type Beside, saveBeside } from "./saved.ts";
import { FileSource, notGiven } from "./source.ts";
import { done, type State } from "./state.ts";
import { askTranscriber } from "./transcriber.ts";
import { inWork, type Run } from "./work.ts";
import { askWorker } from "./workers.ts";

/** Why a step has no answer that says anything of the file: the document went out of use, or is held no more; the work is
 *  another run's by now; or its bytes are being judged, or were found to be others than those captured. */
export type Stands = "out" | "gone" | "lost" | "judging" | "altered";
/** What came of a step: its answer, and whether the worker that gave it had held the file to its digest; that it failed;
 *  that the work stands; or that the file's bytes have to be judged first, as a worker said so at that instant. */
export type Given =
  | { readonly gave: ReadingAnswer; readonly checked?: boolean }
  | { readonly failed: StepFailed }
  | { readonly stands: Stands }
  | { readonly judge: Instant };

/** A step whose answer the caller has to get; the other two are the caller's own work. */
export type Asking = Exclude<ReadingStep, { readonly ask: "land" | "nothing" }>;

/** Writes how the PDF is read from now on, before it is read so. */
function readsPdf(state: State, ctx: CallContext, run: Run, pdf: Beside["pdf"]): boolean {
  const { at, document } = run;
  if (at === null) throw new Error("acquisition: a PDF is read for no reading");
  const beside = { ...at.beside, pdf };
  const kept = inWork(state, ctx, run, (tx) => {
    saveBeside(tx, document, beside);
    return done;
  });
  if (kept.ok) run.at = { ...at, beside };
  return kept.ok;
}

/** A document's file as it stays open between the steps of one run, since opening it costs more than reading on. */
export class OpenFile {
  readonly #source: FileSource;
  readonly #reader: LocalReader;
  #pdf: OpenedPdf | null = null;
  constructor(state: State, ctx: CallContext, document: Id<string>, size: number) {
    this.#source = new FileSource(state, ctx, document, size);
    this.#reader = localReader(this.#source, { yieldNow: giveWay });
  }
  async answer(step: Parameters<LocalReader["answer"]>[0]): Promise<Given> {
    this.#source.kept = null;
    return this.#given(await this.#reader.answer(step));
  }
  /** Reads a range of a PDF's pages. That it opened is written before its pages are read, so that one whose opening ends
   *  the program at every try is told from one that a page of it does. */
  async pages(state: State, ctx: CallContext, run: Run, step: PagesStep): Promise<Given> {
    this.#source.kept = null;
    const read = await this.#read(state, ctx, run, step);
    return read === "lost" ? { stands: read } : this.#given({ to: "pages", answer: read });
  }
  async #read(state: State, ctx: CallContext, run: Run, step: PagesStep): Promise<PagesRead | "lost"> {
    if (run.at?.beside.pdf === "by-page") return readByPage(this.#source, step);
    if (this.#pdf === null) {
      const opened = await openWhole(this.#source);
      if (this.#source.kept !== null) return notGiven("files_unavailable");
      if (opened === null) return readsPdf(state, ctx, run, "by-page") ? readByPage(this.#source, step) : "lost";
      if (!opened.ok) return opened;
      if (run.at?.beside.pdf === "unopened" && !readsPdf(state, ctx, run, "opens")) return "lost";
      this.#pdf = opened;
    }
    const range = await this.#pdf.range({ from: step.from, count: step.count, maxBytes: step.maxBytes });
    return range.ok ? { ok: true, range } : range;
  }
  #given(gave: ReadingAnswer): Given {
    const { kept } = this.#source;
    // Whatever a reader made of a file that was not given says nothing of the file.
    // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
    if (kept === "out" || kept === "gone") return { stands: kept };
    if (kept !== null) return { failed: kept };
    const { answer } = gave as { readonly answer: { readonly ok: boolean } };
    return !answer.ok && "again" in answer && "ended" in answer ? { failed: answer as StepFailed } : { gave };
  }
  /** Has a model read the pages' pictures. */
  transcribe(state: State, ctx: CallContext, run: Run, step: TranscriberStep): Promise<Given> {
    this.#source.kept = null;
    return askTranscriber(state, ctx, run, this.#source, step);
  }
  release(): void {
    this.#pdf = null;
    this.#reader.release();
  }
}

export async function answerOf(state: State, ctx: CallContext, run: Run, file: OpenFile, step: Asking): Promise<Given> {
  switch (step.ask) {
    case "format":
    case "piece":
    case "structure":
      return file.answer(step);
    case "pages":
      return file.pages(state, ctx, run, step);
    case "calibration":
      return { gave: { to: "calibration", answer: calibrationFor(state, step.engine, step.version) } };
    case "transcriber":
      return file.transcribe(state, ctx, run, step);
    default:
      return askWorker(state, ctx, run, step);
  }
}
