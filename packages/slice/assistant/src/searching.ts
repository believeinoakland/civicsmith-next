// The first step of answering from the record: the program itself finds the pages that an AI is handed with a question, and says
// what was read, what was found and not read, and by which words (the paper "Answering a question from the record", §3). It asks
// no AI, writes nothing, and looks only through what it is given, in the call's own sight: the same record gives the same pages.
import { standsIn } from "@civicsmith/found-ai-exchange";
import { numbersOfMatters } from "@civicsmith/found-ai-jobs";
import {
  byPage,
  farFrom,
  isMeetingBy,
  type LooksLeft,
  lastOf,
  othersThan,
  pageAt,
  paperPages,
  VOTE,
  wordsOf,
} from "./paper-pages.ts";
import { numbersBeside, quotation, type Sought, soughtAs, soughtInBoth } from "./question-words.ts";

// ---- what it is given ----

type Answer<T, C extends string> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: C };
/** A place as `slice/find` and `intake/text` tell it. One on a page has the page's number, from 0; a page may have several: the
 *  runs of a long text, and the words of each picture on it. */
type Place = {
  readonly kind: string;
  readonly page?: number;
  readonly slide?: number;
  readonly para?: number;
  readonly run?: number;
  /** The address by which the record names it, as "page 3". */
  readonly ref?: string;
};
type Unit = { readonly place: Place; readonly text: string; readonly says: "document" | "envelope" };
export type Hit = { readonly document: string; readonly place: Place };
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
/** How the text in scope stands, as `TextTally` of `slice/find` has it; of it the step itself reads nothing. `membersOnly` is how
 *  many papers hold text that is kept from the run, whatever `allSearched` says. */
type Tally = { readonly allSearched: boolean; readonly membersOnly?: number };
/** Why a paper in scope gives no text, by the codes of `readText`. Any other refusal says nothing of the paper. */
const NO_TEXT = ["text_not_read", "text_waiting", "nothing_captured", "document_not_in_use", "not_a_session"] as const;
export type NoTextCode = (typeof NO_TEXT)[number];
/** The ops that it looks by, each in the shape of the contract's own, called as the run that the question is asked in:
 *  `search` and `browse` of `slice/find`, and `readText` of `intake/text`. Where a bound of the run is met, each is refused, and
 *  the step ends with what it has. */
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
  }) => Promise<
    | { readonly ok: true; readonly value: { readonly items: readonly Unit[]; readonly next: string | null } }
    // Of a page that the paper hasn't it tells how many there are.
    | {
        readonly ok: false;
        readonly code: string;
        readonly outside?: { readonly field?: string; readonly figure?: number | null };
      }
  >;
};
/** How large a message is: the most papers and characters, and how many characters some text of a paper takes in it, with the
 *  numbers of its sentences, by the job that lays it out. `own`: so much of it goes to the pages by the member's own words before
 *  any other, all of it where it is left out. `more`: so many papers beyond `documents` may come by an AI's words, and by no others. */
export type Room = {
  readonly documents: number;
  readonly text: number;
  readonly own?: number;
  readonly more?: number;
  readonly sizeOf: (title: string, text: string) => number;
};

/** The question before, where there is one: what it asked, and the quotes that answered it, each with its document. They come from a
 *  device, so that each counts only where the search finds it again. `left`: how much the run may still look at, which a run that has
 *  a question before its own shares out, so that no bound of its own is met for that one. */
export type Before = {
  readonly question: string;
  readonly quotes: readonly { readonly document: string; readonly quote: string }[];
  readonly left: () => LooksLeft;
};
/** What an AI thought of for the same things before anything was searched, and whether the run may look at anything more: none of
 *  these is looked for where that would meet a bound. `left`: how much that is, without which no meeting's votes are looked for. */
export type Others = {
  readonly words: readonly string[];
  readonly mayLook: () => boolean;
  readonly left?: () => LooksLeft;
};

// ---- what it gives ----

export type PageRead = { readonly place: Place; readonly text: string };
/** What goes into the message of one document, in its order. */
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
/** A page that a search found, in which paper, by which of the words, and whether it was read. `isCopy`: it wasn't, since the message
 *  has as good as all its words by another page. */
export type PageFound = Hit & {
  readonly title: string;
  readonly by: readonly string[];
  readonly isRead: boolean;
  readonly isCopy: boolean;
};
export type Searched =
  | {
      readonly ok: true;
      /** Whether everything in scope went in, so that nothing was searched. */
      readonly isWhole: boolean;
      readonly papers: readonly PaperRead[];
      /** How many pages these are; of a paper without pages, each of its passages counts as one. */
      readonly pages: number;
      readonly characters: number;
      readonly tried: readonly Tried[];
      /** Those of an AI's words that were searched too. */
      readonly byAi: readonly string[];
      /** The pages found, the nearest first. Those not read are told of under the answer; `isMore` says that there are others. */
      readonly found: readonly PageFound[];
      readonly isMore: boolean;
      /** Of each paper that bears a name of the question, the nearest first, the page to look at next: the nearest by the member's own
       *  words as long as that wasn't read, and then the nearest unread one by these and an AI's together. */
      readonly named: readonly (Hit & { readonly title: string })[];
      /** The last page of each paper that a look read to its end, so that no other has to tell it. */
      readonly ends: readonly { readonly document: string; readonly page: number }[];
      /** What the question holds that no search was made for, or none that was answered: it has more than one question may search,
       *  a bound was met, or it is too long. The answer says so, and never that nothing was found for it. */
      readonly unsearched: readonly string[];
      /** Whether some search stayed cut, or something wasn't searched, which the answer says under "Not read". */
      readonly isCut: boolean;
      /** Documents that stood in scope and gave no text, where everything went in; and how the text in scope stands, by which the
       *  answer says what nobody could read or search: "everything" is the text that there is. `null` where no search told it, and
       *  then nothing is said to have been read or searched whole. */
      readonly unreadable: readonly string[];
      /** Whether papers that went in whole also hold text beside their own, as a slide's notes or a comment, which didn't go in. */
      readonly isMoreBeside: boolean;
      readonly tally: Tally | null;
      /** Whether something in scope changed that no search had taken in yet. */
      readonly isUnread: boolean;
    }
  | { readonly ok: false; readonly code: string };

// ---- searching ----

/** How many pages one search lists: the most that `slice/find` gives an assistant. */
export const LISTED = 50;
/** How many passages one look of `slice/find` goes through, of those indexed last. */
const LOOKED_THROUGH = 2_000;
/** The longest query sent, and the most parts of one: a little under `QUERY_MAX` and `PARTS_MAX` of `slice/find`. */
const QUERY = 1_900;
const PARTS = 190;
/** How many searches one question makes at most, and how many of them for its things by themselves; and how often its nearest
 *  pages are read. Together they stay within the usual `looks` of `EXCHANGE_BOUNDS`. An ordinary question has some 7 things and
 *  makes some 12 searches. */
const SEARCHES = 40;
const BY_THEMSELVES = 25;
const READS = 50;
/** How many units of a paper are asked for at once where it is read whole: the most that the assistant is given. */
const UNITS = 200;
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
/** Of how many of the question's things, the rarest first, the nearest page goes in before sums of weights decide. */
const RAREST = 4;
/** How many quotes of the answer before are searched, and on how many pages of its document each is looked for. */
const QUOTES = 5;
const PAGES_OF_QUOTE = 2;
/** The most pages that one look at a paper's text brings. */
const AT_ONCE = 3;
/** What a page has, in parts of their weight, of the quotations, days, numbers and names of the question that it lacks itself: of those
 *  that another page of its paper has, and of those whose words all stand in its paper's title. */
const ELSEWHERE = 0.2;
const IN_TITLE = 0.5;
/** How many pages one paper takes before others have their turn. Then the nearest page of so many other papers comes, of those first that
 *  bear the question's names, and of so many at most that bear none. */
const IN_A_ROW = 8;
const TURNS = 8;
const NAMELESS = 3;
/** Of how many records of a meeting the votes are looked for, how many come of each, and how many a record may have: with more nobody
 *  can tell which is meant. */
const MEETINGS = 3;
const VOTES = 2;
const MANY_VOTES = 6;
/** From which share of its lines on a page is a copy of one in the message, how many at its top and its foot may be other ones, as the
 *  page's own number, and from how many characters on it is worth to leave a page out. */
const COPY = 0.95;
const EDGE = 2;
const LONG = 500;
/** After so many pages one after another for which there was no room, the message is full. */
const NO_ROOM = 5;

export type Listed = {
  readonly one: Sought;
  readonly hits: readonly Hit[];
  readonly isMore: boolean;
  readonly isCut: boolean;
  readonly isFromPage: boolean;
};
export const keyOf = ({ document, place }: Hit): string =>
  `${document} ${JSON.stringify(Object.entries(place).sort(([one], [other]) => (one < other ? -1 : 1)))}`;
/** The page that such a key is of. */
export function hitOf(key: string): Hit {
  const at = key.indexOf(" ");
  return { document: key.slice(0, at), place: Object.fromEntries(JSON.parse(key.slice(at + 1))) as Place };
}
/** Where a place stands among others of its document; what a page's pictures say comes after its text. */
const orderOf = ({ kind, page, slide, para, run }: Place): readonly number[] => [
  page ?? slide ?? para ?? Number.MAX_SAFE_INTEGER,
  kind === "image" ? 1 : 0,
  run ?? 0,
];
const inPlace = (one: Place, other: Place): number => {
  const [a, b] = [orderOf(one), orderOf(other)];
  return a.map((n, at) => n - (b[at] ?? 0)).find((by) => by !== 0) ?? 0;
};

/** How many parts a query has, as `slice/find` counts them, or a few more. */
const partsOf = (query: string): number =>
  query
    .replace(/"[^"]*"/g, " x ")
    .split(/[\s(),]+/)
    .filter((part) => part !== "" && part !== "OR" && part !== "NEAR").length;

/** The query for pages that have all of some things. `slice/find` orders by every word of a query, so the rest of the question
 *  stands beside them as words of which any may be there. `null`: it is too long to ask. */
export function queryOf(wanted: readonly Sought[], sought: readonly Sought[]): string | null {
  const must = wanted.map(({ query }) => query).join(" ");
  if (must.length > QUERY || partsOf(must) > PARTS) return null;
  let any = "";
  for (const { query } of [...wanted, ...sought.filter((one) => !wanted.includes(one))]) {
    const more = any === "" ? query : `${any} OR ${query}`;
    if (must.length + more.length + 3 > QUERY || partsOf(`${must} ${more}`) > PARTS) break;
    any = more;
  }
  return any === "" ? must : `${must} (${any})`;
}
/** What a search listed, and the title of each paper in it; `null` where the passages weren't searched. */
export function listedIn(
  {
    lanes,
    documents,
  }: { readonly lanes: readonly Lane[] } & {
    readonly documents: readonly { readonly document: string; readonly name: string | null }[];
  },
  titles: Map<string, string>,
): Omit<Listed, "one" | "isFromPage"> | null {
  for (const { document, name } of documents) titles.set(document, titleOf(name));
  const lane = lanes.find((one) => one.lane === "passages");
  if (lane?.searched !== true) return null;
  return { hits: lane.hits as readonly Hit[], isMore: lane.next !== null, isCut: lane.looked === "bounded" };
}

/** The things that are searched by themselves: all, or of a question with more the first ones of each kind in turn, so that a
 *  hundred numbers don't keep its name from being searched. */
function firstOf(sought: readonly Sought[]): readonly Sought[] {
  const counted = new Map<string, number>();
  const ranked = sought.map((one) => {
    const nth = counted.get(one.kind) ?? 0;
    counted.set(one.kind, nth + 1);
    return { one, nth };
  });
  const kept = new Set(
    ranked
      .sort((one, other) => one.nth - other.nth)
      .slice(0, BY_THEMSELVES)
      .map(({ one }) => one),
  );
  return sought.filter((one) => kept.has(one));
}

/** On how many pages something is about: counted where all are listed, else in the middle of what it can be. */
const spreadOf = ({ hits, isMore, isCut }: Listed): number =>
  isCut ? 2 * LOOKED_THROUGH : isMore ? Math.sqrt(LISTED * LOOKED_THROUGH) : hits.length;
/** What it says for a page that something is on it: the more, the fewer pages have it, and twice as much where it points at one
 *  thing, as a name, a number, a day or quoted words of the question do. */
const weightOf = (listed: Listed): number =>
  Math.log((10 * LOOKED_THROUGH) / Math.max(1, spreadOf(listed))) *
  (listed.one.kind === "word" || listed.isFromPage ? 1 : 2);

class Refused extends Error {
  readonly code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

async function orRefused<T>(made: Promise<T>): Promise<T | Extract<Searched, { readonly ok: false }>> {
  try {
    return await made;
  } catch (error) {
    if (error instanceof Refused) return { ok: false, code: error.code };
    throw error;
  }
}
/** Everything within where a question is asked, where that fits one message, and `null` where it has to be searched. */
export const wholeFor = <Within>(
  question: string,
  within: Within,
  looks: Looks<Within>,
  room: Room,
  former: string | null = null,
): Promise<Searched | null> => orRefused(wholeOf(soughtInBoth(question, former), within, looks, room));
/** Finds the pages for a question within where its member asked it, or says with which code a search was refused. With a question
 *  `before` it searches by both, and the pages that answered that one go in first. The pages by the words of the `others` come
 *  behind those that the member's own words bring, and take no room or look from these. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export async function searchedFor<Within>(
  question: string,
  within: Within,
  looks: Looks<Within>,
  room: Room,
  before: Before | null = null,
  others: Others = { words: [], mayLook: () => true },
): Promise<Searched> {
  const sought = soughtInBoth(question, before?.question ?? null);
  return orRefused(
    wholeOf(sought, within, looks, room).then(
      (whole) => whole ?? nearestOf(question, sought, within, looks, room, before, others),
    ),
  );
}

/** Searches by words that an AI thought of, each once and as long as the run may look: pages with such a word, those first that are
 *  nearest to the question. What was `sought` already isn't searched again. `tells`: whether nothing told yet how the text in scope
 *  stands. `isCut`: a search was cut, or one of the words wasn't searched. */
export async function searchedByAi<Within>(
  { words, mayLook }: Others,
  { sought, had }: { readonly sought: readonly Sought[]; readonly had: readonly Sought[] },
  within: Within,
  looks: Looks<Within>,
  titles: Map<string, string>,
  tells: boolean,
): Promise<{
  readonly lists: readonly Listed[];
  readonly isCut: boolean;
  readonly isUnread: boolean;
  readonly tally: Tally | null;
}> {
  const lists: Listed[] = [];
  const met = { isCut: false, isUnread: false, tally: null as Tally | null };
  const done = new Set([...sought, ...had].map(({ query }) => query));
  for (const says of words) {
    const one = soughtAs(says);
    if (one === null || done.has(one.query)) continue;
    done.add(one.query);
    const query = queryOf([one], sought);
    const counts = tells && met.tally === null ? {} : { tally: false as const };
    const ask = query === null || !mayLook() ? null : { ...askOf(query, within), ...counts };
    const told = ask === null ? null : await looks.search({ ask, after: null, limit: LISTED });
    const listed = told?.ok === true ? listedIn(told.value, titles) : null;
    met.isCut ||= listed === null || listed.isCut;
    met.isUnread ||= told?.ok === true && told.value.unread;
    if (told?.ok === true) met.tally ??= told.value.tally;
    if (listed !== null) lists.push({ one, isFromPage: false, ...listed });
  }
  return { lists, ...met };
}

const valueOf = <T>(answer: Answer<T, string>): T => {
  if (!answer.ok) throw new Refused(answer.code);
  return answer.value;
};
export const askOf = <Within>(query: string, within: Within) =>
  ({ query, within, only: null, lanes: ["passages"], on: null, join: "all" }) as const;
const titleOf = (name: string | null): string => name ?? "Untitled";
/** What tells one edition from another wherever it stands: an amount, or a word on how the paper stands. */
const EDITION =
  /\$ ?\d|\d ?%|\d(?:,\d{3})+|\b(?:dollars|per ?cent|(?:draft|propos|amend|revis|correct|adopt|approv|effective|supersed|replac|repeal|rescind|withdr|cancel|void|final|strike|strick|struck|delet)\p{L}*)\b/iu;
/** What a line within a page may turn on: a number, a name, or a word that allows, binds or denies. */
const TELLS =
  /[\p{N}\p{Lu}]|n['’]t\b|\b(?:not|no|nor|never|none|may|shall|must|will|only|unless|except|if|or|all|any)\b/u;
const linesOf = ({ text }: PageRead): readonly string[] =>
  text
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line !== "");
/** Whether what one page has and another lacks is next to nothing, and nothing by which they may be two editions. */
function isLittle(lines: readonly string[], others: readonly string[]): boolean {
  const there = new Set(others);
  const own = lines.flatMap((line, n) =>
    there.has(line) ? [] : [{ line, isWithin: n >= EDGE && n < lines.length - EDGE }],
  );
  const long = (some: readonly string[]): number => some.reduce((sum, line) => sum + line.length, 0);
  if (long(own.map(({ line }) => line)) > (1 - COPY) * long(lines)) return false;
  return !own.some(({ line, isWithin }) => EDITION.test(line) || (isWithin && TELLS.test(line)));
}
/** A message's papers as they are filled in, and what they take. */
export class Message {
  readonly #room: Room;
  readonly #papers = new Map<string, { readonly title: string; readonly pages: Map<string, PageRead> }>();
  #most: { readonly documents: number; readonly text: number };
  readonly #lines: (readonly string[])[] = [];
  #taken = 0;
  constructor(room: Room) {
    this.#room = room;
    this.#most = { documents: room.documents, text: room.own ?? room.text };
  }
  /** How many papers stand in it. */
  get size(): number {
    return this.#papers.size;
  }
  /** Gives all of its characters, where it gave only the member's own, and places for so many papers. */
  widens(documents: number): void {
    this.#most = { documents, text: this.#room.text };
  }
  has(page: Hit): boolean {
    return this.#papers.get(page.document)?.pages.has(keyOf(page)) ?? false;
  }
  /** How many characters stand in it. */
  get taken(): number {
    return this.#taken;
  }
  #sizeOf(document: string, title: string, pages: readonly PageRead[]): number {
    return pages
      .filter(({ place }) => !this.has({ document, place }))
      .reduce(
        (all, { text }) => all + this.#room.sizeOf("", text),
        this.#papers.has(document) ? 0 : this.#room.sizeOf(title, ""),
      );
  }
  /** Whether it has room for pages of one document, up to so many characters in all where that is less than it takes. */
  fits(document: string, title: string, pages: readonly PageRead[], most = this.#most.text): boolean {
    const isPlaced = this.#papers.has(document) || this.#papers.size < this.#most.documents;
    return isPlaced && this.#taken + this.#sizeOf(document, title, pages) <= Math.min(most, this.#most.text);
  }
  /** Whether a page stands in it already as good as whole, by another page that has as good as nothing besides. What only one of the two
   *  has counts on both sides, since an edition may differ from the one before by a sentence that it struck. */
  repeats(page: PageRead): boolean {
    if (page.text.length < LONG) return false;
    const lines = linesOf(page);
    return this.#lines.some((others) => isLittle(lines, others) && isLittle(others, lines));
  }
  /** Puts pages of one document in, all or none. */
  takes(document: string, title: string, pages: readonly PageRead[]): boolean {
    if (!this.fits(document, title, pages)) return false;
    const held = this.#papers.get(document);
    const added = pages.filter(({ place }) => !this.has({ document, place }));
    const size = this.#sizeOf(document, title, pages);
    const paper = held ?? { title, pages: new Map<string, PageRead>() };
    for (const page of added) paper.pages.set(keyOf({ document, place: page.place }), page);
    this.#lines.push(...added.map(linesOf));
    this.#papers.set(document, paper);
    this.#taken += size;
    return true;
  }
  /** The papers as they stand in it: each as it was put in, or `"by_place"` where its pages came in another order. */
  given(order: "as_put" | "by_place"): {
    readonly papers: readonly PaperRead[];
    readonly pages: number;
    readonly characters: number;
  } {
    const papers = [...this.#papers].map(([document, { title, pages }]) => {
      const put = [...pages.values()];
      return {
        ...{ document, title },
        pages: order === "as_put" ? put : put.sort((one, other) => inPlace(one.place, other.place)),
      };
    });
    const numbers = papers.map(({ pages }) => new Set(pages.map(({ place }, n) => place.page ?? `passage ${n}`)).size);
    return { papers, pages: numbers.reduce((all, n) => all + n, 0), characters: this.#taken };
  }
}

/** Everything in scope, where it fits all of one message, and else `null`. */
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
  message.widens(room.documents);
  const unreadable: string[] = [];
  let isMoreBeside = false;
  for (const { id, name } of items) {
    let has = false;
    let from: null | { readonly after: string } = null;
    do {
      const read = await looks.readText({ document: id, from, limit: UNITS });
      // Refused on the way, as where it was read anew meanwhile, or for what is no fault of the paper's, it isn't whole.
      if (!read.ok && (from !== null || !NO_TEXT.some((code) => code === read.code))) return null;
      if (!read.ok) break;
      const pages = read.value.items.filter(({ says }) => says === "document");
      for (const page of pages) if (!message.takes(id, titleOf(name), [page])) return null;
      isMoreBeside ||= pages.length < read.value.items.length;
      has ||= pages.length > 0;
      from = read.value.next === null ? null : { after: read.value.next };
    } while (from !== null);
    if (!has) unreadable.push(id);
  }
  // What a paper's text lacks, a page that is a picture or one still to be read, only a search tells.
  const [one] = sought;
  const told = one && (await looks.search({ ask: askOf(one.query, within), after: null, limit: 1 }));
  const tally = told?.ok === true ? told.value.tally : null;
  const none = {
    tried: [],
    byAi: [],
    found: [],
    named: [],
    ends: [],
    isMore: false,
    unsearched: [],
    isCut: false,
  } as const;
  return {
    ...{ ok: true, isWhole: true, ...message.given("as_put"), ...none, unreadable, isMoreBeside, tally },
    isUnread: unread || (told?.ok === true && told.value.unread),
  };
}

/** How many searches and reads a question makes at most: of a run that has a question before its own, no more than it may. Some of
 *  its searches come after reads, and a run with no page left may not search, so that one page is always left. */
function mostOf(before: Before | null): { readonly searches: number; readonly reads: number } {
  if (before === null) return { searches: SEARCHES, reads: READS };
  const { looks, pages } = before.left();
  const searches = Math.min(SEARCHES, Math.ceil((Math.max(0, looks) * SEARCHES) / (SEARCHES + READS)));
  return { searches, reads: Math.max(0, Math.min(READS, looks - searches, Math.floor((pages - 1) / AT_ONCE))) };
}

async function nearestOf<Within>(
  question: string,
  sought: readonly Sought[],
  within: Within,
  looks: Looks<Within>,
  room: Room,
  before: Before | null,
  others: Others,
): Promise<Searched> {
  const most = mostOf(before);
  const message = new Message(room);
  /** Only the pages by the member's own words may meet a bound of the run. */
  let isWider = false;
  const reader = readerOf(looks, () => !isWider || others.mayLook(), most.reads);
  const titles = new Map<string, string>();
  let isUnread = false;
  let tally: Tally | null = null;
  let left = most.searches;
  /** With which code the first search was refused that was, and whether any was answered. */
  const met: { refused: string | null; isAnswered: boolean } = { refused: null, isAnswered: false };
  /** Searches pages that have all of some things, those first that are nearest to the whole question. `null` where that wasn't
   *  searched: no search is left, it is too long to ask, or it was refused. */
  const search = async (wanted: readonly Sought[]): Promise<Omit<Listed, "one" | "isFromPage"> | null> => {
    const query = left === 0 ? null : queryOf(wanted, sought);
    if (query === null) return null;
    left -= 1;
    // Of what stands in scope the first search tells. To count it takes longer than all else, and it is the same for each.
    const ask = { ...askOf(query, within), ...(tally === null ? {} : { tally: false as const }) };
    const told = await looks.search({ ask, after: null, limit: LISTED });
    if (!told.ok) {
      met.refused ??= told.code;
      return null;
    }
    met.isAnswered = true;
    isUnread ||= told.value.unread;
    tally ??= told.value.tally;
    return listedIn(told.value, titles);
  };

  // Each thing by itself. One whose search was cut is searched again with the rarest other one, before its pages are used.
  const first: Listed[] = [];
  for (const one of firstOf(sought)) {
    const listed = await search([one]);
    if (listed !== null) first.push({ one, isFromPage: false, ...listed });
  }
  // Refused each time, as where the run may not look there, the question is refused; else what was found stands.
  if (!met.isAnswered && met.refused !== null) throw new Refused(met.refused);
  // The quotes of the answer before, each where its own document has it still, word for word.
  const again: Hit[] = [];
  const readOn = new Map<string, Hit>();
  for (const { document, quote } of before?.quotes.slice(0, QUOTES) ?? []) {
    const one = quotation(quote);
    const listed = one === null ? null : await search([one]);
    for (const hit of listed?.hits.filter((found) => found.document === document).slice(0, PAGES_OF_QUOTE) ?? []) {
      const page = await reader.page(hit);
      if (page === null || !standsIn(page.text, quote)) continue;
      if (!again.some((found) => keyOf(found) === keyOf(hit))) again.push(hit);
      for (const number of numbersOfMatters(quote)) if (!readOn.has(number)) readOn.set(number, hit);
      break;
    }
  }
  const unsearched = sought.filter((thing) => !first.some(({ one }) => one === thing)).map(({ says }) => says);
  const byRarity = first
    .filter(({ hits, isCut }) => hits.length > 0 || isCut)
    .sort((one, other) => spreadOf(one) - spreadOf(other));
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
      // What follows by a number found has searches of its own.
      if (left <= NUMBERS) break;
      narrowed = (await search([listed.one, one])) ?? narrowed;
      if (narrowed !== null && narrowed.hits.length > 0) break;
    }
    // Narrowed to nothing, it stands on other pages than those others, and its own pages are what there is.
    const isNarrowed = narrowed !== null && narrowed.hits.length > 0;
    if (!isNarrowed || narrowed?.isCut === true) cut.add(listed.one);
    // It weighs as what it is, a thing on thousands of pages, whatever it was narrowed to.
    lists.push({ ...listed, hits: isNarrowed && narrowed !== null ? narrowed.hits : listed.hits });
  }

  /** What stands in no page may stand in a title. */
  const asAsked = (): readonly Listed[] => [
    ...lists,
    ...first.filter(({ hits, isCut }) => hits.length === 0 && !isCut),
  ];
  const asked = [question, before?.question ?? ""];
  for (const number of readOn.keys()) if (asked.some((words) => words.includes(number))) readOn.delete(number);
  // One step on: a number of a contract or a case that stands in a sentence with a name of the question, on a page found.
  const names = lists.filter(({ one, isCut }) => !isCut && one.kind === "name").map(({ one }) => one);
  for (const { hit } of names.length === 0 ? [] : inOrder(lists, titles, asAsked()).slice(0, READ_FOR_NUMBERS)) {
    if (readOn.size >= NUMBERS) break;
    for (const number of numbersBeside((await reader.page(hit))?.text ?? "", names))
      if (!asked.some((words) => words.includes(number)) && !readOn.has(number)) readOn.set(number, hit);
  }
  const followed: Followed[] = [];
  for (const [says, page] of [...readOn].slice(0, NUMBERS)) {
    const one: Sought = { kind: "number", says, query: `"${says}"` };
    const listed = await search([one]);
    if (listed === null || listed.hits.length === 0 || listed.isCut) continue;
    lists.push({ one, isFromPage: true, ...listed });
    // One on more pages than a search lists is no single case's: an account's, or a form's. Its pages stand where they weigh.
    if (!listed.isMore) followed.push({ page, hits: listed.hits });
  }

  const nearest = withRarest(inOrder(lists, titles, asAsked()), lists);
  const ahead = again.map((hit) => nearest.find((one) => keyOf(one.hit) === keyOf(hit)) ?? { hit, by: [] });
  const isAhead = ({ hit }: Ordered): boolean => ahead.some((one) => keyOf(one.hit) === keyOf(hit));
  const behind = withFollowed([...ahead, ...nearest.filter((one) => !isAhead(one))], followed);
  const ordered = [...ahead, ...behind.filter((one) => !isAhead(one))];
  const near = new Set(ordered.slice(0, WITH_NEIGHBOURS).map(({ hit }) => keyOf(hit)));
  const own = withTurns(ordered, namedIn(ordered, asAsked(), titles), near, ahead.length);
  const copies = new Set<string>();
  await fills(message, own, titles, reader, { copies, near });
  // Only now what an AI thought of, so that none of it takes anything from the member's own words. Its pages are put in order by both,
  // and what they leave of the characters goes back to the others. Their papers have places of their own, and take none of the others'.
  isWider = true;
  const { size } = message;
  message.widens(size + (room.more ?? 0));
  if (others.left !== undefined) await votesCome(message, paperPages(looks, others.left, reader.ends));
  const more = await searchedByAi(others, { sought, had: [] }, within, looks, titles, tally === null);
  const brought = new Set(more.lists.flatMap(({ hits }) => hits.map(keyOf)));
  const byBoth = inOrder([...lists, ...more.lists], titles, asAsked()).filter(({ hit }) => brought.has(keyOf(hit)));
  const unread = byBoth.filter(({ hit }) => !message.has(hit));
  const nearByBoth = new Set(unread.slice(0, WITH_NEIGHBOURS).map(({ hit }) => keyOf(hit)));
  // A paper whose turn came by the member's words has it once more here, by the page that is its nearest with the AI's. The nearest page
  // of all comes before that, whatever its paper has: eight others could fill what is left, and the answer often stands in the paper asked of.
  const upTo = byBoth.findIndex(({ hit }) => !message.has(hit)) + 1;
  const named = namedIn(byBoth, asAsked(), titles);
  const inTurn = withTurns(byBoth, named, nearByBoth, upTo, message.given("as_put").papers);
  const notIn = inTurn.filter((hit) => !message.has(hit));
  await fills(message, notIn, titles, reader, { copies, near: nearByBoth });
  message.widens(room.documents + message.size - size);
  if (room.own !== undefined) await fills(message, own, titles, reader, { copies, near });
  // The places that the member's words leave free, where those find few papers, go to an AI's too.
  message.widens(room.documents + (room.more ?? 0));
  await fills(message, notIn, titles, reader, { copies, near: nearByBoth });
  const known = new Set(own.map(keyOf));
  const found = [...ordered, ...byBoth.filter(({ hit }) => !known.has(keyOf(hit)))];
  // A name tells the paper and not which of its pages, so that here only the other words count.
  const words = [...lists, ...more.lists].filter(({ one }) => one.kind !== "name" && one.partOf === undefined);
  const isHad = (hit: Hit): boolean => message.has(hit) || copies.has(keyOf(hit));
  const next = new Map(
    nearestOfEach(inOrder(words, titles, []).filter(({ hit }) => !isHad(hit))).map(({ hit }) => [hit.document, hit]),
  );
  return {
    ...{ ok: true, isWhole: false, ...message.given("by_place") },
    tried: [...first, ...lists.filter(({ isFromPage }) => isFromPage)].map(({ one, hits, isMore, isFromPage }) => ({
      ...{ says: one.says, kind: one.kind, found: hits.length, isMore, isCut: cut.has(one), isFromPage },
    })),
    byAi: more.lists.map(({ one }) => one.says),
    found: found.map(({ hit, by }) => ({
      ...{ document: hit.document, place: hit.place, title: titles.get(hit.document) ?? titleOf(null) },
      ...{ by, isRead: message.has(hit), isCopy: !message.has(hit) && copies.has(keyOf(hit)) },
    })),
    isMore: [...first, ...more.lists].some(({ isMore }) => isMore),
    named: namedIn(found, asAsked(), titles).map(({ hit }) => {
      const { document, place } = (isHad(hit) ? next.get(hit.document) : null) ?? hit;
      return { document, place, title: titles.get(document) ?? titleOf(null) };
    }),
    ends: [...reader.ends].map(([document, page]) => ({ document, page })),
    unsearched,
    isCut: cut.size > 0 || unsearched.length > 0 || more.isCut,
    unreadable: [],
    isMoreBeside: false,
    tally: tally ?? more.tally,
    isUnread: isUnread || more.isUnread,
  };
}

/** Puts the votes of the meetings into a message whose records stand in it: a vote is told in words that no question has, and often many
 *  pages behind what it is on. Of each record the two votes nearest to a page that was read come, each with the page before and the one
 *  after it. A record is read whole for it, or left as it is where the run can't spare that. */
async function votesCome(message: Message, paper: ReturnType<typeof paperPages>): Promise<void> {
  const records = message
    .given("as_put")
    .papers.filter(({ title, pages }) => isMeetingBy(title) && byPage(pages).size > 0)
    .slice(0, MEETINGS);
  const votesIn = (pages: readonly PageRead[]): readonly number[] =>
    [...byPage(pages)].flatMap(([page, units]) => (VOTE.test(wordsOf(units)) ? [page] : []));
  for (const { document, title, pages } of records) {
    const had = new Set(byPage(pages).keys());
    const count = await paper.countOf(document);
    const others = count === null ? [] : othersThan(had, count);
    if (others.length === 0 || !paper.mayRead(others.length)) continue;
    const isOfUse = (read: readonly PageRead[]): boolean => votesIn([...pages, ...read]).length <= MANY_VOTES;
    const read = await paper.pagesOf(document, others, isOfUse);
    if (!read.isAll) continue;
    const all = byPage([...pages, ...read.pages]);
    const votes = [...votesIn([...pages, ...read.pages])].sort(
      // Of two as near the later one, since a vote comes behind what it is on.
      (one, other) => farFrom(had, one) - farFrom(had, other) || other - one,
    );
    for (const vote of votes.slice(0, VOTES)) {
      const on = (...numbers: readonly number[]) => numbers.flatMap((page) => all.get(page) ?? []);
      if (!message.takes(document, title, on(vote - 1, vote, vote + 1))) message.takes(document, title, on(vote));
    }
  }
}

/** Fills a message with pages until it is full: those that are `near`, or else the first ones, with the one before and the one after
 *  them, or by themselves where those have no room, and the others by themselves, as is each that `isAlone`. One that was read `before`
 *  doesn't go in again, nor one whose words stand in the message already, whose key then is among the `copies`. */
export async function fills(
  message: Message,
  pages: readonly InTurn[],
  titles: ReadonlyMap<string, string>,
  reader: Pick<ReturnType<typeof readerOf>, "around" | "page">,
  {
    before = new Set(),
    copies = new Set(),
    near = new Set(pages.slice(0, WITH_NEIGHBOURS).map(keyOf)),
  }: {
    readonly before?: ReadonlySet<string>;
    readonly copies?: Set<string>;
    readonly near?: ReadonlySet<string>;
  } = {},
): Promise<void> {
  let without = 0;
  for (const hit of pages) {
    if (without >= NO_ROOM) break;
    const title = titles.get(hit.document) ?? titleOf(null);
    const own = await reader.page(hit);
    if (own === null) continue;
    if (!message.has(hit) && message.repeats(own)) {
      copies.add(keyOf(hit));
      continue;
    }
    const beside = (await reader.around(hit)).filter(
      (one) =>
        one === own || !(before.has(keyOf({ document: hit.document, place: one.place })) || message.repeats(one)),
    );
    const isIn =
      (near.has(keyOf(hit)) && hit.isAlone !== true && message.takes(hit.document, title, beside)) ||
      message.takes(hit.document, title, [own]);
    without = isIn ? 0 : without + 1;
  }
}

type Ordered = { readonly hit: Hit; readonly by: readonly string[] };
/** A page as it is put in. `isAlone`: without those beside it, whether it is near or not. */
type InTurn = Hit & { readonly isAlone?: true };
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

/** Pages in their order, with the nearest one of each of the rarest things before all others: else pages that have several common
 *  words would leave no room for the only one that has the rare one. What was found on too many pages to list is no rare thing, and
 *  a part of a name that was found has the name's. */
function withRarest(ordered: readonly Ordered[], lists: readonly Listed[]): readonly Ordered[] {
  const found = lists.filter(({ hits }) => hits.length > 0);
  const rarest = found
    .filter(({ one, isMore, isCut, isFromPage }) => {
      const isPart = one.partOf !== undefined && found.some((whole) => whole.one.says === one.partOf);
      return !isMore && !isCut && !isFromPage && !isPart;
    })
    .sort((one, other) => spreadOf(one) - spreadOf(other))
    .slice(0, RAREST);
  const first = new Set(
    rarest.flatMap(({ hits }) => {
      const keys = new Set(hits.map(keyOf));
      return ordered.find(({ hit }) => keys.has(keyOf(hit))) ?? [];
    }),
  );
  return [...ordered.filter((one) => first.has(one)), ...ordered.filter((one) => !first.has(one))];
}

/** The nearest page of each paper. */
function nearestOfEach(ordered: readonly Ordered[]): readonly Ordered[] {
  const each = new Map<string, Ordered>();
  for (const one of ordered) if (!each.has(one.hit.document)) each.set(one.hit.document, one);
  return [...each.values()];
}
/** The nearest page of each paper that bears a name of the question, in its title or on a page found. A quotation and a number name a
 *  thing too. A day or a year, which papers on anything have, counts only where the question has nothing else of these. */
function namedIn(
  ordered: readonly Ordered[],
  asked: readonly Listed[],
  titles: ReadonlyMap<string, string>,
): readonly Ordered[] {
  const telling = asked.filter(({ one, isFromPage }) => one.kind !== "word" && !isFromPage);
  const names = telling.filter(({ one }) => one.kind !== "day" && !/^\d{4}$/.test(one.says));
  const by = names.length > 0 ? names : telling;
  const on = new Set(by.flatMap(({ hits }) => hits.map(({ document }) => document)));
  const said = by.map(({ one }) => plainWords(one.says)).filter((words) => words.length > 0);
  return nearestOfEach(ordered).filter(({ hit: { document } }) => {
    const title = new Set(plainWords(titles.get(document) ?? ""));
    return on.has(document) || said.some((words) => words.every((word) => title.has(word)));
  });
}
/** Pages in their order, but that no paper takes more than `IN_A_ROW` before the nearest page of others is in: else two long papers, or one
 *  with a number at the head of each page, leave no room for a third on the same matter. Where none takes so many nothing changes.
 *  Pages that are `near` count with both beside them. In the turn each comes alone, so that it takes little from the pages behind it,
 *  and those beside a near one come where it stands by its weight. The turn comes behind the first `ahead` pages in any case.
 *  What the message `has` of a paper already counts to what it takes. */
function withTurns(
  ordered: readonly Ordered[],
  named: readonly Ordered[],
  near: ReadonlySet<string>,
  ahead: number,
  has: readonly PaperRead[] = [],
): readonly InTurn[] {
  const pagesOf = (some: readonly Ordered[]): readonly Hit[] => some.map(({ hit }) => hit);
  const taken = new Map(
    has.map(({ document, pages }) => [
      document,
      new Set<number | string>(pages.map(({ place }) => place.page ?? keyOf({ document, place }))),
    ]),
  );
  const at = ordered.findIndex(({ hit }, n) => {
    const { page } = hit.place;
    const pages = taken.get(hit.document) ?? new Set<number | string>();
    taken.set(hit.document, pages);
    const { size } = pages;
    pages.add(page ?? keyOf(hit));
    if (page !== undefined && near.has(keyOf(hit))) for (const one of [Math.max(0, page - 1), page + 1]) pages.add(one);
    return n >= ahead && pages.size > Math.max(size, IN_A_ROW);
  });
  if (at < 0) return pagesOf(ordered);
  const begun = new Set(ordered.slice(0, at + 1).map(({ hit }) => hit.document));
  const bearing = new Set(named.map(({ hit }) => hit.document));
  const others = nearestOfEach(ordered).filter(({ hit }) => !begun.has(hit.document));
  const turn = [
    ...others.filter(({ hit }) => bearing.has(hit.document)),
    ...others.filter(({ hit }) => !bearing.has(hit.document)).slice(0, NAMELESS),
  ].slice(0, TURNS);
  const isNow = new Set(turn);
  return [
    ...pagesOf(ordered.slice(0, at)),
    ...pagesOf(turn).map((hit) => ({ ...hit, isAlone: true as const })),
    ...pagesOf(ordered.slice(at).filter((one) => near.has(keyOf(one.hit)) || !isNow.has(one))),
  ];
}

const plainWords = (text: string): readonly string[] =>
  text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word !== "" && word !== "and");
/** The pages of some lists, the nearest first: the one whose words on it weigh the most together, and of those alike the one that
 *  stands first in a list of its rarest. A page that answers often doesn't say what it is about, which stands in the title or on the
 *  first page. So it has a share of what its paper tells by a quotation, a day, a number or a name of the question, which stand in the
 *  lists `asked`; `by` tells only what is on the page itself. */
export function inOrder(
  lists: readonly Listed[],
  titles: ReadonlyMap<string, string> = new Map(),
  asked: readonly Listed[] = lists,
): readonly Ordered[] {
  const pages = new Map<string, { readonly hit: Hit; readonly by: string[]; weight: number; best: number }>();
  for (const listed of [...lists].sort((one, other) => weightOf(other) - weightOf(one)))
    for (const [place, hit] of listed.hits.entries()) {
      const page = pages.get(keyOf(hit)) ?? { hit, by: [], weight: 0, best: place };
      page.by.push(listed.one.says);
      page.weight += weightOf(listed);
      pages.set(keyOf(hit), page);
    }
  const all = [...pages.values()];
  const wordsIn = new Map<string, ReadonlySet<string>>();
  for (const { hit } of all)
    if (!wordsIn.has(hit.document)) wordsIn.set(hit.document, new Set(plainWords(titles.get(hit.document) ?? "")));
  for (const listed of asked.filter(({ one, isFromPage }) => one.kind !== "word" && !isFromPage)) {
    const on = new Set(listed.hits.map(keyOf));
    const papers = new Set(listed.hits.map(({ document }) => document));
    const words = plainWords(listed.one.says);
    for (const page of all) {
      const title = wordsIn.get(page.hit.document);
      // What stands on the page itself counts once, whatever its paper tells of it besides.
      if (on.has(keyOf(page.hit))) continue;
      if (papers.has(page.hit.document)) page.weight += ELSEWHERE * weightOf(listed);
      if (words.length > 0 && words.every((word) => title?.has(word))) page.weight += IN_TITLE * weightOf(listed);
    }
  }
  return [...pages.entries()]
    .sort(([a, one], [b, other]) => other.weight - one.weight || one.best - other.best || (a < b ? -1 : 1))
    .map(([, { hit, by }]) => ({ hit, by }));
}

/** Reads pages by their places, each once, as long as a question may. */
export function readerOf<Within>(looks: Looks<Within>, mayLook: () => boolean = () => true, most = READS) {
  const held = new Map<string, readonly PageRead[]>();
  /** The last page of each paper that a look read to its end. */
  const ends = new Map<string, number>();
  let left = most;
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
    while (left > 0 && mayLook()) {
      left -= 1;
      const read = await looks.readText({ document: hit.document, from, limit: page === undefined ? 2 : AT_ONCE });
      if (!read.ok) break;
      units.push(...read.value.items);
      const last = units.at(-1)?.place.page;
      const end = read.value.next === null ? lastOf(units) : null;
      if (end !== null) ends.set(hit.document, end);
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
  return { around, page, ends };
}
