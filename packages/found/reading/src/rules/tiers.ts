// Which pages the workers are asked for, and how their text is set into the document page by page. Every comparison
// of two texts counts glyphs in the text in hand, never a length or a producer's own count: two decodes of one page
// break lines differently, so their lengths differ with no glyph changing hands.

import type { MarkerReason } from "@civicsmith/found-formats-pdf";
import { glyphs } from "@civicsmith/found-recognisers";
import type { LadderPage, MergedPages, MergedPictures, PictureNotMerged } from "../../contract.ts";

/** What a marker says of a page's pictures: that the page is one, unread; that it paints one beside its text; `null`
 *  for a marker about text. */
const pictureMarks: { readonly [R in MarkerReason]?: "page" | "beside" } = {
  "no-text-layer": "page",
  "image-content-unread": "page",
  "image-content-undetermined": "beside",
  "image-unread": "beside",
};
const ofPicture = (reason: MarkerReason): "page" | "beside" | null => pictureMarks[reason] ?? null;

/** Whether the page is itself an unread picture: no text layer, or a picture filling it with a page number at most. */
export const isPicturePage = (page: LadderPage): boolean =>
  page.undetermined.some((mark) => ofPicture(mark.reason) === "page");

/** How many pictures stand unread beside a page's text: each one marked, or one where the page's marker names none
 *  apart; none on a page that is itself a picture, which is unread whole, nor on one with no text. */
export function unreadPicturesOf(page: LadderPage): number {
  if (isPicturePage(page) || glyphs(page.text) === 0) return 0;
  const each = page.undetermined.filter((mark) => mark.reason === "image-unread").length;
  return each || (page.undetermined.some((mark) => ofPicture(mark.reason) === "beside") ? 1 : 0);
}

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
// canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
export function needsPdfWorker(pages: readonly LadderPage[]): boolean {
  let decoded = 0;
  let undecoded = 0;
  let text = false;
  for (const page of pages) {
    decoded += glyphs(page.text);
    for (const mark of page.undetermined) {
      // One marker an image: a page with many small pictures would otherwise outweigh its own text.
      if (mark.reason === "image-unread") continue;
      undecoded++;
      if (ofPicture(mark.reason) === null) text = true;
    }
  }
  return text && undecoded > decoded;
}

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

/** Whether tier 2's text of a page takes tier 1's place. The first condition is tier 1's own admission; the second is
 *  a fact about the texts, and can only withhold the award: the PDF worker's text admits almost no failure, so the
 *  first alone would hand it pages tier 1 read better. */
// canon:0aqrrp — Tiers merge page by page, and tier 2 wins a page only when it admits fewer undetermined characters and decodes more glyphs
// canon:0mw9ck — A character count never promotes a page; it may only prevent a worse reading replacing it
const tier2Wins = (page: LadderPage, text: string): boolean =>
  failedIn(text) < page.undetermined.reduce((n, mark) => n + mark.count, 0) && glyphs(text) > glyphs(page.text);

const byNumber = (a: LadderPage, b: LadderPage): number => a.page - b.page;

// canon:0aqrrp — Tiers merge page by page, and tier 2 wins a page only when it admits fewer undetermined characters and decodes more glyphs
export function mergePdfWorker(
  pages: readonly LadderPage[],
  answer: readonly { readonly page: number; readonly text: string }[],
): MergedPages {
  const offered = new Map(answer.map((page) => [page.page, page.text]));
  const held = new Set(pages.map((page) => page.page));
  const won: number[] = [];
  const merged = pages.map((page): LadderPage => {
    const text = offered.get(page.page);
    if (text === undefined || !tier2Wins(page, text)) return page;
    won.push(page.page);
    return { page: page.page, text, undetermined: page.undetermined.filter((mark) => ofPicture(mark.reason) !== null) };
  });
  const adopted = [...offered]
    .filter(([page]) => !held.has(page))
    .map(([page, text]): LadderPage => ({ page, text, undetermined: [] }));
  const ofTier2 = new Set([...won, ...adopted.map((page) => page.page)]);
  const all = [...merged, ...adopted].sort(byNumber);
  return {
    pages: all,
    tier1: all.filter((page) => !ofTier2.has(page.page)).map((page) => page.page),
    tier2: all.filter((page) => ofTier2.has(page.page)).map((page) => page.page),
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
