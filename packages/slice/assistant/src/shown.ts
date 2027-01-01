// A run as whoever may see it is shown it: one function, for every read and every act that answers a run (rules: whose
// a run is, what a call may see of a run).
import { BOUNDS, type Bound } from "@civicsmith/fleet-agent";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { askHold, sql } from "@civicsmith/kernel-store";
import type * as States from "@civicsmith/slice-run-states";
import { addressesTried } from "@civicsmith/slice-run-web";
import type * as C from "../contract.ts";
import { type Counted, counted, countsWhatWasSeen, webIsOld } from "./read.ts";
import { type Answer, answersOf, overSeen, type Run, type WaitKept } from "./runs.ts";
import { spentBy } from "./spent.ts";
import type { State } from "./state.ts";
import { MOVED } from "./tables.ts";
import { accept, asText, must, refuse } from "./values.ts";
import { addressTold, askedTold } from "./without.ts";
import { KEPT_FOR } from "./words.ts";

/** Whether a litigation hold covers the project a run is over, or can't be asked; a run over none belongs to none. */
export const isHeld = async (state: State, run: Pick<Run, "project">): Promise<boolean> =>
  run.project !== null &&
  (await askHold(state.given.store, { form: "bundle", bundle: run.project }, (hold) => hold.stands !== false));

/** How a run ended, as a call is told it: which bound stopped it isn't told where that counts what it may not see. */
// canon:m3nb22 — A count is a disclosure
const endTold = (end: States.RunEnd, { hidden }: Counted): States.RunEnd =>
  end.why === "bound" && end.bound !== null && hidden && countsWhatWasSeen(end.bound) ? { ...end, bound: null } : end;

/** An account that stopped a run, as its member is told it: whose it is only where they see that project now. */
// canon:m8v6tg — A refusal never names a project the caller cannot see
const stoppedTold = (state: State, ctx: CallContext, by: States.StoppedBy | null): States.StoppedBy | null =>
  by?.payer?.kind === "project" && overSeen(state, ctx, { kind: "project", item: by.payer.project }) === null
    ? { ...by, payer: null }
    : by;

function waitTold(
  state: State,
  ctx: CallContext,
  run: Run,
  answer: number,
  wait: WaitKept,
  seen: Counted,
): States.RunWait {
  if (wait.for === "login") return { ...wait, address: addressTold(state, ctx, run, answer, seen) };
  return wait.for === "until" ? { ...wait, by: stoppedTold(state, ctx, wait.by) } : wait;
}

/** Where a run stands, in full, as its own member is told. */
export function stateOf(state: State, ctx: CallContext, run: Run, seen: Counted): States.AssistantRunState {
  const { end, work } = run;
  if (end !== null) {
    const told = endTold(end.end, seen);
    const by = told.why === "refused" ? { by: stoppedTold(state, ctx, told.by) } : {};
    return { state: "ended", at: end.at, end: { ...told, ...by } as States.RunEnd };
  }
  const at = must(work === null ? refuse("absent") : accept(work), "a run that has not ended");
  if (at.state === "between") return { state: "between_readings", since: at.since };
  if (at.state === "waiting" && at.wait !== null)
    return { state: "waiting", wait: waitTold(state, ctx, run, at.answer, at.wait, seen), since: at.since };
  const step = must(at.stepName === null ? refuse("absent") : accept(at.stepName), "the step of a run at work");
  return { state: "working", step, pass: at.pass };
}
/** The same without what tells who pays, who receives or where a sign-in is asked. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
const standing = (full: States.AssistantRunState): States.RunStanding =>
  full.state === "waiting"
    ? { state: "waiting", since: full.since }
    : full.state === "ended"
      ? { ...full, end: full.end.why === "refused" ? { why: "refused" } : full.end }
      : full;

/** When what an answer holds is deleted, if no device takes it first; `null` where it isn't over yet, or is gone. */
export const goesAt = ({ over, taken, forgotten }: Answer): Instant | null =>
  over === null || taken !== null || forgotten !== null ? null : instantAt(Date.parse(over) + KEPT_FOR, "millisecond");

export async function shownRun(
  state: State,
  ctx: CallContext,
  { run, as }: { readonly run: Run; readonly as: "member" | "teammate" },
): Promise<C.RunShown> {
  const id = must(run.run === null ? refuse("unopened") : accept(run.run), "a run that is shown");
  const answers = answersOf(state, run);
  const last = answers.at(-1);
  const seen = counted(state, ctx, run, last?.answer ?? 1);
  const spent = spentBy(state, run, last?.answer ?? 1);
  const amount = (bound: Bound) => (countsWhatWasSeen(bound) ? seen.did[bound] : spent[bound]);
  const full = stateOf(state, ctx, run, seen);
  const own = async (): Promise<C.RunOwn> => {
    const goes = last === undefined ? null : goesAt(last);
    return {
      asked: askedTold(state, ctx, run),
      state: full,
      bounds: Object.fromEntries(
        BOUNDS.map((bound) => [bound, { allowed: run.allowed[bound], consumed: amount(bound) }]),
      ) as C.RunOwn["bounds"],
      cost: answers.flatMap(({ act }) => state.given.accounts.costOf(act)),
      moves: state
        .rows(sql`SELECT at, from_account, to_account, why FROM ${MOVED} WHERE n = ${run.n} ORDER BY id`)
        .map((row) => ({
          at: asText(row.at),
          from: asText(row.from_account),
          to: asText(row.to_account),
          why: asText(row.why),
        })) as readonly unknown[] as C.RunOwn["moves"],
      // Which of them the old file of a letter showed can't be told, so none is until what it showed is gone.
      tried: webIsOld(state, run) ? [] : addressesTried(state.given.web, ctx, id),
      forgottenAt: goes === null || (await isHeld(state, run)) ? null : goes,
    };
  };
  return {
    run: id,
    for: run.member,
    over: run.over,
    conditions: {
      part: run.part,
      instructions: run.instructions,
      told: run.told as States.RunConditions["told"],
      lens: run.lens,
      question: run.question as States.RunConditions["question"],
      bar: run.over.kind === "project" && overSeen(state, ctx, run.over) !== "seen" ? "withheld" : run.bar,
      remakes: run.remakes,
      credential: run.credential as States.RunConditions["credential"],
    },
    state: standing(full),
    did: Object.fromEntries(
      BOUNDS.filter((bound) => bound !== "calls" && bound !== "tokens" && bound !== "sent").map((bound) => [
        bound,
        amount(bound),
      ]),
    ) as C.RunShown["did"],
    opened: run.opened,
    made: seen.proposals
      .filter(({ state: stands }) => stands !== "sending")
      .map(({ op, state: stands, as: held }) => ({
        by: op,
        as: stands === "not_known" ? ("not_known" as const) : (held as C.RunMade["as"]),
      })),
    remade: run.end === null ? null : run.remade,
    own: as === "member" ? await own() : null,
  };
}
