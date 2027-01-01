// What a member does with their own standing questions: asks one, changes it, has the assistant read for it or no
// longer, stops it, clears it; and reads them.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { PROJECT_ID } from "@civicsmith/kernel-authority";
import type { ContextAbsent, NotJoinedParticipant, RunContext } from "@civicsmith/kernel-credentials";
import { type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  allocateId,
  askHoldOf,
  type HoldAnswer,
  type HoldAsking,
  type HoldUnknown,
  type OneBundle,
  sql,
  type Transaction,
  type WholeStore,
} from "@civicsmith/kernel-store";
import type { FindRefused, PositionMalformed, SearchRefused } from "@civicsmith/slice-find";
import type {
  SelectionPasses,
  StandingAsk,
  StandingCadence,
  StandingDayRefused,
  StandingEnded,
  StandingFull,
  StandingPage,
  StandingQuestionId,
  StandingShown,
  StandingUnknown,
  StandingWordsMalformed,
} from "../contract.ts";
import { turnAfter } from "./days.ts";
import { dropLook, keepPage, lookOn, pageFor } from "./looking.ts";
import { STANDING_QUESTION_ID } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import {
  endOf,
  isGone,
  isOver,
  ownQuestion,
  projectOf,
  type Question,
  questionNow,
  questionOf,
  shown,
} from "./question.ts";
import { allowReading, closeReading, endReading, oweClose } from "./reading.ts";
import { runIn, type StandingState } from "./state.ts";
import { GOING, KNOWN, NEWS, QUESTION } from "./tables.ts";
import {
  ACT_STEPS,
  at,
  bit,
  DAY,
  isSaid,
  limitOf,
  PAGE_MAX,
  type Place,
  pageOf,
  placeOf,
  READING_ENDED,
  STANDING_LIMITS,
  written,
} from "./values.ts";

const areWordsMalformed = (words: string | null, read: boolean): boolean =>
  words === null ? read : !isSaid(words, STANDING_LIMITS.words);

/** Whether a day may be a question's last: a day of the calendar, after today. */
// canon:a54gxs — Choose how often to check, and until when
const isLastDay = (state: StandingState, day: string): boolean => isCalendarDate(day) && day > state.today();

/** Why a question may not be asked over what it names: a project the caller has not joined, or anything they do not
 *  see, which answers as one that never was. */
// canon:388sqf — A run's context kind must match the item it names
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
async function overRefused(
  state: StandingState,
  ctx: CallContext,
  over: RunContext,
): Promise<ContextAbsent | NotJoinedParticipant | null> {
  if (over.kind === "record") return null;
  if (over.kind === "project") {
    const position = state.given.position(ctx, over.item);
    if (position === null) return "context_absent";
    return position === "joined" || position === "owner" ? null : "not_joined_participant";
  }
  if (parseId(PROJECT_ID, over.item).ok) return "context_absent";
  return (await state.given.questions(ctx, over.item)) ? null : "context_absent";
}

const runningOf = (state: StandingState, member: string): number =>
  Number(
    state.row(
      sql`SELECT COUNT(*) AS n FROM ${QUESTION} WHERE member = ${member} AND ended IS NULL AND until >= ${state.today()}`,
    )?.n,
  );

/** What a question answers as after an act of its member's. One cleared by another act meanwhile is answered as it
 *  stood. */
const answered = (state: StandingState, q: Question): StandingShown => shown(state, questionNow(state, q.id) ?? q);

// ---- asking ----

type Asked = {
  readonly words: string | null;
  readonly ask: StandingAsk;
  readonly over: RunContext;
  readonly every: StandingCadence;
  readonly until: string;
  readonly read: boolean;
};
type AskRefused =
  | StandingWordsMalformed
  | StandingDayRefused
  | SelectionPasses
  | StandingFull
  | ContextAbsent
  | NotJoinedParticipant
  | SearchRefused
  | FindRefused;

// canon:84jpq6 — Asking a standing question
// canon:fpjnm3 — The member chooses how often to check and an end date (an end date is required)
export async function askStanding(
  state: StandingState,
  ctx: CallContext,
  asked: Asked,
): Promise<Outcome<StandingShown, AskRefused>> {
  const { words, ask, over, every, until, read } = asked;
  if (areWordsMalformed(words, read)) return refuse("standing_words_malformed");
  if (!isLastDay(state, until)) return refuse("standing_day_refused");
  const { within } = "search" in ask ? ask.search : ask.findInThis;
  if (within.in === "selection") return refuse("selection_passes");
  const refused = await overRefused(state, ctx, over);
  if (refused !== null) return refuse(refused);
  // From here to the question's being kept nothing is awaited, so that none is asked past the most there may be.
  if (runningOf(state, ctx.caller) >= STANDING_LIMITS.running) return refuse("standing_full");
  const page = pageFor(state, ctx, ask, null);
  if ("why" in page && page.why !== "lane_not_searched") return refuse(page.why as SearchRefused | FindRefused);
  const [now, today] = [state.now(), state.today()];
  const id = state.write((tx): StandingQuestionId => {
    const made = must(
      allocateId(tx, STANDING_QUESTION_ID, new Date(now).getUTCFullYear(), null),
      "an id for a question",
    );
    runIn(
      tx,
      sql`INSERT INTO ${QUESTION} (question, member, asked, words, ask, asked_over, every, counted_from, until, until_before, next, reads, unable) VALUES (${made}, ${ctx.caller}, ${now}, ${words}, ${written(ask)}, ${written(over)}, ${every}, ${today}, ${until}, '[]', ${turnAfter(every, today, today)}, ${bit(read)}, ${read ? READING_ENDED : null})`,
    );
    const [row] = runIn(tx, sql`SELECT * FROM ${QUESTION} WHERE question = ${made}`);
    if (row === undefined) throw new TypeError("standing: a question just kept is not held");
    keepPage(state, tx, questionOf(row), null, page);
    return made;
  });
  const q = questionNow(state, id) as Question;
  if (q.turn !== null) lookOn(state, ctx, id, ACT_STEPS - 1);
  if (read) await allowReading(state, ctx, id);
  await state.arm();
  return accept(answered(state, q));
}

// ---- changing it ----

type NotRunning = StandingUnknown | StandingEnded;

/** A question of the caller's that runs, or why it is none. */
export function running(state: StandingState, ctx: CallContext, id: string): Outcome<Question, NotRunning> {
  const q = ownQuestion(state, ctx, id);
  if (q === null) return refuse("standing_unknown");
  return isOver(state, q) ? refuse("standing_ended") : accept(q);
}

// canon:a54gxs — Choose how often to check, and until when
export async function changeStanding(
  state: StandingState,
  ctx: CallContext,
  asked: { readonly question: string; readonly every: StandingCadence | null; readonly until: string | null },
): Promise<Outcome<StandingShown, NotRunning | StandingDayRefused>> {
  const found = running(state, ctx, asked.question);
  if (!found.ok) return found;
  const q = found.value;
  const [every, until] = [asked.every ?? q.every, asked.until ?? q.until];
  if (asked.until !== null && !isLastDay(state, asked.until)) return refuse("standing_day_refused");
  const today = state.today();
  // A turn already due is still taken, and so is the one of the next day for a look that could not be made; from then on
  // they are counted from the day of the change.
  const isOwed = q.next <= today || (q.failing !== null && q.turn === null);
  state.write((tx) => {
    if (every !== q.every)
      runIn(
        tx,
        sql`UPDATE ${QUESTION} SET every = ${every}, counted_from = ${today}, next = ${isOwed ? q.next : turnAfter(every, today, today)} WHERE question = ${q.id}`,
      );
    if (until !== q.until)
      runIn(
        tx,
        sql`UPDATE ${QUESTION} SET until = ${until}, until_before = ${written([...q.untilBefore, { day: q.until, at: at(state.now()) }])} WHERE question = ${q.id}`,
      );
  });
  // The run reads until the day it was last given.
  if (until !== q.until && q.run !== null) await allowReading(state, ctx, q.id);
  await state.arm();
  return accept(answered(state, q));
}

// canon:s7qamn — Only when something new turns up does the assistant read it
export async function readStanding(
  state: StandingState,
  ctx: CallContext,
  asked: { readonly question: string; readonly read: boolean },
): Promise<Outcome<StandingShown, NotRunning | StandingWordsMalformed>> {
  const found = running(state, ctx, asked.question);
  if (!found.ok) return found;
  const q = found.value;
  if (asked.read && q.words === null) return refuse("standing_words_malformed");
  if (asked.read) {
    state.write((tx) =>
      runIn(
        tx,
        sql`UPDATE ${QUESTION} SET reads = 1, unable = CASE WHEN reads = 0 THEN ${READING_ENDED} ELSE unable END WHERE question = ${q.id}`,
      ),
    );
    await allowReading(state, ctx, q.id);
  } else if (q.reads) {
    state.write((tx) => {
      runIn(
        tx,
        sql`UPDATE ${QUESTION} SET reads = 0, asked_reader = 0, run = NULL, unable = NULL, unable_since = NULL WHERE question = ${q.id}`,
      );
      endReading(state, tx, q);
    });
    await closeReading(state, q.id);
  }
  await state.arm();
  return accept(answered(state, q));
}

// ---- ending it ----

/** Ends a question, by its member or its last day: the look under way is dropped, and its reading ends. */
export function endQuestion(
  state: StandingState,
  tx: Transaction,
  q: Question,
  ended: { readonly ms: number; readonly by: "member" | "last_day" },
): void {
  dropLook(tx, q);
  endReading(state, tx, { ...q, ended });
  runIn(tx, sql`UPDATE ${QUESTION} SET ended = ${ended.ms}, ended_by = ${ended.by} WHERE question = ${q.id}`);
}

// canon:yzad1w — The member stops it at any time
// canon:wa2jxe — Stop it any time
export async function stopStanding(
  state: StandingState,
  ctx: CallContext,
  { question }: { readonly question: string },
): Promise<Outcome<StandingShown, StandingUnknown>> {
  const q = ownQuestion(state, ctx, question);
  if (q === null) return refuse("standing_unknown");
  if (!isOver(state, q)) {
    state.write((tx) => endQuestion(state, tx, q, { ms: state.now(), by: "member" }));
    await closeReading(state, q.id);
    await state.arm();
  }
  return accept(answered(state, q));
}

// ---- clearing it ----

/** What a hold is asked of for a question: its project; or the team's whole store, for one that belongs to none. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function holdOver(q: Pick<Question, "over">): WholeStore | OneBundle {
  const project = projectOf(q);
  return project === null ? { form: "whole" } : { form: "bundle", bundle: project };
}

/** Whether a question is over no project, and so its member's alone. */
export const isAlone = (q: Pick<Question, "over">): boolean => projectOf(q) === null;
/** What is asked of a question as it is cleared. With `own` false it isn't said whose alone it is: any hold then locks it,
 *  and nobody is waited for. */
export const askingOf = (q: Pick<Question, "id" | "member" | "over">, own = true): HoldAsking => ({
  over: holdOver(q),
  ...(own && isAlone(q) ? { own: { member: q.member, thing: q.id } } : {}),
});

/** Whether a hold keeps a question, or may where that can't be told. */
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export const isKept = ({ stands }: Pick<HoldAnswer, "stands">): boolean => stands !== false;

/** Keeps the rows of a question that has ended and is gone for its member, and asks of no hold again before then. */
export function keepQuestion(tx: Transaction, q: Pick<Question, "id">, until: number): void {
  runIn(tx, sql`UPDATE ${QUESTION} SET kept = ${until} WHERE question = ${q.id}`);
}

/** Removes all that is held of a question. What is left is its id, and only while a run is still to be closed. */
export function removeQuestion(state: StandingState, tx: Transaction, q: Question): void {
  if (q.askedReader && q.ended === null) oweClose(state, tx, q.id);
  for (const table of [GOING, KNOWN, NEWS, QUESTION]) runIn(tx, sql`DELETE FROM ${table} WHERE question = ${q.id}`);
}

/** Why a question may not be cleared: it is none of the caller's, or it is over a project they do not see. That a hold
 *  keeps it is no reason, and is told to nobody. */
// canon:388sqf — A run's context kind must match the item it names
export function clearRefused(
  state: StandingState,
  ctx: CallContext,
  question: string,
): Outcome<Question, StandingUnknown | ContextAbsent> {
  const q = ownQuestion(state, ctx, question);
  if (q === null) return refuse("standing_unknown");
  const project = projectOf(q);
  return project !== null && state.given.position(ctx, project) === null ? refuse("context_absent") : accept(q);
}

export async function clearStanding(
  state: StandingState,
  ctx: CallContext,
  { question }: { readonly question: string },
): Promise<Outcome<{ readonly cleared: true }, StandingUnknown | ContextAbsent | HoldUnknown>> {
  const found = clearRefused(state, ctx, question);
  if (!found.ok) return found;
  const { id } = found.value;
  const asking = () => askingOf(ownQuestion(state, ctx, id) ?? found.value);
  const done = await askHoldOf(state.given.store, asking, (hold, isJudged) => {
    // Cleared by another act meanwhile, it is unknown, whether or not a hold keeps its rows.
    const q = ownQuestion(state, ctx, id);
    if (q === null) return refuse("standing_unknown");
    // What is theirs alone is kept behind nobody's back: they say first whether it bears on a dispute they were told of.
    if (isJudged && isAlone(q) && isKept(hold)) return refuse("hold_unknown");
    // The answer is the same either way: one of its own would tell of a hold on what the member may not see.
    // canon:z00r6r — Sight: discoverable and hidden
    state.write((tx) => {
      if (!isKept(hold)) return removeQuestion(state, tx, q);
      if (q.ended === null) endQuestion(state, tx, q, endOf(state, q) ?? { ms: state.now(), by: "member" });
      keepQuestion(tx, q, state.now() + DAY);
    });
    return accept({ cleared: true as const });
  });
  if (done.ok) {
    await closeReading(state, id);
    await state.arm();
  }
  return done;
}

// ---- reading them ----

const placeOfQuestion = ({ asked, id }: Pick<Question, "asked" | "id">): Place => ({ ms: asked, id });

export function standingQuestions(
  state: StandingState,
  ctx: CallContext,
  asked: { readonly running: boolean; readonly after: string | null; readonly limit: number },
): Outcome<StandingPage<StandingShown>, PositionMalformed> {
  const from = placeOf(asked.after);
  if (!from.ok) return from;
  const { ms, id } = from.value;
  const limit = limitOf(asked.limit, PAGE_MAX);
  const page: Question[] = [];
  for (const row of state.rows(
    sql`SELECT question, until, ended, ended_by, kept FROM ${QUESTION} WHERE member = ${ctx.caller} AND (asked < ${ms} OR (asked = ${ms} AND question < ${id})) ORDER BY asked DESC, question DESC`,
  )) {
    if (page.length > limit) break;
    const ended = row.ended === null ? null : { ms: Number(row.ended), by: "member" as const };
    const when = { until: String(row.until), ended, kept: Number(row.kept) };
    if (asked.running ? isOver(state, when) : isGone(state, when)) continue;
    const q = questionNow(state, String(row.question));
    if (q !== null) page.push(q);
  }
  return accept(pageOf(page, limit, (q) => shown(state, q), placeOfQuestion));
}
