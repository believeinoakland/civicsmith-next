// Which questions each member follows: by their own choice, or by having joined a project that draws on one. Nobody is
// told who follows, so it is asked for one reader at a time.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { projectsDrawing, type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { STEPS_PAGE_MAX } from "./limits.ts";
import { type Answer, accept, refuse } from "./outcome.ts";
import { batches, pageOf } from "./pages.ts";
import { Eyes } from "./sight.ts";
import { isSession, runIn, StepsState } from "./state.ts";
import { FOLLOW } from "./tables.ts";
import { bit, limitOf } from "./values.ts";

/** What the caller chose of a question, `null` where they chose nothing. */
export function chosen(state: StepsState, ctx: CallContext, question: string): boolean | null {
  const row = state.row(sql`SELECT follow FROM ${FOLLOW} WHERE member = ${ctx.caller} AND question = ${question}`);
  return row === null ? null : bit(row.follow);
}

/** Whether the caller, whose own session it is, follows a question they may see. */
// canon:n6g1rj — A find goes once to each joined member of every project drawing on the question, in the queue and never by email
// canon:0ffgc0 — Each member may stop following a question, or start following one
export const follows = (state: StepsState, ctx: CallContext, question: Id<string>): boolean =>
  chosen(state, ctx, question) ??
  projectsDrawing(state.given.inquiries, question).some(({ project }) => state.given.joined(project, ctx.caller));

export const toldOfFinds = (steps: C.Steps, ctx: CallContext, question: Id<string>): boolean => {
  const state = StepsState.of(steps);
  return isSession(ctx) && new Eyes(state, ctx).thing(question) && follows(state, ctx, question);
};

export async function followRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly question: string; readonly follow: boolean | null },
): Answer<{ readonly follows: boolean }, "not_a_session" | "question_unknown"> {
  if (!isSession(ctx)) return refuse("not_a_session");
  return state.transact(ctx, (tx) => {
    const read = questionOf(state.given.inquiries, ctx, args.question);
    if (!read.ok) return refuse("question_unknown");
    const { id } = read.value;
    if (args.follow === null) runIn(tx, sql`DELETE FROM ${FOLLOW} WHERE member = ${ctx.caller} AND question = ${id}`);
    else
      runIn(
        tx,
        sql`INSERT INTO ${FOLLOW} (member, question, follow) VALUES (${ctx.caller}, ${id}, ${args.follow ? 1 : 0}) ON CONFLICT (member, question) DO UPDATE SET follow = excluded.follow`,
      );
    return accept({ follows: follows(state, ctx, id) });
  });
}

export async function choicesRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly after: string | null; readonly limit: number },
): Answer<
  C.StepsPage<{ readonly question: QuestionId; readonly follow: boolean }>,
  "not_a_session" | C.PositionMalformed
> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const me = ctx.caller;
  const from =
    args.after === null
      ? null
      : state.row(sql`SELECT n FROM ${FOLLOW} WHERE member = ${me} AND question = ${args.after}`);
  if (args.after !== null && from === null) return refuse("position_malformed");
  const eyes = new Eyes(state, ctx);
  const rows = batches(Number(from?.n ?? 0), (after) =>
    state.rows(sql`SELECT * FROM ${FOLLOW} WHERE member = ${me} AND n > ${after} ORDER BY n LIMIT 200`),
  );
  const page = await pageOf(
    rows,
    limitOf(args.limit, STEPS_PAGE_MAX),
    (row) => row.question,
    (row) => {
      const question = String(row.question) as QuestionId;
      return eyes.thing(question) ? { question, follow: bit(row.follow) } : null;
    },
  );
  return accept(page);
}
