// What a member does with an answer once they have it: their device takes it, and it goes from here; and they may say
// whether it was right, of which the verdict alone is kept.
import type { AiPart, Figure } from "@civicsmith/found-ai-gate";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { AiId } from "@civicsmith/slice-ai-catalog";
import { forgetRunWeb } from "@civicsmith/slice-run-web";
import type * as C from "../contract.ts";
import { act, look } from "./declare.ts";
import { parseJudged, parseMarked, parsePart, WRONG_BECAUSE } from "./parsing.ts";
import { type Answer, answerOf, inSession, markOf, overSeen, ownRun, type Run, runAt } from "./runs.ts";
import { runIn, type State } from "./state.ts";
import { ANSWER, OWED, PROPOSAL, UNWATCHED, VERDICT, WORDS } from "./tables.ts";
import { accept, asText, must, orNothing, refuse } from "./values.ts";

/** Deletes the words of an answer that nobody needs here any more, the web's in the same transaction. What is still to
 *  be told of the run keeps its words until it is: a look that the log has not taken, and a proposal that is still
 *  looked for. They go by `dropLeft`. */
// canon:7z23py — Transcripts are internal notes, never in the record
export function letGo(state: State, tx: Transaction, run: Run, answer: number, why: "taken" | "forgotten") {
  const now = state.instant();
  runIn(
    tx,
    sql`DELETE FROM ${WORDS} WHERE n = ${run.n} AND answer = ${answer} AND kind != 'look' AND NOT (kind = 'sent' AND id IN (SELECT id FROM ${PROPOSAL} WHERE n = ${run.n} AND state = 'sending'))`,
  );
  runIn(
    tx,
    why === "taken"
      ? sql`UPDATE ${ANSWER} SET taken = coalesce(taken, ${now}) WHERE n = ${run.n} AND answer = ${answer}`
      : sql`UPDATE ${ANSWER} SET forgotten = coalesce(forgotten, ${now}) WHERE n = ${run.n} AND answer = ${answer}`,
  );
  if (run.run !== null) must(forgetRunWeb(state.given.web, tx, { run: run.run, answer }, null), "the web of an answer");
}
/** The answers that went and of which words were left for what was still to be told, once nothing is. */
export const leftOver = (state: State): readonly { readonly n: number; readonly answer: number }[] =>
  state
    .rows(
      sql`SELECT DISTINCT w.n, w.answer FROM ${WORDS} w JOIN ${ANSWER} a ON a.n = w.n AND a.answer = w.answer WHERE (a.taken IS NOT NULL OR a.forgotten IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM ${OWED} o WHERE o.n = w.n)`,
    )
    .map((row) => ({ n: Number(row.n), answer: Number(row.answer) }));

/** The answer a mark is of, which is given once the answer is over and never before. */
const marked = (state: State, run: Run, mark: string): Answer | null => {
  const answer = answerOf(state, run, mark);
  return answer === null || answer.over === null ? null : answer;
};

export const answerTaken: typeof C.answerTaken = act("answer_taken", parseMarked, {
  rung: null,
  ground: "machinery",
  neverUndone: false,
});
export async function takes(
  state: State,
  ctx: CallContext,
  { run: asked, mark }: { readonly run: string; readonly mark: string },
) {
  const own = ownRun(state, ctx, asked);
  if (!own.ok) return own;
  const run = own.value;
  const answer = marked(state, run, mark);
  if (answer === null || run.run === null) return refuse("mark_unknown");
  if (answer.taken === null && answer.forgotten === null)
    state.transact(ctx, (tx) => {
      letGo(state, tx, run, answer.answer, "taken");
      // Whoever has the answer knows that the run ended.
      runIn(tx, sql`DELETE FROM ${UNWATCHED} WHERE n = ${run.n}`);
      return accept(true);
    });
  return accept({ run: run.run });
}

export const judgeAnswer: typeof C.judgeAnswer = act("judge_answer", parseJudged, {
  rung: "reversible",
  neverUndone: false,
});
// canon:vm8xj2 — Once the assistant answers what a charge or a rule means, its accuracy is measured over time and each wrong answer traced to its cause
export async function judges(
  state: State,
  ctx: CallContext,
  { run: asked, mark, right, because }: { readonly run: string; readonly mark: string } & C.AnswerVerdict,
): Promise<Outcome<C.AnswerJudged, "not_a_session" | "run_absent" | C.AnswerMarkUnknown | C.AnswerAbsent>> {
  const own = ownRun(state, ctx, asked);
  if (!own.ok) return own;
  const run = own.value;
  const answer = marked(state, run, mark);
  if (answer === null || run.run === null) return refuse("mark_unknown");
  const { ai, instructions, part } = answer;
  if (answer.gave !== "answer" || ai === null || instructions === null) return refuse("answer_absent");
  const at = state.instant();
  state.transact(ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${VERDICT} (mark, n, project, part, ai, instructions, by_actor, at, because) VALUES (${mark}, ${run.n}, ${run.project}, ${part}, ${ai}, ${instructions}, ${ctx.caller}, ${at}, ${because}) ON CONFLICT (mark) DO UPDATE SET by_actor = excluded.by_actor, at = excluded.at, because = excluded.because`,
    );
    return accept(true);
  });
  return accept({
    run: run.run,
    answer: markOf(state, run, answer.answer),
    part,
    ai: ai as AiId,
    instructions,
    by: ctx.caller as Actor,
    at,
    ...(right ? { right, because } : { right, because }),
  });
}

/** The half-width at 95% confidence, in standard deviations. */
const Z = 1.959963984540054;
/** A share with its counts and Wilson's interval, as every figure of an AI's is given. */
function figureOf(met: number, of: number): Figure {
  const share = met / of;
  const spread = 1 + (Z * Z) / of;
  const middle = (share + (Z * Z) / (2 * of)) / spread;
  const half = (Z * Math.sqrt((share * (1 - share)) / of + (Z * Z) / (4 * of * of))) / spread;
  return {
    met,
    of,
    low: met === 0 ? 0 : Math.max(0, middle - half),
    high: met === of ? 1 : Math.min(1, middle + half),
  };
}

export const answersJudged: typeof C.answersJudged = look("answers_judged", parsePart);
// canon:m3nb22 — A count is a disclosure
export async function tellsJudged(state: State, ctx: CallContext, { part }: { readonly part: AiPart }) {
  if (!inSession(ctx)) return refuse("not_a_session");
  const seen = new Map<string, boolean>();
  const sees = (n: number): boolean => {
    const run = runAt(state, n);
    if (run === null) return false;
    const over = JSON.stringify(run.over);
    const known = seen.get(over) ?? overSeen(state, ctx, run.over) !== null;
    seen.set(over, known);
    return known;
  };
  type Tally = { right: number; readonly wrong: { [B in C.WrongBecause]: number } };
  const by = new Map<string, Tally>();
  for (const row of state.rows(
    sql`SELECT n, substr(at, 1, 7) AS month, ai, instructions, because FROM ${VERDICT} WHERE part = ${part} ORDER BY month, ai, instructions`,
  )) {
    if (!sees(Number(row.n))) continue;
    const key = JSON.stringify([row.month, row.ai, row.instructions]);
    const tally = by.get(key) ?? {
      right: 0,
      wrong: Object.fromEntries(WRONG_BECAUSE.map((because) => [because, 0])) as Tally["wrong"],
    };
    by.set(key, tally);
    const because = orNothing(row.because, asText) as C.WrongBecause | null;
    if (because === null) tally.right += 1;
    else tally.wrong[because] += 1;
  }
  return accept(
    [...by].map(([key, { right, wrong }]) => {
      const [month, ai, instructions] = JSON.parse(key) as [string, AiId, string];
      const of = Object.values(wrong).reduce((sum, one) => sum + one, right);
      return { month, ai, instructions, right: figureOf(right, of), wrong };
    }),
  );
}
