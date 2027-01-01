// The second look for a question's pages: by other words that an AI gave for what nothing was found on, and among the pages that
// the first search found and had no room for. It hands over new pages alone, and says of each word whether it was searched.
import { soughtAs, soughtInBoth } from "./question-words.ts";
import {
  askOf,
  fills,
  type Hit,
  inOrder,
  keyOf,
  LISTED,
  type Listed,
  type Looks,
  listedIn,
  Message,
  type PaperRead,
  queryOf,
  type Room,
  readerOf,
} from "./searching.ts";

/** What a first search left: the pages that it found and didn't read, the nearest first, and the keys of those that were read. */
export type Left = {
  readonly unread: readonly (Hit & { readonly title: string })[];
  readonly read: readonly string[];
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

/** Looks once more, as long as `mayLook` says that the run may: a word that has no look left isn't searched, and is no bound met.
 *  `former` is the question before this one, with which it was searched at first. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export async function searchedFurther<Within>(
  question: string,
  words: readonly string[],
  left: Left,
  within: Within,
  looks: Looks<Within>,
  room: Room,
  mayLook: () => boolean,
  former: string | null = null,
): Promise<Further> {
  const sought = soughtInBoth(question, former);
  const titles = new Map(left.unread.map(({ document, title }) => [document, title]));
  const lists: Listed[] = [];
  const met = { isCut: false, isUnread: false };
  for (const says of words) {
    const one = soughtAs(says);
    // What the questions have themselves was searched.
    if (one === null || sought.some(({ query }) => query === one.query)) continue;
    const query = queryOf([one], sought);
    const ask = query === null || !mayLook() ? null : { ...askOf(query, within), tally: false as const };
    const told = ask === null ? null : await looks.search({ ask, after: null, limit: LISTED });
    const listed = told?.ok === true ? listedIn(told.value, titles) : null;
    met.isCut ||= listed === null || listed.isCut;
    met.isUnread ||= told?.ok === true && told.value.unread;
    if (listed !== null) lists.push({ one, isFromPage: false, ...listed });
  }
  const read = new Set(left.read);
  const pages = new Map<string, Hit>();
  for (const hit of [...inOrder(lists.filter(({ hits }) => hits.length > 0)).map((one) => one.hit), ...left.unread])
    if (!read.has(keyOf(hit)) && !pages.has(keyOf(hit))) pages.set(keyOf(hit), hit);
  const message = new Message(room);
  await fills(message, [...pages.values()], titles, readerOf(looks, mayLook), read);
  return {
    papers: message.given("by_place").papers,
    words: lists.map(({ one }) => one.says),
    unread: [...pages.values()].filter((hit) => !message.has(hit)),
    isMore: lists.some(({ isMore }) => isMore),
    ...met,
  };
}
