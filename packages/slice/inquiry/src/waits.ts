// What a question waits for. Its keeper holds each wait; where one stands is worked out here from the clock, and a
// member's own reminder is this package's.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import {
  actsHeld,
  type HeldQuestion,
  type HeldWait,
  heldQuestion,
  type QuestionId,
  textJudged,
  type WaitId,
} from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { dayOf, isDayToCome, today } from "./days.ts";
import { type ArgsOf, PACKAGE_NAME } from "./declare.ts";
import { actOn, projectRefused, runIn, State, sessionRefused, written } from "./state.ts";
import { REMINDER } from "./tables.ts";
import { accept, refuse } from "./values.ts";

const AT_ONCE = 100;
/** Whether a wait's day was given after the last look at it, by the order of the question's history: whoever answers
 *  with the day it is gives it at the instant of their look. */
function isDayNewer(state: State, question: QuestionId, wait: WaitId): boolean {
  for (let after: number | null = null; ; ) {
    const acts: ReturnType<typeof actsHeld> = actsHeld(state.given.held, question, after, AT_ONCE);
    const last = acts.find((act) => act.wait === wait);
    if (last !== undefined) return last.did === "wait_set";
    const oldest = acts.at(-1);
    if (oldest === undefined || acts.length < AT_ONCE) return false;
    after = oldest.place;
  }
}

/** Where a wait stands. A look counts for the day it was made on or after, so one made before the day leaves it
 *  waiting; and never for a day that was given after it. */
export function standsAt(state: State, question: QuestionId, { wait, by, looked, ended }: HeldWait): C.WaitState {
  if (ended !== null) return "ended";
  if (looked !== null && dayOf(state, looked.at) >= by && !isDayNewer(state, question, wait)) return "looked";
  return today(state) >= by ? "due" : "waiting";
}

const reminderOf = (state: State, member: Actor, wait: WaitId): string | null => {
  const [row] = state.rows(sql`SELECT day FROM ${REMINDER} WHERE wait = ${wait} AND member = ${member}`);
  return row === undefined ? null : String(row.day);
};
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
const shown = (state: State, ctx: CallContext, question: QuestionId, wait: HeldWait): C.WaitShown => ({
  ...wait,
  state: standsAt(state, question, wait),
  reminder: wait.ended === null ? reminderOf(state, ctx.caller, wait.wait) : null,
});

export const waitsOf: typeof C.waitsOf = (inquiries, ctx, question) => {
  const state = State.of(inquiries);
  const found = heldQuestion(state.given.held, ctx, question);
  return found.ok ? accept(found.value.waits.map((wait) => shown(state, ctx, found.value.id, wait))) : found;
};

/** A text of a wait, held to the length of a note. `field` says which, since a wait has several. */
function said<T extends string | null>(text: T, field: "awaited" | "awaited_from" | "note") {
  if (text === null) return accept(text);
  const judged = textJudged(text, "note");
  if (judged.ok) return accept(judged.value as T);
  if (field === "note") return judged;
  const facts = (judged.facts ?? []).map((fact) =>
    fact.name === "field" ? { name: "field", code: field, owner: PACKAGE_NAME } : fact,
  );
  return { ...judged, facts };
}

function openWait(question: HeldQuestion, asked: string) {
  const wait = question.waits.find((one) => one.wait === asked);
  if (wait === undefined) return refuse("wait_unknown");
  return wait.ended === null ? accept(wait) : refuse("wait_ended");
}

/** Writes a question's waits with one of them as it is to be, and answers that one as it then stands. */
function keeping(question: HeldQuestion, wait: HeldWait) {
  const others = question.waits.filter((one) => one.wait !== wait.wait);
  return others.length === question.waits.length
    ? { waits: [...others, wait] }
    : { waits: question.waits.map((one) => (one.wait === wait.wait ? wait : one)) };
}
const answered = (state: State, ctx: CallContext, question: HeldQuestion, wait: WaitId) => {
  const now = question.waits.find((one) => one.wait === wait);
  if (now === undefined) throw new Error("inquiry: a wait that was written isn't held");
  return accept({ wait: shown(state, ctx, question.id, now) });
};

// canon:fa7ast — Dated waits on an inquiry, each saying what, from whom and by when
export async function setWaitRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.setWait>) {
  const project = args.project as Id<string> | null;
  return actOn(state, ctx, "setWait", args, (tx, question) => {
    const refused = projectRefused(state, ctx, project);
    if (refused !== null) return refuse(refused);
    const what = said(args.what, "awaited");
    if (!what.ok) return what;
    const from = said(args.from, "awaited_from");
    if (!from.ok) return from;
    if (!isDayToCome(state, args.by)) return refuse("day_malformed");
    const wait: HeldWait = {
      wait: state.draw(16) as WaitId,
      what: what.value,
      from: from.value,
      by: args.by,
      setBy: ctx.caller,
      setIn: project,
      looked: null,
      ended: null,
    };
    const set = written(state, tx, ctx, "setWait", question, keeping(question, wait), { wait: wait.wait });
    return set.ok ? answered(state, ctx, set.value, wait.wait) : set;
  });
}

// canon:fa7ast — Dated waits on an inquiry, each saying what, from whom and by when
/** A new day is an act of its own after the look, so that the look doesn't count for it. */
export async function answerWaitRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.answerWait>) {
  return actOn(state, ctx, "answerWait", args, (tx, question) => {
    const found = openWait(question, args.wait);
    if (!found.ok) return found;
    const note = said(args.note, "note");
    if (!note.ok) return note;
    const until = args.then !== null && "until" in args.then ? args.then.until : null;
    if (until !== null && !isDayToCome(state, until)) return refuse("day_malformed");
    const at = state.instant();
    const wait: HeldWait = {
      ...found.value,
      looked: { by: ctx.caller, at, note: note.value },
      ended: args.then !== null && "over" in args.then ? at : null,
    };
    const done = written(state, tx, ctx, "answerWait", question, keeping(question, wait), { wait: wait.wait });
    if (!done.ok || until === null) return done.ok ? answered(state, ctx, done.value, wait.wait) : done;
    const looked = done.value.waits.find((one) => one.wait === wait.wait) ?? wait;
    const next = keeping(done.value, { ...looked, by: until });
    const again = written(state, tx, ctx, "waitAgain", done.value, next, { wait: wait.wait });
    return again.ok ? answered(state, ctx, again.value, wait.wait) : again;
  });
}

// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
export async function remindRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.remindMeOfWait>) {
  return state.transact(ctx, (tx) => {
    if (sessionRefused(ctx)) return refuse("not_a_session");
    const question = heldQuestion(state.given.held, ctx, args.question);
    if (!question.ok) return refuse(question.code);
    const wait = openWait(question.value, args.wait);
    if (!wait.ok) return wait;
    if (args.on !== null && !isDayToCome(state, args.on)) return refuse("day_malformed");
    runIn(
      tx,
      args.on === null
        ? sql`DELETE FROM ${REMINDER} WHERE wait = ${args.wait} AND member = ${ctx.caller}`
        : sql`INSERT INTO ${REMINDER} (wait, member, question, day) VALUES (${args.wait}, ${ctx.caller}, ${question.value.id}, ${args.on}) ON CONFLICT (wait, member) DO UPDATE SET day = excluded.day`,
    );
    return accept({ on: args.on });
  });
}
