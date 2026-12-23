// A standing question as its row holds it, where it stands now, and how its member reads it.
import type { RunContext } from "@civicsmith/kernel-credentials";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, RunId } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  NotLooked,
  ReaderAbsent,
  ReadingAllowed,
  StandingAsk,
  StandingCadence,
  StandingLook,
  StandingQuestionId,
  StandingShown,
  StandingState as Stands,
} from "../contract.ts";
import { cadenceOf, daysLater } from "./days.ts";
import type { StandingState } from "./state.ts";
import { KNOWN, QUESTION } from "./tables.ts";
import {
  at,
  DAY,
  isSet,
  numberOrNull,
  parsed,
  READING_ENDED,
  STANDING_KEPT_DAYS,
  STANDING_LIMITS,
  textOrNull,
} from "./values.ts";

export type Ended = { readonly ms: number; readonly by: "member" | "last_day" };

export type Question = {
  readonly id: StandingQuestionId;
  readonly member: Actor;
  readonly asked: number;
  readonly words: string | null;
  readonly ask: StandingAsk;
  readonly over: RunContext;
  readonly every: StandingCadence;
  readonly countedFrom: string;
  readonly until: string;
  readonly untilBefore: StandingShown["untilBefore"];
  readonly next: string;
  /** Its end as the row holds it: one whose last day has passed is over before that is written (`endOf`). */
  readonly ended: Ended | null;
  readonly look: number;
  readonly turn: string | null;
  readonly whole: boolean;
  readonly restarts: number;
  readonly based: boolean;
  readonly looked: StandingLook | null;
  readonly failing: number | null;
  readonly filled: number | null;
  readonly reads: boolean;
  readonly askedReader: boolean;
  readonly run: RunId | null;
  readonly unable: ReaderAbsent | ForeignCode | null;
  readonly unableSince: number | null;
  readonly claimed: number;
  readonly kept: number;
};

function lookOf(row: Row): StandingLook | null {
  const looked = numberOrNull(row.looked);
  if (looked === null) return null;
  const why = textOrNull<NotLooked>(row.looked_why);
  return why === null
    ? { at: at(looked), looked: true, whole: isSet(row.looked_whole) }
    : { at: at(looked), looked: false, why };
}

export function questionOf(row: Row): Question {
  const ended = numberOrNull(row.ended);
  return {
    id: String(row.question) as StandingQuestionId,
    member: String(row.member) as Actor,
    asked: Number(row.asked),
    words: textOrNull(row.words),
    ask: parsed(row.ask),
    over: parsed(row.asked_over),
    every: cadenceOf(row.every),
    countedFrom: String(row.counted_from),
    until: String(row.until),
    untilBefore: parsed(row.until_before),
    next: String(row.next),
    ended: ended === null ? null : { ms: ended, by: row.ended_by === "member" ? "member" : "last_day" },
    look: Number(row.look),
    turn: textOrNull(row.turn),
    whole: isSet(row.whole),
    restarts: Number(row.restarts),
    based: isSet(row.based),
    looked: lookOf(row),
    failing: numberOrNull(row.failing),
    filled: numberOrNull(row.filled),
    reads: isSet(row.reads),
    askedReader: isSet(row.asked_reader),
    run: textOrNull(row.run),
    unable: textOrNull(row.unable),
    unableSince: numberOrNull(row.unable_since),
    claimed: Number(row.claimed),
    kept: Number(row.kept),
  };
}

export function questionNow(state: StandingState, id: string): Question | null {
  const row = state.row(sql`SELECT * FROM ${QUESTION} WHERE question = ${id}`);
  return row === null ? null : questionOf(row);
}

// ---- where it stands ----

/** When and by whom a question ended, `null` while it has not. Its last day is judged by the clock, whether or not its
 *  end was written. */
// canon:fpjnm3 — The member chooses how often to check and an end date (an end date is required)
export function endOf(state: StandingState, q: Pick<Question, "ended" | "until">): Ended | null {
  if (q.ended !== null) return q.ended;
  if (state.today() <= q.until) return null;
  return { ms: state.startOf(daysLater(q.until, 1)) ?? state.now(), by: "last_day" };
}
export const isOver = (state: StandingState, q: Pick<Question, "ended" | "until">): boolean => endOf(state, q) !== null;

/** Whether a question ended so long ago that it answers as one that never was, though a hold may keep its rows. */
export function isGone(state: StandingState, q: Pick<Question, "ended" | "until">): boolean {
  const end = endOf(state, q);
  return end !== null && state.now() >= end.ms + STANDING_KEPT_DAYS * DAY;
}

/** A question of the caller's own, or `null` for none: another member's, whoever asks, is none. */
// canon:yzad1w — The member stops it at any time
export function ownQuestion(state: StandingState, ctx: CallContext, id: string): Question | null {
  if (ctx.class !== "interface") return null;
  const q = questionNow(state, id);
  return q === null || q.member !== ctx.caller || isGone(state, q) ? null : q;
}

/** Whether it knows as many things as it may. */
export const isFull = (state: StandingState, question: string): boolean =>
  knownOf(state, question) >= STANDING_LIMITS.known;
export const knownOf = (state: StandingState, question: string): number =>
  Number(state.row(sql`SELECT COUNT(*) AS n FROM ${KNOWN} WHERE question = ${question}`)?.n);

// ---- as its member reads it ----

function stands(state: StandingState, q: Question, end: Ended | null): Stands {
  if (end !== null) return { state: "ended", at: at(end.ms), by: end.by };
  if (!state.given.activeMember(q.member)) return { state: "member_inactive" };
  return { state: "running", next: q.next <= q.until ? q.next : null };
}

/** Whether the assistant reads for a question that has not ended. */
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
export function readingOf(state: StandingState, q: Question): ReadingAllowed {
  if (!q.reads) return { reads: "off" };
  if (state.reader === null) return { reads: "unable", why: "reader_absent" };
  if (q.unable !== null || q.run === null) return { reads: "unable", why: q.unable ?? READING_ENDED };
  return { reads: "on", run: q.run };
}

export function shown(state: StandingState, q: Question): StandingShown {
  const end = endOf(state, q);
  return {
    question: q.id,
    words: q.words,
    ask: q.ask,
    over: q.over,
    every: q.every,
    until: q.until,
    untilBefore: q.untilBefore,
    asked: at(q.asked),
    state: stands(state, q, end),
    look: q.looked,
    reading: end === null ? readingOf(state, q) : { reads: "off" },
    full: isFull(state, q.id),
  };
}

/** The project a question is over, or `null` for one over a question or the record. */
export const projectOf = ({ over }: Pick<Question, "over">): Id<string> | null =>
  over.kind === "project" ? over.item : null;
