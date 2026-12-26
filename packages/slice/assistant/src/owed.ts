// What is still to be told to others of a run that moved: written in the transaction of the move, and told once that is
// committed, in turn and each again until it was answered, by whoever moved the run and else by the consumer
// `assistant-runs`. So a stop at any instant leaves nothing untold.
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
import { closeRun } from "@civicsmith/kernel-credentials";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { admitPackageCaller, call, type ForeignCode } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { parseActor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { UseHoldId } from "@civicsmith/slice-ai-use";
import { endRunLooks } from "@civicsmith/slice-looks";
import { showMembers } from "@civicsmith/slice-run-web";
import { runLeft } from "@civicsmith/slice-steps";
import { move } from "./moves.ts";
import { type Run, runAt } from "./runs.ts";
import { runIn, type State } from "./state.ts";
import { LOGIN, OWED, PROPOSAL, WORK } from "./tables.ts";
import { accept, asText, must, orNothing } from "./values.ts";
import { typedIn, wordsOf } from "./words.ts";

/** What may be owed, in the order it is told where a run ends. */
export type Owed = "members" | "stretch" | "room" | "proposals" | "close" | "sign_ins" | "looks" | "step";

export function owe(
  tx: Transaction,
  run: Pick<Run, "n" | "project">,
  at: Instant,
  what: Owed,
  of: string | null,
): void {
  if (what === "room" && of === null) return;
  runIn(
    tx,
    sql`INSERT INTO ${OWED} (n, project, what, of, at) VALUES (${run.n}, ${run.project}, ${what}, ${of}, ${at})`,
  );
}

/** Tells one thing, and answers whether it was taken. Each may be told again, and is then done once. */
type Tell = (state: State, run: Run, of: string | null) => Promise<boolean>;
const TELL: { readonly [W in Owed]: Tell } = {
  // The addresses in what its member asked or typed are shown to the run before its AI is asked anything.
  async members(state, run) {
    const words = wordsOf(state, run, run.openedBy === "standing" ? 0 : (run.work?.answer ?? 1), "asked");
    if (run.run !== null && words !== null)
      for (const typed of typedIn(words.asked)) showMembers(state.given.web, run.run, typed);
    return true;
  },
  // One that works again has a later stretch, which ended this one.
  async stretch(state, run) {
    if (run.run === null || run.work?.state === "working") return true;
    state.given.bearers.end(run.run);
    const dropped = await state.given.agent.drop(run.run);
    return dropped.ok || dropped.code === "worker_absent";
  },
  async room(state, _run, of) {
    state.given.accounts.end(of as UseHoldId);
    return true;
  },
  // One not found by now is told as sent and not known to be held.
  async proposals(state, run) {
    state.transact(null, (tx) => {
      runIn(tx, sql`UPDATE ${PROPOSAL} SET state = 'not_known' WHERE n = ${run.n} AND state = 'sending'`);
      return accept(true);
    });
    return true;
  },
  // A run is closed under its own credential. Where that is over nobody can close it, and it can do nothing.
  async close(state, run) {
    if (run.run === null) return true;
    const issued = state.given.bearers.issue(run.run);
    if (!issued.ok) return true;
    const ctx = await admitPackageCaller(state.given.ops, issued.value.bearer);
    const closed = ctx.ok ? await call(state.given.ops, ctx.value, closeRun, { run: run.run }) : ctx;
    state.given.bearers.end(run.run);
    return closed.ok || closed.code === "run_closed";
  },
  async sign_ins(state, run) {
    state.transact(null, (tx) => {
      runIn(tx, sql`DELETE FROM ${LOGIN} WHERE n = ${run.n}`);
      return accept(true);
    });
    return true;
  },
  // canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
  async looks(state, run) {
    if (run.run === null || run.end === null || run.credential === null) return true;
    const { at, end } = run.end;
    const by = {
      by: must(parseActor(run.credential), "a credential as an actor"),
      class: "assistant",
      run: run.run as string as Id<string>,
    } as const;
    const bound =
      end.why === "bound" && end.bound !== null
        ? { bound: end.bound as string as ForeignCode, limit: run.allowed[end.bound] }
        : null;
    must(endRunLooks(state.given.looks, by.run, by, at, bound), "the end of a run's looks");
    return true;
  },
  async step(state, run) {
    if (run.run === null || run.end === null) return true;
    const { end } = run.end;
    const stopped = end.why === "refused" ? end.code : end.why === "bound" ? (end.bound ?? end.why) : end.why;
    runLeft(
      state.given.steps,
      run.run,
      end.why === "finished" || end.why === "nothing_new" ? { ended: true } : { stopped: stopped as ForeignCode },
    );
    return true;
  },
};

/** Has the rest of a move done, once it is committed: what is owed of the run is told, and a stretch that began is given
 *  to the worker. What isn't answered now is left for the consumer. Never called in an open transaction. */
export async function carryOn(state: State, n: number): Promise<void> {
  for (const row of state.rows(sql`SELECT id, what, of FROM ${OWED} WHERE n = ${n} ORDER BY id`)) {
    const run = runAt(state, n);
    if (run === null) return;
    const told = await TELL[asText(row.what) as Owed](state, run, orNothing(row.of, asText));
    state.transact(null, (tx) => {
      if (told) runIn(tx, sql`DELETE FROM ${OWED} WHERE id = ${Number(row.id)}`);
      else runIn(tx, sql`UPDATE ${OWED} SET tried = ${state.instant()} WHERE id = ${Number(row.id)}`);
      return accept(true);
    });
    if (!told) return;
  }
  await takeUp(state, n);
}
/** The runs of which something is owed, the longest untold first, with when each was last tried. */
export const owing = (
  state: State,
  limit: number,
): readonly { readonly n: number; readonly at: Instant; readonly tried: Instant | null }[] =>
  state
    .rows(
      sql`SELECT n, min(at) AS at, max(tried) AS tried FROM ${OWED} GROUP BY n ORDER BY max(tried), min(id) LIMIT ${limit}`,
    )
    .map((row) => ({
      n: Number(row.n),
      at: asText(row.at) as Instant,
      tried: orNothing(row.tried, asText) as Instant | null,
    }));

/** Has the rest done of what a member's act or this package's own work moved, and the alarm set for what now waits. */
export async function settle(state: State, n: number): Promise<void> {
  await carryOn(state, n);
  await arm(state.given.scheduler);
}

/** Gives the worker a stretch that began and that it doesn't have yet, with a bearer of the run's own credential. A
 *  worker that can't be reached is asked again by the consumer, as one that is silent is. */
// canon:fxhvg0 — A run is resumed only under the credential that opened it
// canon:s185ka — Without the assistant's worker, the assistant says the capability is unavailable
async function takeUp(state: State, n: number): Promise<void> {
  const run = runAt(state, n);
  const stretch = run?.work?.stretch ?? null;
  if (run === null || run.run === null || run.work?.state !== "working" || stretch === null || run.work.takenUp) return;
  const ends = (end: Parameters<typeof move>[3]) => state.transact(null, (tx) => move(state, tx, n, end));
  const issued = state.given.bearers.issue(run.run);
  if (!issued.ok) {
    if (ends({ event: "ended", end: { why: "credential_ended" } }).ok) await carryOn(state, n);
    return;
  }
  const { bearer, ends: hour } = issued.value;
  const mark = (column: "bearer" | "taken") =>
    state.transact(null, (tx) => {
      if (column === "bearer")
        runIn(tx, sql`UPDATE ${WORK} SET bearer_ends = ${hour} WHERE n = ${n} AND stretch = ${stretch}`);
      else runIn(tx, sql`UPDATE ${WORK} SET taken_up = 1 WHERE n = ${n} AND stretch = ${stretch}`);
      return accept(true);
    });
  mark("bearer");
  const taken = await state.given.agent.takeUp({ run: run.run, segment: stretch, bearer });
  if (taken.ok) mark("taken");
  else if (taken.code === "worker_absent") {
    const refused = { why: "refused", code: "assistant_unavailable" as string as ForeignCode } as const;
    if (ends({ event: "ended", end: refused }).ok) await carryOn(state, n);
  }
}
