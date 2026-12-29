// What of a run is read: the run itself, the runs there are, where one looked, and how the caller's own goes with what it
// came to. Each asks who the call is to the run before anything else, and judges what it may see anew each time.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, Op } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type LooksPage, looksUnder } from "@civicsmith/slice-looks";
import { searchesOf } from "@civicsmith/slice-run-web";
import type { StandingNewsId } from "@civicsmith/slice-standing";
import type * as C from "../contract.ts";
import { look } from "./declare.ts";
import { parseLog, parseRun, parseRuns } from "./parsing.ts";
import { counted } from "./read.ts";
import { type Answer, answersOf, inSession, markOf, ownRun, type Run, runAt, runFor, seenAs } from "./runs.ts";
import { shownRun, stateOf } from "./shown.ts";
import { orderAfter, positionAt, type State } from "./state.ts";
import { RUN, WORK } from "./tables.ts";
import { accept, limitOf, must, refuse } from "./values.ts";
import { toldTo } from "./without.ts";
import { wordsOf } from "./words.ts";

export const readRun: typeof C.readRun = look("read_run", parseRun);
export async function readsRun(state: State, ctx: CallContext, args: { readonly run: string }) {
  if (!inSession(ctx)) return refuse("not_a_session");
  const seen = runFor(state, ctx, args.run);
  return seen === null ? refuse("run_absent") : accept(await shownRun(state, ctx, seen));
}

export const runLog: typeof C.runLog = look("run_log", parseLog);
export async function readsLog(
  state: State,
  ctx: CallContext,
  { run: asked, after, limit }: { readonly run: string; readonly after: string | null; readonly limit: number },
) {
  if (!inSession(ctx)) return refuse("not_a_session");
  const run = runFor(state, ctx, asked)?.run ?? null;
  if (run === null || run.run === null) return refuse("run_absent");
  const page = looksUnder(state.given.looks, ctx, { kind: "run", act: run.run as string as never }, after, limit);
  if (!page.ok || run.end === null) return page;
  // The rows that sum it up say which bound stopped it, with its most, where the run itself is told so and no further.
  // canon:m3nb22 — A count is a disclosure
  const told = stateOf(state, ctx, run, counted(state, ctx, run, answersOf(state, run).at(-1)?.answer ?? 1));
  const isTold = told.state !== "ended" || told.end.why !== "bound" || told.end.bound !== null;
  if (isTold) return page;
  return accept({ ...page.value, items: page.value.items.map((one) => (one.endsRun ? { ...one, bound: null } : one)) });
}

const PAGE_MAX = 50;
const AT_ONCE = 100;
type Listed = {
  readonly over: { readonly kind: string; readonly item: string | null } | null;
  readonly open: boolean;
  readonly after: string | null;
  readonly limit: number;
};
export const runs: typeof C.runs = look("runs", parseRuns);
/** A page is filled past the runs the call may not see, so that neither its length nor its position tells of them. */
// canon:m3nb22 — A count is a disclosure
export async function listsRuns(state: State, ctx: CallContext, { over, open, after, limit: asked }: Listed) {
  if (!inSession(ctx)) return refuse("not_a_session");
  // A position is of the list and the caller it was made for.
  const list = JSON.stringify(["runs", ctx.caller, over, open]);
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const limit = limitOf(asked, PAGE_MAX);
  const batch = (before: number): readonly Row[] => {
    const all = open ? 0 : 1;
    return state.rows(
      over === null
        ? sql`SELECT r.n FROM ${RUN} r LEFT JOIN ${WORK} w ON w.n = r.n WHERE r.member = ${ctx.caller} AND r.run IS NOT NULL AND r.n < ${before} AND (${all} OR w.n IS NOT NULL) ORDER BY r.n DESC LIMIT ${AT_ONCE}`
        : sql`SELECT r.n FROM ${RUN} r LEFT JOIN ${WORK} w ON w.n = r.n WHERE r.over_kind = ${over.kind} AND r.item IS ${over.item} AND r.run IS NOT NULL AND r.n < ${before} AND (${all} OR w.n IS NOT NULL) ORDER BY r.n DESC LIMIT ${AT_ONCE}`,
    );
  };
  const found: { readonly run: Run; readonly as: "member" | "teammate" }[] = [];
  for (let before = from.value; found.length <= limit; ) {
    const rows = batch(before);
    for (const { n } of rows) {
      const run = runAt(state, Number(n));
      const as = run === null ? null : seenAs(state, ctx, run);
      if (run !== null && as !== null) found.push({ run, as });
    }
    if (rows.length < AT_ONCE) break;
    before = Number(rows.at(-1)?.n);
  }
  const page = found.slice(0, limit);
  const items: C.RunShown[] = [];
  for (const seen of page) items.push(await shownRun(state, ctx, seen));
  const last = page.at(-1);
  const next = found.length > limit && last !== undefined ? positionAt(state, list, last.run.n) : null;
  return accept({ items, next } satisfies LooksPage<C.RunShown>);
}

/** Whether what an answer came to waits for its member's device. */
const waits = ({ over, taken, forgotten }: Answer): boolean => over !== null && taken === null && forgotten === null;

export const runProgress: typeof C.runProgress = look("run_progress", parseRun);
type Progress = typeof C.runProgress extends Op<infer _In, infer Out, infer _Code, infer _Kind> ? Out : never;
/** Of a run that reads for a standing question the oldest reading that no device has taken is answered, and with none
 *  the one it is at. */
// canon:gzmswj — A member sees the assistant's progress as it happens, and its answer only after the system's check
export async function progresses(
  state: State,
  ctx: CallContext,
  args: { readonly run: string },
): Promise<Outcome<Progress, "not_a_session" | "run_absent">> {
  const own = ownRun(state, ctx, args.run);
  if (!own.ok) return own;
  const run = own.value;
  const id = must(run.run === null ? refuse("unopened") : accept(run.run), "a run that is shown");
  const answers = answersOf(state, run);
  const last = answers.at(-1);
  const one = answers.find(waits) ?? last;
  const answer = one?.answer ?? 1;
  const seen = counted(state, ctx, run, answer);
  const told = toldTo(state, ctx, run, answer, seen);
  const given = one !== undefined && waits(one);
  // What was written before its member stopped it was not come to, and is not answered.
  const result = given && one.gave !== null ? wordsOf(state, run, answer, "result") : null;
  return accept({
    state: stateOf(state, ctx, run, one === last ? seen : counted(state, ctx, run, last?.answer ?? 1)),
    understood: told.words(wordsOf(state, run, answer, "understood")),
    ...seen.did,
    result: result === null ? null : told.result(result),
    news: given ? (one.news as StandingNewsId | null) : null,
    mark: given ? markOf(state, run, answer) : null,
    searches: searchesOf(state.given.web, { run: id, answer }).map((search) => {
      // The address by which the member may search themselves holds the same words.
      const words = told.words(search.words);
      return { ...search, words, ownBrowser: words === null ? null : search.ownBrowser };
    }),
  });
}
