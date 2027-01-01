// The first step of answering from the record: the program itself finds the pages that an AI is handed with a question, and says
// what was read, what was found and not read, and by which words (the paper "Answering a question from the record", §3). It asks
// no AI, writes nothing, and looks only through what it is given, in the call's own sight: the same record gives the same pages.
import { numbersBeside, type Sought, soughtIn } from "./question-words.ts";

// ---- what it is given ----

type Answer<T, C extends string> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: C };
/** A place as `slice/find` and `intake/text` tell it; one that is a page has its number, from 0. */
type Place = { readonly kind: string; readonly page?: number };
type Unit = { readonly place: Place; readonly text: string; readonly says: "document" | "envelope" };
type Hit = { readonly document: string; readonly place: Place };
/** What the step needs of the lane of passages, as `SearchAnswer` of `slice/find` has it. */
type Lane =
  | { readonly lane: string; readonly searched: false }
  | {
      readonly lane: string;
      readonly searched: true;
      readonly of: string;
      readonly hits: readonly unknown[];
      readonly next: string | null;
      readonly looked: "whole" | "bounded";
    };
/** How the text in scope stands, as `TextTally` of `slice/find` has it; of it the step itself reads nothing. */
type Tally = { readonly allSearched: boolean };
/** The ops that it looks by, each in the shape of the contract's own, called as the run that the question is asked in:
 *  `search` and `browse` of `slice/find`, and `readText` of `intake/text`. */
export type Looks<Within, C extends string = string> = {
  readonly search: (asked: {
    readonly ask: {
      readonly query: string;
      readonly within: Within;
      readonly only: null;
      readonly lanes: readonly string[];
      readonly on: null;
      readonly join: "all";
      readonly tally?: false;
    };
    readonly after: null;
    readonly limit: number;
  }) => Promise<
    Answer<
      {
        readonly lanes: readonly Lane[];
        readonly documents: readonly { readonly document: string; readonly name: string | null }[];
        readonly tally: Tally | null;
        readonly unread: boolean;
      },
      C
    >
  >;
  readonly browse: (asked: {
    readonly kinds: readonly string[];
    readonly within: Within;
    readonly only: null;
    readonly order: { readonly by: "name"; readonly descending: false };
    readonly after: null;
    readonly limit: number;
  }) => Promise<
    Answer<
      {
        readonly items: readonly { readonly id: string; readonly name: string | null }[];
        readonly total: number;
        readonly unread: boolean;
      },
      C
    >
  >;
  readonly readText: (asked: {
    readonly document: string;
    readonly from: null | { readonly after: string } | { readonly place: Place };
    readonly limit: number;
  }) => Promise<Answer<{ readonly items: readonly Unit[]; readonly next: string | null }, string>>;
};
/** How large a message is: the most papers and characters, and how many characters some text of a paper takes in it, with the
 *  numbers of its sentences, by the job that lays it out. */
export type Room = {
  readonly documents: number;
  readonly text: number;
  readonly sizeOf: (title: string, text: string) => number;
};

// ---- what it gives ----

export type PageRead = { readonly place: Place; readonly text: string };
/** The pages of one document that go into the message, in its order. */
export type PaperRead = { readonly document: string; readonly title: string; readonly pages: readonly PageRead[] };
/** What was searched by, and how that went: on how many pages it was found, `isMore` where there are more than were listed; whether
 *  the search was cut, so that an older page that fits better may not be among them; and whether it was taken out of a page that
 *  was found, as a contract's number is, and not out of the question. */
export type Tried = {
  readonly says: string;
  readonly kind: Sought["kind"];
  readonly found: number;
  readonly isMore: boolean;
  readonly isCut: boolean;
  readonly isFromPage: boolean;
};
/** A page that a search found, by which of the words, and whether it was read. */
export type PageFound = Hit & { readonly by: readonly string[]; readonly isRead: boolean };
export type Searched =
  | {
      readonly ok: true;
      /** Whether everything in scope went in, so that nothing was searched. */
      readonly isWhole: boolean;
      readonly papers: readonly PaperRead[];
      readonly pages: number;
      readonly characters: number;
      readonly tried: readonly Tried[];
      /** The pages found, the nearest first. Those not read are told of under the answer; `isMore` says that there are others. */
      readonly found: readonly PageFound[];
      readonly isMore: boolean;
      /** Whether some search stayed cut, which the answer says under "Not read". */
      readonly isCut: boolean;
      /** Documents that stood in scope and gave no text, where everything went in; and how the text in scope stands, by which the
       *  answer says what nobody could read or search: "everything" is the text that there is. `null` where no search told it, and
       *  then nothing is said to have been read or searched whole. */
      readonly unreadable: readonly string[];
      readonly tally: Tally | null;
      /** Whether something in scope changed that no search had taken in yet. */
      readonly isUnread: boolean;
    }
  | { readonly ok: false; readonly code: string };

// ---- searching ----

/** How many pages one search lists: the most that `slice/find` gives an assistant. */
const LISTED = 50;
/** How many passages one look of `slice/find` goes through, of those indexed last. */
const LOOKED_THROUGH = 2_000;
/** The longest query sent: a little under `QUERY_MAX` of `slice/find`. */
const QUERY = 1_900;
/** How many other words a search that was cut is narrowed by, one after the other, until one finds something. */
const NARROWED_BY = 3;
/** How many of the nearest pages are read for the numbers that stand with a name, and how many numbers are searched. */
const READ_FOR_NUMBERS = 12;
const NUMBERS = 3;
/** The most pages of one such number that come directly behind the page that it was read on. So the numbers of a page that was
 *  found wrongly take the place of so many pages for each number, and no more. */
const BEHIND = 5;
/** How many of the nearest pages come with the one before and the one after them; the others come by themselves. */
const WITH_NEIGHBOURS = 10;
/** After so many pages one after another for which there was no room, the message is full. */
const NO_ROOM = 5;

type Listed = {
  readonly one: Sought;
  readonly hits: readonly Hit[];
  readonly isMore: boolean;
  readonly isCut: boolean;
  readonly isFromPage: boolean;
};
const keyOf = ({ document, place }: Hit): string => `${document} ${place.page ?? JSON.stringify(place)}`;

/** On how many pages something is about: counted where all are listed, else in the middle of what it can be. */
const spreadOf = ({ hits, isMore, isCut }: Listed): number =>
  isCut ? 2 * LOOKED_THROUGH : isMore ? Math.sqrt(LISTED * LOOKED_THROUGH) : hits.length;
/** What it says for a page that something is on it: the more, the fewer pages have it, and twice as much where it points at one
 *  thing, as a name, a number, a day or quoted words of the question do. */
const weightOf = (listed: Listed): number =>
  Math.log((10 * LOOKED_THROUGH) / spreadOf(listed)) * (listed.one.kind === "word" || listed.isFromPage ? 1 : 2);

class Refused extends Error {
  readonly code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

/** Finds the pages for a question within where its member asked it, or says with which code a search was refused. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export async function searchedFor<Within>(
  question: string,
  within: Within,
  looks: Looks<Within>,
  room: Room,
): Promise<Searched> {
  const sought = soughtIn(question);
  try {
    return (await wholeOf(sought, within, looks, room)) ?? (await nearestOf(sought, within, looks, room));
  } catch (error) {
    if (error instanceof Refused) return { ok: false, code: error.code };
    throw error;
  }
}

const valueOf = <T>(answer: Answer<T, string>): T => {
  if (!answer.ok) throw new Refused(answer.code);
  return answer.value;
};
const askOf = <Within>(query: string, within: Within) =>
  ({ query, within, only: null, lanes: ["passages"], on: null, join: "all" }) as const;
const titleOf = (name: string | null): string => name ?? "Untitled";
/** A message's papers as they are filled in, and what they take. */
class Message {
  readonly #room: Room;
  readonly #papers = new Map<string, { readonly title: string; readonly pages: Map<string, PageRead> }>();
  #taken = 0;
  constructor(room: Room) {
    this.#room = room;
  }
  has(page: Hit): boolean {
    return this.#papers.get(page.document)?.pages.has(keyOf(page)) ?? false;
  }
  /** Puts pages of one document in, all or none. */
  takes(document: string, title: string, pages: readonly PageRead[]): boolean {
    const held = this.#papers.get(document);
    const added = pages.filter(({ place }) => !this.has({ document, place }));
    const size = added.reduce(
      (all, { text }) => all + this.#room.sizeOf("", text),
      held === undefined ? this.#room.sizeOf(title, "") : 0,
    );
    if ((held === undefined && this.#papers.size >= this.#room.documents) || this.#taken + size > this.#room.text)
      return false;
    const paper = held ?? { title, pages: new Map<string, PageRead>() };
    for (const page of added) paper.pages.set(keyOf({ document, place: page.place }), page);
    this.#papers.set(document, paper);
    this.#taken += size;
    return true;
  }
  given(): { readonly papers: readonly PaperRead[]; readonly pages: number; readonly characters: number } {
    const papers = [...this.#papers].map(([document, { title, pages }]) => ({
      ...{ document, title },
      pages: [...pages.values()].sort((one, other) => (one.place.page ?? 0) - (other.place.page ?? 0)),
    }));
    return { papers, pages: papers.reduce((all, { pages }) => all + pages.length, 0), characters: this.#taken };
  }
}

/** Everything in scope, where it fits one message, and else `null`. */
async function wholeOf<Within>(
  sought: readonly Sought[],
  within: Within,
  looks: Looks<Within>,
  room: Room,
): Promise<Searched | null> {
  const order = { by: "name", descending: false } as const;
  const { items, total, unread } = valueOf(
    await looks.browse({ kinds: ["document"], within, only: null, order, after: null, limit: room.documents }),
  );
  if (total > room.documents) return null;
  const message = new Message(room);
  const unreadable: string[] = [];
  for (const { id, name } of items) {
    let has = false;
    let from: null | { readonly after: string } = null;
    do {
      const read = await looks.readText({ document: id, from, limit: LISTED });
      // Refused on the way, as where it was read anew meanwhile, it isn't whole.
      if (!read.ok && from !== null) return null;
      if (!read.ok) break;
      const pages = read.value.items.filter(({ says }) => says === "document");
      for (const page of pages) if (!message.takes(id, titleOf(name), [page])) return null;
      has ||= pages.length > 0;
      from = read.value.next === null ? null : { after: read.value.next };
    } while (from !== null);
    if (!has) unreadable.push(id);
  }
  // What a paper's text lacks, a page that is a picture or one still to be read, only a search tells.
  const [one] = sought;
  const told = one && (await looks.search({ ask: askOf(one.query, within), after: null, limit: 1 }));
  const tally = told?.ok === true ? told.value.tally : null;
  const none = { tried: [], found: [], isMore: false, isCut: false } as const;
  return { ok: true, isWhole: true, ...message.given(), ...none, unreadable, tally, isUnread: unread };
}

async function nearestOf<Within>(
  sought: readonly Sought[],
  within: Within,
  looks: Looks<Within>,
  room: Room,
): Promise<Searched> {
  const titles = new Map<string, string>();
  let isUnread = false;
  let tally: Tally | null = null;
  /** Searches pages that have all of some things, those first that are nearest to the whole question: `slice/find` orders by
   *  every word of a query, so the rest of the question stands beside them as words of which any may be there. */
  const search = async (wanted: readonly Sought[]): Promise<Omit<Listed, "one" | "isFromPage">> => {
    const must = wanted.map(({ query }) => query).join(" ");
    let any = "";
    for (const { query } of [...wanted, ...sought.filter((one) => !wanted.includes(one))]) {
      const more = any === "" ? query : `${any} OR ${query}`;
      if (must.length + more.length + 3 > QUERY) break;
      any = more;
    }
    // Of what stands in scope the first search tells. To count it takes longer than all else, and it is the same for each.
    const ask = { ...askOf(`${must} (${any})`, within), ...(tally === null ? {} : { tally: false as const }) };
    const answer = valueOf(await looks.search({ ask, after: null, limit: LISTED }));
    for (const { document, name } of answer.documents) titles.set(document, titleOf(name));
    isUnread ||= answer.unread;
    tally ??= answer.tally;
    const lane = answer.lanes.find((one) => one.lane === "passages");
    if (lane?.searched !== true) return { hits: [], isMore: false, isCut: false };
    return { hits: lane.hits as readonly Hit[], isMore: lane.next !== null, isCut: lane.looked === "bounded" };
  };

  // Each thing by itself. One whose search was cut is searched again with the rarest other one, before its pages are used.
  const first: Listed[] = [];
  for (const one of sought) first.push({ one, isFromPage: false, ...(await search([one])) });
  const byRarity = first.filter(({ hits }) => hits.length > 0).sort((one, other) => spreadOf(one) - spreadOf(other));
  const lists: Listed[] = [];
  /** The things whose search was cut however it was narrowed. */
  const cut = new Set<Sought>();
  for (const listed of byRarity) {
    if (!listed.isCut) {
      lists.push(listed);
      continue;
    }
    const beside = byRarity
      .filter(({ one }) => one !== listed.one && one.partOf !== listed.one.says)
      .slice(0, NARROWED_BY);
    let narrowed: Omit<Listed, "one" | "isFromPage"> | null = null;
    for (const { one } of beside) {
      narrowed = await search([listed.one, one]);
      if (narrowed.hits.length > 0) break;
    }
    if (narrowed === null || narrowed.isCut) cut.add(listed.one);
    // It weighs as what it is, a thing on thousands of pages, whatever it was narrowed to.
    lists.push({ ...listed, hits: (narrowed ?? listed).hits });
  }

  const reader = readerOf(looks);
  // One step on: a number of a contract or a case that stands in a sentence with a name of the question, on a page found.
  const names = lists.filter(({ one, isCut }) => !isCut && one.kind === "name").map(({ one }) => one);
  const readOn = new Map<string, Hit>();
  for (const { hit } of names.length === 0 ? [] : inOrder(lists).slice(0, READ_FOR_NUMBERS))
    for (const number of numbersBeside((await reader.page(hit))?.text ?? "", names))
      if (!question.includes(number) && !readOn.has(number)) readOn.set(number, hit);
  const followed: Followed[] = [];
  for (const [says, page] of [...readOn].slice(0, NUMBERS)) {
    const one: Sought = { kind: "number", says, query: `"${says}"` };
    const listed = await search([one]);
    if (listed.hits.length === 0 || listed.isCut) continue;
    lists.push({ one, isFromPage: true, ...listed });
    // One on more pages than a search lists is no single case's: an account's, or a form's. Its pages stand where they weigh.
    if (!listed.isMore) followed.push({ page, hits: listed.hits });
  }

  // The nearest pages with the one before and the one after them, or by themselves where those have no room, and then the others
  // by themselves, until the message is full.
  const message = new Message(room);
  const ordered = withFollowed(inOrder(lists), followed);
  let without = 0;
  for (const [n, { hit }] of ordered.entries()) {
    if (without >= NO_ROOM) break;
    const title = titles.get(hit.document) ?? titleOf(null);
    const own = await reader.page(hit);
    if (own === null) continue;
    const isIn =
      (n < WITH_NEIGHBOURS && message.takes(hit.document, title, await reader.around(hit))) ||
      message.takes(hit.document, title, [own]);
    without = isIn ? 0 : without + 1;
  }
  return {
    ...{ ok: true, isWhole: false, ...message.given() },
    tried: [...first, ...lists.filter(({ isFromPage }) => isFromPage)].map(({ one, hits, isMore, isFromPage }) => ({
      ...{ says: one.says, kind: one.kind, found: hits.length, isMore, isCut: cut.has(one), isFromPage },
    })),
    found: ordered.map(({ hit, by }) => ({ document: hit.document, place: hit.place, by, isRead: message.has(hit) })),
    isMore: first.some(({ isMore }) => isMore),
    isCut: cut.size > 0,
    unreadable: [],
    tally,
    isUnread,
  };
}

type Ordered = { readonly hit: Hit; readonly by: readonly string[] };
/** A number of a contract or a case that was searched: the nearest page that it was read on, and the pages that have it. */
type Followed = { readonly page: Hit; readonly hits: readonly Hit[] };
/** Pages in their order, with those of a number directly behind the page that it was read on: a paper that has the number alone
 *  is about the same matter, whatever else of the question it has. Of several numbers of one page the rarest comes first, and a
 *  page that stands nearer already stays where it is. */
function withFollowed(ordered: readonly Ordered[], followed: readonly Followed[]): readonly Ordered[] {
  const rarest = [...followed].sort((one, other) => one.hits.length - other.hits.length);
  const placed = new Map<string, Ordered>();
  const byKey = new Map(ordered.map((one) => [keyOf(one.hit), one] as const));
  for (const one of ordered) {
    const key = keyOf(one.hit);
    if (!placed.has(key)) placed.set(key, one);
    for (const { page, hits } of rarest) {
      if (keyOf(page) !== key) continue;
      const behind = hits.filter((hit) => !placed.has(keyOf(hit))).slice(0, BEHIND);
      for (const hit of behind) placed.set(keyOf(hit), byKey.get(keyOf(hit)) ?? { hit, by: [] });
    }
  }
  return [...placed.values()];
}

/** The pages of some lists, the nearest first: the one whose words on it weigh the most together, and of those alike the one that
 *  stands first in a list of its rarest. */
function inOrder(lists: readonly Listed[]): readonly Ordered[] {
  const pages = new Map<string, { readonly hit: Hit; readonly by: string[]; weight: number; best: number }>();
  for (const listed of [...lists].sort((one, other) => weightOf(other) - weightOf(one)))
    for (const [place, hit] of listed.hits.entries()) {
      const page = pages.get(keyOf(hit)) ?? { hit, by: [], weight: 0, best: place };
      page.by.push(listed.one.says);
      page.weight += weightOf(listed);
      pages.set(keyOf(hit), page);
    }
  return [...pages.entries()]
    .sort(([a, one], [b, other]) => other.weight - one.weight || one.best - other.best || (a < b ? -1 : 1))
    .map(([, { hit, by }]) => ({ hit, by }));
}

/** Reads pages by their places, each once. */
function readerOf<Within>(looks: Looks<Within>) {
  const held = new Map<string, readonly PageRead[]>();
  /** A page with the one before and the one after it. In a document without pages, a passage with the one after it, since nothing
   *  tells the place of the one before. */
  const around = async (hit: Hit): Promise<readonly PageRead[]> => {
    const known = held.get(keyOf(hit));
    if (known !== undefined) return known;
    const { page } = hit.place;
    const units: Unit[] = [];
    let from: { readonly after: string } | { readonly place: Place } = {
      place: page === undefined ? hit.place : pageAt(Math.max(0, page - 1)),
    };
    for (;;) {
      const read = await looks.readText({ document: hit.document, from, limit: page === undefined ? 2 : 3 });
      if (!read.ok) break;
      units.push(...read.value.items);
      const last = units.at(-1)?.place.page;
      if (read.value.next === null || page === undefined || last === undefined || last > page) break;
      from = { after: read.value.next };
    }
    const pages = units.filter(
      ({ place, says }) => says === "document" && (page === undefined || (place.page ?? -1) <= page + 1),
    );
    held.set(keyOf(hit), pages);
    return pages;
  };
  const page = async (hit: Hit): Promise<PageRead | null> =>
    (await around(hit)).find((one) => keyOf({ document: hit.document, place: one.place }) === keyOf(hit)) ?? null;
  return { around, page };
}
const pageAt = (page: number): Place & { readonly ref: string } => ({
  kind: "pdf-page",
  ref: `page ${page + 1}`,
  page,
});
