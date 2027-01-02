// The pages that a second look reads first: those that stand beside what the first one read, since a line that answers in part is
// mostly completed on the next page and not by another word.
import type { PaperSentence, RecordPaper } from "@civicsmith/found-ai-jobs";
import { type Hit, hitOf, keyOf, type PageRead, pageAt } from "./searching.ts";

/** What a first answer came to: the papers it was asked of, and each line named, in every place that has it. */
export type Answered = {
  readonly papers: readonly Pick<RecordPaper, "id" | "title" | "isMeetingDay">[];
  readonly lines: readonly PaperSentence[];
};
export type Beside = { readonly document: string; readonly title: string; readonly page: PageRead };

/** The most pages left out between two that were read which come in, and how many such places are looked at. */
const GAP = 3;
const GAPS = 8;
/** How many pages behind a line of a meeting are read at most, where nothing shows its item's end. */
const ALONG = 5;
const MEETING = /\b(?:minutes|transcripts?|proceedings)\b/i;
/** How a vote came out. That one is called for stands before it. */
const VOTE =
  /\b(?:ayes?|noes|nays?|unanimous(?:ly)?)\b|\b(?:motion|resolution|ordinance|item)\b[^.]{0,80}?\b(?:carrie[sd]|passe[sd]|fail(?:s|ed))\b/i;
/** The number with which an item of an agenda begins its line. */
const ITEM =
  /^[^\S\n]*(?:(?:agenda |next )?item (?:no\.? ?|number )?(\d{1,3}(?:[.-]?[a-z\d]{1,2})*)\b|(\d{1,2}(?:\.[a-z\d]{1,2})*)[.)]\s)/gim;
const itemsIn = (text: string): readonly string[] =>
  [...text.matchAll(ITEM)].map((found) => (found[1] ?? found[2] ?? "").toLowerCase());
const wordsOf = (pages: readonly PageRead[]): string => pages.map(({ text }) => text).join("\n");

/** Those pages, each once and none that was `read`, by weight: the one before and the one after each page on which a line was named;
 *  behind a line of minutes or a transcript those as far as its item's vote; and what lies between two pages read that stand close
 *  together, first in the papers that have such a line. `around` reads a page with both beside it. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export async function pagesBeside(
  read: readonly string[],
  { papers, lines }: Answered,
  around: (hit: Hit) => Promise<readonly PageRead[]>,
): Promise<readonly Beside[]> {
  const had = new Set(read);
  const hits = read.map(hitOf);
  const byId = new Map(papers.map((paper) => [paper.id, paper] as const));
  const beside = new Map<string, Beside>();
  const put = (document: string, pages: readonly PageRead[]): void => {
    for (const page of pages) {
      const key = keyOf({ document, place: page.place });
      const title = byId.get(document)?.title;
      if (title !== undefined && !had.has(key) && !beside.has(key)) beside.set(key, { document, title, page });
    }
  };
  /** One page of a paper, from the look at the page `by`, which brings those beside that too. */
  const pageOf = async (document: string, page: number, by: number): Promise<readonly PageRead[]> =>
    (await around({ document, place: pageAt(by) })).filter(({ place }) => place.page === page);

  const named = lines.flatMap(({ paper, address, text }) => {
    const hit = hits.find((one) => one.document === paper && one.place.ref === address);
    return hit === undefined ? [] : [{ ...hit, text }];
  });
  for (const { document, place } of named)
    put(document, await around({ document, place: place.page === undefined ? place : pageAt(place.page) }));

  for (const { document, place, text } of named) {
    const paper = byId.get(document);
    if (place.page === undefined || paper === undefined) continue;
    if (paper.isMeetingDay !== true && !MEETING.test(paper.title)) continue;
    const own = wordsOf(await pageOf(document, place.page, place.page));
    const at = own.indexOf(text);
    if (at < 0) continue;
    // An item that goes on from the page before is no other one where the next page names it again.
    const before = place.page === 0 ? [] : await pageOf(document, place.page - 1, place.page);
    const begun = new Set(itemsIn(`${wordsOf(before)}\n${own.slice(0, at + text.length)}`));
    const isOver = (words: string): boolean => VOTE.test(words) || itemsIn(words).some((item) => !begun.has(item));
    if (isOver(own.slice(at))) continue;
    for (let n = 1; n <= ALONG; n++) {
      // Each look brings three pages, the first of them from the one that the line stands on.
      const page = await pageOf(document, place.page + n, place.page + 3 * Math.floor((n + 1) / 3));
      if (page.length === 0) break;
      put(document, page);
      if (isOver(wordsOf(page))) break;
    }
  }

  const gaps = [...new Set(hits.map(({ document }) => document))].flatMap((document) => {
    const numbers = hits.flatMap(({ document: of, place }) => (of === document ? (place.page ?? []) : []));
    const pages = [...new Set(numbers)].sort((one, other) => one - other);
    return pages.flatMap((page, n) => {
      const many = page - (pages[n - 1] ?? page) - 1;
      return many < 1 || many > GAP ? [] : [{ document, from: page - many, many }];
    });
  });
  const isNamed = (document: string): boolean => lines.some(({ paper }) => paper === document);
  const ordered = gaps.sort((one, other) => Number(isNamed(other.document)) - Number(isNamed(one.document)));
  for (const { document, from, many } of ordered.slice(0, GAPS))
    put(document, await around({ document, place: pageAt(many === GAP ? from + 1 : from) }));
  return [...beside.values()];
}
