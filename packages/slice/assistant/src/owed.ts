// What is still to be told to others of a run that moved: written in the transaction of the move, and told once that is
// committed, in turn and each again until it was answered, by whoever moved the run and else by the consumer
// `assistant-runs`. So a stop at any instant leaves nothing untold.
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
import { closeRun } from "@civicsmith/kernel-credentials";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { admitPackageCaller, type CallContext, call, type ForeignCode } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { parseActor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { UseHoldId } from "@civicsmith/slice-ai-use";
import { remakeFinished, workFinished } from "@civicsmith/slice-bias";
import { carryLook, endRunLooks } from "@civicsmith/slice-looks";
import type * as States from "@civicsmith/slice-run-states";
import { showMembers } from "@civicsmith/slice-run-web";
import { recordProduct, recordRunLook, runLeft } from "@civicsmith/slice-steps";
import { givesBack } from "./calls.ts";
import { ASSISTANT_PACKAGE, RUN_KIND } from "./declare.ts";
import { endsAsFound } from "./entering.ts";
import { closesOpenings } from "./openings.ts";
import { countsWhatWasSeen } from "./read.ts";
import { type Run, runAt } from "./runs.ts";
import { looksForSent } from "./sending.ts";
import { runIn, type State } from "./state.ts";
import { LOGIN, OWED, RUN, WORK } from "./tables.ts";
import { accept, asText, must, orNothing, written } from "./values.ts";
import { dropWords, typedIn, wordsOf } from "./words.ts";

/** What may be owed, in the order it is told where a run ends. */
export type Owed =
  | "members"
  | "look"
  | "product"
  | "take_up"
  | "stretch"
  | "room"
  | "proposals"
  | "close"
  | "sign_ins"
  | "looks"
  | "step"
  | "lens";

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
type Tell = (state: State, run: Run, of: string | null, ctx: CallContext | null) => Promise<boolean>;
const credentialOf = (credential: string) => must(parseActor(credential), "a credential as an actor");
const TELL: { readonly [W in Owed]: Tell } = {
  // The addresses in what its member asked or typed are shown to the run before its AI is asked anything.
  async members(state, run) {
    const words = wordsOf(state, run, run.openedBy === "standing" ? 0 : (run.work?.answer ?? 1), "asked");
    if (run.run !== null && words !== null)
      for (const typed of typedIn(words.asked)) showMembers(state.given.web, run.run, typed);
    return true;
  },
  // A look is handed to the log once its use is committed. Whose step it was made for is said in a call of the run's own
  // or of the scheduler's, so it waits for one.
  // canon:d7c9f2 — The observation log records where a search went, and is never a transcript
  async look(state, run, of, ctx) {
    const [answer = "", ...id] = (of ?? "").split(" ");
    const used = id.join(" ");
    const look = wordsOf(state, run, Number(answer), "look", used);
    if (look === null || run.run === null || run.credential === null) return true;
    if (run.step !== null && ctx === null) return false;
    const by = { by: credentialOf(run.credential), class: "assistant", run: run.run as string as Id<string> } as const;
    const message = state.digest("look", run.run, used);
    const logged = must(carryLook(state.given.looks, ASSISTANT_PACKAGE, message, by, look), "a look of a run's");
    if (run.step !== null && ctx !== null && logged.logged === "row")
      recordRunLook(state.given.steps, ctx, run.step, run.run, logged.look);
    state.transact(null, (tx) => accept(dropWords(tx, run, Number(answer), "look", used)));
    return true;
  },
  // What a proposal is held as is the product of the step the run does, said in such a call too.
  // canon:ysgr1e — A member or the system may do a step, and its record says which
  async product(state, run, of, ctx) {
    if (run.run === null || run.step === null || of === null) return true;
    if (ctx === null) return false;
    await recordProduct(state.given.steps, ctx, run.step, { record: of as Id<string> }, run.run);
    return true;
  },
  // A stretch that the worker couldn't be given is given it again, till it has it or the run moved on.
  async take_up(state, run) {
    if (await takesUp(state, run)) await carryOn(state, run.n);
    const work = runAt(state, run.n)?.work ?? null;
    return work?.state !== "working" || work.takenUp;
  },
  // One that works again has a later stretch, which ended this one.
  async stretch(state, run) {
    if (run.run === null || run.work?.state === "working") return true;
    state.given.bearers.end(run.run);
    const dropped = await state.given.agent.drop(run.run);
    return dropped.ok || dropped.code === "worker_absent";
  },
  async room(state, _run, of) {
    givesBack(state, of as UseHoldId);
    return true;
  },
  async proposals(state, run) {
    await looksForSent(state, run);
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
    await closesOpenings(state, run, null);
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
      by: credentialOf(run.credential),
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
    // Whoever reads the step may not see all that such a bound counts, so it is told that a bound stopped the run.
    // canon:m3nb22 — A count is a disclosure
    const stopped =
      end.why === "refused"
        ? end.code
        : end.why === "bound" && end.bound !== null && !countsWhatWasSeen(end.bound)
          ? end.bound
          : end.why;
    runLeft(
      state.given.steps,
      run.run,
      end.why === "finished" || end.why === "nothing_new" ? { ended: true } : { stopped: stopped as ForeignCode },
    );
    return true;
  },
  // What came of one that did another again is asked once it is finished, and `slice/bias` is told of any that did.
  async lens(state, run) {
    if (run.run === null) return true;
    const came = run.remakes === null ? null : remakeFinished(state.given.bias, { kind: RUN_KIND, id: run.run });
    if (came?.ok)
      state.transact(null, (tx) => {
        runIn(tx, sql`UPDATE ${RUN} SET remade = ${written(came.value)} WHERE n = ${run.n}`);
        return accept(true);
      });
    await workFinished(state.given.bias);
    return true;
  },
};

/** Has the rest of a move done, once it is committed: what is owed of the run is told, and a stretch that began is given
 *  to the worker. What isn't answered now is left for the consumer. `ctx` is the run's own call or the scheduler's, where
 *  there is one. The alarm is set for what now waits. Never called in an open transaction. */
export async function carryOn(state: State, n: number, ctx: CallContext | null = null): Promise<void> {
  if (await tellsOwed(state, n, ctx)) {
    const run = runAt(state, n);
    if (run !== null && (await takesUp(state, run))) return carryOn(state, n, ctx);
    const now = runAt(state, n);
    if (now?.work?.state === "working" && !now.work.takenUp)
      state.transact(null, (tx) => {
        owe(tx, now, state.instant(), "take_up", null);
        runIn(tx, sql`UPDATE ${OWED} SET tried = ${state.instant()} WHERE n = ${n} AND what = 'take_up'`);
        return accept(true);
      });
  }
  await arm(state.given.scheduler);
}
async function tellsOwed(state: State, n: number, ctx: CallContext | null): Promise<boolean> {
  for (const row of state.rows(sql`SELECT id, what, of FROM ${OWED} WHERE n = ${n} ORDER BY id`)) {
    const run = runAt(state, n);
    if (run === null) return false;
    const told = await TELL[asText(row.what) as Owed](state, run, orNothing(row.of, asText), ctx);
    state.transact(null, (tx) => {
      if (told) runIn(tx, sql`DELETE FROM ${OWED} WHERE id = ${Number(row.id)}`);
      else runIn(tx, sql`UPDATE ${OWED} SET tried = ${state.instant()} WHERE id = ${Number(row.id)}`);
      return accept(true);
    });
    if (!told) return false;
  }
  return true;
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

/** Gives the worker a stretch that began and that it doesn't have yet, with a bearer of the run's own credential, and
 *  answers whether that ended the run, of which more is then to be told. A worker that can't be reached is asked again. */
// canon:fxhvg0 — A run is resumed only under the credential that opened it
// canon:s185ka — Without the assistant's worker, the assistant says the capability is unavailable
async function takesUp(state: State, given: Run): Promise<boolean> {
  const { n, run, work } = given;
  const stretch = work?.stretch ?? null;
  if (run === null || work?.state !== "working" || stretch === null || work.takenUp) return false;
  const ends = (end: States.RunEnd) => state.transact(null, (tx) => endsAsFound(state, tx, given, end, "ended")).ok;
  const issued = state.given.bearers.issue(run);
  if (!issued.ok) return ends({ why: "credential_ended" });
  const { bearer, ends: hour } = issued.value;
  const mark = (column: "bearer" | "taken") =>
    state.transact(null, (tx) => {
      if (column === "bearer")
        runIn(tx, sql`UPDATE ${WORK} SET bearer_ends = ${hour} WHERE n = ${n} AND stretch = ${stretch}`);
      else runIn(tx, sql`UPDATE ${WORK} SET taken_up = 1 WHERE n = ${n} AND stretch = ${stretch}`);
      return accept(true);
    });
  mark("bearer");
  const taken = await state.given.agent.takeUp({ run, segment: stretch, bearer });
  if (taken.ok) mark("taken");
  else if (taken.code === "worker_absent")
    return ends({ why: "refused", code: "assistant_unavailable" as string as ForeignCode, by: null });
  return false;
}
