// The desk: what the worker asks of the main program, and the one place where a run's AI is let speak. It gives out
// each step, leaves each call and is told of it, and has each tool used; what comes next is decided by code.
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
import {
  ADAPTERS,
  type CallTold,
  type Desk,
  type Held,
  INSTRUCTIONS_VERSION,
  instructionsFor,
  nextStep,
  type StepOrder,
  withLessEffort,
} from "@civicsmith/fleet-agent";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { type CallContext, describeOp } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { AccountsForWork, Chosen } from "@civicsmith/slice-ai-use";
import type * as States from "@civicsmith/slice-run-states";
import { searchBy } from "@civicsmith/slice-run-web";
import { recordProduct } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import { tellable } from "./asking.ts";
import {
  asHeld,
  calledAs,
  callsIn,
  endedInTrouble,
  givesBack,
  keepLeave,
  keepSearches,
  tells,
  tokensIn,
} from "./calls.ts";
import { capturesOf, takeEnds, waitsFor } from "./captures.ts";
import { chooses, keepChosen, refusedEnd, stoppedBy } from "./choosing.ts";
import { type AtWork, type Came, comesOf, formOf } from "./composed.ts";
import { choosesAgain, comes, type Entered, ends, enters, hasNoRoom, stillAt } from "./entering.ts";
import { asksAhead, cutsBefore, givesOut, messageOf, prepares } from "./exchange.ts";
import { wayOf } from "./jobs.ts";
import { move } from "./moves.ts";
import { directed } from "./openings.ts";
import { carryOn } from "./owed.ts";
import { type Asks, attended } from "./runs.ts";
import { sends, settles } from "./sending.ts";
import { firstSpent, leftOf } from "./spent.ts";
import { newsOf } from "./standing.ts";
import { runIn, State } from "./state.ts";
import { ANSWER, RUN, USED, WORK } from "./tables.ts";
import { toldAs, toolsOf, workOf } from "./tools.ts";
import { looksWith, use } from "./using.ts";
import { accept, asText, type Json, must, refuse, written } from "./values.ts";
import { allWordsOf, askedOf, wordsOf } from "./words.ts";

const HALT = { halt: true } as const;
/** The most tokens one call may write, however many are left. */
const MOST_WRITTEN = 16_000;
/** The same for an AI whose reply was cut before its end and that can't be told to think less. */
const MORE_WRITTEN = 32_000;
/** A stretch whose bearer ends sooner than this gives way to another between two steps. */
const HALF_AN_HOUR = 30 * 60_000;

// ---- from one step to the next ----

/** Moves a run on from the step it did, in one transaction with what that brought: to the next step, in another stretch
 *  where the bearer's hour is half over, waiting for what it asked to be captured, or to its end. It answers whether
 *  the stretch goes on. */
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
async function goesOn(
  state: State,
  ctx: CallContext,
  held: Held,
  step: string,
  { came, writes }: Came,
): Promise<boolean> {
  takeEnds(state);
  const moved = state.transact(ctx, (tx) => {
    const run = stillAt(state, held, step);
    if (run === null) return refuse("not_so");
    const { work } = run;
    const did = must(work.stepName === null ? refuse("absent") : accept(work.stepName), "the step of a run at work");
    writes(tx);
    const next = nextStep(run.part, { did, pass: work.pass }, came, wayOf(run));
    const over = overBy(run, next, leftOf(state, run).passes, did);
    if (over !== null) {
      ends(state, tx, run, over);
      return accept(false);
    }
    const to = next as { readonly step: States.RunStepName; readonly pass: number };
    must(move(state, tx, run.n, { event: "step_done", did, next: to }), "a step that was done");
    const until = did === "look" ? waitsFor(state, run) : null;
    if (until !== null) move(state, tx, run.n, { event: "waits", wait: { for: "captures", until } });
    else if (Date.parse(work.bearerEnds ?? held.segment) - state.now() < HALF_AN_HOUR)
      move(state, tx, run.n, { event: "renewed" });
    else return accept(true);
    return accept(false);
  });
  if (!moved.ok) return true;
  if (!moved.value) await carryOnOf(state, held, ctx);
  return moved.value;
}
/** How a run ends where its table does, or where the next pass is past what it may do; `null` where it goes on. A bound
 *  that a use met ends it once what it wrote is checked, and nothing it would propose goes out then. */
function overBy(
  { work }: AtWork,
  next: ReturnType<typeof nextStep>,
  passes: number,
  did: States.RunStepName,
): States.RunEnd | null {
  const isEnd = "end" in next;
  if (!isEnd && next.pass <= work.pass && (work.short === null || next.step !== "send")) return null;
  if (isEnd && next.end === "unreadable") return { why: "unreadable" };
  if (work.short !== null) return { why: "bound", ...work.short };
  if (isEnd) return { why: next.end };
  return passes <= 0 ? { why: "bound", bound: "passes", at: did } : null;
}
const carryOnOf = async (state: State, { run }: Held, ctx: CallContext) => {
  const [row] = state.rows(sql`SELECT n FROM ${RUN} WHERE run = ${run}`);
  if (row !== undefined) await carryOn(state, Number(row.n), ctx);
};

async function next(state: State, held: Held, did: Parameters<Desk["next"]>[1]): Promise<StepOrder | typeof HALT> {
  let at = await enters(state, held, null, true);
  if (at === null) return HALT;
  const { step, done } = at.run.work;
  // A step given in again was done, and what comes after it is answered as before.
  if (did !== null && did.step !== step && did.step !== done) return HALT;
  if (did !== null && did.step === step) {
    const { ctx, run } = at;
    // A step whose AI never answered isn't done: it is chosen for anew, and its account is passed over or waited for.
    if (did.answer === null && !did.cut && endedInTrouble(state, run, step)) {
      await choosesAgain(state, ctx, held, run, { code: "room_taken" });
      return HALT;
    }
    if (!(await goesOn(state, ctx, held, step, comesOf(state, ctx, run, did.answer, did.cut)))) return HALT;
  }
  for (;;) {
    at = await enters(state, held, null, true);
    if (at === null) return HALT;
    const { ctx, run } = at;
    if (run.work.job !== null) {
      const ready = await prepares(state, held, at);
      if (ready === "halted") return HALT;
      if (ready === "searched") continue;
      if (ready !== null) {
        if (!(await goesOn(state, ctx, held, run.work.step ?? "", ready))) return HALT;
        continue;
      }
    }
    if (run.work.stepName !== "send") return orders(state, held, at);
    const sending = run.work.step ?? "";
    settles(state, ctx, run);
    if (!(await sends(state, held, sending))) return HALT;
    if (!(await goesOn(state, ctx, held, sending, { came: "done", writes: () => undefined }))) return HALT;
  }
}

// ---- a step given out ----

/** Which search a run's AI is to use, by what its adapter says it has. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
function searchesBy(state: State, run: AtWork, { adapter }: Chosen): Asks["searches"] {
  if (!toolsOf(state, run).some((tool) => tool.use === "web")) return "none";
  const form = ADAPTERS.find(({ name }) => name === adapter.name);
  return searchBy(state.given.web, run.run, form?.search(adapter.settings as unknown as JsonValue) ?? "none");
}

/** How an AI is asked whose replies to this message were cut off `cuts` times in a row, as in its thinking: each time with a lower
 *  effort, and once its settings have none to lower, with more room. */
function askedOtherwise(settings: JsonValue, cuts: number): { readonly settings: JsonValue; readonly writes?: number } {
  let own = settings;
  for (let n = 0; n < cuts; n++) {
    const less = withLessEffort(own);
    if (less === null) return { settings: own, writes: MORE_WRITTEN };
    own = less;
  }
  return { settings: own };
}

async function orders(state: State, held: Held, { ctx, run }: Entered): Promise<StepOrder | typeof HALT> {
  const { work } = run;
  if (work.asks !== null) {
    // Given out again after a release, it may be another message than was told of.
    if (work.job !== null)
      state.transact(ctx, (tx) => {
        tellsVersion(tx, run, givesOut(state, tx, run));
        return accept(true);
      });
    return orderOf(state, ctx, run, work.asks);
  }
  const step = must(work.step === null ? refuse("absent") : accept(work.step), "the step a run is at");
  const spent = firstSpent(leftOf(state, run), ["minutes", "calls", "tokens", "sent"]);
  if (spent !== null) {
    await comes(state, ctx, held, step, { end: { why: "bound", bound: spent, at: atOf(run) } });
    return HALT;
  }
  await bringsToStep(state, ctx, run);
  // The room of the step before is given back first, so that a run is not kept from its own.
  if (work.hold !== null) givesBack(state, work.hold);
  const choice = await chooses(state, ctx, run, attended(state, run));
  if (!("chosen" in choice)) {
    await comes(state, ctx, held, step, choice);
    return HALT;
  }
  const { chosen } = choice;
  const { settings, ...writes } = askedOtherwise(
    chosen.adapter.settings as unknown as JsonValue,
    cutsBefore(state, run),
  );
  const asks: Asks = {
    step,
    ai: {
      model: chosen.model,
      adapter: { name: chosen.adapter.name, settings },
      address: chosen.address,
      door: chosen.door,
      endUser: chosen.endUser,
    },
    named: chosen.ai,
    searches: searchesBy(state, run, chosen),
    room: chosen.room,
    ...writes,
    on: { account: chosen.account, payer: chosen.payer },
  };
  const given = state.transact(ctx, (tx) => {
    const now = stillAt(state, held, step);
    if (now === null || now.work.asks !== null) return refuse("not_so");
    keepChosen(state, tx, now, chosen);
    runIn(tx, sql`UPDATE ${WORK} SET asks = ${written(asks)} WHERE n = ${run.n}`);
    tellsVersion(tx, now, now.work.job === null ? INSTRUCTIONS_VERSION : givesOut(state, tx, now));
    return accept(true);
  });
  if (!given.ok) state.given.accounts.end(chosen.hold);
  const now = stillAt(state, held, step);
  return now === null || now.work.asks === null ? HALT : orderOf(state, ctx, now, now.work.asks);
}
const atOf = ({ work }: AtWork): States.RunStepName => work.stepName ?? "compose";
/** Keeps which version of the instructions the AI is told, each once and in turn. */
// canon:n2q6py — A run is a recorded object that keeps the conditions it was formed under
function tellsVersion(tx: Transaction, run: AtWork, version: string) {
  if (run.instructions.at(-1) !== version)
    runIn(tx, sql`UPDATE ${RUN} SET instructions = ${written([...run.instructions, version])} WHERE n = ${run.n}`);
  runIn(tx, sql`UPDATE ${ANSWER} SET instructions = ${version} WHERE n = ${run.n} AND answer = ${run.work.answer}`);
}
/** Ties each document that a run had captured to the step it does, before each order, so that a stop leaves none out. */
async function bringsToStep(state: State, ctx: CallContext, run: AtWork): Promise<void> {
  if (run.step === null) return;
  for (const { document } of capturesOf(state, run, run.work.answer))
    if (document !== null) await recordProduct(state.given.steps, ctx, run.step, { record: document }, run.run);
}

/** The order for a step: what its AI is told, what is asked, and what the run found so far, each as it may be read
 *  now. What a member or a document said goes as what was asked or found, never among what the AI is told. */
// canon:trqgam — Partial results survive, and a resumed run continues from its own log
function orderOf(state: State, ctx: CallContext, run: AtWork, asks: Asks): StepOrder {
  const { work } = run;
  const name = atOf(run) as StepOrder["name"];
  if (work.job !== null) {
    const { told, said } = messageOf(state, run).message;
    return {
      step: asks.step,
      part: run.part,
      name,
      ai: asks.ai,
      told,
      asked: said,
      soFar: [],
      tools: [],
      answer: null,
    };
  }
  const sentBack = name === "mend" ? wordsOf(state, run, work.answer, "sent_back") : null;
  const taken = workOf(state, run)?.told ?? null;
  return {
    step: asks.step,
    part: run.part,
    name,
    ai: asks.ai,
    // With nothing to put right any more, what it wrote is written anew.
    told: taken?.text ?? instructionsFor(run.part, name === "mend" && sentBack === null ? "compose" : name),
    asked: askedNow(state, ctx, run, sentBack?.failed ?? null),
    soFar: soFarOf(state, run),
    tools: looksWith(state, run).map(toldAs),
    answer: formOf(state, run),
  };
}
function askedNow(state: State, ctx: CallContext, run: AtWork, sentBack: Json | null): JsonValue {
  const { answer } = run.work;
  const { asked, given } = askedOf(state, run, answer) ?? { asked: null, given: null };
  const said =
    asked !== null && "before" in asked ? { ...asked, before: tellable(state, ctx, run, asked.before) } : asked;
  return {
    asked: said,
    request: given,
    over: run.over,
    news: newsOf(state, ctx, run, answer),
    captures: capturesOf(state, run, answer).map(({ told }) => told),
    signIns: directed(state, run),
    offers: state.given.offers.map((op) => describeOp(op).name),
    sentBack,
  } as unknown as JsonValue;
}
function soFarOf(state: State, run: AtWork): readonly JsonValue[] {
  const { answer } = run.work;
  const ops = new Map(
    state
      .rows(sql`SELECT id, op FROM ${USED} WHERE n = ${run.n} AND answer = ${answer} AND state = 'answered'`)
      .map((row) => [asText(row.id), asText(row.op)]),
  );
  const found = allWordsOf(state, run, answer, "used").flatMap(({ id, value }) => {
    const used = ops.get(id);
    return used === undefined ? [] : [{ used, takes: value.takes, answered: value.answer }];
  });
  const made = allWordsOf(state, run, answer, "answered").map(({ value }) => ({ step: value.step, said: value.says }));
  return [...found, ...made] as unknown as readonly JsonValue[];
}

// ---- a call ----

type Refusal = Extract<Awaited<ReturnType<AccountsForWork["credential"]>>, { readonly ok: false }>["code"];
/** What a refusal to present anything for a call makes of the step it was for. */
const PRESENTS_NOTHING: { readonly [C in Refusal]: "again" | "waits" | "ends" } = {
  hold_absent: "again",
  unattended_ruled_out: "again",
  no_ai_offered: "again",
  keep_away_unreadable: "waits",
  account_absent: "ends",
  account_stopped: "ends",
  team_kept_away: "ends",
  project_kept_away: "ends",
  not_connected: "ends",
  seal_key_missing: "ends",
  secret_unreadable: "ends",
};

/** Of those, the ones that the account is refused for, and nothing else. */
const OF_ACCOUNT: ReadonlySet<Refusal> = new Set([
  "account_absent",
  "account_stopped",
  "not_connected",
  "secret_unreadable",
]);

async function leave(state: State, held: Held, call: Parameters<Desk["leave"]>[1]): ReturnType<Desk["leave"]> {
  const entered = await enters(state, held, call.step, true);
  if (entered === null) return HALT;
  const { ctx, run } = entered;
  const { asks, hold } = run.work;
  const before = calledAs(state, call.id);
  if (asks === null || (before !== null && (before.state !== "left" || before.n !== run.n))) return HALT;
  const left = leftOf(state, run);
  const reads = tokensIn(call.sends);
  if (before === null) {
    // What the call itself would take counts too, so that none is begun that the bound can't bear.
    const spent =
      firstSpent({ ...left, sent: left.sent - call.sends + 1, tokens: left.tokens - reads }, [
        "minutes",
        "calls",
        "tokens",
        "sent",
      ]) ?? null;
    if (spent !== null) {
      await comes(state, ctx, held, call.step, { end: { why: "bound", bound: spent, at: atOf(run) } });
      return HALT;
    }
  }
  if (hold === null) {
    await choosesAgain(state, ctx, held, run, { code: "room_taken" });
    return HALT;
  }
  const allowed = await state.given.accounts.credential(ctx, hold, attended(state, run));
  if (!allowed.ok) {
    const { code } = allowed;
    const makes = PRESENTS_NOTHING[code];
    if (makes === "again")
      await choosesAgain(state, ctx, held, run, {
        code: code === "unattended_ruled_out" || code === "no_ai_offered" ? code : "room_taken",
        ...(allowed.ruledOut === undefined ? {} : { ruledOut: allowed.ruledOut }),
      });
    else
      await comes(
        state,
        ctx,
        held,
        call.step,
        makes === "waits"
          ? { wait: { for: "until", until: null, by: null } }
          : refusedEnd(code, OF_ACCOUNT.has(code) ? stoppedBy(code as States.StoppedBy["code"], asks.on) : null),
      );
    return HALT;
  }
  const { presents, connecting, opening } = allowed.value;
  const leaves = before === null ? left.tokens - reads : Math.max(before.tokens_out, 1);
  const wantsSearches =
    before !== null
      ? before.searches
      : asks.searches === "own" && run.work.stepName === "look"
        ? Math.max(left.web, 0)
        : 0;
  // Weighed with nothing awaited before it is kept, so that two calls at once don't each take the last of the room.
  const others = callsIn(state, run, call.step).filter(({ id }) => id !== call.id);
  const fitting = state.given.accounts.fits(hold, asks.room, others.map(asHeld), {
    reads,
    writes: Math.min(asks.writes ?? MOST_WRITTEN, leaves),
    searches: wantsSearches,
    opens: opening !== null,
  });
  if (!fitting.ok) {
    if (fitting.code === "room_taken") await hasNoRoom(state, ctx, held, run, { reads, tookSome: others.length > 0 });
    else await choosesAgain(state, ctx, held, run, { code: "room_taken" });
    return HALT;
  }
  const { writes: mostWritten, searches: mostSearches } = fitting.value;
  const kept = state.transact(ctx, (tx) => {
    const now = stillAt(state, held, call.step);
    if (now === null) return refuse("not_so");
    // Asked twice at once, it is counted once.
    const already = calledAs(state, call.id);
    if (already !== null && already.state !== "left") return refuse("not_so");
    if (already === null)
      keepLeave(tx, now, state.instant(), {
        ...{ id: call.id, step: call.step, hold, ai: asks.named, connecting, sends: call.sends },
        ...{ tokens_in: reads, tokens_out: mostWritten, searches: mostSearches },
      });
    return accept(true);
  });
  if (!kept.ok) return HALT;
  return {
    // What opens a member's sign-in is handed on for this one call, and is kept nowhere.
    presents: presents.by === "program" ? { ...presents, signIn: presents.signIn.reveal() } : presents,
    connecting,
    opening,
    mostWritten,
    mostSearches,
  };
}

async function told(
  state: State,
  held: Held,
  step: string,
  call: Parameters<Desk["told"]>[2],
): ReturnType<Desk["told"]> {
  // Nothing here knows how low an effort an AI takes, or how much it may write at most. One whose reply was cut, and whose provider
  // refuses the other way that it was asked then, gave an empty reply, and is asked in the usual way again.
  const now = stillAt(state, held, step);
  const isOtherRefused =
    (call.trouble?.what === "form_refused" || call.trouble?.what === "too_long") &&
    call.opening === null &&
    now !== null &&
    cutsBefore(state, now) > 0;
  // Counted before anything is judged, the bearer and the run among it.
  const counted = tells(state, (isOtherRefused ? { ...call, trouble: null } : call) as CallTold);
  const entered = await enters(state, held, step, false);
  if (counted !== null) await keepSearches(state, counted, call, entered !== null);
  if (entered === null || counted === null) return HALT;
  if (isOtherRefused) return { go: true };
  const what = call.trouble?.what;
  // The statement to an account may be refused and the work not. And what passed the check goes out, though its AI
  // declines to mend the rest, and a question is searched though it declines to give other words first.
  const isNeeded = entered.run.work.stepName !== "mend" && !asksAhead(state, entered.run);
  const isDeclined = call.ended === "refused" && call.opening === null && isNeeded;
  const why = what === "too_long" || what === "form_refused" ? what : isDeclined ? "declined" : null;
  if (why === null) return { go: true };
  await comes(state, entered.ctx, held, step, { end: { why } });
  return HALT;
}

export const assistantDesk: typeof C.assistantDesk = (assistant) => {
  const state = State.of(assistant);
  return {
    next: (held, did) => next(state, held, did),
    leave: (held, call) => leave(state, held, call),
    told: (held, step, call) => told(state, held, step, call),
    use: (held, step, call) => use(state, held, step, call),
    toldLater: async (call) => {
      const counted = tells(state, call);
      if (counted !== null) await keepSearches(state, counted, call, false);
      return { known: counted !== null };
    },
  };
};
