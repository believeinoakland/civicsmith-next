// The pages of one paper that is known by some of its pages already: how many it has, those between two of them, and which are nearest
// to others; and, of a meeting's record, its votes. The run's bounds are kept well within: a look that isn't needed for the question's
// own words never takes the last of them.
import type { Looks, PageRead } from "./searching.ts";

export type LooksLeft = { readonly looks: number; readonly pages: number };
export const pageAt = (page: number) => ({ kind: "pdf-page", ref: `page ${page + 1}`, page }) as const;

/** What a title calls the record of a meeting. */
const MEETING = /\b(?:meetings?|minutes|transcripts?|proceedings)\b/i;
export const isMeetingBy = (title: string): boolean => MEETING.test(title);
/** How a vote came out. That one is called for stands before it. */
export const VOTE =
  /\b(?:ayes?|noes|nays?|unanimous(?:ly)?)\b|\b(?:motion|resolution|ordinance|item)\b[^.]{0,80}?\b(?:carrie[sd]|passe[sd]|fail(?:s|ed))\b/i;

/** So many looks and pages of a run stay for the searches and pages by words. */
const KEPT = 20;
/** How many pages one look at a paper's text brings at most (`ASSISTANT_READS` of `intake/text`). */
const AT_ONCE = 5;
/** The most units that are asked for at once. */
const UNITS = 200;
/** A page that no paper has, which is refused with how many there are. */
const BEYOND = 999_999;

export const wordsOf = (pages: readonly PageRead[]): string => pages.map(({ text }) => text).join("\n");
export const byPage = (pages: readonly PageRead[]): ReadonlyMap<number, readonly PageRead[]> => {
  const all = new Map<number, PageRead[]>();
  for (const one of pages)
    if (one.place.page !== undefined) all.set(one.place.page, [...(all.get(one.place.page) ?? []), one]);
  return all;
};
/** How far a page stands from the nearest of some others. */
export const farFrom = (others: Iterable<number>, page: number): number =>
  Math.min(...[...others].map((other) => Math.abs(other - page)));
/** The last page that some units stand on, `null` where they stand on none. */
export function lastOf(units: readonly { readonly place: { readonly page?: number } }[]): number | null {
  const all = units.flatMap(({ place }) => place.page ?? []);
  return all.length === 0 ? null : Math.max(...all);
}
/** Numbers as the stretches that follow one another. */
function stretchesOf(numbers: readonly number[]): readonly { readonly from: number; to: number }[] {
  const all: { from: number; to: number }[] = [];
  for (const one of [...numbers].sort((a, b) => a - b)) {
    const last = all.at(-1);
    if (last !== undefined && last.to === one - 1) last.to = one;
    else all.push({ from: one, to: one });
  }
  return all;
}

/** Reads on in papers, as long as enough is `left` of the run. `ends` has the last page of each paper of which a look showed it. */
export function paperPages<Within>(
  looks: Pick<Looks<Within>, "readText">,
  left: () => LooksLeft,
  ends: Map<string, number>,
) {
  const mayRead = (pages: number): boolean => {
    const now = left();
    return now.looks > KEPT && now.pages - pages >= KEPT;
  };
  /** How many pages a paper has, `null` where that can't be told. Where nothing showed it yet it takes one look and no page. */
  async function countOf(document: string): Promise<number | null> {
    const end = ends.get(document);
    if (end !== undefined) return end + 1;
    if (!mayRead(0)) return null;
    const read = await looks.readText({ document, from: { place: pageAt(BEYOND) }, limit: 1 });
    const figure = read.ok || read.outside?.field !== "page" ? null : (read.outside.figure ?? null);
    if (figure !== null) ends.set(document, figure - 1);
    return figure;
  }
  /** Some pages of a paper, each whole. `isAll`: none of them is missing, as where the run may read no more, or `isOfUse` says of
   *  those read so far that they are of none. */
  async function pagesOf(
    document: string,
    numbers: readonly number[],
    isOfUse: (read: readonly PageRead[]) => boolean = () => true,
  ): Promise<{ readonly pages: readonly PageRead[]; readonly isAll: boolean }> {
    const all: PageRead[] = [];
    for (const { from, to } of stretchesOf(numbers)) {
      const units: PageRead[] = [];
      let at: { readonly after: string } | { readonly place: ReturnType<typeof pageAt> } = { place: pageAt(from) };
      /** The last page met, which may go on in the next look. */
      let last = from - 1;
      let isRead = false;
      const whole = (): readonly PageRead[] =>
        units.filter(({ place: { page = -1 } }) => page >= from && page <= to && (isRead || page < last));
      // One unit more than there are pages shows that the last one is whole.
      const limitOf = (): number => Math.min(UNITS, Math.max(2, to - last + 1));
      while (!isRead && isOfUse([...all, ...whole()]) && mayRead(Math.min(AT_ONCE, limitOf()))) {
        const limit = limitOf();
        const read = await looks.readText({ document, from: at, limit });
        if (!read.ok) break;
        const { items, next } = read.value;
        units.push(...items.filter(({ says }) => says === "document"));
        last = lastOf(items) ?? last;
        if (next === null && items.length > 0) ends.set(document, last);
        isRead = next === null || last > to;
        if (next === null || items.length === 0) break;
        at = { after: next };
      }
      all.push(...whole());
      if (!isRead || !isOfUse(all)) return { pages: all, isAll: false };
    }
    return { pages: all, isAll: true };
  }
  return { mayRead, countOf, pagesOf };
}
/** The pages of a paper that aren't among those had. */
export const othersThan = (had: ReadonlySet<number>, count: number): readonly number[] =>
  Array.from({ length: count }, (_, page) => page).filter((page) => !had.has(page));
