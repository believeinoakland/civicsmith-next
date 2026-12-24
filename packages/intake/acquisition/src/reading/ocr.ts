// One call of the OCR worker, for a page of the ladder's and for a picture beside the text alike.

import type { Rect } from "@civicsmith/found-passages";
import type { OcrWorkerAnswer, OcrWorkerRefused, StepFailed } from "@civicsmith/found-reading";
import type { InformationId } from "@civicsmith/intake-capture";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { State } from "../state.ts";

/** What the call gave, in the ladder's shapes: a letter the worker doesn't state is `null`, which each caller settles;
 *  `again` of a failure says whether it may pass. `digestChecked`: whether the worker held the file to its digest.
 *  `isDown`: the failure is the worker's and not the page's, so nothing more of this reading asks it. */
export type OcrGave = {
  readonly answer:
    | (Omit<OcrWorkerAnswer, "cap" | "measuredBy"> & {
        readonly cap: OcrWorkerAnswer["cap"] | null;
        readonly measuredBy: string | null;
      })
    | OcrWorkerRefused
    | StepFailed;
  readonly digestChecked: boolean | null;
  readonly isDown: boolean;
};
/** Asks the OCR worker for a page, or for one picture of it or of a part, of a file asked for as in use; `out_of_use`
 *  where it no longer is. The step's try is written before by the caller, who lands what it gives. It writes nothing. */
export const askOcr = async (
  _state: State,
  _ctx: CallContext,
  _document: InformationId,
  _of: { readonly page: number; readonly picture: { readonly rect: Rect } | { readonly part: string } | null },
): Promise<OcrGave | "out_of_use"> => {
  throw new Error("unwritten");
};
