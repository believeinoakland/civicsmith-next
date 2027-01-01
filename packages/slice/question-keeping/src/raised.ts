// The words an AI raised a question in: where they stand, who is told them, whose they are once a member took the question
// up, and what goes of them once something that its run had read is expunged.
//
// Until a member takes the question up or words it otherwise, the words are the AI's. They stand in the table `surfaced` and
// in no document, since the record keeps every state of a document, and only a member's own act takes one out of it. What a
// member does on the question leaves the words the AI's, and keeps the question: once they go, it stands without them.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import { despiteHoldWithWords, type ForgettingRows, forgetsWords } from "@civicsmith/kernel-passages";
import { deleteBundle } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { freeWordsOf, proposalsTold, type WordsForgetter } from "@civicsmith/kernel-work";
import { WORDS_REMOVED as REMOVED } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { isRestedOn, tell } from "./effects.ts";
import { leftBy } from "./left.ts";
import { anyViewOf, editionsHaving, joined, runIn, State, Writing } from "./state.ts";
import {
  ACT,
  ACT_ON,
  ACT_WORDS,
  ASKED_IN,
  INSTANCE,
  LEG,
  LEG_NAMES,
  QUESTION,
  SUBJECT,
  SURFACED,
  VERSION,
  WAIT,
} from "./tables.ts";
import { must, orNull } from "./values.ts";

/** The question is what is proposed, and why it was raised stands beside it. What it is about and what it rose from are
 *  each looked up as they are sent. */
// canon:3c03sk — Proposal
export const QUESTION_FREE_WORDS: typeof C.QUESTION_FREE_WORDS = freeWordsOf<{
  readonly question: string;
  readonly about: readonly C.SubjectAsked[];
  readonly from: C.SurfacedFrom;
}>({
  question: "whole",
  "from.why": "beside",
  "about.*.entity": null,
  "about.*.document": null,
  "from.instances.*": null,
});

/** What the title of a question's document says while the words are the AI's. No reader is given it. */
export const RAISED_TITLE = "question_raised";

export const WORDS_REMOVED: typeof C.WORDS_REMOVED = REMOVED;

/** What is no work of a member's on a question: setting it aside, which answers what was proposed; giving it other words,
 *  by which it is theirs; and what says nothing of it or is no member's. Whatever else they do on it keeps it, so that
 *  nothing of a member's ever goes with an AI's words. */
type Did = C.ActDone | C.HeldAct["did"];
const NO_WORK: readonly Did[] = [
  "surfaced",
  "reworded",
  "set_aside",
  "suggestion_set_aside",
  "handed_back",
  "expunged",
];
export const isMembersCall = (ctx: CallContext): boolean => ctx.class !== "assistant" && ctx.class !== "scheduler";
export const isWorkOn = (ctx: CallContext, did: Did): boolean => isMembersCall(ctx) && !NO_WORK.includes(did);

/** How the machine raised a question, as far as its own words go. */
export type Raised = {
  readonly made: C.RunWords;
  /** Its words, where they are kept apart from the document; `null` too of a question from before they were. */
  readonly words: string | null;
  /** Whether the words that the question stands in are the AI's: nobody took it up or worded it otherwise, nor has a
   *  published case it as a finding, by which its owners said it in those words. */
  readonly isStanding: boolean;
  /** Whether a member did work on it, or for it, which it is kept for once its words go. */
  readonly isWorkedOn: boolean;
  /** Whether its words went, and no member has given it others. */
  readonly isWordless: boolean;
  /** Why it was raised, in the AI's own words, `null` where none stands; and where a package opened it for the machine,
   *  the code that it gave, which is no word of an AI's. */
  readonly why: string | null;
  readonly code: string | null;
  /** Whether a member took it up as they were told it, or its owners published it so: all it says is theirs. */
  readonly isTheirs: boolean;
  readonly takenAt: string | null;
};
export function raisedOf(state: State, question: string): Raised | null {
  const [row] = state.rows(
    sql`SELECT s.*, q.opened_by, (SELECT a.at FROM ${ACT} AS a WHERE a.question = s.question AND a.did = 'surfaced' ORDER BY a.place LIMIT 1) AS made_at, EXISTS (SELECT 1 FROM ${ACT} AS a WHERE a.question = s.question AND a.did = 'reworded') AS worded_since, EXISTS (SELECT 1 FROM ${ACT} AS a WHERE a.question = s.question AND a.made_by IS NULL AND a.by_actor IS NOT NULL AND a.did NOT IN (SELECT value FROM json_each(${JSON.stringify(NO_WORK)}))) AS worked_before FROM ${SURFACED} AS s LEFT JOIN ${QUESTION} AS q ON q.question = s.question WHERE s.question = ${question}`,
  );
  if (row === undefined) return null;
  const isTaken = row.taken_by !== null;
  const isWordless = row.gone === 1;
  const isUnsaid = row.theirs === null && !isWordless;
  // One from before that was kept is judged by its history: its document has its words.
  const isMembers = row.theirs === 1 || (isUnsaid && row.words === null && isTaken && row.reworded === 0);
  const isAsRaised = isUnsaid && !isTaken && (row.words !== null || row.worded_since === 0);
  const isPublished = isAsRaised && editionsHaving(state, question as C.QuestionId).length > 0;
  const isOfPackage = row.opened_by !== null;
  const why = orNull(row.why);
  return {
    made: { by: orNull(row.run) ?? "", at: (orNull(row.made_at) ?? "") as Instant },
    words: orNull(row.words),
    isStanding: isAsRaised && !isPublished,
    isWorkedOn: row.worked === 1 || row.worked_before === 1,
    isWordless,
    why: isOfPackage || why === null || why.trim() === "" ? null : why,
    code: isOfPackage ? why : null,
    isTheirs: isPublished || isMembers,
    takenAt: orNull(row.taken_at),
  };
}

/** Keeps that a member did work on a question, by which it stays once an AI's words for it go. */
export const keepWork = (tx: Transaction, question: string): void =>
  void runIn(tx, sql`UPDATE ${SURFACED} SET worked = 1 WHERE question = ${question}`);
export const countWork: typeof C.countWork = (writing, open, question) =>
  keepWork(joined(Writing.of(writing), open), question);

export const registerWorkReader: typeof C.registerWorkReader = (held, owner, reader) => {
  const { workReaders } = State.of(held);
  if (workReaders.has(owner)) throw new TypeError(`question-keeping: ${owner} registered its reader of work already`);
  workReaders.set(owner, reader);
};
/** Whether a package above says that it keeps work of a member's on a question. */
const isKeptAbove = (state: State, question: C.QuestionId): boolean =>
  [...state.workReaders.values()].some((keeps) => keeps(question));

const ANY = { proposal: { words: "any" } } as const;
const WORDS = freeWordsOf<{ readonly words: string }>({ words: "whole" });
/** What tells, for one answer, whether a call may be told what a run said: whether it may see all that the run had read by
 *  then. The scheduler's own context may, since it answers nobody. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function tellingTo(state: State, ctx: CallContext): (made: C.RunWords) => boolean {
  if (ctx.class === "scheduler") return () => true;
  const told = proposalsTold(state.given.work, ctx, WORDS);
  return ({ by, at }) => told({ by, at, machine: true }, ANY) !== null;
}
/** Whether a question that the record lets a call see is there for it: one that stands in an AI's words is told to whoever
 *  may see all that these rest on, and to anybody else there is none. */
export function isTold(state: State, ctx: CallContext, question: string): boolean {
  const raised = raisedOf(state, question);
  return raised === null || !raised.isStanding || tellingTo(state, ctx)(raised.made);
}
export const isInRaisedWords: typeof C.isInRaisedWords = (held, question) =>
  raisedOf(State.of(held), question)?.isStanding === true;
export const holdsRunWords: typeof C.holdsRunWords = (held, question) => {
  const state = State.of(held);
  const raised = raisedOf(state, question);
  return (
    raised !== null &&
    (raised.isStanding ||
      (raised.why !== null && !raised.isTheirs) ||
      state
        .rows(
          sql`SELECT a.* FROM ${ACT} AS a JOIN ${ACT_WORDS} AS w ON w.place = a.place WHERE a.question = ${question} AND a.proposal IS NULL`,
        )
        .some((row) => madeIn(row, raised) !== null))
  );
};
/** Why a question was raised, as a call is told it: `null` alike where it may not be, and where none was given. */
export function whyTold(state: State, ctx: CallContext, raised: Raised): string | null {
  return raised.why === null || raised.isTheirs || tellingTo(state, ctx)(raised.made) ? raised.why : null;
}

export const registerRaisedFor: typeof C.registerRaisedFor = (held, reader) => {
  const state = State.of(held);
  if (state.raisedFor !== null) throw new TypeError("question-keeping: whom a run works for is answered already");
  state.raisedFor = reader;
};
/** The member whom the run worked for that raised a question, as a call is told it: while the words stand as the AI's, and
 *  `null` for everybody after. Whoever is then told of the question without its run would learn from a name missing here
 *  and standing beside another that it was a hidden project's. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export function raisedForTold(state: State, ctx: CallContext, { isStanding, made }: Raised): Actor | null {
  if (!isStanding || ctx.class !== "interface" || made.by === "") return null;
  return state.raisedFor?.(ctx, made.by as RunId)?.member ?? null;
}

// ---- the lines of the history ----

/** Whose words a line of the history holds or tells of, where they are a run's. One from before that was kept is taken for
 *  the AI's where it may be: too much is then hidden, and never too little. */
export function madeIn(row: Row, raised: Raised | null): C.RunWords | null {
  if (row.made_by !== null)
    return row.made_at === null ? null : { by: String(row.made_by), at: String(row.made_at) as Instant };
  if (raised === null || row.proposal !== null || row.by_actor === null) return null;
  const isBefore = raised.takenAt === null || Date.parse(String(row.at)) < Date.parse(raised.takenAt);
  const may = row.did === "taken_up" || ((row.did === "reworded" || row.did === "set_aside") && isBefore);
  return may ? raised.made : null;
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:m3nb22 — A count is a disclosure
export const actsTold: typeof C.actsTold = (held, ctx, acts) => {
  const state = State.of(held);
  const tells = tellingTo(state, ctx);
  return acts.flatMap((one): readonly C.HeldActDone[] => {
    const { did, made, suggestion, place } = one;
    // Whoever keeps a suggestion that stands says who sees it.
    if (made === null || suggestion?.stands || tells(made)) return [one];
    // What a hold alone keeps of a line reads already as it will once that has ended and it goes, their own reason too: so
    // nobody learns that something was kept, nor on what day a hold ended.
    const isLeft = suggestion === null && (one.reason !== null || one.words !== null) && leftBy(state, place) !== null;
    const act = isLeft ? { ...one, reason: null, words: null, removed: true } : one;
    const isOwn = act.by === ctx.caller;
    if (suggestion !== null || did === "expunged") return isOwn ? [act] : [];
    if (did === "set_aside") return [isOwn ? act : { ...act, reason: null, removed: false }];
    return [{ ...act, words: null, removed: did === "reworded" && act.removed }];
  });
};

// ---- once something that a run had read is expunged ----

const REASON = "raised_words_expunged";
/** The question goes whole: no member took it up or did work on it, and nothing cites it, so it was never more than the
 *  AI's. */
function goesWhole(state: State, tx: Transaction, question: C.QuestionId, rows: ForgettingRows): void {
  const whole = state.given.whole();
  const view = anyViewOf(state, whole, question);
  if (view !== null)
    must(
      deleteBundle(state.given.record, tx, whole, { bundle: question, base: view.version, reason: REASON }),
      "a question's removal",
    );
  for (const table of [SURFACED, ACT_WORDS, WAIT, VERSION, LEG, LEG_NAMES]) rows.take(table, { question });
  for (const table of [QUESTION, ASKED_IN, INSTANCE, SUBJECT, ACT, ACT_ON])
    runIn(tx, sql`DELETE FROM ${table} WHERE question = ${question}`);
  tell(tx, question, "state", null, state.instant());
}
/** Of a question that stays, what is still the AI's goes: its words, where they stand, why it was raised, the words that a
 *  member changed, and why it was set aside before. The question and all that was done on it stay. */
// canon:tnxf4b — The removal of cited material is never silent
function losesWords(state: State, tx: Transaction, question: C.QuestionId, raised: Raised, rows: ForgettingRows): void {
  let went = false;
  for (const row of runIn(
    tx,
    sql`SELECT a.*, w.reason, w.words FROM ${ACT} AS a JOIN ${ACT_WORDS} AS w ON w.place = a.place WHERE a.question = ${question}`,
  )) {
    const { place = null, did } = row;
    if (did === "expunged" || row.proposal !== null || madeIn(row, raised) === null) continue;
    const [reason, words] = [orNull(row.reason), orNull(row.words)];
    if (did !== "set_aside" && words === null) continue;
    went = true;
    if (did !== "set_aside" && reason !== null)
      rows.put(ACT_WORDS, { place }, { place, question, reason, words }, { words: null });
    else {
      rows.take(ACT_WORDS, { place });
      // Nobody is told that there were words which nobody may be told.
      if (did !== "set_aside") runIn(tx, sql`UPDATE ${ACT} SET worded = 0 WHERE place = ${place} AND worded = 1`);
    }
  }
  const [row] = runIn(tx, sql`SELECT * FROM ${SURFACED} WHERE question = ${question}`);
  if (row === undefined) return;
  const isLeft = raised.isTheirs || (!raised.isStanding && raised.why === null && row.same_as === null);
  if (went || !isLeft)
    rows.put(SURFACED, { question }, row, {
      ...(!raised.isTheirs && { same_as: null }),
      ...(!raised.isTheirs && raised.why !== null && { why: null }),
      ...(raised.isStanding && { words: null, gone: 1 }),
    });
  if (raised.isStanding) tell(tx, question, "words", null, state.instant());
}
/** Removes an AI's own words of every question that one run raised from an instant on, by the hold's answer for the whole
 *  team, since what they rest on is another thing than the question. */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetRaisedWords = (state: State): WordsForgetter =>
  forgetsWords({
    store: state.given.store,
    producedBy: PRODUCED_BY,
    forget: (tx, { by, from }, rows) => {
      for (const { question } of runIn(tx, sql`SELECT question FROM ${SURFACED} WHERE run = ${by}`)) {
        const id = String(question) as C.QuestionId;
        const raised = raisedOf(state, id);
        if (raised === null || raised.made.at < from) continue;
        const isKept = raised.isWorkedOn || isRestedOn(state, id) || isKeptAbove(state, id);
        if (raised.isStanding && !isKept) goesWhole(state, tx, id, rows);
        else losesWords(state, tx, id, raised, rows);
      }
    },
  });

// The row of `surfaced` goes, or is written anew, whenever any words of its question go, so its tombstone alone tells of
// it.
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const raisedWordsExpungedUnderHold: typeof C.raisedWordsExpungedUnderHold = (held, after, limit) =>
  despiteHoldWithWords(State.of(held).given.store, PACKAGE_NAME, [], [SURFACED], after, limit);
