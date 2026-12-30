// The assistant's reading of what is new, through the slot it fills: allowing it, handing it news, taking what is told
// of it, and closing it. What it answered never comes here.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, RunId } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type Held, stillSeen } from "@civicsmith/slice-find";
import type { ReaderFailed, StandingNewsId, StandingQuestionId, StandingReader } from "../contract.ts";
import { refuse } from "./outcome.ts";
import { endOf, isOver, type Question, questionNow } from "./question.ts";
import { runIn, type StandingState } from "./state.ts";
import { CLOSING, KNOWN, NEWS, QUESTION } from "./tables.ts";
import { bit, CLAIM, CLOSE_AGAIN, HANDED_AT_ONCE, parsed, READING_ENDED, STANDING_LIMITS } from "./values.ts";

type Why = ReaderFailed | ForeignCode;

// ---- whether it reads ----

const setUnable = (tx: Transaction, question: string, why: Why, now: number): void =>
  void runIn(
    tx,
    sql`UPDATE ${QUESTION} SET unable_since = CASE WHEN unable IS NULL THEN ${now} ELSE unable_since END, unable = ${why} WHERE question = ${question}`,
  );

/** What the reader answers within a member's act, whose own writes stand: that it broke off is answered too. */
async function answered<T>(
  asked: () => Promise<Outcome<T, ForeignCode>>,
): Promise<Outcome<T, ForeignCode | ReaderFailed>> {
  try {
    return await asked();
  } catch {
    return refuse("reader_failed");
  }
}

/** Asks the reader to read for a question until its last day, within the member's own act, and keeps what it answers:
 *  the run, or why not, its breaking off included, since the question is kept whatever it does. It is known before the
 *  reader is asked that there may be a run to close. That there is no reader is never kept: one may come. */
// canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
// canon:s7qamn — Only when something new turns up does the assistant read it
export async function allowReading(
  state: StandingState,
  ctx: CallContext,
  question: StandingQuestionId,
): Promise<void> {
  const { reader } = state;
  const q = questionNow(state, question);
  if (reader === null || q === null || q.words === null || !q.reads || isOver(state, q)) return;
  state.write((tx) => runIn(tx, sql`UPDATE ${QUESTION} SET asked_reader = 1 WHERE question = ${question}`));
  const { over, words, until } = q;
  const allowed = await answered(() => reader.allow(ctx, { question, over, words, until }));
  const now = questionNow(state, question);
  if (now === null || !now.reads || isOver(state, now)) {
    // It was stopped, cleared or switched off meanwhile, and the run just opened is not wanted.
    state.write((tx) => oweClose(state, tx, question));
    return closeReading(state, question);
  }
  if (now.until !== until) return allowReading(state, ctx, question);
  state.write((tx) => {
    if (!allowed.ok) return setUnable(tx, question, allowed.code, state.now());
    // The run is wanted again. While it is not, a close still owed stays owed.
    runIn(tx, sql`DELETE FROM ${CLOSING} WHERE question = ${question}`);
    runIn(
      tx,
      sql`UPDATE ${QUESTION} SET run = ${allowed.value.run}, unable = NULL, unable_since = NULL WHERE question = ${question}`,
    );
  });
}

// ---- handing it what is new ----

/** News that waits for a reader who has not taken it, the longest waiting first, of questions that still run. */
const waitingNews = (state: StandingState): readonly Row[] =>
  state.rows(
    sql`SELECT w.news, w.question, w.look, w.claimed, q.member FROM ${NEWS} AS w JOIN ${QUESTION} AS q ON q.question = w.question WHERE w.reading = 'waiting' AND w.handed = 0 AND q.ended IS NULL AND q.until >= ${state.today()} ORDER BY w.at, w.news`,
  );
const canHand = (state: StandingState, row: Row): boolean => state.given.activeMember(String(row.member) as never);

/** When news is next to be handed over, or `null` for none. */
export function nextHanding(state: StandingState): number | null {
  if (state.reader === null) return null;
  const claims = waitingNews(state)
    .filter((row) => canHand(state, row))
    .map(({ claimed }) => Number(claimed));
  return claims.length === 0 ? null : Math.max(state.now(), Math.min(...claims));
}

/** The things a piece of news names, as they are kept. */
export const namedRows = (state: StandingState, question: string, look: number): readonly Row[] =>
  state.rows(
    sql`SELECT match, thing, found, place, undetermined FROM ${KNOWN} WHERE question = ${question} AND look = ${look} AND found IS NOT NULL ORDER BY n LIMIT ${STANDING_LIMITS.news}`,
  );
export const heldIn = ({ thing, place }: Row): Held =>
  place === null || place === undefined
    ? { id: String(thing) as never }
    : { document: String(thing) as never, place: parsed(place) };

/** Hands news over, some at a time, each claimed first so that one whose handing breaks off waits and holds up no
 *  other; and answers whether any was. The last day is judged again just before each. One the reader broke off over is a
 *  defect, told once the others are handed over. */
// canon:s7qamn — Only when something new turns up does the assistant read it
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export async function handNews(state: StandingState): Promise<boolean> {
  const { reader } = state;
  if (reader === null) return false;
  const due = waitingNews(state)
    .filter((row) => Number(row.claimed) <= state.now() && canHand(state, row))
    .slice(0, HANDED_AT_ONCE);
  const thrown: unknown[] = [];
  for (const row of due)
    try {
      await handOne(state, reader, row);
    } catch (error) {
      thrown.push(error);
    }
  if (thrown.length > 0) throw thrown[0];
  return due.length > 0;
}

async function handOne(state: StandingState, reader: StandingReader, row: Row): Promise<void> {
  const news = String(row.news) as StandingNewsId;
  const question = String(row.question) as StandingQuestionId;
  const claimed = state.write((tx) =>
    runIn(
      tx,
      sql`UPDATE ${NEWS} SET claimed = ${state.now() + CLAIM} WHERE news = ${news} AND reading = 'waiting' AND handed = 0 AND claimed <= ${state.now()} RETURNING news`,
    ),
  );
  if (claimed.length === 0) return;
  const q = questionNow(state, question);
  const ctx = q === null ? null : await state.away(q.member);
  const now = questionNow(state, question);
  if (now !== null && !now.reads) return settleNews(state, question, news, { read: false, why: READING_ENDED });
  if (ctx === null || now === null || isOver(state, now)) {
    // It never was with the reader, so nothing of it is waited for.
    state.write((tx) => runIn(tx, sql`UPDATE ${NEWS} SET claimed = 0 WHERE news = ${news}`));
    return;
  }
  const things = namedRows(state, question, Number(row.look)).map(heldIn);
  const seen = stillSeen(state.given.finding, ctx, things);
  const left = things.filter((_, i) => seen[i] === true);
  // Nothing of it is the member's to see any more, so there is nothing to read.
  const taken =
    left.length === 0 ? { ok: false as const, code: READING_ENDED } : await reader.read(question, news, left);
  if (taken.ok) state.write((tx) => runIn(tx, sql`UPDATE ${NEWS} SET handed = 1 WHERE news = ${news}`));
  else settleNews(state, question, news, { read: false, why: taken.code });
}

type Came = { readonly read: true; readonly run: RunId } | { readonly read: false; readonly why: ForeignCode };

/** Keeps how a reading of some news came out, once: what was settled stays so, as does what was told as a list since its
 *  question ended. */
// canon:7z23py — Transcripts are internal notes, never in the record
export function settleNews(state: StandingState, question: StandingQuestionId, news: StandingNewsId, came: Came): void {
  const now = state.now();
  state.write((tx) => {
    const q = questionNow(state, question);
    if (q !== null && isOver(state, q)) leaveUnread(state, tx, q, false);
    const [run, why] = came.read ? [came.run, null] : [null, came.why];
    const settled = runIn(
      tx,
      sql`UPDATE ${NEWS} SET reading = ${came.read ? "yes" : "no"}, settled = ${now}, run = ${run}, why = ${why} WHERE news = ${news} AND question = ${question} AND reading = 'waiting' RETURNING news`,
    );
    if (settled.length === 0) return;
    if (came.read)
      runIn(
        tx,
        sql`UPDATE ${QUESTION} SET run = ${came.run}, unable = NULL, unable_since = NULL WHERE question = ${question} AND reads = 1`,
      );
    else if (came.why !== READING_ENDED) setUnable(tx, question, came.why, now);
  });
}

// ---- closing it ----

/** Has a question's run closed from now on, until that is answered. */
// canon:yzad1w — The member stops it at any time
export const oweClose = (state: StandingState, tx: Transaction, question: string): void =>
  void runIn(tx, sql`INSERT OR REPLACE INTO ${CLOSING} (question, again) VALUES (${question}, ${state.now()})`);

/** News that nothing is to read any more is told as a list: that which is with the reader, now, and only where `all` says
 *  that it closed the run; the rest since the question ended or its handing broke off, as `toldOf` tells it. */
export function leaveUnread(state: StandingState, tx: Transaction, q: Question, all: boolean): void {
  const now = state.now();
  const since = endOf(state, q)?.ms ?? now;
  runIn(
    tx,
    sql`UPDATE ${NEWS} SET reading = 'no', settled = CASE WHEN handed = 0 AND claimed <= ${now} THEN max(${since}, claimed) ELSE ${now} END, why = ${READING_ENDED} WHERE question = ${q.id} AND reading = 'waiting' AND (${bit(all)} OR (handed = 0 AND claimed <= ${now}))`,
  );
}

/** Asks the reader to close a question's run, where that is owed and there is a reader; one that fails is asked again
 *  by the upkeep, and never holds up the member's act. */
export async function closeReading(state: StandingState, question: StandingQuestionId): Promise<void> {
  const { reader } = state;
  if (reader === null || state.row(sql`SELECT 1 FROM ${CLOSING} WHERE question = ${question}`) === null) return;
  // Written first, so that a close that breaks off is asked again later and not at once.
  state.write((tx) =>
    runIn(tx, sql`UPDATE ${CLOSING} SET again = ${state.now() + CLOSE_AGAIN} WHERE question = ${question}`),
  );
  const closed = await answered(() => reader.end(question));
  if (!closed.ok) return;
  state.write((tx) => {
    runIn(tx, sql`DELETE FROM ${CLOSING} WHERE question = ${question}`);
    const q = questionNow(state, question);
    if (q !== null && (!q.reads || isOver(state, q))) leaveUnread(state, tx, q, true);
  });
}

/** What ends with a question's reading, whether the question goes on or not. */
export function endReading(state: StandingState, tx: Transaction, q: Question): void {
  leaveUnread(state, tx, q, false);
  if (q.askedReader) oweClose(state, tx, q.id);
}
