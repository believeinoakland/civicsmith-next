// Pages transcribed by a model: judging what is asked, and the one step of the ladder that asks the model.
import type { TranscriberAnswer, TranscriberStep } from "@civicsmith/found-reading";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type * as C from "../../contract.ts";
import type { RequestRow } from "../requests.ts";
import type { HeldText } from "../standing.ts";
import type { State } from "../state.ts";

/** Judges pages asked of a model, and answers them in order, each once, and what of the document as it stands would make
 *  another cost of them. It writes and awaits nothing. */
export const judgeTranscription = (
  _state: State,
  _held: HeldText,
  _pages: readonly number[],
): Outcome<
  { readonly pages: readonly number[]; readonly standsOn: readonly string[] },
  C.PageAbsent | C.PageNotAPicture | C.PageHasText | C.ReadingUnderWay
> => {
  throw new Error("unwritten");
};

/** What asking the model gave: its answer, for the ladder; that it failed, with its code and whether trying again may
 *  succeed; or that nothing was asked, the document being out of use by then. */
export type Transcribed =
  TranscriberAnswer | { readonly ok: false; readonly code: ForeignCode; readonly again: boolean } | "out_of_use";
/** Does the ladder's step that asks a model: cuts the pictures of its pages out of the file, for which it asks use page by
 *  page, and gives them to the transcriber with what the request keeps. `ladder.ts` has written the step's try before,
 *  answers the step with what this gives, and lands it. It writes nothing. */
export const transcribed = async (
  _state: State,
  _ctx: CallContext,
  _request: RequestRow,
  _step: TranscriberStep,
): Promise<Transcribed> => {
  throw new Error("unwritten");
};
