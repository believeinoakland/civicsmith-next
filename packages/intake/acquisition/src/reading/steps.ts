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
  type PagesStep,
  type PdfWorkerStep,
  type ReadingAnswer,
  type ReadingStep,
  type TranscriberStep,
} from "@civicsmith/found-reading";
import { objectForUse } from "@civicsmith/intake-file-safety";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import { failAsked, HOLDS_FOR_ALL, NOT_CAPTURED } from "../bytes.ts";
import { liveCalibration } from "../calibrating/index.ts";
import type { MayNot } from "../landing.ts";
import { beginTry, passTry } from "../queue.ts";
import { type Measured, putSpeed } from "../requests.ts";
import { asJson } from "../state.ts";
import { digestOf } from "../values.ts";
import { refusedAs } from "./file.ts";
import { askOcr } from "./ocr.ts";
import { paintedOf } from "./pages.ts";
import { boxesWith, failed, letGo, openedPdf, type Pdf, ungiven } from "./pdf.ts";
import { giveBack, landing, type Run } from "./run.ts";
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
  if ("stopped" in got) return giveBack(run, name);
  if ("failed" in got && got.again) {
    const then = landing(run, isPaid ? null : name, (tx) => failAsked(state, tx, held, name, got.failed));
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

// ---- each step ----

async function answered(run: Run, step: AskedStep): Promise<ReadingAnswer | null> {
  switch (step.ask) {
    case "format":
    case "piece":
    case "structure":
      return fromFile(run, step);
    case "pages":
      return fromPdf(run, step);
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

async function fromFile(run: Run, step: Exclude<LocalStep, PagesStep>): Promise<ReadingAnswer | null> {
  const got = await tried(run, step, () => ranges(run, () => run.reader.answer(step)));
  if (got === null) return null;
  // A program of ours that the platform ended each time costs what it was about for good.
  if ("failed" in got) return { to: step.ask, answer: failed(got.failed, got.wasEnded) };
  const { gave } = got;
  if (gave.to === "format" && gave.answer.ok) carry(run, { detection: gave.answer });
  return gave;
}
/** Reads the file by its ranges; where one was refused, what that makes of the step takes the answer's place. */
async function ranges(run: Run, read: () => Promise<ReadingAnswer>): Promise<Gave<ReadingAnswer>> {
  run.file.again();
  const answer = await read();
  const code = run.file.refused() ?? (isUnreadable(answer) ? "source-unreadable" : null);
  if (code === null) return { gave: answer };
  const stopped = refusedAs(code);
  return stopped === null ? { failed: code, again: true } : { stopped };
}
async function fromPdf(run: Run, step: PagesStep): Promise<ReadingAnswer | null> {
  const pdf = await openedPdf(run);
  if (pdf === null) return null;
  if ("down" in pdf) return { to: "pages", answer: pdf.down };
  const { pageDown } = run.ladder.carried;
  if (pageDown?.page === step.from) return { to: "pages", answer: pageDown.answer };
  const began = run.state.now();
  const got = await tried(run, step, async () => {
    const read = await ranges(run, async () => ({ to: "pages", answer: await pdf.range(step) }));
    if (!("gave" in read) || read.gave.to !== "pages" || read.gave.answer.ok || !("again" in read.gave.answer))
      return read;
    return { failed: read.gave.answer.code, again: false };
  });
  if (got === null) return null;
  if ("failed" in got) {
    // The storage failed as often as it may, which holds for every page left; anything else is of this page.
    const isDown = pdf.as === "pages" && got.isSpent && !got.wasEnded;
    const answer = isDown ? ungiven(got.failed) : failed(got.failed, got.wasEnded);
    if (pdf.as === "pages") carry(run, isDown ? { fileDown: answer } : { pageDown: { page: step.from, answer } });
    return { to: "pages", answer };
  }
  const { gave } = got;
  if (gave.to === "pages" && gave.answer.ok) {
    keepRange(run, gave.answer, pdf.as);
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
function keepRange(run: Run, { range }: PagesAnswer, as: Pdf["as"]): void {
  const { links, painted, inline } = paintedOf(range, as === "copy");
  const { carried } = run.ladder;
  const missed = new Set(carried.missed);
  if (range.images === null) missed.add("image");
  if (range.final === true || as === "pages") missed.add("link");
  carry(run, {
    links: [...carried.links, ...links],
    painted: [...carried.painted, ...painted],
    inline: [...carried.inline, ...inline],
    missed: [...missed],
    ...(as === "pages" ? { boxes: boxesWith(carried.boxes, range.from, range.pageBoxes) } : {}),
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

/** What the PDF worker answers that is about itself or the whole file, and so of every page. */
const PDF_WORKER_UNFIT: readonly string[] = [
  "over-worker-bound",
  "password-required",
  "document-unreadable",
  "file-not-found",
  "part-not-found",
  "request-malformed",
  "route-unknown",
  "answer-unreadable",
  "store-not-bound",
];
const PDF_WORKER_MAY_PASS: readonly string[] = ["worker-unreachable", "file-unreadable", NOT_CAPTURED];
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
    return { failed: code, again: PDF_WORKER_MAY_PASS.includes(code) };
  });
  if (got === null) return null;
  asked(run, program(2, "pdf-worker", "gave" in got && got.gave.ok ? { build: got.gave.build } : {}));
  if ("gave" in got) return { to: "pdf-worker", answer: got.gave };
  const answer = failed(got.failed);
  if ((got.isSpent && HOLDS_FOR_ALL.includes(got.failed)) || PDF_WORKER_UNFIT.includes(got.failed))
    carry(run, { pdfDown: answer });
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
    if (isDown || (got.isSpent && HOLDS_FOR_ALL.includes(got.failed))) carry(run, { ocrDown: answer });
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
  letGo(run);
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
