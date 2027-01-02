// The second look for a question's pages: those beside what was read and named, by other words that an AI gave for what nothing was
// found on, and among the pages that the first search found and had no room for. It hands over new pages alone, and says of each word whether it was searched.
import { type Answered, pagesBeside } from "./pages-beside.ts";
import { soughtAs, soughtInBoth } from "./question-words.ts";
import {
  fills,
  type Hit,
  inOrder,
  keyOf,
  type Looks,
  Message,
  type PaperRead,
  type Room,
  readerOf,
  searchedByAi,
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

/** How much of the message the pages beside take before those by the words. What these leave goes back to them. */
const BESIDE = 2 / 3;

/** Looks once more, as long as `mayLook` says that the run may: a word that has no look left isn't searched, and is no bound met.
 *  `former` is the question before this one, with which it was searched at first, and `had` an AI's words that were searched then. The
 *  pages beside what the `first` answer named and read go in before those by the words. */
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
  had: readonly string[] = [],
  first: Answered = { papers: [], lines: [] },
): Promise<Further> {
  const sought = soughtInBoth(question, former);
  const titles = new Map(left.unread.map(({ document, title }) => [document, title]));
  const searched = { sought, had: had.flatMap((says) => soughtAs(says) ?? []) };
  const { lists, isCut, isUnread } = await searchedByAi({ words, mayLook }, searched, within, looks, titles, false);
  const read = new Set(left.read);
  const pages = new Map<string, Hit>();
  for (const hit of [...inOrder(lists.filter(({ hits }) => hits.length > 0)).map((one) => one.hit), ...left.unread])
    if (!read.has(keyOf(hit)) && !pages.has(keyOf(hit))) pages.set(keyOf(hit), hit);
  const reader = readerOf(looks, mayLook);
  const beside = await pagesBeside(left.read, first, reader.around);
  const message = new Message({ ...room, own: Math.floor(room.text * BESIDE) });
  const putBeside = (): void => {
    for (const { document, title, page } of beside) message.takes(document, title, [page]);
  };
  putBeside();
  message.widens(room.documents);
  await fills(message, [...pages.values()], titles, reader, read);
  putBeside();
  return {
    papers: message.given("by_place").papers,
    words: lists.map(({ one }) => one.says),
    unread: [...pages.values()].filter((hit) => !message.has(hit)),
    isMore: lists.some(({ isMore }) => isMore),
    ...{ isCut, isUnread },
  };
}
