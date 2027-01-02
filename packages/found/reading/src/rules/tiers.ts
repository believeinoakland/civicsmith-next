// Which pages the workers are asked for, and how their text is set into the document page by page. Every comparison
// of two texts counts glyphs in the text in hand, never a length or a producer's own count: two decodes of one page
// break lines differently, so their lengths differ with no glyph changing hands.

import type { Marker, MarkerReason } from "@civicsmith/found-formats-pdf";
import { glyphs } from "@civicsmith/found-recognisers";
import type { LadderPage, MergedPages, MergedPictures, PageRecord, PictureNotMerged } from "../../contract.ts";

/** What a marker says of a page's pictures: that the page is one, unread; that it paints one beside its text; that its
 *  pictures could not be listed, so it may show one; `null` for a marker about text. */
type OfPicture = "page" | "beside" | "unlisted";
const pictureMarks: { readonly [R in MarkerReason]?: OfPicture } = {
  "no-text-layer": "page",
  "image-content-unread": "page",
  "image-content-undetermined": "beside",
  "image-unread": "beside",
  "images-undetermined": "unlisted",
};
const ofPicture = (reason: MarkerReason): OfPicture | null => pictureMarks[reason] ?? null;

/** Whether the marker says that a picture is there. */
const showsPicture = ({ reason }: Marker): boolean => ofPicture(reason) === "page" || ofPicture(reason) === "beside";

/** The most glyphs a page number has, as `found/formats-pdf` measured it for the mark `image-content-unread`. */
const PAGE_NUMBER_GLYPHS = 4;

/** Whether the marker tells of words laid over the page, a stamp or a typed note, which no reader here gives: they are no
 *  part of what the page shows itself. */
export const isLaidOn = ({ reason, rect }: Marker): boolean => reason === "form-text-unread" && rect !== undefined;

/** Whether a mark says that characters are there and were not read. A mark of a picture says nothing of characters, and
 *  one of a doubtful word gap says every character was read. */
export const isUndecoded = ({ reason }: Marker): boolean =>
  ofPicture(reason) === null && reason !== "word-gap-undetermined";

/** Whether a page shows no text and nothing undecoded, and a picture of any size is marked on it: a layer of white space
 *  alone is no text layer. */
const isBarePicture = ({ text, undetermined }: LadderPage): boolean =>
  glyphs(text) === 0 &&
  undetermined.some(showsPicture) &&
  undetermined.every((mark) => !isUndecoded(mark) || isLaidOn(mark));

/** Whether the page is itself an unread picture: no text layer, or a picture filling it with a page number at most.
 *  The mark says what tier 1 found; the text in hand may since be tier 2's, and longer. */
// canon:vv43kp — A page has a text layer when something on it shows text
export const isPicturePage = (page: LadderPage): boolean =>
  isBarePicture(page) ||
  (page.undetermined.some((mark) => ofPicture(mark.reason) === "page") && glyphs(page.text) <= PAGE_NUMBER_GLYPHS);

/** Whether what a page holds is the document's own text: that of a page read, and of one told as unread because the
 *  file was not given for the rest of it or the PDF worker failed on it, but no page number beside a picture still
 *  unread. */
export const givesOwnText = ({ unread, glyphs: count, marks }: PageRecord): boolean =>
  unread === null ||
  ((unread === "file-unavailable" || unread === "pdf-worker-failed") &&
    count > 0 &&
    !(count <= PAGE_NUMBER_GLYPHS && marks.some(({ reason }) => ofPicture(reason) === "page")));

/** How many pictures stand unread beside a page's text: each one marked, or one where the page's marker names none
 *  apart; none on a page that is itself a picture, which is unread whole, nor on one with no text. */
export function unreadPicturesOf(page: LadderPage): number {
  if (isPicturePage(page) || glyphs(page.text) === 0) return 0;
  const each = page.undetermined.filter((mark) => mark.reason === "image-unread").length;
  return each || (page.undetermined.some(showsPicture) ? 1 : 0);
}

/** Whether nothing tells which pictures the page shows. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const picturesUnlisted = ({ undetermined }: Pick<LadderPage, "undetermined">): boolean =>
  undetermined.some((mark) => ofPicture(mark.reason) === "unlisted");

/** Whether tier 2's text could take the place of this page's: tier 1 counted characters there that it couldn't decode, or
 *  read nothing of the page for a reason that counts none. */
// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
export const mayBeWon = (page: LadderPage): boolean => admittedBy(page) > 0;

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
export const needsPdfWorker = (pages: readonly LadderPage[]): boolean => pages.some(mayBeWon);

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
// canon:vv43kp — A page has a text layer when something on it shows text
export function picturePages(pages: readonly LadderPage[]): readonly number[] {
  if (pages.some((page) => page.undetermined.some((mark) => mark.reason === "encrypted"))) return [];
  return [...new Set(pages.filter(isPicturePage).map((page) => page.page))].sort((a, b) => a - b);
}

/** The characters a decode failed on, as they stand in its text: U+FFFD and NUL, which no document writes. */
function failedIn(text: string): number {
  let n = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c === 0 || c === 0xfffd) n++;
  }
  return n;
}

/** The characters tier 1 says it failed on, of those that tier 2 may read: what is laid over a page is read by neither. A
 *  count of word gaps is of joins between characters it did decode. A page it
 *  read nothing of, for a reason that covers no counted character, failed on every character any reader finds there:
 *  its zero is an unknown number, never none. */
// canon:e9yzxn — Why a character count never promotes a page
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
function admittedBy({ text, undetermined }: LadderPage): number {
  const marks = undetermined.filter((mark) => isUndecoded(mark) && !isLaidOn(mark));
  if (glyphs(text) === 0 && marks.some((mark) => mark.count === 0)) return Number.POSITIVE_INFINITY;
  return marks.reduce((n, mark) => n + mark.count, 0);
}

/** A page as the PDF worker gives it: its text, and the characters it could not decode and left out of the text, `null`
 *  where it cannot tell. */
type WorkerPage = Pick<LadderPage, "page" | "text" | "lines"> & { readonly undetermined: number | null };

/** Whether tier 2's text of a page takes tier 1's place. The first condition is what each tier says it failed on; the
 *  second is a fact about the texts, and can only withhold the award. A count tier 2 cannot tell is never taken for the
 *  fewer, but beside a page tier 1 failed on whole: any glyph tier 2 decoded there makes its failures the fewer. */
// canon:0aqrrp — Tiers merge page by page, and tier 2 wins a page only when it admits fewer undetermined characters and decodes more glyphs
// canon:0mw9ck — A character count never promotes a page; it may only prevent a worse reading replacing it
function tier2Wins(page: LadderPage, { text, undetermined }: WorkerPage): boolean {
  const admitted = admittedBy(page);
  const fewer =
    undetermined === null ? admitted === Number.POSITIVE_INFINITY : failedIn(text) + undetermined < admitted;
  return fewer && glyphs(text) > glyphs(page.text);
}

/** What tier 2's text of a page leaves undecoded, as one mark: its worker names neither the fonts nor the codes. */
// canon:8ghvb1 — Undetermined is a first-class answer
function undecodedIn(page: number, text: string): readonly Marker[] {
  const count = failedIn(text);
  return count === 0 ? [] : [{ page, reason: "unmapped-code", font: null, codes: "", count }];
}

/** Where a page's lines stand, where its reader told it. */
const linesOf = ({ lines }: Pick<LadderPage, "lines">): Pick<LadderPage, "lines"> =>
  lines === undefined ? {} : { lines };

const byNumber = (a: LadderPage, b: LadderPage): number => a.page - b.page;

// canon:0aqrrp — Tiers merge page by page, and tier 2 wins a page only when it admits fewer undetermined characters and decodes more glyphs
export function mergePdfWorker(pages: readonly LadderPage[], answer: readonly WorkerPage[]): MergedPages {
  const offered = new Map(answer.map((page) => [page.page, page]));
  const held = new Set(pages.map((page) => page.page));
  const won: number[] = [];
  const merged = pages.map((page): LadderPage => {
    const given = offered.get(page.page);
    if (given === undefined || !tier2Wins(page, given)) return page;
    const { text } = given;
    won.push(page.page);
    const stays = page.undetermined.filter((mark) => ofPicture(mark.reason) !== null || isLaidOn(mark));
    return { page: page.page, text, ...linesOf(given), undetermined: [...undecodedIn(page.page, text), ...stays] };
  });
  const adopted = [...offered]
    .filter(([page]) => !held.has(page))
    .map(
      ([page, given]): LadderPage => ({
        page,
        text: given.text,
        ...linesOf(given),
        undetermined: undecodedIn(page, given.text),
      }),
    );
  const ofTier2 = new Set([...won, ...adopted.map((page) => page.page)]);
  const all = [...merged, ...adopted].sort(byNumber);
  // canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
  const read = all.filter((page) => glyphs(page.text) > 0).map((page) => page.page);
  return {
    pages: all,
    tier1: read.filter((page) => !ofTier2.has(page)),
    tier2: read.filter((page) => ofTier2.has(page)),
  };
}

// canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
export function mergePictures(
  pages: readonly LadderPage[],
  read: readonly { readonly page: number; readonly text: string }[],
  asked: readonly number[],
): MergedPictures {
  const held = new Map(pages.map((page) => [page.page, page]));
  const wanted = new Set(asked);
  const refused = new Map<number, PictureNotMerged>();
  const texts = new Map<number, string>();
  for (const { page, text } of read) {
    const target = held.get(page);
    if (target === undefined) refused.set(page, "no-such-page");
    else if (!wanted.has(page)) refused.set(page, "not-asked");
    else if (glyphs(target.text) > 0 && !isPicturePage(target)) refused.set(page, "holds-text");
    // A reading that found nothing fills nothing, so the page stays marked as the picture it is.
    // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
    else if (glyphs(text) > 0) texts.set(page, text);
  }
  const filled: number[] = [];
  const appended: number[] = [];
  const merged = pages.map((page): LadderPage => {
    const text = texts.get(page.page);
    if (text === undefined) return page;
    filled.push(page.page);
    const numbered = glyphs(page.text) > 0;
    if (numbered) appended.push(page.page);
    return {
      page: page.page,
      text: numbered ? `${page.text}\n${text}` : text,
      undetermined: page.undetermined.filter((mark) => ofPicture(mark.reason) === null),
    };
  });
  return { pages: merged, filled, appended, refused: [...refused].map(([page, why]) => ({ page, why })) };
}
