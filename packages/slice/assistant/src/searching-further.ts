// The second look for a question's pages: those beside what was read and named, others of the papers that it has, by other words that an
// AI gave for what nothing was found on, and among the pages that the first search found and had no room for. It hands over new pages
// alone, and says of each word whether it was searched.
import { type Answered, pagesBeside } from "./pages-beside.ts";
import { byPage, farFrom, type LooksLeft, othersThan, pageAt, paperPages } from "./paper-pages.ts";
import { soughtAs, soughtInBoth } from "./question-words.ts";
import {
  fills,
  type Hit,
  hitOf,
  inOrder,
  keyOf,
  type Looks,
  Message,
  type PageRead,
  type PaperRead,
  type Room,
  readerOf,
  searchedByAi,
} from "./searching.ts";

/** What a first search left: the pages that it found and didn't read, the nearest first, and the keys of those that were read. */
export type Left = {
  readonly unread: readonly (Hit & { readonly title: string })[];
  readonly read: readonly string[];
  /** Pages that weren't read since the message had their words by another page. They are told as not read, and not asked about. `ends`:
   *  the last page of each paper that a look read to its end. An older release kept neither. */
  readonly copies?: readonly Hit[];
  readonly ends?: readonly { readonly document: string; readonly page: number }[];
  /** The page to look at next of each paper that bears a name of the question, as `Searched` has them. An older release kept none. */
  readonly named?: readonly (Hit & { readonly title: string })[];
};
export type Further = {
  /** New pages alone; none where there is nothing more to ask of. */
  readonly papers: readonly PaperRead[];
  /** Those of the words that were searched. */
  readonly words: readonly string[];
  /** The pages found in either search and read in none. */
  readonly unread: readonly Hit[];
  /** As `Searched` has them, of this look alone. `isCut`: a search was cut, or one of the words wasn't searched. */
  readonly isMore: boolean;
  readonly isCut: boolean;
  readonly isUnread: boolean;
};

/** How much of the message the pages beside take before those by the words. What these leave goes back to them. */
const BESIDE = 2 / 3;
/** How many characters come from pages near to those read, in the papers of which a line was named; and how many at a time to one side. */
const NEAR = 20_000;
const STEP = 3;
/** From how many pages on a paper is no longer hardly read, as many as come of it in a row, and of how many such papers they come. */
const ROW = 3;
const HARDLY = 4;

/** Looks once more, as long as `mayLook` says that the run may: a word that has no look left isn't searched, and is no bound met.
 *  `former` is the question before this one, with which it was searched at first, and `had` an AI's words that were searched then. The
 *  pages beside what the `first` answer named go in first, then some of each paper that bears the question's names and was hardly read,
 *  then what lies between pages read and others of the same papers, for which enough of the run has to be `left`, and then those by the
 *  words. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export async function searchedFurther<Within>(
  question: string,
  words: readonly string[],
  found: Left,
  within: Within,
  looks: Looks<Within>,
  room: Room,
  mayLook: () => boolean,
  former: string | null = null,
  had: readonly string[] = [],
  first: Answered = { papers: [], lines: [] },
  left: () => LooksLeft = () => ({ looks: 0, pages: 0 }),
): Promise<Further> {
  const sought = soughtInBoth(question, former);
  const titles = new Map(found.unread.map(({ document, title }) => [document, title]));
  const searched = { sought, had: had.flatMap((says) => soughtAs(says) ?? []) };
  const { lists, isCut, isUnread } = await searchedByAi({ words, mayLook }, searched, within, looks, titles, false);
  // What the first message had by another page is as good as read.
  const read = new Set([...found.read, ...(found.copies ?? []).map(keyOf)]);
  const pages = new Map<string, Hit>();
  for (const hit of [...inOrder(lists.filter(({ hits }) => hits.length > 0)).map((one) => one.hit), ...found.unread])
    if (!read.has(keyOf(hit)) && !pages.has(keyOf(hit))) pages.set(keyOf(hit), hit);
  const reader = readerOf(looks, mayLook);
  for (const { document, page } of found.ends ?? []) reader.ends.set(document, page);
  const beside = await pagesBeside(found.read, first, reader.around);
  const message = new Message({ ...room, own: Math.floor(room.text * BESIDE) });
  const puts = (some: typeof beside): void => {
    for (const { document, title, page } of some) message.takes(document, title, [page]);
  };
  puts(beside.filter(({ isBetween }) => !isBetween));
  await takesUp(message, found.named ?? [], read, reader);
  puts(beside);
  await readsOn(message, found, first, paperPages(looks, left, reader.ends));
  message.widens(room.documents);
  await fills(message, [...pages.values()], titles, reader, { before: read });
  puts(beside);
  return {
    papers: message.given("by_place").papers,
    words: lists.map(({ one }) => one.says),
    unread: [...pages.values(), ...(found.copies ?? [])].filter((hit) => !message.has(hit)),
    isMore: lists.some(({ isMore }) => isMore),
    ...{ isCut, isUnread },
  };
}

/** Reads some pages in a row of papers that bear the question's names and of which fewer were read, each about the page that is to be
 *  looked at next: what else such a paper says is worth more than another page of one that was read at length. */
async function takesUp(
  message: Message,
  named: NonNullable<Left["named"]>,
  read: ReadonlySet<string>,
  reader: ReturnType<typeof readerOf>,
): Promise<void> {
  const had = new Map<string, Set<number | string>>();
  for (const key of read) {
    const { document, place } = hitOf(key);
    had.set(document, (had.get(document) ?? new Set()).add(place.page ?? key));
  }
  let many = 0;
  for (const { document, place, title } of named) {
    if (many === HARDLY) break;
    const count = had.get(document)?.size ?? 0;
    const end = reader.ends.get(document) ?? Number.POSITIVE_INFINITY;
    if (count >= ROW || count > end) continue;
    // About the second page where the nearest is the first, and about the last but one where it is the last.
    const about = place.page === undefined ? place : pageAt(Math.max(1, Math.min(place.page, end - 1)));
    const row = (await reader.around({ document, place: about })).filter((page) => {
      const hit = { document, place: page.place };
      return !read.has(keyOf(hit)) && !message.has(hit) && !message.repeats(page);
    });
    if (row.length === 0) continue;
    // One that has no room counts too: else a full message would cost a look at each other paper, and leave none to the words.
    many += 1;
    message.takes(document, title, row);
  }
}

/** Reads on in the papers that a question has already, where the page that answers is often some pages from one that was found: first
 *  those of which a line was named, by their pages nearest to those read, and then each of the others whole or not at all, the one of
 *  which the largest share was read first. */
async function readsOn(
  message: Message,
  { read, copies = [] }: Left,
  { papers, lines }: Answered,
  paper: ReturnType<typeof paperPages>,
): Promise<void> {
  const beside = message
    .given("by_place")
    .papers.flatMap(({ document, pages }) => pages.map(({ place }) => ({ document, place })));
  const pagesIn = (hits: readonly Hit[], id: string): readonly number[] =>
    hits.flatMap(({ document, place }) => (document === id ? (place.page ?? []) : []));
  const all = papers.flatMap(({ id, title }) => {
    const first = pagesIn(read.map(hitOf), id);
    return first.length === 0
      ? []
      : [{ id, title, first, had: new Set([...first, ...pagesIn([...beside, ...copies], id)]) }];
  });
  const isNamed = (id: string): boolean => lines.some((line) => line.paper === id);

  const most = message.taken + NEAR;
  let near = all.filter(({ id }) => isNamed(id));
  /** Puts pages in one by one, as far as there is room. */
  const puts = (id: string, title: string, pages: readonly PageRead[]): boolean =>
    [...byPage(pages).values()].every(
      (units) => message.fits(id, title, units, most) && message.takes(id, title, units),
    );
  let hasRoom = true;
  for (let step = 1; hasRoom && near.length > 0; step++) {
    const on: typeof near = [];
    for (const one of near) {
      if (!hasRoom) break;
      const count = await paper.countOf(one.id);
      const others = count === null ? [] : othersThan(one.had, count);
      const stepOf = (page: number): number => Math.ceil(farFrom(one.first, page) / STEP);
      const wanted = others.filter((page) => stepOf(page) === step);
      const { pages, isAll } = await paper.pagesOf(one.id, wanted);
      const byDistance = [...pages].sort(
        (a, b) => farFrom(one.first, a.place.page ?? 0) - farFrom(one.first, b.place.page ?? 0),
      );
      hasRoom = puts(one.id, one.title, byDistance);
      if (isAll && others.some((page) => stepOf(page) > step)) on.push(one);
    }
    near = on;
  }

  const rest: {
    readonly id: string;
    readonly title: string;
    readonly others: readonly number[];
    readonly share: number;
  }[] = [];
  for (const { id, title, had } of all.filter((one) => !isNamed(one.id))) {
    const count = await paper.countOf(id);
    const others = count === null ? [] : othersThan(had, count);
    if (count !== null && others.length > 0) rest.push({ id, title, others, share: 1 - others.length / count });
  }
  for (const { id, title, others } of rest.sort((one, other) => other.share - one.share)) {
    if (!paper.mayRead(others.length)) continue;
    const { pages, isAll } = await paper.pagesOf(id, others, (some) => message.fits(id, title, some));
    if (isAll) message.takes(id, title, pages);
  }
}
