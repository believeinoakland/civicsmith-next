// A run as its row has it, and the questions about it that many ask, each answered here alone: who sees it and as whom;
// what kind it is; how it stands; whether its member is there; whether its AI may still have what it is over; and which
// answer a mark is of.
import type { AiAsked, Bound, Bounds, StepName } from "@civicsmith/fleet-agent";
import type { AiPart } from "@civicsmith/found-ai-gate";
import type { JobName } from "@civicsmith/found-ai-jobs";
import type { RunContext } from "@civicsmith/kernel-credentials";
import { type Id, type Instant, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, RunId } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { AccountOwner, AiAccountId } from "@civicsmith/slice-ai-accounts";
import type { AiId } from "@civicsmith/slice-ai-catalog";
import type { Chosen, UseHoldId } from "@civicsmith/slice-ai-use";
import type { LensStamp } from "@civicsmith/slice-bias";
import { questionOf } from "@civicsmith/slice-inquiry";
import { gate } from "@civicsmith/slice-project-stances";
import { type RunKind, type RunOpenedBy, runKind } from "@civicsmith/slice-run-kinds";
import type * as States from "@civicsmith/slice-run-states";
import type * as C from "../contract.ts";
import { ATTENDED_MINUTES } from "./declare.ts";
import type { State } from "./state.ts";
import { ANSWER, RUN, WORK } from "./tables.ts";
import { accept, asText, orNothing, readBack, refuse } from "./values.ts";

/** A run that no longer waits to be opened has an id. */
export type Run = {
  readonly n: number;
  readonly run: RunId | null;
  readonly credential: string | null;
  /** The name its calls are made by, once one was. */
  readonly caller: string | null;
  readonly openedBy: RunOpenedBy;
  readonly part: AiPart;
  readonly member: Actor | null;
  readonly mintedBy: Actor;
  readonly over: RunContext;
  readonly project: Id<string> | null;
  readonly shown: string | null;
  readonly request: string | null;
  readonly workKind: string | null;
  readonly step: Id<string> | null;
  readonly remakes: RunId | null;
  readonly instructions: readonly string[];
  readonly told: string | null;
  readonly lens: LensStamp;
  readonly question: string | null;
  readonly bar: States.RunConditions["bar"];
  readonly allowed: Bounds;
  readonly opened: Instant;
  readonly moved: Instant;
  readonly end: { readonly at: Instant; readonly end: States.RunEnd } | null;
  /** That it ended here, and not by its team's copy being put back. */
  readonly finished: boolean;
  readonly remade: C.RunShown["remade"];
  readonly work: Work | null;
};
/** How far a run has come that has not ended. */
export type Work = {
  readonly state: "opening" | "working" | "waiting" | "between";
  readonly since: Instant;
  readonly answer: number;
  readonly stretch: string | null;
  readonly begun: Instant | null;
  readonly bearerEnds: Instant | null;
  readonly takenUp: boolean;
  readonly step: string | null;
  readonly stepName: States.RunStepName | null;
  readonly pass: number;
  /** The step of the table that was done last, and the id of the last that an AI was asked for. */
  readonly did: StepName | null;
  readonly done: string | null;
  readonly silences: number;
  readonly heard: Instant | null;
  readonly wait: WaitKept | null;
  readonly hold: UseHoldId | null;
  readonly attended: Instant | null;
  readonly agreed: C.AssistantAsked["agreed"];
  readonly picked: AiAccountId | null;
  /** Whose the account picked is, where they set the run to move to it: agreed to with the pick, and gone with it. */
  readonly pickedPayer: AccountOwner | null;
  /** The move its member set, with whose account that was as they set it. */
  readonly moves: { readonly at: Instant; readonly to: AiAccountId; readonly payer: AccountOwner } | null;
  /** That the run began at a reply, and the project whose account it is chosen for, that of the action replied to. */
  readonly replyIn: { readonly project: Id<string> | null } | null;
  readonly chosenAgain: boolean;
  /** The tokens that the step's next call sends, where the room it had was too little for it; `null` until one was. */
  readonly reads: number | null;
  /** What the step was given out with; `null` for one that nobody was given yet. */
  readonly asks: Asks | null;
  /** The bound that a use of a tool met, for which the run ends once its pass does. */
  readonly short: { readonly bound: Bound; readonly at: States.RunStepName } | null;
  /** What it is asked as through the exchange (`jobs.ts`), `null` for a run that goes the way of its part. */
  readonly job: JobName | null;
};
/** What a step was given out with: the AI, which search it is to use, and the room it has on the account. */
export type Asks = {
  readonly step: string;
  readonly ai: AiAsked;
  readonly named: AiId;
  readonly searches: "own" | "system" | "none";
  readonly room: Chosen["room"];
  /** The most tokens that one call may write, where that isn't as many as usual. */
  readonly writes?: number;
  /** The account it was chosen on, and whose that is. */
  readonly on: Pick<Chosen, "account" | "payer">;
};
/** What a run waits for, as its row holds it: a sign-in's address is a word of the run's, and stands with them. */
export type WaitKept =
  Exclude<States.RunWait, { readonly for: "login" }> | Omit<Extract<States.RunWait, { for: "login" }>, "address">;

const instant = (value: unknown) => orNothing(value, asText) as Instant | null;
const typed = <T>(value: unknown) => orNothing(value, asText) as T | null;

/** The account that stopped a run, as the answer it was at has it, whose rows no copy takes along. A reading's own end
 *  is not the run's. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
const stoppedBy = ({ code, came }: Row): States.StoppedBy | null => {
  const end = orNothing(came, readBack<States.RunEnd>);
  return end?.why === "refused" && end.code === code ? end.by : null;
};
const endOf = (row: Row): States.RunEnd =>
  (row.why === "bound"
    ? { why: "bound", bound: row.bound, at: row.at_step }
    : row.why === "refused"
      ? { why: "refused", code: row.code, by: stoppedBy(row) }
      : { why: row.why }) as States.RunEnd;

const ofNow = <T>(kept: T | null, is: (kept: T) => boolean): T | null => (kept !== null && is(kept) ? kept : null);
/** A run with its work beside it. One without either an end or its work came with a team's copy that was put back, whose
 *  credentials came with none of their bearers: it reads as ended when it last moved. */
const runFrom = (row: Row): Run => {
  const work: Work | null =
    row.state === null || row.state === undefined
      ? null
      : {
          state: asText(row.state) as Work["state"],
          since: asText(row.since) as Instant,
          answer: Number(row.answer),
          stretch: typed(row.stretch),
          begun: instant(row.begun),
          bearerEnds: instant(row.bearer_ends),
          takenUp: Number(row.taken_up) === 1,
          step: typed(row.at_work),
          stepName: typed(row.step_name),
          pass: Number(row.pass),
          did: typed(row.did),
          done: typed(row.done),
          silences: Number(row.silences),
          heard: instant(row.heard),
          wait: orNothing(row.wait, readBack<WaitKept>),
          hold: typed(row.hold),
          attended: instant(row.attended),
          agreed: readBack(row.agreed),
          picked: typed(row.picked),
          pickedPayer: orNothing(row.picked_payer, readBack<AccountOwner>),
          moves:
            row.moves_at === null
              ? null
              : {
                  at: asText(row.moves_at) as Instant,
                  to: asText(row.moves_to) as AiAccountId,
                  payer: readBack(row.moves_payer),
                },
          replyIn: orNothing(row.reply_in, readBack<Work["replyIn"]>),
          chosenAgain: Number(row.chosen_again) === 1,
          reads: orNothing(row.reads, Number),
          job: typed(row.job),
          asks: ofNow(orNothing(row.asks, readBack<Asks>), (asks) => asks.step === row.at_work),
          short: ofNow(
            orNothing(row.short, readBack<NonNullable<Work["short"]> & { readonly answer: number }>),
            (short) => short.answer === Number(row.answer),
          ),
        };
  const moved = asText(row.moved) as Instant;
  const end =
    row.ended_at !== null
      ? { at: asText(row.ended_at) as Instant, end: endOf(row) }
      : work === null
        ? { at: moved, end: { why: "credential_ended" } as const }
        : null;
  return {
    n: Number(row.n),
    run: typed(row.run),
    credential: typed(row.credential),
    caller: typed(row.caller),
    openedBy: asText(row.opened_by) as RunOpenedBy,
    part: asText(row.part) as AiPart,
    member: typed(row.member),
    mintedBy: asText(row.minted_by) as Actor,
    over: (row.item === null ? { kind: "record" } : { kind: row.over_kind, item: row.item }) as RunContext,
    project: typed(row.project),
    shown: typed(row.shown),
    request: typed(row.request),
    workKind: typed(row.work_kind),
    step: typed(row.step),
    remakes: typed(row.remakes),
    instructions: readBack(row.instructions),
    told: typed(row.told),
    lens: readBack(row.lens),
    question: typed(row.question),
    bar: orNothing(row.bar, readBack<States.RunConditions["bar"]>),
    allowed: readBack(row.allowed),
    opened: asText(row.opened) as Instant,
    moved,
    end,
    finished: row.finished !== null,
    remade: orNothing(row.remade, readBack<NonNullable<C.RunShown["remade"]>>),
    work,
  };
};
const load = (state: State, by: { readonly n?: number; readonly run?: string }): Run | null => {
  const [row] = state.rows(
    sql`SELECT r.*, w.state, w.since, w.answer, w.stretch, w.begun, w.bearer_ends, w.taken_up, w.step AS at_work, w.step_name, w.pass, w.did, w.done, w.silences, w.heard, w.wait, w.hold, w.attended, w.agreed, w.picked, w.picked_payer, w.moves_at, w.moves_to, w.moves_payer, w.reply_in, w.chosen_again, w.reads, w.asks, w.short, w.job, (SELECT a.came FROM ${ANSWER} a WHERE a.n = r.n AND a.over_at = r.ended_at ORDER BY a.answer DESC LIMIT 1) AS came FROM ${RUN} r LEFT JOIN ${WORK} w ON w.n = r.n WHERE r.n = ${by.n ?? null} OR r.run = ${by.run ?? null}`,
  );
  return row === undefined ? null : runFrom(row);
};
/** A run as it stands now, by its own number; for whoever holds it already and waited since, and for a list. */
export const runAt = (state: State, n: number): Run | null => load(state, { n });
/** A run by its id, for this package's own work. It applies no sight: a call reaches a run by `runFor` alone. */
export const runKept = (state: State, run: string): Run | null => load(state, { run });

/** What a run may use and be over, and whether it is shared, as `slice/run-kinds` alone says it. */
export const kindOf = (run: Pick<Run, "openedBy" | "part">): RunKind => runKind(run.openedBy, run.part);
/** The uses a run has now: its kind's, but for words drafted for a member whose suggestions are off, which are made from
 *  what they typed alone. */
// canon:7rprh4 — "Help me write this" never adds a fact, is never offered in a reason or on a refused or irreversible act
export const usesOf = (state: State, run: Pick<Run, "openedBy" | "part" | "member">): RunKind["uses"] =>
  run.openedBy === "draft" && (run.member === null || !state.given.suggestions(run.member)) ? [] : kindOf(run).uses;

// ---- who sees a run ----

/** Whether the call may read what a run is over; as `opened`, where a published case alone lets it in. */
export function overSeen(state: State, ctx: CallContext, over: RunContext): "seen" | "opened" | null {
  if (over.kind === "record") return "seen";
  if (over.kind === "question") return questionOf(state.given.inquiries, ctx, over.item).ok ? "seen" : null;
  const letIn = gate(state.given.stances, ctx, over.item);
  return letIn.ok ? (letIn.value.reads === "opened" ? "opened" : "seen") : null;
}
/** Whether whoever sees what a run is over sees the run too: where its kind is shared, and it is not over the record
 *  alone. */
export const isShared = (run: Run): boolean => kindOf(run).shared && run.over.kind !== "record";
/** As whom a call sees a run, or `null`: its member, and the run itself, whose credential acts for them; or a teammate,
 *  where it is shared, and they see now what it is over. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export function seenAs(state: State, ctx: CallContext, run: Run): "member" | "teammate" | null {
  if (run.run === null || run.work?.state === "opening") return null;
  if (ctx.run !== null) {
    if (ctx.run.id === run.run) return "member";
  } else if (run.member !== null && ctx.class === "interface" && ctx.caller === run.member) return "member";
  if (!isShared(run)) return null;
  return overSeen(state, ctx, run.over) === null ? null : "teammate";
}
/** The only way to a run for a call: one it may not see is not there for it. */
export function runFor(
  state: State,
  ctx: CallContext,
  asked: string,
): { readonly run: Run; readonly as: "member" | "teammate" } | null {
  const run = runKept(state, asked);
  const as = run === null ? null : seenAs(state, ctx, run);
  return run === null || as === null ? null : { run, as };
}
/** Whether a call is a member's own session: every op here is for one alone. */
export const inSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;
/** A run of the caller's own, in a session of theirs: what every act on a run asks before it judges anything else. */
// canon:r5nsz0 — A run is driven and closed only by its principal
export function ownRun(state: State, ctx: CallContext, asked: string): Outcome<Run, "not_a_session" | "run_absent"> {
  if (!inSession(ctx)) return refuse("not_a_session");
  const seen = runFor(state, ctx, asked);
  return seen?.as === "member" ? accept(seen.run) : refuse("run_absent");
}

// ---- whether it may go on ----

/** Whether a member's being there counts for a run: for a standing question's reading nobody is there, nor for a run
 *  that explores. */
export const mayBeAttended = ({ openedBy }: Pick<Run, "openedBy">): boolean =>
  openedBy !== "standing" && openedBy !== "exploring";
/** Whether the run's member is there: by the act that started it, and each saying since. */
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
export const attended = (state: State, run: Run): boolean =>
  mayBeAttended(run) &&
  run.work !== null &&
  run.work.attended !== null &&
  state.now() - Date.parse(run.work.attended) < ATTENDED_MINUTES * 60_000;

/** Why a run's AI may not have what the run is over, or `null` where it may: the end that comes of it, or that it can't
 *  be told now, which is waited out. Asked under the run's own context at each request of the worker's, and under its
 *  member's by an act of theirs that finds it open; whether its question is still open to a run is asked under the
 *  first alone, since a member may see a question that no run over it could read. */
// canon:50n2r8 — Keep-away binds every account
// canon:hjk254 — The assistant never reads material under a keep-away limit
export function barred(
  state: State,
  ctx: CallContext | null,
  run: Run,
): { readonly end: States.RunEnd } | { readonly wait: Extract<WaitKept, { readonly for: "until" }> } | null {
  const { given } = state;
  const refused = (code: string) => ({ end: { why: "refused", code: code as ForeignCode, by: null } as const });
  if (!given.activeMember(run.member ?? run.mintedBy)) return { end: { why: "credential_ended" } };
  if (run.project !== null && ctx !== null) {
    const position = given.position(ctx, run.project);
    if (position !== "joined" && position !== "owner") {
      // Kept from AI, a project is out of the run's own sight as well, and that is the truer word for it.
      const kept = given.materialForAi([run.project]);
      if (kept.ok || ctx.run === null) return refused("not_joined_participant");
    }
  }
  if (run.over.kind === "question" && ctx?.run?.id === run.run && overSeen(state, ctx, run.over) === null)
    return refused("subject_absent");
  const kept = given.materialForAi(run.project === null ? [] : [run.project]);
  if (kept.ok) return null;
  return kept.code === "keep_away_unready" || kept.code === "keep_away_unreadable"
    ? { wait: { for: "until", until: null, by: null } }
    : refused(kept.code);
}

// ---- its answers ----

/** An answer as its row has it, which stays when its words go. */
export type Answer = {
  readonly answer: number;
  readonly act: string;
  readonly news: string | null;
  readonly part: AiPart;
  readonly ai: string | null;
  readonly instructions: string | null;
  readonly gave: string | null;
  readonly over: Instant | null;
  readonly came: States.RunEnd | null;
  readonly taken: Instant | null;
  readonly forgotten: Instant | null;
};
export const answersOf = (state: State, run: Pick<Run, "n">): readonly Answer[] =>
  state.rows(sql`SELECT * FROM ${ANSWER} WHERE n = ${run.n} ORDER BY answer`).map((row) => ({
    answer: Number(row.answer),
    act: asText(row.act),
    news: typed(row.news),
    part: asText(row.part) as AiPart,
    ai: typed(row.ai),
    instructions: typed(row.instructions),
    gave: typed(row.gave),
    over: instant(row.over_at),
    came: orNothing(row.came, readBack<States.RunEnd>),
    taken: instant(row.taken),
    forgotten: instant(row.forgotten),
  }));
/** An answer's mark: which of a run's it is, and nothing of what it says. */
// canon:7z23py — Transcripts are internal notes, never in the record
export const markOf = (state: State, run: Pick<Run, "run">, answer: number): C.AnswerMark =>
  sha256(state.digest("mark", String(run.run), answer)) as string as C.AnswerMark;
/** Which of a run's answers a mark is of, or `null` for one this run never gave. */
export const answerOf = (state: State, run: Run, mark: string): Answer | null =>
  answersOf(state, run).find(({ answer }) => markOf(state, run, answer) === mark) ?? null;
