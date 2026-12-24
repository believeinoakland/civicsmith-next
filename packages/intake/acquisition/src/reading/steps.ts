// The steps of the ladder but landing: each tried, done and answered, with what it gave kept before anything more is
// asked for.
import {
  answerStep,
  type CalibrationStep,
  type LocalStep,
  nextStep,
  type OcrWorkerAnswer,
  type OcrWorkerStep,
  type PageProducer,
  type PagesAnswer,
  type PdfWorkerStep,
  type ReadingAnswer,
  type ReadingStep,
  type StepFailed,
  type TranscriberStep,
} from "@civicsmith/found-reading";
import { objectForUse } from "@civicsmith/intake-file-safety";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import { liveCalibration } from "../calibrating/index.ts";
import type { MayNot } from "../landing.ts";
import { beginTry, failTry, goOn, passTry, takeBackTry } from "../queue.ts";
import { type Measured, putSpeed } from "../requests.ts";
import { asJson } from "../state.ts";
import { digestOf } from "../values.ts";
import { askOcr } from "./ocr.ts";
import { paintedOf } from "./pages.ts";
import { landing, type Run } from "./run.ts";
import { type Carried, readied, saveLadder } from "./saved.ts";
import { transcribed } from "./transcription.ts";

export type AskedStep = Exclude<ReadingStep, { readonly ask: "land" | "nothing" }>;
export const isLocal = (step: ReadingStep): boolean =>
  step.ask === "format" ||
  step.ask === "piece" ||
  step.ask === "structure" ||
  step.ask === "pages" ||
  step.ask === "calibration";

/** How a step is named among the tries: by what it asks for with its parameters, never by words of the document. */
const nameOf = (step: AskedStep): string => {
  switch (step.ask) {
    case "pages":
    case "pdf-worker":
      return `${step.ask} ${step.from} ${step.count}`;
    case "ocr-worker":
      return `${step.ask} ${step.page}`;
    case "transcriber":
      return `${step.ask} ${digestOf(asJson(step.pages))}`;
    case "piece":
    case "structure":
      return `${step.ask} ${step.cursor === null ? "first" : digestOf(step.cursor)}`;
    default:
      return step.ask;
  }
};
const carry = (run: Run, to: Partial<Carried>): void => {
  run.ladder = { ...run.ladder, carried: { ...run.ladder.carried, ...to } };
};

/** Does the step the reading is at, and answers whether the turn goes on: not where the step waits for another try, nor
 *  where nothing may land any more, the row being moved in either case. What the file itself gives is kept as it lands,
 *  where that comes next, and anything else at once: what a worker gave is not to be asked for twice. */
export async function take(run: Run, step: AskedStep): Promise<boolean> {
  const answer = await answered(run, step);
  if (answer === null) return false;
  const next = await answerStep(run.ladder.machine, answer);
  if (!next.ok) throw new TypeError(`acquisition: a step of a reading was answered amiss (${step.ask})`);
  const after = nextStep(next.state);
  if (after.ask === step.ask && nameOf(after as AskedStep) === nameOf(step))
    throw new TypeError(`acquisition: a step of a reading was answered and stays (${step.ask})`);
  run.ladder = { ...run.ladder, machine: next.state, isSaved: false };
  return (isLocal(step) && after.ask === "land") || keepState(run);
}
/** Stores the state in hand with what is passed on beside it, and answers whether the turn goes on. */
export function keepState(run: Run): boolean {
  const { state, held, ladder } = run;
  const ready = readied(state, held, ladder.machine);
  if (ready === null) return false;
  const kept = landing(run, returnable(run), (tx) => {
    settleStep(run, tx);
    return saveLadder(state, tx, held.document, ladder, { carried: ladder.carried }, ready);
  });
  if (kept === null) return false;
  moveTo(run, kept);
  return true;
}
/** The step begun last, where a landing that may not write gives its try back: but for a model's, whose answer may have
 *  been paid for whether or not it can be kept. */
export const returnable = ({ open }: Run): string | null => (open === null || open.isPaid ? null : open.step);
/** In the commit that keeps what a step gave: it passed, and how long it took is counted. */
export function settleStep({ open, held }: Run, tx: Transaction): void {
  if (open === null) return;
  passTry(tx, held, open.step);
  if (open.took !== null) putSpeed(tx, open.took.work, open.took.pieces, open.took.milliseconds);
}
export function moveTo(run: Run, ladder: Run["ladder"]): void {
  run.ladder = ladder;
  run.open = null;
}

// ---- a try ----

type Gave<T> =
  { readonly gave: T } | { readonly stopped: MayNot } | { readonly failed: string; readonly again: boolean };
type Tried<T> =
  { readonly gave: T } | { readonly failed: string; readonly wasEnded: boolean; readonly isSpent: boolean };
/** Asks for a step under a try, written before it. `null` where it is to be tried again later, or nothing may land. */
async function tried<T>(run: Run, step: AskedStep, ask: () => Promise<Gave<T>>): Promise<Tried<T> | null> {
  const { state, held } = run;
  const name = nameOf(step);
  const isPaid = step.ask === "transcriber";
  const go = beginTry(state, held, name, isPaid);
  if (!go.go && go.why === "lost") return null;
  if (!go.go) {
    run.open = { step: name, isPaid, took: null };
    return spent(run, go.code, go.ended);
  }
  const got = await ask();
  if ("stopped" in got) {
    landing(run, name, (tx) => {
      // In use again by now: nothing was asked for, so this was no try, and it is asked for anew.
      takeBackTry(tx, held, name);
      goOn(state, tx, held);
    });
    return null;
  }
  if ("failed" in got && got.again) {
    const then = landing(run, isPaid ? null : name, (tx) => failTry(state, tx, held, name, got.failed));
    if (then !== "spent") return null;
    run.open = { step: name, isPaid, took: null };
    return spent(run, got.failed, false);
  }
  run.open = { step: name, isPaid, took: null };
  if ("gave" in got) return got;
  carry(run, { failed: got.failed });
  return { failed: got.failed, wasEnded: false, isSpent: false };
}
function spent<T>(run: Run, code: string, wasEnded: boolean): Tried<T> {
  carry(run, { failed: code, isSpent: true });
  return { failed: code, wasEnded, isSpent: true };
}
const failed = (code: string, ended = false): StepFailed => ({ ok: false, code, again: false, ended });

// ---- each step ----

async function answered(run: Run, step: AskedStep): Promise<ReadingAnswer | null> {
  switch (step.ask) {
    case "format":
    case "piece":
    case "structure":
    case "pages":
      return fromFile(run, step);
    case "pdf-worker":
      return fromPdfWorker(run, step);
    case "ocr-worker":
      return fromOcrWorker(run, step);
    case "transcriber":
      return fromModel(run, step);
    case "calibration":
      return calibrated(run, step);
  }
}

async function fromFile(run: Run, step: LocalStep): Promise<ReadingAnswer | null> {
  const began = run.state.now();
  const got = await tried<ReadingAnswer>(run, step, async () => {
    run.file.again();
    const answer = await run.reader.answer(step);
    const code = run.file.refused() ?? (isUnreadable(answer) ? "source-unreadable" : null);
    if (code === null) return { gave: answer };
    if (code === "file_unknown" || code === "range_malformed")
      throw new TypeError(`acquisition: a range of a file was refused (${code})`);
    if (code === "file_not_in_use") return { stopped: "out_of_use" };
    return code === "document_unknown" ? { stopped: "gone" } : { failed: code, again: true };
  });
  if (got === null) return null;
  // A program of ours that the platform ended each time costs what it was about for good.
  if ("failed" in got) return { to: step.ask, answer: failed(got.failed, got.wasEnded) };
  const { gave } = got;
  if (gave.to === "format" && gave.answer.ok) carry(run, { detection: gave.answer });
  if (gave.to === "pages" && gave.answer.ok) {
    keepRange(run, gave.answer);
    measured(run, "page", gave.answer.range.count, run.state.now() - began);
  }
  return gave;
}
/** Whether an answer says that the file gave nothing just then, which stands for no finding of the document. */
function isUnreadable(given: ReadingAnswer): boolean {
  if (given.to === "land") return false;
  const { answer } = given;
  if (!answer.ok) return "code" in answer && answer.code === "source-unreadable";
  if (given.to !== "piece" || !("structure" in answer) || answer.structure === null) return false;
  return !answer.structure.ok && answer.structure.code === "source-unreadable";
}
/** The links and pictures of a range pass through here alone: the ladder gives of a PDF only where its pictures are. */
function keepRange(run: Run, { range }: PagesAnswer): void {
  const { links, painted, inline } = paintedOf(range);
  const { carried } = run.ladder;
  const missed = new Set(carried.missed);
  if (range.images === null) missed.add("image");
  if (range.final === true) missed.add("link");
  carry(run, {
    links: [...carried.links, ...links],
    painted: [...carried.painted, ...painted],
    inline: [...carried.inline, ...inline],
    missed: [...missed],
  });
}

/** Whoever was asked, for an attempt that ends in nothing. */
function asked(run: Run, producer: PageProducer): void {
  const { tried: before } = run.ladder.carried;
  const same = (one: PageProducer) => asJson(one) === asJson(producer);
  if (!before.some(same)) carry(run, { tried: [...before, producer] });
}
const program = (tier: 2 | 3 | 4, name: PageProducer["program"], of: Partial<PageProducer> = {}): PageProducer => ({
  tier,
  program: name,
  build: null,
  engine: null,
  version: null,
  ...of,
});

/** What the PDF worker answers that is about itself, and so of every page. */
const PDF_WORKER_UNFIT: readonly string[] = [
  "request-malformed",
  "route-unknown",
  "answer-unreadable",
  "store-not-bound",
];
async function fromPdfWorker(run: Run, step: PdfWorkerStep): Promise<ReadingAnswer | null> {
  const { state, ctx, held } = run;
  const { pdf, safety } = state.given;
  const down = run.ladder.carried.pdfDown ?? (pdf === null ? failed("worker-absent") : null);
  if (down !== null || pdf === null) return { to: "pdf-worker", answer: down ?? failed("worker-absent") };
  const got = await tried<Extract<ReadingAnswer, { readonly to: "pdf-worker" }>["answer"]>(run, step, async () => {
    const file = await objectForUse(safety, ctx, held.document, null);
    if (!file.ok) {
      if (file.code === "file_not_in_use") return { stopped: "out_of_use" };
      if (file.code === "document_unknown") return { stopped: "gone" };
      if (file.code === "file_unknown") throw new TypeError("acquisition: a document to be read has no file");
      return { failed: file.code, again: true };
    }
    const { key, digest } = file.value;
    const { from, count } = step;
    const answer = await pdf.readText({ key, digest, from, count });
    if (answer.ok) return { gave: { ok: true, build: answer.build, pages: answer.pages } };
    const { code } = answer;
    return { failed: code, again: code === "worker-unreachable" || code === "file-unreadable" };
  });
  if (got === null) return null;
  asked(run, program(2, "pdf-worker", "gave" in got && got.gave.ok ? { build: got.gave.build } : {}));
  if ("gave" in got) return { to: "pdf-worker", answer: got.gave };
  const answer = failed(got.failed);
  const isUnreachable = got.isSpent && got.failed === "worker-unreachable";
  if (isUnreachable || PDF_WORKER_UNFIT.includes(got.failed)) carry(run, { pdfDown: answer });
  return { to: "pdf-worker", answer };
}

async function fromOcrWorker(run: Run, step: OcrWorkerStep): Promise<ReadingAnswer | null> {
  const { state, ctx, row } = run;
  const { ocrDown } = run.ladder.carried;
  if (ocrDown !== null) return { to: "ocr-worker", answer: ocrDown };
  const began = state.now();
  let isDown = false;
  const got = await tried(run, step, async () => {
    const gave = await askOcr(state, ctx, row.document, { page: step.page, picture: null });
    if (gave === "out_of_use") return { stopped: "out_of_use" };
    isDown = gave.isDown;
    const { answer } = gave;
    return !answer.ok && "again" in answer
      ? { failed: answer.code, again: answer.again }
      : { gave: { ...gave, answer } };
  });
  if (got === null) return null;
  if ("failed" in got) {
    asked(run, program(3, "ocr-worker"));
    const answer = failed(got.failed);
    if (isDown || (got.isSpent && got.failed === "worker-unreachable")) carry(run, { ocrDown: answer });
    return { to: "ocr-worker", answer };
  }
  const { answer, digestChecked } = got.gave;
  carry(run, { digestChecked: [...run.ladder.carried.digestChecked, [step.page, digestChecked]] });
  if (!answer.ok) {
    asked(run, program(3, "ocr-worker"));
    if (isDown) carry(run, { ocrDown: answer });
    return { to: "ocr-worker", answer };
  }
  const { build, engine } = answer;
  asked(run, program(3, "ocr-worker", { build, engine: engine.name, version: engine.version }));
  measured(run, "ocr_page", 1, state.now() - began);
  // A letter the worker doesn't state is none, which the machine passes on as undetermined; its type has no word for it.
  return { to: "ocr-worker", answer: answer as OcrWorkerAnswer };
}

/** Of a model nothing is asked twice whose answer may have been paid for: once a call was cut off, the pages left stay
 *  unread. */
async function fromModel(run: Run, step: TranscriberStep): Promise<ReadingAnswer | null> {
  const { state, ctx, request } = run;
  if (request === null) throw new TypeError("acquisition: a model was to be asked with no request");
  if (run.ladder.carried.isCutOff) return { to: "transcriber", answer: failed("reader-ended") };
  const began = state.now();
  // Whoever cuts the pictures out opens the file anew, and two of one file are more than is held at once.
  run.reader.release();
  const got = await tried(run, step, async () => {
    const gave = await transcribed(state, ctx, request, step);
    if (gave === "out_of_use") return { stopped: "out_of_use" };
    return gave.ok ? { gave } : { failed: gave.code, again: gave.again };
  });
  if (got === null) return null;
  if ("failed" in got) {
    asked(run, program(4, "transcriber"));
    if (got.wasEnded) carry(run, { isCutOff: true });
    return { to: "transcriber", answer: failed(got.failed) };
  }
  const { gave } = got;
  asked(run, program(4, "transcriber", { engine: gave.model, version: gave.version }));
  measured(run, "model_page", step.pages.length, state.now() - began);
  return { to: "transcriber", answer: gave };
}

function calibrated(run: Run, { engine, version }: CalibrationStep): ReadingAnswer {
  const live = liveCalibration(run.state as object as C.Acquiring, engine, version);
  const calibration = live && { id: live.calibration, letter: live.letter, measuredBy: live.by };
  return { to: "calibration", answer: { ok: true, calibration } };
}

function measured(run: Run, work: Measured, pieces: number, milliseconds: number): void {
  if (run.open !== null) run.open = { ...run.open, took: { work, pieces, milliseconds } };
}
