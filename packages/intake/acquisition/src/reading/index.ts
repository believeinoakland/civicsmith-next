// Driving `found/reading`'s ladder: a document's bytes become units, a piece at a time. What this section offers the
// others; its work stands in the files beside this one.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type * as C from "../../contract.ts";
import { putOff, type Worker, type Workers } from "../queue.ts";
import type { HeldText, InUse } from "../standing.ts";
import type { State } from "../state.ts";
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
 *  the OCR worker. `pictures`: a request's next picture. `transcription`: a request's pages, by a model, which is asked
 *  once and never again by itself. Each ends its request, its ladder and its row in the transaction that ends it, and
 *  has `textEnded` (`standing/`) tell everybody. A turn first asks whether the work is still owed: that the document is
 *  in use (else it is put off with no instant), no register's file, and not read already. */
export const readingWorkers: Pick<Workers, "first" | "again" | "pictures" | "transcription"> = {
  first: later,
  again: later,
  pictures: later,
  transcription: later,
};

/** What a request to read again would do, judged: the pages it reads, those of them the OCR worker is asked for, and the
 *  pictures, by canonical place, in the document's order and each once; whether passages cited could then be marked;
 *  and what, of the document as it stands, would make another cost of it (`standsOn`), for `CostSeen`. */
export type RereadJudged = {
  readonly what: Exclude<C.Again["what"], "transcription">;
  readonly pages: readonly number[];
  readonly ocrPages: readonly number[];
  readonly pictures: readonly string[];
  readonly stales: boolean;
  readonly standsOn: readonly string[];
};
/** Judges a request to read a document again as `beginReading` would, and writes nothing. It awaits nothing, so an act
 *  asks it inside its transaction, and a cost outside one. Pages owed that the OCR worker can't be asked for, but that a
 *  PDF worker now here could read, make `unread` a whole reading, and its cost says so. */
export const judgeReread = (
  _state: State,
  _document: InUse,
  _what: C.RereadWhat,
): Outcome<RereadJudged, C.RereadRefused> => {
  throw new Error("unwritten");
};
/** Judges pages asked of a model, and answers them in order, each once; as above. */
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
