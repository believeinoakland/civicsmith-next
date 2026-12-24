// What a request to read a document again would do, as each judge here answers it.
import type * as C from "../../contract.ts";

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
