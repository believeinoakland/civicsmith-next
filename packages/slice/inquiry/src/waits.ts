// Dated waits on a question, seen wherever the question is; and each member's own reminders of them.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ActRefused, type Answer, act } from "./acting.ts";
import { positionRefused } from "./asking.ts";
import { dayNow, isDayAhead } from "./days.ts";
import { TEXT_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { questionOf } from "./question.ts";
import { type InquiryState, isSession, mayLearnOf, runIn } from "./state.ts";
import { REMINDER, WAIT } from "./tables.ts";
import { lineOf, lineOrNull, textOrNull } from "./values.ts";
import { keepAct } from "./write.ts";

/** Where a wait stands. Its day comes with the start of that day in the team's zone. `answered` is a look taken once the
 *  day had come: one taken before it leaves the wait to come due. */
export function waitState(state: InquiryState, row: Row): C.WaitState {
  if (Number(row.ended) === 1) return "ended";
  if (Number(row.answered) === 1) return "looked";
  return String(row.by_day) <= dayNow(state) ? "due" : "waiting";
}

// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
export function waitShown(state: InquiryState, ctx: CallContext, row: Row): C.WaitShown {
  const setIn = textOrNull<Id<string>>(row.set_in);
  const reminder = isSession(ctx)
    ? state.row(sql`SELECT on_day FROM ${REMINDER} WHERE wait = ${String(row.wait)} AND member = ${ctx.caller}`)
    : null;
  return {
    wait: String(row.wait) as C.WaitId,
    what: String(row.what),
    from: textOrNull(row.from_whom),
    by: String(row.by_day),
    state: waitState(state, row),
    setBy: String(row.set_by) as Actor,
    setIn: setIn !== null && mayLearnOf(state, ctx, setIn) ? setIn : null,
    looked:
      row.looked_by === null
        ? null
        : {
            by: String(row.looked_by) as Actor,
            at: String(row.looked_at) as Instant,
            note: textOrNull(row.looked_note),
          },
    reminder: textOrNull(reminder?.on_day),
  };
}

export const waitsOf = (state: InquiryState, ctx: CallContext, question: string): readonly C.WaitShown[] =>
  state
    .rows(sql`SELECT * FROM ${WAIT} WHERE question = ${question} ORDER BY n`)
    .map((row) => waitShown(state, ctx, row));

const waitRow = (state: InquiryState, question: string, wait: string): Row | null =>
  state.row(sql`SELECT * FROM ${WAIT} WHERE question = ${question} AND wait = ${wait}`);

/** An id no count can be read from. */
// canon:dcw5xt — An id carries no count and is never issued again
function drawn(state: InquiryState): C.WaitId {
  const bytes = new Uint8Array(16);
  state.given.randomness.fill(bytes);
  return `WAIT-${[...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("")}` as C.WaitId;
}

// canon:fa7ast — Dated waits on an inquiry, each saying what, from whom and by when
export const setRun = (
  state: InquiryState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly what: string;
    readonly from: string | null;
    readonly by: string;
    readonly project: string | null;
  },
): Answer<
  { readonly wait: C.WaitShown },
  ActRefused | C.QuestionDivided | NonNullable<ReturnType<typeof positionRefused>> | C.DayMalformed | C.TextMalformed
> =>
  act(state, ctx, args.question, (tx, question) => {
    if (question.state === "divided") return refuse("question_divided");
    const position = positionRefused(state, ctx, args.project);
    if (position !== null) return refuse(position);
    if (!isDayAhead(state, args.by)) return refuse("day_malformed");
    const what = lineOf(args.what, TEXT_MAX.note);
    const from = lineOrNull(args.from, TEXT_MAX.note);
    if (what === null || from === undefined) return refuse("text_malformed");
    const wait = drawn(state);
    runIn(
      tx,
      sql`INSERT INTO ${WAIT} (wait, question, what, from_whom, by_day, set_by, set_in, answered, ended) VALUES (${wait}, ${question.id}, ${what}, ${from}, ${args.by}, ${ctx.caller}, ${args.project}, 0, 0)`,
    );
    keepAct(state, tx, ctx, question.id, { did: "wait_set", wait });
    return accept({ wait: waitShown(state, ctx, waitRow(state, question.id, wait) as Row) });
  });

export const answerRun = (
  state: InquiryState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly wait: string;
    readonly note: string | null;
    readonly then: { readonly until: string } | { readonly over: true } | null;
  },
): Answer<
  { readonly wait: C.WaitShown },
  ActRefused | C.WaitUnknown | C.WaitEnded | C.DayMalformed | C.TextMalformed
> =>
  act(state, ctx, args.question, (tx, question) => {
    const row = waitRow(state, question.id, args.wait);
    if (row === null) return refuse("wait_unknown");
    if (Number(row.ended) === 1) return refuse("wait_ended");
    const note = lineOrNull(args.note, TEXT_MAX.reason);
    if (note === undefined) return refuse("text_malformed");
    const { then } = args;
    const until = then !== null && "until" in then ? then.until : null;
    if (until !== null && !isDayAhead(state, until)) return refuse("day_malformed");
    const isOver = then !== null && until === null;
    const by = until ?? String(row.by_day);
    const isDue = by <= dayNow(state);
    runIn(
      tx,
      sql`UPDATE ${WAIT} SET looked_by = ${ctx.caller}, looked_at = ${state.instant()}, looked_note = ${note}, by_day = ${by}, answered = ${until === null && isDue ? 1 : 0}, ended = ${isOver ? 1 : 0} WHERE wait = ${args.wait}`,
    );
    if (isOver) runIn(tx, sql`DELETE FROM ${REMINDER} WHERE wait = ${args.wait}`);
    keepAct(state, tx, ctx, question.id, { did: "wait_answered", wait: args.wait as C.WaitId, reason: note });
    return accept({ wait: waitShown(state, ctx, waitRow(state, question.id, args.wait) as Row) });
  });

export async function remindRun(
  state: InquiryState,
  ctx: CallContext,
  args: { readonly question: string; readonly wait: string; readonly on: string | null },
): Answer<
  { readonly on: string | null },
  "not_a_session" | C.QuestionUnknown | C.WaitUnknown | C.WaitEnded | C.DayMalformed
> {
  if (!isSession(ctx)) return refuse("not_a_session");
  return state.transact(ctx, (tx) => {
    const question = questionOf(state, ctx, args.question);
    if (question === null) return refuse("question_unknown");
    const row = waitRow(state, question.id, args.wait);
    if (row === null) return refuse("wait_unknown");
    if (Number(row.ended) === 1) return refuse("wait_ended");
    const { on, wait } = args;
    if (on !== null && !isDayAhead(state, on)) return refuse("day_malformed");
    runIn(tx, sql`DELETE FROM ${REMINDER} WHERE wait = ${wait} AND member = ${ctx.caller}`);
    if (on !== null)
      runIn(
        tx,
        sql`INSERT INTO ${REMINDER} (question, wait, member, on_day, at) VALUES (${question.id}, ${wait}, ${ctx.caller}, ${on}, ${state.instant()})`,
      );
    return accept({ on });
  });
}
