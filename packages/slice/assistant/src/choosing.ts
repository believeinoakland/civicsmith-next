// Who pays for a run's next step, and what comes of it where nobody does: every choice of an account for a run is asked
// for here, in one form, by the quote, the start, a reply and the desk; and each refusal becomes a wait of the run or
// its end by one table (rule: what a refusal to choose an account becomes).
import type { Bounds } from "@civicsmith/fleet-agent";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { AccountOwner } from "@civicsmith/slice-ai-accounts";
import type {
  AccountsForWork,
  ActEstimate,
  ChooseCode,
  ChooseDetail,
  Chosen,
  UseAsked,
} from "@civicsmith/slice-ai-use";
import type * as States from "@civicsmith/slice-run-states";
import type * as C from "../contract.ts";
import { stepsOf } from "./asking.ts";
import { answersOf, mayBeAttended, type Run, type WaitKept, type Work } from "./runs.ts";
import { leftOf } from "./spent.ts";
import { runIn, type State } from "./state.ts";
import { ANSWER, MOVED, RUN, WORK } from "./tables.ts";
import { accept, must, refuse, written } from "./values.ts";

type Payable = Pick<Run, "openedBy" | "part" | "member" | "project"> & Pick<Work, "replyIn">;
/** What is weighed before it starts, with what it would be asked as through the exchange. */
export type Weighed = Payable & Pick<Work, "job">;
type At = {
  readonly act: string;
  readonly present: boolean;
  readonly agreed: readonly AccountOwner[];
  readonly instead: UseAsked["instead"];
  readonly room: Pick<Bounds, "tokens" | "calls">;
  /** What the step must at least send, where a call of it told. */
  readonly reads?: number;
};

/** What a run's step needs an account for. One that began at a reply is paid for by the account of the action's
 *  project, whatever project it is over, and is asked for as that use. */
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
export function useAsked(run: Payable, { act, present, agreed, instead, room, reads = 0 }: At): UseAsked {
  const { part } = run;
  if (part === "explore") throw new TypeError("assistant: a run that explores is chosen for by its account");
  return {
    for: run.member ?? "team",
    act,
    part,
    use:
      run.openedBy === "standing"
        ? "standing"
        : run.openedBy === "suggest"
          ? "suggestion"
          : run.replyIn === null
            ? part
            : "reply",
    project: (run.replyIn === null ? run.project : run.replyIn.project) as UseAsked["project"],
    present,
    agreed,
    instead,
    room: { tokens: room.tokens, calls: room.calls },
    reads,
  };
}
/** How often an AI is asked for a question that is asked as a job, with nothing sent back: for other words and the question, and both
 *  once more for what was left open. */
const ASKED_AS_JOB = 4;
/** A run's steps for one estimate, the room of each its share of what the run may take in all. */
// canon:agmh6r — One act may start several AI steps under one estimate, each within the limits
export function toEstimate(run: Weighed, at: At, bounds: Bounds): { readonly asked: UseAsked; readonly times: number } {
  const times = run.job === null ? stepsOf(run.part, bounds) : ASKED_AS_JOB;
  const share = (most: number) => Math.ceil(most / Math.max(times, 1));
  const room = { tokens: share(bounds.tokens), calls: share(bounds.calls) };
  return { asked: useAsked(run, { ...at, room }), times };
}

/** Whether two name the same payer. */
export const samePayer = (a: AccountOwner | null, b: AccountOwner | null): boolean =>
  a === null || b === null
    ? a === b
    : a.kind === b.kind &&
      (a.kind === "team" ||
        (a.kind === "project"
          ? a.project === (b as Extract<AccountOwner, { kind: "project" }>).project
          : a.member === (b as Extract<AccountOwner, { kind: "member" }>).member));

/** The accounts that may explore a question now, as the composition root knows them. */
export const explorerOf = (state: State, question: string, account: string): C.ExploringAccount | null =>
  state.given.explorers(question as Id<string>).find((one) => one.account === account) ?? null;
type ExploreCode = Extract<Awaited<ReturnType<AccountsForWork["chooseToExplore"]>>, { readonly ok: false }>["code"];
/** Chooses the account a question is explored on, which serves for no other; `use_switched_off` where it explores that
 *  no more. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export async function choosesToExplore(
  state: State,
  ctx: CallContext,
  given: { readonly question: string; readonly account: string } & Pick<At, "act" | "room" | "reads">,
): Promise<
  | { readonly ok: true; readonly chosen: Chosen }
  | { readonly ok: false; readonly code: ExploreCode; readonly detail: ChooseDetail }
> {
  const { question, account, act, room, reads = 0 } = given;
  const explorer = explorerOf(state, question, account);
  if (explorer === null) return { ok: false, code: "use_switched_off", detail: {} };
  const answered = await state.given.accounts.chooseToExplore(ctx, {
    account: explorer.account,
    act,
    question: question as Id<string>,
    asker: explorer.asker,
    project: explorer.project,
    room: { tokens: room.tokens, calls: room.calls },
    reads,
  });
  if (answered.ok) return { ok: true, chosen: answered.value };
  return { ok: false, code: answered.code, detail: detailOf(answered) };
}

/** What was chosen, or why nothing was. */
export type Choice =
  | { readonly ok: true; readonly chosen: Chosen }
  | { readonly ok: false; readonly code: ChooseCode; readonly detail: ChooseDetail };
/** Asks who would serve a step now, and holds nothing for it: what is held as it is chosen is given back at once. */
export async function tried(state: State, ctx: CallContext, asked: UseAsked): Promise<Choice> {
  const answered = await state.given.accounts.choose(ctx, asked);
  if (!answered.ok) return refusedBy(answered);
  state.given.accounts.end(answered.value.hold);
  return { ok: true, chosen: answered.value };
}
const refusedBy = (refusal: { readonly code: ChooseCode } & ChooseDetail): Choice => ({
  ok: false,
  code: refusal.code,
  detail: detailOf(refusal),
});
/** What a refusal carries beside its code. */
function detailOf(refusal: ChooseDetail): ChooseDetail {
  const { account, payer, limit, until, leaves, next, recipient, notOffered, ruledOut } = refusal;
  const stated = { account, payer, limit, until, leaves, next, recipient, notOffered, ruledOut };
  return Object.fromEntries(Object.entries(stated).filter(([, value]) => value !== undefined)) as ChooseDetail;
}
/** Which account a refusal was about, as it is kept with the wait or the end that comes of it; `null` where it names
 *  none. Whose it is a call is told as that stands then (`shown.ts`), and never how much a limit is. */
// canon:7h7gk4 — When the AI can't go on
export const stoppedBy = (
  code: States.StoppedBy["code"],
  { account, payer, limit }: ChooseDetail,
): States.StoppedBy | null =>
  account === undefined
    ? null
    : {
        code,
        account,
        payer: payer ?? null,
        limit: limit === undefined ? null : { covers: limit.covers, counts: limit.counts, per: limit.per },
      };
/** An end by a code. */
export const refusedEnd = (code: string, by: States.StoppedBy | null) =>
  ({ end: { why: "refused", code: code as ForeignCode, by } }) as const;
/** An estimate that says nothing, of what was never asked. */
export const NOT_ESTIMATED: ActEstimate = Object.freeze({
  estimate: { known: false },
  notEstimated: [],
  notServed: [],
});

/** What a run comes to where nothing serves its next step. */
export type Held = { readonly wait: WaitKept } | { readonly end: States.RunEnd };
type Becomes = "others" | "payer" | "recipient" | "its_end" | "asks_again" | "member" | "fault" | "ends";
/** The one table of it, a row for every code there is (rule: what a refusal to choose an account becomes). */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export const BECOMES: { readonly [K in ChooseCode]: Becomes } = {
  provider_down: "others",
  pick_not_open: "others",
  payer_not_agreed: "payer",
  recipient_not_told: "recipient",
  limit_reached: "its_end",
  free_amount_used: "its_end",
  room_taken: "asks_again",
  keep_away_unreadable: "asks_again",
  unattended_ruled_out: "member",
  arguments_malformed: "fault",
  team_kept_away: "ends",
  project_kept_away: "ends",
  project_absent: "ends",
  not_a_participant: "ends",
  not_joined: "ends",
  not_an_owner: "ends",
  member_not_served: "ends",
  no_account: "ends",
  account_off: "ends",
  use_switched_off: "ends",
  suggestions_off: "ends",
  not_connected: "ends",
  warning_unaccepted: "ends",
  account_stopped: "ends",
  no_ai_offered: "ends",
  no_credit: "ends",
  money_not_measurable: "ends",
};
const said = <T>(value: T | undefined, what: string): T =>
  must(value === undefined ? refuse("untold") : accept(value), what);

/** What a refusal makes of a run, judged for one step of it as it was asked for. */
export async function becomes(
  state: State,
  ctx: CallContext,
  run: Pick<Run, "openedBy" | "member">,
  asked: UseAsked | { readonly present: false },
  { code, detail }: Extract<Choice, { readonly ok: false }>,
): Promise<Held> {
  const by = stoppedBy(code, detail);
  const refused = refusedEnd(code, by);
  const as = BECOMES[code];
  // The team's own runs have no member to wait for.
  if (run.member === null && (as === "payer" || as === "recipient")) return refused;
  switch (as) {
    case "others":
      if (!asked.present || !("room" in asked)) return { wait: { for: "paused" } };
      return {
        wait: {
          for: "provider_down",
          others: await state.given.accounts.others(ctx, { ...asked, instead: null }),
          movesAt: null,
        },
      };
    case "payer":
      return { wait: { for: "payer", next: said(detail.next, "who would pay next") } };
    case "recipient":
      return { wait: { for: "recipient", recipient: said(detail.recipient, "a recipient to be told of") } };
    case "its_end":
      return detail.until == null ? refused : { wait: { for: "until", until: detail.until, by } };
    case "asks_again":
      return { wait: { for: "until", until: null, by } };
    case "member":
      return !mayBeAttended(run) ? refused : { wait: { for: "member", ruledOut: detail.ruledOut ?? [] } };
    case "fault":
      throw new TypeError("assistant: what a step was chosen for is malformed");
    case "ends":
      return refused;
  }
}

/** Chooses for the step a run is at, under the run's own context, holding the room; or says what the run comes to. An
 *  account its member picked while another was down serves for as long as it may: once the first is back, or the pick
 *  is no longer theirs to use, the pick is dropped and the choice is made as ever. */
export async function chooses(
  state: State,
  ctx: CallContext,
  run: Run & { readonly work: Work },
  present: boolean,
): Promise<{ readonly chosen: Chosen } | Held> {
  const { work } = run;
  const act = answersOf(state, run).find(({ answer }) => answer === work.answer)?.act;
  const left = leftOf(state, run);
  if (run.openedBy === "exploring") {
    const chosen = await choosesToExplore(state, ctx, {
      question: said(run.over.kind === "record" ? undefined : run.over.item, "the question a run explores"),
      account: said(work.picked ?? undefined, "the account a run explores on"),
      act: said(act, "the act an answer is charged under"),
      room: { tokens: Math.max(left.tokens, 0), calls: Math.max(left.calls, 0) },
      reads: work.reads ?? 0,
    });
    if (chosen.ok) return { chosen: chosen.chosen };
    const { code, detail } = chosen;
    if (!Object.hasOwn(BECOMES, code)) return refusedEnd(code, null);
    return becomes(state, ctx, run, { present: false }, { ok: false, code: code as ChooseCode, detail });
  }
  // Whose the account picked is, where they set the run to move to it, is agreed to while it is asked for, and no longer.
  const ask = (instead: Work["picked"]) =>
    useAsked(
      { ...run, replyIn: work.replyIn },
      {
        act: said(act, "the act an answer is charged under"),
        present,
        agreed: instead === null || work.pickedPayer === null ? work.agreed : [...work.agreed, work.pickedPayer],
        instead,
        room: { tokens: Math.max(left.tokens, 0), calls: Math.max(left.calls, 0) },
        reads: work.reads ?? 0,
      },
    );
  let asked = ask(work.picked);
  let answered = await state.given.accounts.choose(ctx, asked);
  if (!answered.ok && answered.code === "pick_not_open" && work.picked !== null) {
    state.transact(null, (tx) =>
      accept(void runIn(tx, sql`UPDATE ${WORK} SET picked = NULL, picked_payer = NULL WHERE n = ${run.n}`)),
    );
    asked = ask(null);
    answered = await state.given.accounts.choose(ctx, asked);
  }
  if (answered.ok) return { chosen: answered.value };
  return becomes(state, ctx, run, asked, refusedBy(answered) as Extract<Choice, { ok: false }>);
}
/** Keeps what was chosen with the run, in the transaction that gives the step out: the room held, how often its AI was
 *  measured to be wrong, which AI answers, and that the work moved, once for each move. */
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
export function keepChosen(state: State, tx: Transaction, run: Run & { readonly work: Work }, chosen: Chosen): void {
  const now: Instant = state.instant();
  runIn(tx, sql`UPDATE ${WORK} SET hold = ${chosen.hold} WHERE n = ${run.n}`);
  // Of an AI for which none was measured nothing is said, whatever was of the one before.
  // canon:zq7qze — The system's judgment of a find is a labeled signal, never a grade, a stored score or a ranking
  const alarms = chosen.falseAlarms === null ? null : written(chosen.falseAlarms);
  runIn(tx, sql`UPDATE ${RUN} SET false_alarms = ${alarms} WHERE n = ${run.n}`);
  runIn(tx, sql`UPDATE ${ANSWER} SET ai = ${chosen.ai} WHERE n = ${run.n} AND answer = ${run.work.answer}`);
  const from = chosen.movedFrom;
  if (from === null) return;
  const [last] = state.rows(
    sql`SELECT from_account, to_account FROM ${MOVED} WHERE n = ${run.n} ORDER BY id DESC LIMIT 1`,
  );
  if (last?.from_account === from.account && last?.to_account === chosen.account) return;
  runIn(
    tx,
    sql`INSERT INTO ${MOVED} (n, project, at, from_account, to_account, why) VALUES (${run.n}, ${run.project}, ${now}, ${from.account}, ${chosen.account}, ${from.why})`,
  );
}
