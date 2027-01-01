// What the PDF worker and the OCR worker are asked for as a reading comes to them, and what is made of each
// answer: text; that nothing there can be read; that it failed, and whether another try may do better; or that the file
// isn't the one captured, which only file safety can judge.
import type { OcrClient, PageReading, PageRequest } from "@civicsmith/fleet-ocr-worker";
import type { PdfWorker } from "@civicsmith/fleet-pdf-worker";
import type { OcrWorkerAnswer, OcrWorkerRefused, OcrWorkerStep, PdfWorkerStep } from "@civicsmith/found-reading";
import { judgeBytes, objectForUse } from "@civicsmith/intake-file-safety";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { keptBy, notGiven } from "./source.ts";
import type { State } from "./state.ts";
import type { Given } from "./stepping.ts";
import type { Run } from "./work.ts";

/** Which workers this copy has, as a reading is told when it begins. */
export const workersOf = (state: State): { readonly pdf: boolean; readonly ocr: boolean } => ({
  pdf: state.given.pdf !== null,
  ocr: state.given.ocr !== null,
});

/** What came of a call other than an answer about the pages. */
type Without = Exclude<Given, { readonly gave: unknown }>;
type Stored = { readonly key: string; readonly digest: string };

const failed = (code: string, again: boolean, ended = false): Without => ({
  failed: { ok: false, code, again, ended },
});
/** The step waits for a worker that was there as the reading began. */
const absent = failed("worker-unreachable", true);

/** The document's file as a worker is told of it, asked for anew at every call. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
async function storedFile(state: State, ctx: CallContext, document: Id<string>): Promise<Stored | Without> {
  const got = await objectForUse(state.given.safety, ctx, document, null);
  if (got.ok) return got.value;
  const kept = keptBy(got.code);
  if (kept === null) throw new Error(`acquisition: a captured document's file is not known (${got.code})`);
  return typeof kept === "string" ? { stands: kept } : { failed: kept };
}

/** What a worker that gave no answer of its own is told as. The platform answers with a status in the place of one that it
 *  ended, and of one that isn't there: only one that still says its version was ended by what it was asked. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
async function unanswered(
  worker: PdfWorker | OcrClient,
  answer: Extract<Awaited<ReturnType<PdfWorker["readText"]>>, { readonly code: "worker-unreachable" }>,
): Promise<Without> {
  return failed(answer.code, true, answer.status !== null && (await worker.version()).ok);
}

/** Asks the PDF worker for the text of a range of pages. */
async function askPdf(state: State, ctx: CallContext, document: Id<string>, step: PdfWorkerStep): Promise<Given> {
  const { pdf } = state.given;
  if (pdf === null) return absent;
  const file = await storedFile(state, ctx, document);
  if (!("key" in file)) return file;
  const { from, count } = step;
  const answer = await pdf.readText({ key: file.key, digest: file.digest, from, count });
  if (answer.ok) {
    const { build, pages } = answer;
    // It gives no text but of bytes that it held to the digest.
    return { gave: { to: "pdf-worker", answer: { ok: true, build, pages } }, checked: true };
  }
  switch (answer.code) {
    case "worker-unreachable": {
      const came = await unanswered(pdf, answer);
      // The halves the ladder then asks for are the next try of a range.
      const isRange = count > 1 && "failed" in came && came.failed.ended;
      return isRange ? failed(answer.code, false, true) : came;
    }
    case "digest-mismatch":
      return { judge: state.now() };
    case "file-not-found":
    case "part-not-found":
    case "file-unreadable":
    case "store-not-bound":
      return { failed: notGiven(answer.code) };
    // It is of another build than this program, as while the two are being replaced.
    case "answer-unreadable":
    case "route-unknown":
      return failed(answer.code, true);
    default:
      return failed(answer.code, false);
  }
}

/** What the OCR worker made of a page or a picture: text, or that there is none to be had. */
export type OcrRead = {
  readonly read:
    | (Omit<OcrWorkerAnswer, "cap" | "measuredBy"> & Pick<PageReading, "cap" | "measuredBy">)
    | OcrWorkerRefused;
  readonly checked: boolean;
};
/** Asks the OCR worker for one page, or for the one picture named. */
// canon:xn4v9a — The OCR worker reads one page, or one picture a member asked for, per call and answers in lines, each with its rectangle
export async function askOcr(
  state: State,
  ctx: CallContext,
  document: Id<string>,
  asked: Pick<PageRequest, "page" | "picture">,
): Promise<OcrRead | Without> {
  const { ocr } = state.given;
  if (ocr === null) return absent;
  const file = await storedFile(state, ctx, document);
  if (!("key" in file)) return file;
  const answer = await ocr.readPage({ key: file.key, digest: file.digest as PageRequest["digest"], ...asked });
  if (answer.ok) {
    const { build, cap, digestChecked, engine, image, legibility, lines, measuredBy, page } = answer;
    const { name, version } = engine;
    const { width, height, rotateDeg, turnedDeg } = image;
    const read = {
      ok: true,
      build,
      engine: { name, version },
      page,
      lines,
      image: { width, height, rotateDeg, turnedDeg },
      legibility,
      cap,
      measuredBy,
    } as const;
    return { read, checked: digestChecked };
  }
  const refused = (as: OcrWorkerRefused["refused"], more: Partial<OcrRead & OcrWorkerRefused> = {}): OcrRead => ({
    read: {
      ...{ ok: false, refused: as, code: answer.code },
      build: "build" in answer ? (answer.build ?? null) : null,
      engine: "engine" in answer && answer.engine ? { name: answer.engine.name, version: answer.engine.version } : null,
      legibility: more.legibility ?? null,
    },
    checked: more.checked ?? false,
  });
  switch (answer.code) {
    case "nothing-read":
      return refused(answer.code, { checked: answer.digestChecked });
    case "not-legible":
      return refused(answer.code, { checked: answer.digestChecked, legibility: answer.legibility });
    case "neither-pdf-nor-picture":
    case "capture-too-large":
    case "no-such-page":
    case "picture-not-taken":
    case "page-not-renderable":
    case "frame-too-large":
    case "frame-too-long":
      return refused("page-refused");
    case "digest-mismatch":
      return { judge: state.now() };
    case "file-not-found":
    case "store-not-bound":
      return { failed: notGiven(answer.code) };
    case "reading-failed":
      return answer.stage === "capture" ? { failed: notGiven(answer.code) } : failed(answer.code, true);
    case "worker-unreachable":
      return unanswered(ocr, answer);
    case "answer-unreadable":
    case "route-unknown":
      return failed(answer.code, true);
    default:
      return failed(answer.code, false);
  }
}

/** Answers a step that a worker does. */
export async function askWorker(
  state: State,
  ctx: CallContext,
  run: Run,
  step: PdfWorkerStep | OcrWorkerStep,
): Promise<Given> {
  if (step.ask === "pdf-worker") return askPdf(state, ctx, run.document, step);
  const came = await askOcr(state, ctx, run.document, { page: step.page });
  if (!("read" in came)) return came;
  const { read, checked } = came;
  if (!read.ok) return { gave: { to: "ocr-worker", answer: read }, checked };
  const { cap, measuredBy, ...page } = read;
  // The letter of a page is the engine's own, which only an answer about a picture beside a text leaves out.
  if (cap === null || measuredBy === null) return failed("answer-unreadable", false);
  return { gave: { to: "ocr-worker", answer: { ...page, cap, measuredBy } }, checked };
}

/** Has file safety judge a worker's word that the bytes aren't those captured. While it reads them the work stands still;
 *  where they are the captured ones, the worker erred, and may do better at another try. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export async function judge(state: State, ctx: CallContext, run: Run, since: Instant): Promise<Without> {
  run.judged = since;
  const came = await judgeBytes(state.given.safety, ctx, run.document, null, since);
  if (!came.ok) {
    if (came.code === "document_unknown" || came.code === "file_unknown") return { stands: "gone" };
    return { failed: notGiven(came.code) };
  }
  if (came.value === "under_way") return { stands: "judging" };
  run.judged = null;
  return came.value === "altered" ? { stands: "altered" } : failed("digest-mismatch", true);
}
