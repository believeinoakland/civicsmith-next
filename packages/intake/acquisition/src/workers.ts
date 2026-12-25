// What the PDF worker, the OCR worker and a model are asked for as a reading comes to them.
import type { OcrWorkerStep, PdfWorkerStep, TranscriberStep } from "@civicsmith/found-reading";
import type { CallContext } from "@civicsmith/kernel-ops";
import { later } from "./later.ts";
import type { State } from "./state.ts";
import type { Given } from "./stepping.ts";
import type { Run } from "./work.ts";

/** Which workers this copy has, as a reading is told when it begins. */
export const workersOf = (state: State): { readonly pdf: boolean; readonly ocr: boolean } => ({
  pdf: state.given.pdf !== null,
  ocr: state.given.ocr !== null,
});

/** Answers a step that a worker or a model does. */
export const askWorker: (
  state: State,
  ctx: CallContext,
  run: Run,
  step: PdfWorkerStep | OcrWorkerStep | TranscriberStep,
) => Promise<Given> = later("what a worker reads");
