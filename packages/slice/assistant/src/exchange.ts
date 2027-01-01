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
import { type AnswerFromRecord, answerFromRecord, type RecordPaper, withNext } from "@civicsmith/found-ai-jobs";
import { type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { type AnswerSearched, type AnswerSentence, checkAnswer, type RunResult } from "@civicsmith/slice-answer-check";
import type { Within } from "@civicsmith/slice-find";
import { refusedEnd } from "./choosing.ts";
import type { AtWork, Came } from "./composed.ts";
import { comes, enters, stillAt } from "./entering.ts";
import { mayStillHave, readingsOf, restsOf } from "./read.ts";
import { Moved, recordLooks } from "./record-looks.ts";
import { type PaperRead, type Room, type Searched, searchedFor } from "./searching.ts";
import { once, type State } from "./state.ts";
import { accept, refuse } from "./values.ts";
import { askedOf, putWords, wordsOf } from "./words.ts";

/** What was looked through, as the answer tells it: counts and the words searched, and no name of a paper. */
type LookedThrough = Pick<AnswerSearched, "words" | "read" | "notRead">;
/** What a run keeps of its exchange: the papers handed over, and how it stands, `null` before the first reply. The message and the
 *  rules are made from them anew each time. All of it goes together once anything that the run read may be had no more. */
export type Exchange = {
  readonly papers: readonly RecordPaper[];
  readonly state: Stands | null;
  /** The message that was last given out, by its id. A reply is read against that one alone. */
  readonly sent: string | null;
  readonly looked: LookedThrough;
};

// ---- the message ----

/** The most papers and characters of a message: what was tried, and under what the job itself takes. */
const PAPERS = 28;
const CHARACTERS = 64_000;
/** What the number before a line takes, and a title's line or one on pages left out. */
const NUMBER = 10;
const LINE = 45;
const ROOM: Room = {
  documents: PAPERS,
  text: CHARACTERS,
  sizeOf: (title, text) =>
    title.length + LINE + text.length + NUMBER * ((text.match(/\n|[.!?;:]["')\]]*\s/gu)?.length ?? 0) + 1),
};
/** The papers as the job takes them, each page by the address that its quotes are kept by. A paper's own day isn't known. */
const papersOf = (papers: readonly PaperRead[]): readonly RecordPaper[] =>
  papers.flatMap(({ document, title, pages }) => {
    const given = pages.flatMap(({ place, text }) =>
      place.ref === undefined
        ? []
        : [{ address: place.ref, page: place.page === undefined ? null : place.page + 1, text }],
    );
    return given.length === 0 ? [] : [{ id: document, title, day: null, pages: given }];
  });
const questionOf = (state: State, run: AtWork): string => {
  const asked = askedOf(state, run, run.work.answer)?.asked ?? null;
  return asked?.is === "ask" ? asked.words : "";
};
/** The job of a run, made anew from what it keeps, which is the same each time. */
function jobOf(state: State, run: AtWork, { papers }: Pick<Exchange, "papers">) {
  const made = answerFromRecord(
    { rules: { work: exchangeTold() }, digest: sha256 },
    { question: questionOf(state, run), papers, before: null },
  );
  if (!made.ok) throw new TypeError("assistant: a message that was filled to its size is too large");
  return made;
}
/** An exchange as it stands. One that another release began is begun anew from the same papers. */
function standsNow(state: State, run: AtWork, kept: Exchange) {
  const made = jobOf(state, run, kept);
  const [job] = made.jobs;
  if (job === undefined) return null;
  const stands = (kept.state === null ? null : takenUp(job, kept.state as unknown as JsonValue)) ?? begin(job);
  return { made, job, stands };
}
/** The message that waits for its reply, and by which versions it is made. */
export function messageOf(state: State, run: AtWork): { readonly message: Message; readonly made: string } {
  const kept = wordsOf(state, run, run.work.answer, "exchange");
  const now = kept === null ? null : standsNow(state, run, kept);
  const message = now === null ? null : next(now.job, now.stands);
  if (now === null || message === null) throw new TypeError("assistant: no message of the exchange waits");
  return { message, made: now.stands.made };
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
function lookedThrough(
  searched: Extract<Searched, { readonly ok: true }>,
  papers: readonly RecordPaper[],
): LookedThrough {
  const { tally } = searched;
  const notRead = new Set(
    searched.found
      .filter(({ isRead }) => !isRead)
      .map(({ document, place }) => JSON.stringify([document, place.page ?? place])),
  );
  return {
    words: searched.tried.map(({ says }) => ({ says, byAi: false })),
    read: {
      pages: papers.reduce((sum, { pages }) => sum + new Set(pages.map(({ address }) => address)).size, 0),
      papers: papers.length,
    },
    notRead: {
      pages: notRead.size,
      isMore: searched.isMore,
      isCut: searched.isCut,
      unsearched: searched.unsearched,
      withoutText: searched.isWhole ? searched.unreadable.length : null,
      isBeside: searched.isMoreBeside,
      isAllSearchable: tally?.allSearched === true && (tally.membersOnly ?? 0) === 0 && !searched.isUnread,
    },
  };
}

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
  if (kept !== null) {
    if (standsNow(state, run, kept) !== null) return null;
    const result = resultOf(state, ctx, run, kept, null);
    return { came: "done", writes: (tx) => putWords(tx, run, answer, "result", result) };
  }
  // A worker that was renewed asks again while the search goes on: it waits for that one.
  return once(state, `search ${run.n} ${answer} ${step}`, async () => {
    let searched: Searched;
    try {
      searched = await searchedFor(questionOf(state, run), withinOf(run), recordLooks(state, ctx, held, run), ROOM);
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
    const papers = papersOf(searched.papers);
    const exchange: Exchange = { papers, state: null, sent: null, looked: lookedThrough(searched, papers) };
    const wrote = state.transact(ctx, (tx) => {
      if (stillAt(state, held, step) === null) return refuse("not_so");
      putWords(tx, run, answer, "exchange", exchange);
      return accept(true);
    });
    return wrote.ok ? "searched" : "halted";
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
  const result = resultOf(state, ctx, run, kept, after);
  return {
    came: after.ended === null ? "sent_back" : "done",
    writes: (tx) => {
      putWords(tx, run, answer, "exchange", { ...kept, state: after });
      putWords(tx, run, answer, "result", result);
    },
  };
}

const quoting = (paper: string, address: string, quote: string): AnswerSentence => ({
  words: quote,
  says: "quote",
  rests: [{ on: "words", document: paper as Id<string>, address, quote }],
});
/** What the program knows of a sentence that may be taken for more than it is. */
function noteOf(text: string): AnswerSearched["notes"][number]["why"] | null {
  if (/\?["'”’)\]\s]*$/u.test(text)) return "asks";
  // The mark of a list's item is no cell.
  const words = text.replace(/^\s*(?:\(?[\p{L}\d]{1,4}[.)]|[•*▪‣-])\s+/u, "");
  return /\S(?:\t| \| | {3,})\s*\S/u.test(words) ? "table_row" : null;
}

/** The answer as it stands: each sentence named, whole and in its paper's own words. The check decides only whether a sentence is
 *  shown with the next one beside it, never whether it is shown; but one that doesn't stand in what the run read, as its AI may
 *  have that now, is left out. */
// canon:ej0xnp — The assistant answers only from what the team holds
function resultOf(state: State, ctx: CallContext, run: AtWork, kept: Exchange, stands: Stands | null): RunResult {
  const { given } = state;
  const { answer } = run.work;
  const made = jobOf(state, run, kept);
  const [job] = made.jobs;
  const came: AnswerFromRecord = made.resultOf(
    [job === undefined || stands === null ? null : outcomeOf(job, stands)],
    [],
  );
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
  const named = came.sentences.map(({ paper, address, text }) => quoting(paper, address, text));
  const first = wrongIn(named);
  const withTheNext = came.sentences.map(({ paper, address, text }) => {
    const why = first.why.get(text);
    if (why === undefined || why === "quote_not_read") return null;
    const pages = kept.papers.find(({ id }) => id === paper)?.pages ?? [];
    const both = pages.filter((page) => page.address === address).map((page) => withNext(page.text, text));
    const words = both.find((one) => one !== null) ?? null;
    return words === null ? null : quoting(paper, address, words);
  });
  const second = wrongIn(withTheNext.filter((one) => one !== null));
  const shown = named.map((one, at) => {
    const both = withTheNext[at] ?? null;
    return first.why.get(one.words) === "quote_not_read"
      ? null
      : both === null || second.why.has(both.words)
        ? one
        : both;
  });
  const places = shown.map((one, at) =>
    one === null ? null : shown.slice(0, at).filter((other) => other !== null).length,
  );
  const isAll = shown.every((one) => one !== null);
  return {
    is: "answer",
    sentences: shown.filter((one) => one !== null),
    withheld: isAll ? [] : ["quote_not_read"],
    ...{ suggests: [], asksBack: null, offers: [], determinations: [] },
    legal: first.legal,
    searched: {
      // Without one of its sentences nobody can tell how far the others answer, nor what days lie between them.
      answers: isAll ? came.answers : null,
      notAnswered: isAll ? came.notAnswered : [],
      // One that is left of two that differ would tell of the other.
      differ: isAll ? came.differ : [],
      notes: came.sentences.flatMap(({ text }, n) => {
        const [at, why] = [places[n] ?? null, noteOf(text)];
        return at === null || why === null ? [] : [{ at, why }];
      }),
      counted: isAll ? came.counted : null,
      mayBeMore: came.mayBeMore,
      ...kept.looked,
    },
  };
}
