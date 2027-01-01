// How a run stands: the one table by which it moves, as the contract's head has it (rule: how a run stands), and `move`,
// the one function over it, which alone writes a run's state and its end, in one transaction with all that is written of
// the move. What others are to be told of it is written there too, and told afterward (`owed.ts`).
import { nextStep, type StepName } from "@civicsmith/fleet-agent";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as States from "@civicsmith/slice-run-states";
import { beginRunWeb, endRunWeb } from "@civicsmith/slice-run-web";
import type * as C from "../contract.ts";
import { wayOf } from "./jobs.ts";
import { owe } from "./owed.ts";
import { answersOf, attended, kindOf, type Run, runAt, type WaitKept, type Work } from "./runs.ts";
import { spend } from "./spent.ts";
import { runIn, type State } from "./state.ts";
import { ANSWER, NEWS, RUN, UNWATCHED, WORK } from "./tables.ts";
import { accept, must, refuse, written } from "./values.ts";
import { dropWords } from "./words.ts";

/** What happens to a run. `over` is the end of the work it is at, which for one that reads for a standing question is
 *  that of a reading; `ended` is the run's own, whatever it was at. */
export type RunEvent =
  | { readonly event: "opened" | "handed_over" | "allowed" | "cut_short" }
  | { readonly event: "step_done"; readonly did: StepName; readonly next: Next }
  | { readonly event: "renewed" | "hour_over" | "begun_again" | "silent" | "resumed" }
  | { readonly event: "waits"; readonly wait: WaitKept }
  | { readonly event: "news"; readonly news: string }
  | { readonly event: "over" | "ended"; readonly end: States.RunEnd };
type Next = { readonly step: States.RunStepName; readonly pass: number };
type From = Work["state"];

/** One row of the table. `stretch`: one begins, the live one ends or goes on, or there is none. `step`: the first of the
 *  table, the next that was worked out, the same begun again under another id, or the same as it was given out.
 *  `silences`: how many running that leaves. */
type Move = {
  readonly from: From;
  readonly event: RunEvent["event"];
  readonly to: From | "ended";
  readonly stretch: "begins" | "goes_on" | "none";
  readonly step: "first" | "next" | "again" | "same";
  readonly silences: "none" | "kept" | "one_more";
};
const row = (
  from: From,
  event: RunEvent["event"],
  to: Move["to"],
  more: Partial<Pick<Move, "stretch" | "step" | "silences">> = {},
): Move => ({ from, event, to, stretch: "none", step: "same", silences: "none", ...more });
/** Every move there is: a run in a state to which no row gives the event stays as it is, and the event is refused. What
 *  begins a run has no row, since there is no run yet (`begin.ts`). */
export const MOVES: readonly Move[] = Object.freeze([
  row("opening", "opened", "working", { stretch: "begins", step: "first" }),
  row("opening", "handed_over", "waiting", { step: "first" }),
  row("opening", "allowed", "between"),
  row("opening", "cut_short", "ended"),
  row("working", "step_done", "working", { stretch: "goes_on", step: "next" }),
  row("working", "renewed", "working", { stretch: "begins", silences: "kept" }),
  row("working", "hour_over", "working", { stretch: "begins", step: "again", silences: "kept" }),
  row("working", "begun_again", "working", { stretch: "begins", step: "again", silences: "kept" }),
  row("working", "silent", "working", { stretch: "begins", step: "again", silences: "one_more" }),
  row("working", "waits", "waiting"),
  row("waiting", "resumed", "working", { stretch: "begins", step: "again" }),
  row("between", "news", "working", { stretch: "begins", step: "first" }),
  row("working", "over", "ended"),
  row("waiting", "over", "ended"),
  row("working", "ended", "ended"),
  row("waiting", "ended", "ended"),
  row("between", "ended", "ended"),
]);
/** How many silences running a run outlives. */
export const SILENCES = 3;

/** The run is not in a state that the event moves on: something else moved it first. */
export type NotSo = "not_so";

/** Moves a run, read again here, so that of two events that meet the second finds how the first left it. It writes the
 *  state, the end, the minutes, the pass begun, what the web had of it and what is still to be told, and nothing else;
 *  whoever calls it writes in the same transaction whatever else the event brings, and once that is committed has the
 *  rest carried on (`carryOn`). */
export function move(state: State, tx: Transaction, n: number, did: RunEvent): Outcome<Run, NotSo> {
  const run = runAt(state, n);
  const work = run?.work ?? null;
  const at = MOVES.find(({ from, event }) => from === work?.state && event === did.event);
  if (run === null || work === null || at === undefined || run.end !== null) return refuse("not_so");
  const now = state.instant();
  if (at.silences === "one_more" && work.silences >= SILENCES)
    return move(state, tx, n, { event: "over", end: { why: "no_sign_of_life" } });

  // The live stretch's minutes are counted as it ends, and by nobody after.
  if (work.begun !== null && at.stretch !== "goes_on") {
    spend(tx, run, work.answer, "minutes", state.now() - Date.parse(work.begun));
    // The next stretch ends this one by itself: its bearer as another is issued, and the worker's part as it is taken up.
    if (at.stretch === "none") owe(tx, run, now, "stretch", null);
    owe(tx, run, now, "room", work.hold);
  }
  if (at.to === "ended") {
    if (did.event === "over" && run.openedBy === "standing") readingOver(state, tx, run, work, did.end, now);
    else ended(state, tx, run, work, did.event === "cut_short" ? { why: "credential_ended" } : endGiven(did), now);
    // One cut short was started by nobody: its quote may be given again.
    if (did.event === "cut_short") runIn(tx, sql`UPDATE ${RUN} SET cut_short = 1, shown = NULL WHERE n = ${n}`);
    runIn(tx, sql`UPDATE ${RUN} SET moved = ${now} WHERE n = ${n}`);
    return accept(must(found(state, n), "a run that moved"));
  }

  const begins = at.stretch === "begins";
  const answer = did.event === "news" ? work.answer + 1 : work.answer;
  if (did.event === "news") beginAnswer(state, tx, run, answer, did.news, now);
  // From here its addresses are judged; a run that reads for a standing question has a web for each reading.
  if (did.event === "opened" || did.event === "handed_over" || did.event === "news") {
    beginRunWeb(state.given.web, tx, {
      run: must(run.run === null ? refuse("unopened") : accept(run.run), "a run that begins"),
      answer,
      member: run.member,
      over: run.project,
    });
    owe(tx, run, now, "members", null);
  }
  const step = at.step === "first" ? first(run) : did.event === "step_done" ? did.next : null;
  if (step !== null && (at.step === "first" || step.pass > work.pass)) spend(tx, run, answer, "passes", 1);
  const stepId = at.step === "same" ? work.step : at.to === "between" ? null : state.drawn();
  runIn(
    tx,
    sql`UPDATE ${WORK} SET state = ${at.to}, since = ${at.to === work.state ? work.since : now}, answer = ${answer}, stretch = ${begins ? state.drawn() : at.stretch === "goes_on" ? work.stretch : null}, begun = ${begins ? now : at.stretch === "goes_on" ? work.begun : null}, bearer_ends = ${at.stretch === "goes_on" ? work.bearerEnds : null}, taken_up = ${at.stretch === "goes_on" && work.takenUp ? 1 : 0}, step = ${stepId}, step_name = ${step?.step ?? work.stepName}, pass = ${step?.pass ?? work.pass}, did = ${did.event === "step_done" ? did.did : at.step === "first" ? null : work.did}, done = ${did.event === "step_done" ? work.step : begins ? null : work.done}, silences = ${at.silences === "none" ? 0 : at.silences === "kept" ? work.silences : work.silences + 1}, heard = ${now}, wait = ${did.event === "handed_over" ? written({ for: "estimate" }) : did.event === "waits" ? written(did.wait) : null}, hold = ${at.stretch === "goes_on" ? work.hold : null}, attended = ${did.event === "opened" ? now : work.attended}, moves_at = NULL, moves_to = NULL, moves_payer = NULL, chosen_again = 0, reads = ${at.step === "again" || at.step === "same" ? work.reads : null} WHERE n = ${n}`,
  );
  runIn(tx, sql`UPDATE ${RUN} SET moved = ${now} WHERE n = ${n}`);
  return accept(must(found(state, n), "a run that moved"));
}

const found = (state: State, n: number) => {
  const run = runAt(state, n);
  return run === null ? refuse("absent") : accept(run);
};
const endGiven = (did: RunEvent): States.RunEnd =>
  must("end" in did ? accept(did.end) : refuse("no_end"), "an event that ends a run");
/** The first step of a run's table, which every part has. */
const first = (run: Run): Next => {
  const next = nextStep(run.part, { did: null, pass: 1 }, null, wayOf(run));
  if ("end" in next || next.step === "transcribe")
    throw new TypeError(`assistant: the part ${run.part} walks no table`);
  return { step: next.step, pass: next.pass };
};

/** Writes the row of an answer that a run begins to work toward, under an act of its own for what it costs. */
export function beginAnswer(
  state: State,
  tx: Transaction,
  run: Run,
  answer: number,
  news: string | null,
  now: Instant,
  act: string = state.drawn(),
) {
  runIn(
    tx,
    sql`INSERT INTO ${ANSWER} (n, answer, project, act, news, part, began) VALUES (${run.n}, ${answer}, ${run.project}, ${act}, ${news}, ${run.part}, ${now})`,
  );
}
const answerOver = (tx: Transaction, run: Run, answer: number, end: States.RunEnd, now: Instant) =>
  void runIn(
    tx,
    sql`UPDATE ${ANSWER} SET over_at = ${now}, came = ${written(end)} WHERE n = ${run.n} AND answer = ${answer} AND over_at IS NULL`,
  );
/** Why a run may not go on, by the codes in which `NewsNotRead` has it. */
const NOT_READ_BY: { readonly [code: string]: C.NewsNotRead } = {
  not_joined_participant: "not_joined",
  material_kept_away: "project_kept_away",
  subject_absent: "reading_ended",
};
/** Why news is read by nobody, where its run was refused by a code. */
export const notReadBy = (code: ForeignCode): C.NewsNotRead =>
  Object.hasOwn(NOT_READ_BY, code) ? (NOT_READ_BY[code] as C.NewsNotRead) : (code as string as C.NewsNotRead);
/** Tells of the news a reading was for: read, once it brought anything (`Answer.gave`), else why not. */
function newsOver(state: State, tx: Transaction, run: Run, work: Work, end: States.RunEnd) {
  const reading = answersOf(state, run).find(({ answer }) => answer === work.answer);
  if (reading === undefined || reading.news === null) return;
  const why: C.NewsNotRead | null =
    reading.gave !== null
      ? null
      : end.why === "refused"
        ? notReadBy(end.code)
        : end.why === "stopped"
          ? "reading_off"
          : end.why === "credential_ended"
            ? "credential_ended"
            : "reading_ended";
  runIn(
    tx,
    sql`UPDATE ${NEWS} SET state = ${why === null ? "read" : "not_read"}, run = ${run.run}, why = ${why}, told = 0 WHERE news = ${reading.news} AND state = 'reading'`,
  );
}

/** The end of a reading, however it came: the run stays open for the next. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
function readingOver(state: State, tx: Transaction, run: Run, work: Work, end: States.RunEnd, now: Instant) {
  answerOver(tx, run, work.answer, end, now);
  newsOver(state, tx, run, work, end);
  endRunWeb(state.given.web, tx, must(run.run === null ? refuse("unopened") : accept(run.run), "a reading's run"));
  owe(tx, run, now, "proposals", null);
  runIn(
    tx,
    sql`UPDATE ${WORK} SET state = 'between', since = ${now}, stretch = NULL, begun = NULL, bearer_ends = NULL, taken_up = 0, step = NULL, step_name = NULL, pass = 1, did = NULL, done = NULL, silences = 0, wait = NULL, hold = NULL, moves_at = NULL, moves_to = NULL, moves_payer = NULL, chosen_again = 0, reads = NULL WHERE n = ${run.n}`,
  );
}

/** The end of a run, whatever it was at, from which nothing leads. */
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
function ended(state: State, tx: Transaction, run: Run, work: Work, end: States.RunEnd, now: Instant) {
  const bound = end.why === "bound" ? end : null;
  const [last] = state.rows(sql`SELECT max(finished) AS last FROM ${RUN}`);
  const nth = Number(last?.last ?? 0) + 1;
  runIn(
    tx,
    sql`UPDATE ${RUN} SET ended_at = ${now}, why = ${end.why}, bound = ${bound?.bound ?? null}, at_step = ${bound?.at ?? null}, code = ${end.why === "refused" ? end.code : null}, finished = ${run.run === null ? null : nth} WHERE n = ${run.n}`,
  );
  answerOver(tx, run, work.answer, end, now);
  if (run.openedBy === "standing") {
    newsOver(state, tx, run, work, end);
    // canon:7z23py — Transcripts are internal notes, never in the record
    dropWords(tx, run, 0);
  }
  runIn(tx, sql`DELETE FROM ${WORK} WHERE n = ${run.n}`);
  // One that its credential never opened has nobody to be told of it.
  if (run.run === null) return;
  endRunWeb(state.given.web, tx, run.run);
  if (run.member !== null && work.state !== "opening" && end.why !== "stopped" && !attended(state, run))
    runIn(
      tx,
      sql`INSERT INTO ${UNWATCHED} (n, project, member, at) VALUES (${run.n}, ${run.project}, ${run.member}, ${now})`,
    );
  for (const what of ["proposals", "close", "sign_ins", "looks"] as const) owe(tx, run, now, what, null);
  if (run.step !== null) owe(tx, run, now, "step", null);
  // One that its member alone sees is no work made under a lens for others.
  if (kindOf(run).shared && run.over.kind !== "record") owe(tx, run, now, "lens", null);
}
