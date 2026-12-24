// Judging a request to read again a document whole, or pages of it.
import { beginReading, type ReadingInput } from "@civicsmith/found-reading";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type * as C from "../../contract.ts";
import { pagesAfter, pagesOwed, pagesReadable } from "../body.ts";
import { chainOf } from "../documents.ts";
import { type HeldText, type InUse, textHeld } from "../standing.ts";
import type { State } from "../state.ts";
import { accept, refuse } from "../values.ts";
import { heldReading } from "./held.ts";
import type { RereadJudged } from "./judged.ts";

/** Of a document that is no register's and not under way. `unread` is of the pages `pagesReadable` gives: none owed at
 *  all (`pagesOwed`) is `nothing_unread`, and none of those readable here `no_ocr_worker`. Where some are not the OCR
 *  worker's it is a whole reading, and its cost says so. */
export const judgePagesAgain = (
  state: State,
  { document }: InUse,
  what: Exclude<C.RereadWhat, { readonly again: "pictures" }>,
): Outcome<RereadJudged, C.RereadRefused> => {
  const text = textHeld(state, document);
  const held = text.ok ? text.value : null;
  if (what.again === "whole") return accept(whole(state, held));
  if (what.again === "pages") return held === null ? refuse("page_absent") : pagesOf(state, held, what.pages);
  if (held === null || pagesOwed(state, held).length === 0) return refuse("nothing_unread");
  const readable = pagesReadable(state, held);
  if (readable.length === 0) return refuse("no_ocr_worker");
  if (readable.some(({ by }) => by !== "ocr")) return accept(whole(state, held));
  return pagesOf(
    state,
    held,
    readable.map(({ page }) => page),
  );
};

const judged = (
  state: State,
  held: HeldText | null,
  one: Pick<RereadJudged, "what" | "pages" | "ocrPages">,
): RereadJudged => ({
  ...one,
  pictures: [],
  // Until a document has a chain nothing in it can be cited as text.
  stales: held !== null && chainOf(state, held.document, held.reading) !== null,
  standsOn: [held?.reading ?? "", one.what, one.pages.join(" "), one.ocrPages.join(" ")],
});
/** What an engine or a model read is kept, so the OCR worker is asked only for the pictures that none has. */
const whole = (state: State, held: HeldText | null): RereadJudged =>
  judged(state, held, {
    what: "whole",
    pages: held === null ? [] : pagesAfter(state, held, -1, Number.MAX_SAFE_INTEGER).map(({ record }) => record.page),
    ocrPages:
      held === null
        ? []
        : pagesReadable(state, held)
            .filter(({ by }) => by === "ocr")
            .map(({ page }) => page),
  });
function pagesOf(state: State, held: HeldText, asked: readonly number[]): Outcome<RereadJudged, C.RereadRefused> {
  const pages = [...new Set(asked)].sort((a, b) => a - b);
  const reading = heldReading(state, held);
  const head = reading.chain?.[0];
  const { pdf, ocr, build } = state.given;
  const begun = beginReading({
    capture: held.row.capture as string as ReadingInput["capture"],
    // Which pages may be asked for doesn't go by the file's size or what it was declared to be.
    size: 0,
    declaredType: null,
    charset: null,
    conversion: head?.step === "convert" ? head : null,
    build,
    workers: { pdf: pdf !== null, ocr: ocr !== null },
    confidenceFloor: null,
    purpose: { read: "ocr-pages", pages, held: reading },
  });
  if (begun.ok) return accept(judged(state, held, { what: "pages", pages, ocrPages: pages }));
  switch (begun.code) {
    case "no-page-asked":
      return refuse("nothing_unread");
    case "no-such-page":
      return refuse("page_absent");
    case "page-not-a-picture":
      return refuse("page_not_a_picture");
    case "no-ocr-worker":
      return refuse("no_ocr_worker");
    default:
      throw new TypeError(`acquisition: a reading again could not be judged (${begun.code})`);
  }
}
