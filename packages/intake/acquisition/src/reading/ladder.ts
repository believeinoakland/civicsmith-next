// The ladder's work: a document's first reading, a request to read all of it or some pages again, and a request's pages by
// a model, each driven step by step, landed and ended alike.
import { putOff, type Worker, type Workers } from "../queue.ts";
import { accept } from "../values.ts";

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
/** `first`: a document's first reading, begun or gone on with. `again`: a request to read all of it, or some pages, by
 *  the OCR worker. `transcription`: a request's pages, by a model; its one step that isn't as another reading's is
 *  `transcribed` (`transcription.ts`), whose try is a `once` of `beginTry`. A turn first asks whether the work is still
 *  owed: that the document is in use (else it is put off with no instant), no register's file, and not read already. */
export const ladderWorkers: Pick<Workers, "first" | "again" | "transcription"> = {
  first: later,
  again: later,
  transcription: later,
};
