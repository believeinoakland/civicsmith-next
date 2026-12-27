// The calls of an AI, one row each, from the leave given for it until it is told of: what each counts to the run's
// bounds, what of it its account is told, and whether one is still under way (rules: what counts to a bound, silence).
import { type Bound, CALL_MINUTES, type CallTold, type CallToldNow, type OwnSearch } from "@civicsmith/fleet-agent";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { AiId } from "@civicsmith/slice-ai-catalog";
import type { CallHeld, CallMade, ProviderTrouble, UseHoldId } from "@civicsmith/slice-ai-use";
import { ownSearches } from "@civicsmith/slice-run-web";
import { type Run, runAt } from "./runs.ts";
import { spend } from "./spent.ts";
import { runIn, type State } from "./state.ts";
import { CALLED } from "./tables.ts";
import { accept, asText, must, orNothing, readBack, written } from "./values.ts";

const MINUTE = 60_000;
/** The worker is silent once it has asked nothing for so long, and no call is under way. */
const SILENT_AFTER = 10 * MINUTE;
/** The longest a call may be under way: itself, the statement before it, and five minutes more. */
const UNDER_WAY = (2 * CALL_MINUTES + 5) * MINUTE;
/** After so long one that nobody told of counts as made. */
export const UNTOLD_AFTER = 60 * MINUTE;
/** A token is seldom less than three bytes of what is sent, so what is held for a call is seldom too little. */
const BYTES_A_TOKEN = 3;
export const tokensIn = (sends: number): number => Math.ceil(sends / BYTES_A_TOKEN);
/** The words that go out before a call, by the same leave, are a call of their own, named after it. */
const OPENING = ":opening";

/** What of a call was stated, so that a later telling adds only what was left unsaid. */
type Figure = "tokens_in" | "tokens_out" | "searches";
const BOUND_OF: { readonly [F in Figure]: Bound } = { tokens_in: "tokens", tokens_out: "tokens", searches: "web" };
type Called = {
  readonly id: string;
  readonly n: number | null;
  readonly answer: number;
  readonly step: string | null;
  readonly hold: UseHoldId;
  readonly ai: AiId;
  readonly connecting: number;
  readonly state: "left" | "told" | "untold";
  readonly stated: readonly Figure[];
  readonly trouble: boolean;
} & { readonly [F in Figure]: number };
const calledFrom = (row: Row): Called => ({
  id: asText(row.id),
  n: orNothing(row.n, Number),
  answer: Number(row.answer ?? 1),
  step: orNothing(row.step, asText),
  hold: asText(row.hold) as UseHoldId,
  ai: asText(row.ai) as AiId,
  connecting: Number(row.connecting),
  state: asText(row.state) as Called["state"],
  tokens_in: Number(row.tokens_in),
  tokens_out: Number(row.tokens_out),
  searches: Number(row.searches),
  stated: readBack<readonly Figure[]>(row.stated),
  trouble: Number(row.trouble) === 1,
});
export const calledAs = (state: State, id: string): Called | null => {
  const [row] = state.rows(sql`SELECT * FROM ${CALLED} WHERE id = ${id}`);
  return row === undefined ? null : calledFrom(row);
};
/** A call as its account weighs what it may have taken. */
export const asHeld = ({ id, tokens_in, tokens_out, searches }: Called): CallHeld => ({
  ...{ call: id, reads: tokens_in, writes: tokens_out, searches },
});
/** The calls made in a step so far. */
export const callsIn = (state: State, run: Pick<Run, "n">, step: string): readonly Called[] =>
  state.rows(sql`SELECT * FROM ${CALLED} WHERE n = ${run.n} AND step = ${step} ORDER BY rowid`).map(calledFrom);

/** Whether the last call of a step came to trouble with its provider, or the statement did that went before it: of the
 *  two, the statement is kept after the call it goes before. */
export function endedInTrouble(state: State, run: Pick<Run, "n">, step: string): boolean {
  const calls = callsIn(state, run, step);
  const last = calls.findLast(({ id }) => !id.endsWith(OPENING))?.id;
  return calls.some(({ id, trouble }) => trouble && (id === last || id === `${last}${OPENING}`));
}

/** Keeps that leave was given for a call, and counts it, before the leave is answered. One of `askOnce` has no run. */
export function keepLeave(
  tx: Transaction,
  run: Run | null,
  now: Instant,
  call: Pick<Called, "id" | "step" | "hold" | "ai" | "connecting" | Figure> & { readonly sends: number },
): void {
  const answer = run?.work?.answer ?? null;
  runIn(
    tx,
    sql`INSERT INTO ${CALLED} (id, n, answer, project, step, hold, ai, connecting, state, tokens_in, tokens_out, searches, stated, trouble, at) VALUES (${call.id}, ${run?.n ?? null}, ${answer}, ${run?.project ?? null}, ${call.step}, ${call.hold}, ${call.ai}, ${call.connecting}, 'left', ${call.tokens_in}, ${call.tokens_out}, ${call.searches}, '[]', 0, ${now})`,
  );
  if (run === null || answer === null) return;
  spend(tx, run, answer, "calls", 1);
  spend(tx, run, answer, "sent", call.sends);
  for (const figure of ["tokens_in", "tokens_out", "searches"] as const)
    spend(tx, run, answer, BOUND_OF[figure], call[figure]);
}

/** What was metered of a call, `null` for a figure that was not stated. Each search its AI made is told of, so of
 *  those it is always known how many there were. */
function meteredOf({ metered, searched }: CallTold): { readonly [F in Figure]: number | null } {
  const { input, output, cache_read, cache_write, cache_write_long, search } = metered;
  const cached = (cache_read ?? 0) + (cache_write ?? 0) + (cache_write_long ?? 0);
  return {
    tokens_in: input === null ? null : input + cached,
    tokens_out: output,
    searches: search ?? searched.length,
  };
}

/** What an account is told of a call: what its contract names and nothing more. One it would not count would be bounded
 *  by none of its limits, so that is a fault, and never passed over. */
const counts = (state: State, made: CallMade): void => void must(state.given.accounts.count(made), "what a call took");
/** Gives back what a step's room has left, unless a call of it may still be under way. What that takes isn't known yet,
 *  so its room is held until it is told of, or lapses. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
export function givesBack(state: State, hold: UseHoldId): void {
  const since = new Date(state.now() - UNDER_WAY).toISOString();
  const out = state.rows(
    sql`SELECT id FROM ${CALLED} WHERE hold = ${hold} AND state = 'left' AND at > ${since} LIMIT 1`,
  );
  if (out.length === 0) state.given.accounts.end(hold);
}

/** Counts a call that was told of, whether its run is live or over: to the run's bounds and to its account, each once
 *  for each thing said. `null` where leave was never given for one of that id. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
export function tells(state: State, call: CallTold): Called | null {
  const leave = calledAs(state, call.call.endsWith(OPENING) ? call.call.slice(0, -OPENING.length) : call.call);
  if (leave === null) return null;
  const now = state.instant();
  const run = leave.n === null ? null : runAt(state, leave.n);
  const { hold } = leave;
  const { connecting, metered, answeredBy, ended, charged, opening, trouble } = call;
  // The account is told first: were it told after, a stop between would leave nothing by which to tell it again.
  counts(state, {
    ...{ hold, call: call.call, connecting, at: call.at as Instant, metered },
    ...{ cost: call.cost as CallMade["cost"], answeredBy, ended, charged, opening },
  });
  // Told again, it would stand anew against what a call answered since has cleared.
  const toldOfTrouble = calledAs(state, call.call)?.trouble === true;
  if (trouble !== null && !toldOfTrouble && trouble.what !== "too_long" && trouble.what !== "form_refused")
    state.given.accounts.trouble(hold, connecting, trouble as ProviderTrouble);
  state.transact(null, (tx) => {
    // The statement before a call goes out by the call's own leave, and is counted once it is known to have gone.
    if (call.call !== leave.id && calledAs(state, call.call) === null)
      runIn(
        tx,
        sql`INSERT INTO ${CALLED} (id, n, answer, project, step, hold, ai, connecting, state, tokens_in, tokens_out, searches, stated, trouble, at) SELECT ${call.call}, n, answer, project, step, hold, ai, connecting, 'left', 0, 0, 0, '[]', 0, ${now} FROM ${CALLED} WHERE id = ${leave.id}`,
      );
    const kept = calledAs(state, call.call);
    if (kept === null) return accept(true);
    if (kept.id !== leave.id && kept.state === "left" && run !== null) spend(tx, run, kept.answer, "calls", 1);
    const metered = meteredOf(call);
    const stated = [...kept.stated];
    const counts = { tokens_in: kept.tokens_in, tokens_out: kept.tokens_out, searches: kept.searches };
    for (const figure of ["tokens_in", "tokens_out", "searches"] as const) {
      const said = metered[figure];
      if (said === null || stated.includes(figure)) continue;
      if (run !== null) spend(tx, run, kept.answer, BOUND_OF[figure], said - counts[figure]);
      counts[figure] = said;
      stated.push(figure);
    }
    runIn(
      tx,
      sql`UPDATE ${CALLED} SET state = 'told', tokens_in = ${counts.tokens_in}, tokens_out = ${counts.tokens_out}, searches = ${counts.searches}, stated = ${written(stated)}, trouble = ${call.trouble === null && !kept.trouble ? 0 : 1} WHERE id = ${kept.id}`,
    );
    return accept(true);
  });
  // A run that has moved on from the step waited for this alone before it gave the room back.
  if (leave.n !== null && runAt(state, leave.n)?.work?.hold !== hold) givesBack(state, hold);
  return calledAs(state, call.call);
}
/** Keeps the searches an AI made by itself in a call, with what they brought while the run may still have it. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export async function keepSearches(
  state: State,
  called: Called,
  call: CallTold | CallToldNow,
  mayHave: boolean,
): Promise<void> {
  const run = called.n === null ? null : runAt(state, called.n);
  if (run === null || run.run === null || call.searched.length === 0) return;
  const searched = (call.searched as readonly (OwnSearch | CallTold["searched"][number])[]).map((one) => ({
    ...one,
    results: mayHave && "results" in one ? one.results : null,
  }));
  await ownSearches(
    state.given.web,
    { run: run.run, answer: called.answer },
    { ai: called.ai, call: call.call, at: call.at as Instant, searched },
  );
}

/** From when a run's worker is silent, if it asks nothing more: ten minutes after it last asked, or once no call can
 *  be under way any more (rule: silence). */
export function silentFrom(state: State, run: Pick<Run, "n" | "work">): number | null {
  const heard = run.work?.heard ?? null;
  if (run.work?.state !== "working" || heard === null) return null;
  const [last] = state.rows(sql`SELECT max(at) AS at FROM ${CALLED} WHERE n = ${run.n} AND state = 'left'`);
  const left = orNothing(last?.at, asText);
  return Math.max(Date.parse(heard) + SILENT_AFTER, left === null ? 0 : Date.parse(left) + UNDER_WAY);
}
/** Has each call that nobody told of within an hour stand as made, with what was held for it, and its account told that
 *  what it took isn't known. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
export function giveUpUntold(state: State): void {
  const before = new Date(state.now() - UNTOLD_AFTER).toISOString();
  const metered = {
    input: null,
    output: null,
    cache_read: null,
    cache_write: null,
    cache_write_long: null,
    search: null,
  };
  for (const row of state.rows(sql`SELECT * FROM ${CALLED} WHERE state = 'left' AND at < ${before}`)) {
    const { id, hold, connecting } = calledFrom(row);
    counts(state, {
      ...{ hold, call: id, connecting, at: asText(row.at) as Instant, metered, cost: null, answeredBy: null },
      ...{ ended: "failed", charged: "not_said", opening: null },
    });
    state.transact(null, (tx) => {
      runIn(tx, sql`UPDATE ${CALLED} SET state = 'untold' WHERE id = ${id} AND state = 'left'`);
      return accept(true);
    });
  }
}
