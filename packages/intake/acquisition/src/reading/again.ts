// Judging a request to read again a document whole, or pages of it.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type * as C from "../../contract.ts";
import type { InUse } from "../standing.ts";
import type { State } from "../state.ts";
import type { RereadJudged } from "./judged.ts";

/** Of a document that is no register's and not under way. `unread` is of the pages `pagesReadable` gives: none owed at
 *  all (`pagesOwed`) is `nothing_unread`, and none of those readable here `no_ocr_worker`. Where some are the PDF
 *  worker's it is a whole reading, and its cost says so. */
export const judgePagesAgain = (
  _state: State,
  _document: InUse,
  _what: Exclude<C.RereadWhat, { readonly again: "pictures" }>,
): Outcome<RereadJudged, C.RereadRefused> => {
  throw new Error("unwritten");
};
