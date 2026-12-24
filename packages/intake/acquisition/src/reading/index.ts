// Driving `found/reading`'s ladder: a document's bytes become units, a piece at a time; and the readings a member asks
// for. What this section offers the others. It joins the files of the two who write it and is written by neither.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type * as C from "../../contract.ts";
import { isUnderWay } from "../landing.ts";
import type { Workers } from "../queue.ts";
import { type InUse, isRegister } from "../standing.ts";
import type { State } from "../state.ts";
import { refuse } from "../values.ts";
import { judgePagesAgain } from "./again.ts";
import type { RereadJudged } from "./judged.ts";
import { ladderWorkers } from "./ladder.ts";
import { judgePictures, picturesWorker } from "./pictures.ts";

export type { RereadJudged } from "./judged.ts";
export { judgeTranscription } from "./transcription.ts";

/** Each ends its request, its ladder and its row in the transaction that ends it, and has `textEnded` (`standing/`) tell
 *  everybody. */
export const readingWorkers: Pick<Workers, "first" | "again" | "pictures" | "transcription"> = {
  ...ladderWorkers,
  pictures: picturesWorker,
};

/** Judges a request to read a document again as `beginReading` would, and writes nothing. It awaits nothing, so an act
 *  asks it inside its transaction, and a cost outside one. */
export const judgeReread = (
  state: State,
  document: InUse,
  what: C.RereadWhat,
): Outcome<RereadJudged, C.RereadRefused> => {
  if (isRegister(state, document.document)) return refuse("nothing_unread");
  if (isUnderWay(state, document.document)) return refuse("reading_under_way");
  return what.again === "pictures" ? judgePictures(state, document, what) : judgePagesAgain(state, document, what);
};
