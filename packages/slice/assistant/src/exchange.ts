// The driver of a question that is asked as a job: the program searches, hands one message to the exchange, gives it each reply,
// and sets the answer out of the papers' own sentences. What is asked again, and when that ends, is `found/ai-exchange`'s alone;
// which sentences answer, `found/ai-jobs`'s; what a run may look at and how much, the run's.
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
import { exchangeTold, type Held } from "@civicsmith/fleet-agent";
import {
  begin,
  type Message,
  next,
  outcomeOf,
  type State as Stands,
  take,
  takenUp,
} from "@civicsmith/found-ai-exchange";
import {
  type AnswerFromRecord,
  alsoBeside,
  answerFromRecord,
  otherWords,
  type RecordPaper,
  withNext,
} from "@civicsmith/found-ai-jobs";
import { type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import {
  type AnswerSearched,
  type AnswerSentence,
  checkAnswer,
  checkJoiningWords,
  type RunResult,
} from "@civicsmith/slice-answer-check";
import type { Within } from "@civicsmith/slice-find";
import { refusedEnd } from "./choosing.ts";
import type { AtWork, Came } from "./composed.ts";
import { comes, enters, stillAt } from "./entering.ts";
import { type Former, formerIn } from "./former.ts";
import { dayOf, daysTold, daysWith, type PaperDays } from "./paper-days.ts";
import { soughtInBoth } from "./question-words.ts";
import { mayStillHave, readingsOf, restsOf } from "./read.ts";
import { Moved, recordLooks } from "./record-looks.ts";
import { type Hit, keyOf, type PaperRead, type Room, type Searched, searchedFor, wholeFor } from "./searching.ts";
import { type Further, type Left, searchedFurther } from "./searching-further.ts";
import { leftOf } from "./spent.ts";
import { once, type State } from "./state.ts";
import { accept, refuse } from "./values.ts";
import { askedOf, putWords, wordsOf } from "./words.ts";

/** What was looked through, as the answer tells it: counts and the words searched, and no name of a paper. */
type LookedThrough = Pick<AnswerSearched, "words" | "read" | "notRead">;
/** What a run keeps of its exchange: the papers handed over, and how it stands, `null` before the first reply. The message and the
 *  rules are made from them anew each time. All of it goes together once anything that the run read may be had no more.
 *
 *  `stage` says what comes next, and each leads to the one after it. Where not everything in scope fits one message, `words` and
 *  `search` come before the others too, for the whole question and with no `first` answer yet:
 *  - `first`: the question is asked of the pages found, if there are any. It ends there, unless a part was left open and more can be looked for.
 *  - `words`: an AI is asked once for other `words` for that part.
 *  - `search`: the program looks for them, and among what was `left`. Without a new page it ends with the first answer.
 *  - `more`: the question is asked of the new pages, with the sentences of the `first` answer before them.
 *
 *  `left` is `null` where there is nothing to look for: everything went in, or it was looked for. `days` are those of the papers of
 *  both messages. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export type Exchange = {
  readonly stage: "first" | "words" | "search" | "more";
  readonly papers: readonly RecordPaper[];
  readonly state: Stands | null;
  /** The message that was last given out, by its id. A reply is read against that one alone. */
  readonly sent: string | null;
  readonly looked: LookedThrough;
  readonly days: PaperDays;
  readonly left: Left | null;
  readonly words: readonly string[];
  readonly first: { readonly came: AnswerFromRecord; readonly papers: readonly RecordPaper[] } | null;
};

// ---- the message ----

/** The most papers and characters of a message, under what the job itself takes, and how many of these go to the pages by the
 *  member's own words before any other. With the questions they are never more than `WITH_QUESTIONS`, which the job takes with all
 *  that it lays out beside them: two questions as long as may be leave room for the member's own. */
const PAPERS = 28;
/** So many papers more may come by an AI's words. */
const MORE = 8;
const CHARACTERS = 96_000;
const OWN = 64_000;
const WITH_QUESTIONS = 104_000;
/** What the number before a line takes, and a title's line or one on pages left out. */
const NUMBER = 10;
const LINE = 45;
const sizeOf: Room["sizeOf"] = (title, text) =>
  title.length + LINE + text.length + NUMBER * ((text.match(/\n|[.!?;:]["')\]]*\s/gu)?.length ?? 0) + 1);
/** The room of a message beside the questions that stand in it. */
const roomOf = (state: State, run: AtWork): Room & { readonly own: number } => {
  const questions = questionOf(state, run).length + (formerOf(state, run)?.question.length ?? 0);
  return { documents: PAPERS, text: Math.min(CHARACTERS, WITH_QUESTIONS - questions), own: OWN, more: MORE, sizeOf };
};
/** The papers as the job takes them, each with its day, and each page by the address that its quotes are kept by. */
const papersOf = (papers: readonly PaperRead[], days: PaperDays): readonly RecordPaper[] =>
  papers.flatMap(({ document, title, pages }) => {
    const given = pages.flatMap(({ place, text }) =>
      place.ref === undefined
        ? []
        : [{ address: place.ref, page: place.page === undefined ? null : place.page + 1, text }],
    );
    return given.length === 0 ? [] : [{ id: document, title, ...dayOf(days, document), pages: given }];
  });
const questionOf = (state: State, run: AtWork): string => {
  const asked = askedOf(state, run, run.work.answer)?.asked ?? null;
  return asked?.is === "ask" ? asked.words : "";
};
/** The question before, where the run has one: kept with what it was asked, and gone with that turn. */
const formerOf = (state: State, run: AtWork): Former | null =>
  formerIn(askedOf(state, run, run.work.answer)?.asked ?? null);
const handed = () => ({ rules: { work: exchangeTold() }, digest: sha256 });
/** The question to the papers of a run, made anew from what it keeps, which is the same each time. */
function answerOf(state: State, run: AtWork, { papers, first }: Pick<Exchange, "papers" | "first">) {
  const before = formerOf(state, run);
  const quotes = (before?.quotes ?? []).map(({ document, quote }) => ({ paper: document, text: quote }));
  const made = answerFromRecord(handed(), {
    ...{ question: questionOf(state, run), papers, before: first?.came ?? null },
    former: before === null ? null : { question: before.question, quotes },
  });
  if (!made.ok) throw new TypeError("assistant: a message that was filled to its size is too large");
  return made;
}
/** The words that were searched already, an AI's first, since it is asked what else there is besides them. A number that the search
 *  itself took out of a page is none of these: of what the papers say this question tells nothing. */
function searchedAlready(state: State, run: AtWork, { words }: LookedThrough): readonly string[] {
  const own = soughtInBoth(questionOf(state, run), formerOf(state, run)?.question ?? null).map(({ says }) => says);
  const ofAi = words.flatMap(({ says, byAi }) => (byAi ? [says] : []));
  return [...ofAi, ...words.flatMap(({ says, byAi }) => (!byAi && own.includes(says) ? [says] : []))];
}
/** The question for other words, for what the first answer left open, and for the whole question where there is none yet. */
function wordsAsked(state: State, run: AtWork, { first, looked }: Pick<Exchange, "first" | "looked">) {
  const made = otherWords(handed(), {
    question: questionOf(state, run),
    notAnswered: first?.came.notAnswered ?? null,
    former: formerOf(state, run)?.question ?? null,
    searched: searchedAlready(state, run, looked),
  });
  if (!made.ok) throw new TypeError("assistant: a question that was asked already is too large");
  return made;
}
/** An exchange as it stands. One that another release began is begun anew from the same papers. */
function standsNow(state: State, run: AtWork, kept: Exchange) {
  const [job] = (kept.stage === "words" ? wordsAsked(state, run, kept) : answerOf(state, run, kept)).jobs;
  if (job === undefined || kept.stage === "search") return null;
  const stands = (kept.state === null ? null : takenUp(job, kept.state as unknown as JsonValue)) ?? begin(job);
  return { job, stands };
}
/** The message that waits for its reply, and by which versions it is made. */
export function messageOf(state: State, run: AtWork): { readonly message: Message; readonly made: string } {
  const kept = wordsOf(state, run, run.work.answer, "exchange");
  const now = kept === null ? null : standsNow(state, run, kept);
  const message = now === null ? null : next(now.job, now.stands);
  if (now === null || message === null) throw new TypeError("assistant: no message of the exchange waits");
  return { message, made: now.stands.made };
}

/** Whether a run waits for other words before its first search, which goes on without them too. */
export function asksAhead(state: State, run: AtWork): boolean {
  const kept = run.work.job === null ? null : wordsOf(state, run, run.work.answer, "exchange");
  return kept?.stage === "words" && kept.first === null;
}

/** Keeps which message a step is given out with, and answers by which versions that is made. It stands with the papers, since its id
 *  is made of their words, and goes with them. */
export function givesOut(state: State, tx: Transaction, run: AtWork): string {
  const { message, made } = messageOf(state, run);
  const kept = wordsOf(state, run, run.work.answer, "exchange");
  if (kept !== null) putWords(tx, run, run.work.answer, "exchange", { ...kept, sent: message.id });
  return made;
}

// ---- the search ----

const withinOf = ({ project }: AtWork): Within =>
  project === null ? { in: "whole", from: null } : { in: "focus", project: String(project) };
const pagesOf = (hits: readonly Hit[]): number =>
  new Set(hits.map(({ document, place }) => JSON.stringify([document, place.page ?? place]))).size;
/** How many pages these are and of how many papers, each once, though it was handed over twice. */
function readIn(papers: readonly RecordPaper[]): LookedThrough["read"] {
  const all = papers.flatMap(({ id, pages }) => pages.map(({ address }) => [id, address] as const));
  return { pages: new Set(all.map((one) => JSON.stringify(one))).size, papers: new Set(all.map(([id]) => id)).size };
}
function lookedThrough(
  searched: Extract<Searched, { readonly ok: true }>,
  papers: readonly RecordPaper[],
): LookedThrough {
  const { tally } = searched;
  return {
    words: [
      ...searched.tried.map(({ says }) => ({ says, byAi: false })),
      ...searched.byAi.map((says) => ({ says, byAi: true })),
    ],
    read: readIn(papers),
    notRead: {
      pages: pagesOf(searched.found.filter(({ isRead }) => !isRead)),
      isMore: searched.isMore,
      isCut: searched.isCut,
      unsearched: searched.unsearched,
      withoutText: searched.isWhole ? searched.unreadable.length : null,
      isBeside: searched.isMoreBeside,
      isAllSearchable: tally?.allSearched === true && (tally.membersOnly ?? 0) === 0 && !searched.isUnread,
    },
  };
}

/** Keeps what the run goes on with, and what stands of its answer, where it is at that step still. */
function keeps(
  state: State,
  held: Held,
  { ctx, run }: { readonly ctx: CallContext; readonly run: AtWork },
  exchange: Exchange,
  result: RunResult | null = null,
): "searched" | "halted" {
  const { answer, step } = run.work;
  const wrote = state.transact(ctx, (tx) => {
    if (stillAt(state, held, step) === null) return refuse("not_so");
    putWords(tx, run, answer, "exchange", exchange);
    if (result !== null) putWords(tx, run, answer, "result", result);
    return accept(true);
  });
  return wrote.ok ? "searched" : "halted";
}
/** The pages that a first search left, and those that it read, for a second look. */
const leftBy = ({ isWhole, found, papers }: Extract<Searched, { readonly ok: true }>): Left | null =>
  isWhole
    ? null
    : {
        unread: found.flatMap(({ document, place, title, isRead }) => (isRead ? [] : [{ document, place, title }])),
        read: papers.flatMap(({ document, pages }) => pages.map(({ place }) => keyOf({ document, place }))),
      };
/** Whether the run may look at anything more. Without that no AI is asked for words that nobody could search by. */
const mayLookOn = (state: State, run: AtWork): boolean => {
  const { looks, pages } = leftOf(state, run);
  return looks > 0 && pages > 0;
};
/** What was looked through in both. The words that an AI thought of are marked as its own, and one of them that wasn't searched
 *  counts as a search not made. */
const lookedFurther = ({ words, notRead }: LookedThrough, further: Further, read: readonly RecordPaper[]) => ({
  words: [...words, ...further.words.map((says) => ({ says, byAi: true }))],
  read: readIn(read),
  notRead: {
    ...notRead,
    pages: pagesOf(further.unread),
    isMore: notRead.isMore || further.isMore,
    isCut: notRead.isCut || further.isCut,
    isAllSearchable: notRead.isAllSearchable && !further.isUnread,
  },
});

/** Looks once more for what the first answer left open. With new pages the question is asked again; else that answer stands. */
async function looksFurther(
  state: State,
  held: Held,
  { ctx, run }: { readonly ctx: CallContext; readonly run: AtWork },
  kept: Exchange & { readonly first: NonNullable<Exchange["first"]> },
): Promise<"searched" | "halted" | Came> {
  const { answer, step } = run.work;
  const { came, papers } = kept.first;
  const ids = new Set(came.sentences.flatMap(({ paper, copies }) => [paper, ...copies.map((one) => one.paper)]));
  const named = papers.filter(({ id }) => ids.has(id));
  const taken =
    named.reduce((sum, { title }) => sum + sizeOf(title, ""), 0) +
    came.sentences.reduce((sum, { text }) => sum + sizeOf("", text), 0);
  const room = { documents: PAPERS + MORE - named.length, text: roomOf(state, run).text - taken, sizeOf };
  // It takes what the first one left of the run's looks, and no more: to find nothing else is no bound that ends the run.
  const mayLook = () => mayLookOn(state, run);
  let further: Further;
  try {
    const by = recordLooks(state, ctx, held, run);
    const left = kept.left ?? { unread: [], read: [] };
    const former = formerOf(state, run)?.question ?? null;
    const had = kept.looked.words.flatMap(({ says, byAi }) => (byAi ? [says] : []));
    const question = questionOf(state, run);
    further = await searchedFurther(question, kept.words, left, withinOf(run), by, room, mayLook, former, had);
  } catch (error) {
    if (error instanceof Moved) return "halted";
    throw error;
  }
  // Where a look was refused, it may be that the run may go on no more, or that something it read went.
  if ((await enters(state, held, step, true)) === null) return "halted";
  const before = { asked: papers.map(({ id }) => id), days: kept.days };
  const days = daysWith(
    state,
    ctx,
    further.papers.map(({ document }) => document),
    before,
  );
  const found = papersOf(further.papers, days);
  const looked = lookedFurther(kept.looked, further, [...papers, ...found]);
  if (found.length === 0) {
    const result = resultOf(state, ctx, run, { ...kept, looked }, came);
    return { came: "done", writes: (tx) => putWords(tx, run, answer, "result", result) };
  }
  const more: Exchange = {
    ...{ stage: "more", state: null, sent: null, looked, days, left: null, words: [], first: kept.first },
    papers: [
      ...named.map((paper) => ({ ...paper, pages: found.find(({ id }) => id === paper.id)?.pages ?? [] })),
      ...found.filter(({ id }) => !named.some((paper) => paper.id === id)),
    ],
  };
  return keeps(state, held, { ctx, run }, more);
}

/** What a run keeps while an AI is asked for other words before the first search: nothing was looked through yet. */
const AHEAD: Exchange = {
  ...{ stage: "words", papers: [], state: null, sent: null, days: null, left: null, words: [], first: null },
  looked: {
    ...{ words: [], read: { pages: 0, papers: 0 } },
    notRead: {
      ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: null },
      ...{ isBeside: false, isAllSearchable: false },
    },
  },
};
/** Whether that is worth asking: the run may look at something, and has a call left for the question itself. */
const mayAskAhead = (state: State, run: AtWork): boolean =>
  run.work.short === null && mayLookOn(state, run) && leftOf(state, run).calls > 1;

/** Has a run's message ready before an account is chosen for it. `null`: it waits. `searched`: it was made ready now, which took a
 *  while, so that the run is looked at anew. `halted`: the run ended, or is at another step. Else there is nothing to ask an AI,
 *  and this is what the step came to. */
// canon:trqgam — Partial results survive, and a resumed run continues from its own log
export async function prepares(
  state: State,
  held: Held,
  { ctx, run }: { readonly ctx: CallContext; readonly run: AtWork },
): Promise<"searched" | "halted" | Came | null> {
  const { answer, step } = run.work;
  const kept = wordsOf(state, run, answer, "exchange");
  if (kept?.stage === "search" && kept.first !== null) {
    const further = { ...kept, first: kept.first };
    return once(state, `search ${run.n} ${answer} ${step}`, () => looksFurther(state, held, { ctx, run }, further));
  }
  const isAhead = kept?.stage === "search" && kept.first === null;
  if (kept !== null && !isAhead) {
    if (standsNow(state, run, kept) !== null) return null;
    const came = kept.first?.came ?? cameOf(state, run, kept, null);
    const result = resultOf(state, ctx, run, kept, came);
    // With no page found for any of its words the whole question is left open, and no AI was asked of it.
    if (kept.stage === "first" && kept.left !== null && run.work.short === null && mayLookOn(state, run))
      return keeps(
        state,
        held,
        { ctx, run },
        { ...kept, stage: "words", sent: null, first: { came, papers: kept.papers } },
        result,
      );
    return { came: "done", writes: (tx) => putWords(tx, run, answer, "result", result) };
  }
  // A worker that was renewed asks again while the search goes on: it waits for that one.
  return once(state, `search ${run.n} ${answer} ${step}`, async () => {
    const question = questionOf(state, run);
    const former = formerOf(state, run);
    const room = roomOf(state, run);
    let searched: Searched | null = null;
    try {
      if (!isAhead) {
        const by = recordLooks(state, ctx, held, run);
        searched = await wholeFor(question, withinOf(run), by, room, former?.question);
        const at = stillAt(state, held, step);
        if (at === null) return "halted";
        if (searched === null && mayAskAhead(state, at)) return keeps(state, held, { ctx, run }, AHEAD);
      }
      if (searched === null) {
        // It goes on from what was looked at before the words were asked for, and costs none of that twice but for a paper without text.
        const by = recordLooks(state, ctx, held, run);
        const before = former === null ? null : { ...former, left: by.left };
        const mayLook = () => {
          const { looks, pages } = by.left();
          return looks > 0 && pages > 0;
        };
        const others = { words: kept?.words ?? [], mayLook };
        searched = await searchedFor(question, withinOf(run), by, room, before, others);
      }
    } catch (error) {
      if (error instanceof Moved) return "halted";
      throw error;
    }
    const now = stillAt(state, held, step);
    if (now === null) return "halted";
    if (!searched.ok) {
      // What refused it may be that the run may go on no more, or that something it read went: that is told as it always is.
      if ((await enters(state, held, step, true)) === null) return "halted";
      const { short } = now.work;
      const end = short === null ? refusedEnd(searched.code, null) : ({ end: { why: "bound", ...short } } as const);
      await comes(state, ctx, held, step, end);
      return "halted";
    }
    const days = daysWith(
      state,
      ctx,
      searched.papers.map(({ document }) => document),
    );
    const papers = papersOf(searched.papers, days);
    const exchange: Exchange = {
      ...{ stage: "first", papers, state: null, sent: null, looked: lookedThrough(searched, papers) },
      ...{ days, left: leftBy(searched), words: [], first: null },
    };
    return keeps(state, held, { ctx, run }, exchange);
  });
}

// ---- a reply, and the answer ----

/** What a reply to the message makes of its run. */
export function exchanged(state: State, ctx: CallContext, run: AtWork, given: JsonValue | null): Came {
  const { answer } = run.work;
  const kept = wordsOf(state, run, answer, "exchange");
  const now = kept === null ? null : standsNow(state, run, kept);
  const again: Came = { came: "sent_back", writes: () => undefined };
  if (kept === null || now === null) return again;
  const message = next(now.job, now.stands);
  // What another release asked may not be what would be asked now, and its reply would name other lines than these.
  if (message === null || kept.sent !== message.id) return again;
  const reply = typeof given === "string" ? given : given === null ? "" : JSON.stringify(given);
  const after = take(now.job, now.stands, message.id, reply);
  if (kept.stage === "words") {
    // It is asked once: with no word, or none that can be read, the search goes on all the same.
    const words = wordsAsked(state, run, kept)
      .resultOf([outcomeOf(now.job, after)], [])
      .words.map(({ byAi }) => byAi);
    const on: Exchange = {
      ...kept,
      stage: "search",
      state: null,
      sent: null,
      words: words.filter((one) => isShown(state, run, one)),
    };
    return { came: "sent_back", writes: (tx) => putWords(tx, run, answer, "exchange", on) };
  }
  const isOver = after.ended !== null;
  const said = cameOf(state, run, kept, after);
  const { first } = kept;
  // A second message that came to nothing more, and doesn't say how far all of it answers, takes nothing from the first answer.
  const isIdle =
    isOver && first !== null && said.answers === null && said.sentences.length === first.came.sentences.length;
  // It said that no line answers: what was left open still is, by all the pages. Else nobody can tell what the new pages hold.
  const isStill = isIdle && said.faults.length === 0;
  const came = isStill ? first.came : said;
  const isOpen = came.answers === "some" || came.answers === "none";
  const mayGoOn = kept.left !== null && run.work.short === null && mayLookOn(state, run);
  const looksOn = isOver && kept.stage === "first" && isOpen && mayGoOn;
  const result = resultOf(state, ctx, run, kept, came);
  return {
    came: isOver && !looksOn ? "done" : "sent_back",
    writes: (tx) => {
      const on: Exchange = looksOn
        ? { ...kept, stage: "words", state: null, sent: null, first: { came, papers: kept.papers } }
        : { ...kept, state: after };
      putWords(tx, run, answer, "exchange", on);
      // Until the second answer is whole the first one stands, whatever stops the run.
      if (kept.stage === "first" || (isOver && (!isIdle || isStill))) putWords(tx, run, answer, "result", result);
    },
  };
}
/** Whether a word of an AI's own may be searched by and shown as such. None may accuse, or give what wasn't asked about; that the
 *  check has no list for a word, or that it rests on nothing read, is what other words are asked for. */
// canon:8hbfjw — The assistant never infers a cause
function isShown(state: State, run: AtWork, word: string): boolean {
  // The check tells of the first sentence alone that fails, and what is no phrase isn't what was asked for.
  if (/[.!?;:]\s/u.test(word)) return false;
  const asked = [questionOf(state, run), formerOf(state, run)?.question ?? ""];
  const why = checkJoiningWords(word, { read: [], asked, accuses: state.given.accuses });
  return why === null || why === "language_unlisted" || why === "rests_on_nothing";
}

const quoting = (paper: string, address: string, quote: string): AnswerSentence => ({
  words: quote,
  says: "quote",
  rests: [{ on: "words", document: paper as Id<string>, address, quote }],
});
/** What the program knows of a sentence that may be taken for more than it is. */
function noteOf(text: string): "asks" | "table_row" | null {
  if (/\?["'”’)\]\s]*$/u.test(text)) return "asks";
  // The mark of a list's item is no cell.
  const words = text.replace(/^\s*(?:\(?[\p{L}\d]{1,4}[.)]|[•*▪‣-])\s+/u, "");
  // Between two pieces of a row stands a tab or a bar; spaces alone stand in a filled line too.
  return /\S(?:\t| \| )\s*\S/u.test(words) ? "table_row" : null;
}

/** The most sentences that are shown of what else stands under a contract's number. */
const ALSO = 3;
/** Such sentences as a member may be shown them. None stands there without a word that it needs: one that the check holds back, that
 *  asks something or that is a row of a table is only counted, and one that the run may have no more isn't even that. */
function alsoShown(
  found: ReturnType<typeof alsoBeside>,
  whyIn: (sentences: readonly AnswerSentence[]) => ReadonlyMap<string, string>,
): AnswerSearched["also"] {
  const all = found.map((one) => ({
    ...one,
    sentences: one.sentences.map(({ paper, address, text }) => quoting(paper, address, text)),
  }));
  const why = whyIn(all.flatMap(({ sentences }) => sentences));
  let left = ALSO;
  return all.flatMap(({ number, of, sentences }) => {
    const had = sentences.filter(({ words }) => why.get(words) !== "quote_not_read");
    const shown = had.filter(({ words }) => !why.has(words) && noteOf(words) === null).slice(0, left);
    left -= shown.length;
    return had.length === 0 ? [] : [{ number, of, sentences: shown, more: had.length - shown.length }];
  });
}

/** What the replies so far came to. */
function cameOf(state: State, run: AtWork, kept: Exchange, stands: Stands | null): AnswerFromRecord {
  const made = answerOf(state, run, kept);
  const [job] = made.jobs;
  return made.resultOf([job === undefined || stands === null ? null : outcomeOf(job, stands)], []);
}

/** The answer as it stands: each sentence named, whole and in its paper's own words. The check decides only whether a sentence is
 *  shown with the next one beside it, and the word on why, never whether it is shown; but one that doesn't stand in what the run
 *  read, as its AI may have that now, is left out. */
// canon:ej0xnp — The assistant answers only from what the team holds
function resultOf(state: State, ctx: CallContext, run: AtWork, kept: Exchange, came: AnswerFromRecord): RunResult {
  const { given } = state;
  const { answer } = run.work;
  const rests = restsOf(state, run, answer, "read");
  const has = mayStillHave(state, ctx, run, [...rests.values()]);
  const against = {
    read: readingsOf(state, run, answer, (use) => {
      const of = rests.get(use);
      return of === undefined || (!of.old && has(of));
    }),
    asked: [questionOf(state, run)],
    offers: [],
    suggests: () => null,
    contacts: given.contacts,
    accuses: given.accuses,
    draft: () => {
      throw new TypeError("assistant: an answer drafts nothing");
    },
  };
  const wrongIn = (sentences: readonly AnswerSentence[]) => {
    const form = { sentences, asksBack: null, offers: [], determinations: [], suggests: [] };
    const checked = checkAnswer("answer", form as unknown as JsonValue, against);
    if (!checked.ok) throw new TypeError("assistant: the sentences of a paper aren't in the form of an answer");
    const { failed, result } = checked.value;
    return {
      why: new Map(failed.map(({ words, why }) => [words, why])),
      legal: result.is === "answer" && result.legal,
    };
  };
  const papers = [...(kept.first?.papers ?? []), ...kept.papers];
  const named = came.sentences.map(({ paper, address, text }) => quoting(paper, address, text));
  const first = wrongIn(named);
  const withTheNext = came.sentences.map(({ paper, address, text }) => {
    const why = first.why.get(text);
    if (why === undefined || why === "quote_not_read") return null;
    const pages = papers.flatMap(({ id, pages }) => (id === paper ? pages : []));
    const both = pages.filter((page) => page.address === address).map((page) => withNext(page.text, text));
    const words = both.find((one) => one !== null) ?? null;
    return words === null ? null : quoting(paper, address, words);
  });
  const second = wrongIn(withTheNext.filter((one) => one !== null));
  const isWithNext = withTheNext.map((both) => both !== null && !second.why.has(both.words));
  const shown = named.map((one, at) =>
    first.why.get(one.words) === "quote_not_read" ? null : isWithNext[at] === true ? (withTheNext[at] ?? one) : one,
  );
  const places = shown.map((one, at) =>
    one === null ? null : shown.slice(0, at).filter((other) => other !== null).length,
  );
  const isAll = shown.every((one) => one !== null);
  const isAnswered = isAll && (came.answers === "all" || came.answers === "some");
  const beside = { named: came.sentences, shown: shown.flatMap((one) => (one === null ? [] : [one.words])) };
  const also = alsoShown(
    isAnswered ? alsoBeside(questionOf(state, run), beside, papers) : [],
    (all) => wrongIn(all).why,
  );
  const belowIt = also.flatMap(({ sentences }) => sentences);
  const shows = [...shown, ...belowIt].flatMap((one) =>
    (one?.rests ?? []).flatMap((rest) => (rest.on === "words" ? [rest.document] : [])),
  );
  const read = papers.flatMap(({ id, pages }) => (pages.length > 0 ? [id] : []));
  return {
    is: "answer",
    sentences: shown.filter((one) => one !== null),
    withheld: isAll ? [] : ["quote_not_read"],
    ...{ suggests: [], asksBack: null, offers: [], determinations: [] },
    legal: first.legal || wrongIn(belowIt).legal,
    searched: {
      // Without one of its sentences nobody can tell how far the others answer, nor what days lie between them.
      answers: isAll ? came.answers : null,
      notAnswered: isAll ? came.notAnswered : [],
      // One that is left of two that differ would tell of the other.
      differ: isAll ? came.differ : [],
      notes: came.sentences.flatMap(({ text }, n): AnswerSearched["notes"] => {
        const at = places[n] ?? null;
        if (at === null) return [];
        // What the next line may take back isn't shown as one answer with it: this says where the one ends. Of one held back that
        // stands alone there is one word on why, and that it asks something or is a row says that already.
        const isNext = isWithNext[n] === true;
        const why = noteOf(text) ?? (first.why.has(text) && !isNext ? "around" : null);
        const own: AnswerSearched["notes"] = why === null ? [] : [{ at, why }];
        return isNext ? [...own, { at, why: "with_next", ends: text.length }] : own;
      }),
      counted: isAll ? came.counted : null,
      mayBeMore: came.mayBeMore,
      ...daysTold(kept.days, questionOf(state, run), { shows, read }),
      also,
      ...kept.looked,
    },
  };
}
