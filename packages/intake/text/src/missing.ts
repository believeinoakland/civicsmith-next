// What of a text was not read: the one function that says it, from what the landing kept of each page and part. Every
// answer on how whole a text is, or a place in it, comes of what it lists.
import { type PageRecord, type Tier, unreadStands } from "@civicsmith/found-reading";
import { tiersEvidenced } from "@civicsmith/found-text-chain";
import type * as C from "../contract.ts";
import { accountOf, holdsUnits, type Missed, missedOf, type PageKept, pagesIn } from "./held.ts";
import type { Body, State } from "./state.ts";

/** The marks of a page that tell of its pictures, which are counted by `PageRecord.unreadPictures`, or by which every
 *  word is there. Any other says that characters could not be decoded. */
const NO_CHARACTER_LOST: readonly PageRecord["marks"][number]["reason"][] = [
  "image-unread",
  "image-content-unread",
  "image-content-undetermined",
  "images-undetermined",
  "no-text-layer",
  "word-gap-undetermined",
];

/** Why a page is unread, `null` where it is not: a page the PDF worker was needed for and none was there says so,
 *  whatever text it has. */
// canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
export const whyUnread = (record: PageRecord): (C.UnreadItem & { readonly of: "page" })["why"] | null =>
  record.noPdfWorker ? "no-pdf-worker" : record.unread;

/** What one page lacks, by its account. */
export function* missingOfPage(record: PageRecord, half: boolean): Generator<C.UnreadItem> {
  const { page } = record;
  const why = whyUnread(record);
  if (why !== null)
    // canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
    yield {
      of: "page",
      page,
      why,
      refusal: record.refusal as (C.UnreadItem & { readonly of: "page" })["refusal"],
      owed: half || why === "no-pdf-worker" || unreadStands[why] === "owed",
    };
  // A page of no text is a page unread, and no picture beside a text.
  if (half || (why !== null && record.glyphs === 0)) return;
  const picturesUndetermined = record.pictures === null;
  const undecoded = record.marks.some(({ reason }) => !NO_CHARACTER_LOST.includes(reason));
  if (record.unreadPictures > 0 || picturesUndetermined || record.partlyLegible || undecoded)
    yield {
      of: "page_in_part",
      page,
      unreadPictures: record.unreadPictures,
      picturesUndetermined,
      partlyLegible: record.partlyLegible,
      undecoded,
    };
}

/** How a page counts among what was skipped and what is owed (`Counters` of `found/reading`). */
export function counted(page: PageKept | null): { readonly skipped: number; readonly owed: number } {
  let [skipped, owed] = [0, 0];
  if (page !== null)
    for (const item of missingOfPage(page.record, page.half)) {
      if (item.of === "page") item.owed ? (owed += 1) : (skipped += 1);
      else if (item.of === "page_in_part") {
        owed += item.unreadPictures;
        if (item.picturesUndetermined) skipped += 1;
      }
    }
  return { skipped, owed };
}
/** The highest tier that gave a text any words, `null` for none. */
export function tierOf(state: State, body: Body): Tier | null {
  let tier = 0;
  for (const { record } of pagesIn(state, body))
    if (record.glyphs > 0) for (const one of record.producers) tier = Math.max(tier, one.tier ?? 0);
  const { chain } = accountOf(state, body);
  if (tier === 0 && chain !== null && holdsUnits(state, body))
    for (const one of tiersEvidenced(chain)) tier = Math.max(tier, one.tier ?? 0);
  return tier === 0 ? null : (tier as Tier);
}

/** Everything a text lacks and all else its readers stated of it, in the document's order. `ending` is why the rest is
 *  unread, of a text judged as if it ended so. */
export function* missingOf(state: State, body: Body, ending: Missed | null = null): Generator<C.UnreadItem> {
  let come = 0;
  for (const { record, half } of pagesIn(state, body)) {
    come += 1;
    yield* missingOfPage(record, half);
  }
  const rest: C.UnreadItem[] = [];
  for (const missed of ending === null ? missedOf(state, body) : [...missedOf(state, body), ending]) {
    if (missed.of === "part") {
      const { code, part, at, detail, count, textLost } = missed.said;
      yield { of: "part", code, part, at, detail, count, textLost };
    } else if (missed.of === "note") {
      if (missed.said.textLost) rest.push({ of: "rest", code: missed.said.code } as C.UnreadItem);
    } else if (body.pages === null || come < body.pages) rest.push(missed.said);
  }
  yield* rest;
}

/** Whether an item says that text may be missing. */
export const isMissing = (item: C.UnreadItem): boolean => item.of !== "part" || item.textLost;
/** Whether it says so of nothing but pictures beside the text. */
export const isPictureAlone = (item: C.UnreadItem): boolean =>
  (item.of === "part" && item.code === "picture-unread") ||
  (item.of === "page_in_part" && !item.partlyLegible && !item.undecoded);

/** How whole a text is that was read to its end, or as far as it ever came. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export function completeOf(state: State, body: Body): C.TextComplete {
  for (const item of missingOf(state, body)) if (isMissing(item)) return "partial";
  return holdsUnits(state, body) ? "whole" : "none";
}
