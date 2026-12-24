// Pictures that stand beside a document's text: judging a request for them, and reading each by itself, one a turn.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type * as C from "../../contract.ts";
import { putOff, type Worker } from "../queue.ts";
import type { InUse } from "../standing.ts";
import type { State } from "../state.ts";
import { accept } from "../values.ts";
import type { RereadJudged } from "./judged.ts";

/** Of a document that is no register's and not under way; one refused whole has no body, and so no picture. `"unread"`
 *  is `picturesToAsk`; of a picture named, `pictureAt` and `askable` say what may be asked. `stales` is false where none
 *  was read before. */
export const judgePictures = (
  _state: State,
  _document: InUse,
  _what: Extract<C.RereadWhat, { readonly again: "pictures" }>,
): Outcome<RereadJudged, C.RereadRefused> => {
  throw new Error("unwritten");
};

/** UNWRITTEN: leaves the work waiting, so that the others can be tried meanwhile. */
const later: Worker = {
  turn: async (state, _ctx, held) => {
    state.transact(null, (tx) => {
      putOff(state, tx, held, null);
      return accept(true);
    });
  },
  end: async () => {
    throw new Error("unwritten");
  },
};
/** A request's next picture: its words land as a unit of the body that stands, or its try is told, by `settlePicture`. */
export const picturesWorker: Worker = later;
