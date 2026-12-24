// How a page of a document stands: the one table of it, by which it is landed, listed, asked for and kept. A page has a
// row in its body from the commit that lands the first of it, and its row alone says how it stands (`standsOf`). So
// whatever stops a reading, and whatever a copy put back leaves out, it is told as it is.
//
//   stands     what happens                                     then
//   (no row)   its reading has not come to it                   (no row); a reading that ends so has a `rest`
//   (any)      a batch lands the first of it, not the last      part, its row and its first unit in one commit
//   (any)      a batch lands the last of it                     read, or unread for its reader's own reason
//   part       the reading goes on                              part, until its last batch
//   part       it is stopped: the state is lost, the copy is    part, and owed: by its picture where an engine or a model
//              put back, or the reading is given up             read it, else by a reading of the whole document
//   read       it is read again alone and gives words           part or read, with the new words alone
//   read       it is read again alone and gives nothing         read, as it was
//   unread     it is read again, and gives nothing              unread, as it was
//   read       a body is read beside it, or a first reading     read there: an engine's or a model's copied, any other
//              is begun again                                   read anew. The body that had come further is held until then
//   read       that body can't read it, by no fault of the      read: that body is given up (`lossBy`), before it takes
//              page's                                           the place of this one
//   part       a body is read beside it, or a first reading     copied, and its picture asked for anew, where an engine or
//              is begun again                                   a model read it; else read anew
//
// Nobody but an engine or a model is asked for a picture, and neither for anything else.
import { type PageRecord, unreadStands } from "@civicsmith/found-reading";
import type * as C from "../contract.ts";
import type { PageRow } from "./body.ts";
import { readByMachine } from "./units.ts";

/** Who reads what a page lacks: the OCR worker, or a model in its place; the PDF worker, or this program by itself, each
 *  in a reading of the whole document alone. */
export type ReadBy = "ocr" | "pdf" | "main";
type Why = Extract<C.UnreadItem, { readonly of: "page" }>["why"];
/** Of each reason a page is unread for, whether the page was opened all the same, so that its links and pictures were
 *  looked for; and who reads it where it is owed. */
const UNREAD: Readonly<Record<Why, { readonly opened: boolean; readonly by: ReadBy }>> = {
  "no-ocr-worker": { opened: true, by: "ocr" },
  "not-reached": { opened: true, by: "ocr" },
  "worker-failed": { opened: true, by: "ocr" },
  refused: { opened: true, by: "ocr" },
  "engine-differs": { opened: true, by: "ocr" },
  "not-legible": { opened: true, by: "ocr" },
  "nothing-read": { opened: true, by: "ocr" },
  "below-floor": { opened: true, by: "ocr" },
  undecoded: { opened: true, by: "main" },
  "page-over-bound": { opened: true, by: "pdf" },
  "no-pdf-worker": { opened: true, by: "pdf" },
  "page-unreadable": { opened: false, by: "main" },
  "file-unavailable": { opened: false, by: "main" },
  "reader-ended": { opened: false, by: "main" },
  encrypted: { opened: false, by: "pdf" },
};

/** `part`: only some of its words have landed. `unread`: why, with who may read it, `null` where a later reading would
 *  find the same. A page that needed the PDF worker is unread for that though some of its text may stand. */
export type PageStands =
  | { readonly is: "read" }
  | { readonly is: "part"; readonly by: ReadBy }
  | { readonly is: "unread"; readonly why: Why; readonly by: ReadBy | null };

/** Whether a page's record is of one that landed in part (`landedInPart`). Its reader's end has its reader's code beside
 *  it, and stands for a page of which nothing was read. */
const isPart = ({ unread, refusal }: Pick<PageRecord, "unread" | "refusal">): boolean =>
  unread === "reader-ended" && refusal === null;

export function standsOf(record: PageRecord): PageStands {
  const { unread, producers, noPdfWorker = false } = record;
  if (isPart(record)) {
    const isPicture = producers.length > 0 && readByMachine(producers);
    return { is: "part", by: isPicture ? "ocr" : "main" };
  }
  if (noPdfWorker && (unread === null || unread === "undecoded"))
    return { is: "unread", why: "no-pdf-worker", by: UNREAD["no-pdf-worker"].by };
  if (unread === null) return { is: "read" };
  return { is: "unread", why: unread, by: noPdfWorker || unreadStands[unread] === "owed" ? UNREAD[unread].by : null };
}
/** What a page is listed as unread for, `null` for one that is read. */
export function pageItem(record: PageRecord): Extract<C.UnreadItem, { readonly of: "page" }> | null {
  const stands = standsOf(record);
  if (stands.is === "read") return null;
  const why = stands.is === "part" ? "reader-ended" : stands.why;
  const refusal = record.refusal as Extract<C.UnreadItem, { readonly of: "page" }>["refusal"];
  return { of: "page", page: record.page, why, refusal, owed: stands.by !== null };
}
/** Whether a page listed as unread was opened: of one that landed in part it was. */
export const wasOpened = ({ why, refusal }: Extract<C.UnreadItem, { readonly of: "page" }>): boolean =>
  UNREAD[why].opened || isPart({ unread: why === "no-pdf-worker" ? null : why, refusal });

/** The account of a page of whose words `text` alone has landed. One that is unread anyway stays so for its own reason;
 *  why a worker gave less of one that was read is no reason for what has not landed. */
export const landedInPart = (record: PageRecord, chars: number, glyphs: number): PageRecord => ({
  ...record,
  ...{ chars, glyphs, textSha256: null },
  unread: record.unread ?? "reader-ended",
  refusal: record.unread === null ? null : record.refusal,
});

/** By what a page would lose words that stand if it were taken as it was now read, as a code: where it has fewer than it
 *  had, and that is no fault of the page's but its file, its reader or a worker failed, or a worker is no longer there.
 *  `null` where it would lose none so. */
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
export function lossBy(before: PageRow | null, now: PageRecord): string | null {
  if (before === null || before.units === 0 || now.glyphs >= before.record.glyphs) return null;
  if (now.refusal !== null) return now.refusal;
  if (now.noPdfWorker === true) return "no-pdf-worker" satisfies Why;
  return now.unread === "page-unreadable" ? now.unread : null;
}
