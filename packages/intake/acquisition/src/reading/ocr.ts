// One call of the OCR worker, for a page of the ladder's and for a picture beside the text alike.
import type { OcrClient, PageRequest } from "@civicsmith/fleet-ocr-worker";
import type { Rect } from "@civicsmith/found-passages";
import type { OcrWorkerAnswer, OcrWorkerRefused, StepFailed } from "@civicsmith/found-reading";
import type { InformationId } from "@civicsmith/intake-capture";
import { objectForUse } from "@civicsmith/intake-file-safety";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { State } from "../state.ts";

/** What the call gave, in the ladder's shapes: a letter the worker doesn't state is `null`, which each caller settles;
 *  `again` of a failure says whether it may pass. `digestChecked`: whether the worker held the file to its digest,
 *  `null` where it doesn't say. `isDown`: the failure is the worker's or the whole file's and not the page's, so nothing
 *  more of this reading asks it, once a failure that may pass was tried as often as it may be. */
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

const failed = (code: string, again: boolean, isDown: boolean): OcrGave => ({
  answer: { ok: false, code, again, ended: false },
  digestChecked: null,
  isDown,
});
const refused = (code: string, isDown: boolean): OcrGave => ({
  answer: { ok: false, refused: "page-refused", code, legibility: null },
  digestChecked: null,
  isDown,
});

/** Asks the OCR worker for a page, or for one picture of it or of a part, of a file asked for as in use; `out_of_use`
 *  where it no longer is, or its document is gone. The step's try is written before by the caller, who lands what it
 *  gives. It writes nothing. */
export const askOcr = async (
  state: State,
  ctx: CallContext,
  document: InformationId,
  of: { readonly page: number; readonly picture: { readonly rect: Rect } | { readonly part: string } | null },
): Promise<OcrGave | "out_of_use"> => {
  const { ocr, safety } = state.given;
  if (ocr === null) return failed("worker-absent", false, true);
  const file = await objectForUse(safety, ctx, document, null);
  if (!file.ok) {
    if (file.code === "file_not_in_use" || file.code === "document_unknown") return "out_of_use";
    if (file.code === "file_unknown") throw new TypeError("acquisition: a document to be read has no file");
    return failed(file.code, true, false);
  }
  const { key, digest } = file.value;
  const picture = of.picture as PageRequest["picture"] | null;
  const page = { key, digest: digest as PageRequest["digest"], page: of.page };
  return gaveOf(await ocr.readPage(picture === null || picture === undefined ? page : { ...page, picture }));
};

function gaveOf(answer: Awaited<ReturnType<OcrClient["readPage"]>>): OcrGave {
  if (answer.ok) {
    const { build, engine, page, lines, legibility, cap, measuredBy, digestChecked } = answer;
    const { name, version } = engine;
    const read = { ok: true, build, engine: { name, version }, page, lines, legibility, cap, measuredBy } as const;
    return { answer: read, digestChecked, isDown: false };
  }
  const { code } = answer;
  switch (code) {
    case "not-legible":
    case "nothing-read": {
      const legibility = answer.code === "not-legible" ? answer.legibility : null;
      return {
        answer: { ok: false, refused: code, code, legibility },
        digestChecked: answer.digestChecked,
        isDown: false,
      };
    }
    case "page-not-renderable":
    case "frame-too-large":
    case "frame-too-long":
    case "capture-too-large":
    case "no-such-page":
    case "picture-not-taken":
      return refused(code, false);
    case "neither-pdf-nor-picture":
      return refused(code, true);
    // What the worker says besides of such a failure is for whoever runs it, and is kept nowhere.
    case "reading-failed":
      return failed(code, true, false);
    case "worker-unreachable":
    // Whether the worker erred is judged before it is asked again (`failAsked`).
    case "digest-mismatch":
      return failed(code, true, true);
    case "file-not-found":
      return failed(code, false, false);
    case "answer-unreadable":
    case "route-unknown":
    case "request-malformed":
    case "store-not-bound":
    case "engine-absent":
      return failed(code, false, true);
  }
}
