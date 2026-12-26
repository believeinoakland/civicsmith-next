// What the contract's types must refuse. The compiler is the test: a line below that starts to compile fails the
// type-check, and so does one that must compile and stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type { WorkKind, WorkRequestId } from "@civicsmith/kernel-work";
import type { registerReplyFollower } from "@civicsmith/slice-action-dates";
import type { PlanId } from "@civicsmith/slice-plans";
import type {
  askForOptions,
  beforeReply,
  LegalBeside,
  OptionProposed,
  optionProposals,
  PLAN_WORK,
  proposeOption,
  ReplyRun,
  ReplyRuns,
  replyFollower,
  startedByReply,
} from "../contract.ts";

/** What an op refuses with. */
type Refuses<O> = O extends Op<infer _Input, infer _Answer, infer Refusal, infer _Class> ? Refusal : never;
/** What an op does: looks, proposes or is a member's own act. */
type Does<O> = O extends Op<infer _Input, infer _Answer, infer _Refusal, infer Nature> ? Nature : never;

/** Asking for options is a member's own act. */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
export const asking: Does<typeof askForOptions> = "authored";
/** The machine only proposes. */
// canon:peqeqq — A suggestion is kept apart and labeled as the machine's, and becomes an option only when a member adopts it
export const proposing: Does<typeof proposeOption> = "propose";
/** A hunch or a declared lens is refused as an option's support. */
// canon:tz8j21 — Bias is factored out of the action options, and a hunch is never shown as an option's support
export const hunch: Refuses<typeof proposeOption> = "support_is_hunch";
/** A proposal that lobbies for nothing named is refused. */
// canon:xhkyqk — What political accountability means, and lobbying only for legislation restoring an existing requirement
export const lobbying: Refuses<typeof proposeOption> = "requirement_missing";
/** A proposal carries no strength: the order it stands in is the only sign. */
// canon:ne30sk — Relevance is published as an order, never as a score
export const noScore: Extract<keyof OptionProposed, "score" | "strength" | "rank"> extends never ? true : false = true;

/** A legal option stands beside the profile's venues and organizations, which carry no order of merit. */
// canon:mfsxfm — Action plan
export const beside: Extract<keyof LegalBeside["organizations"][number], "recommended" | "rank"> extends never
  ? true
  : false = true;
/** What an op answers. */
type Answers<O> = O extends Op<infer _Input, infer Answer, infer _Refusal, infer _Class> ? Answer : never;
/** An earlier run is found again. */
// canon:yk45f5 — The planning run lists every option it proposes, with no cut-off
export const runs: "runs" extends keyof Answers<typeof optionProposals> ? true : false = true;

declare const follower: ReturnType<typeof replyFollower>;
/** What this package does as a reply is recorded is what `slice/action-dates` calls, and the member is shown it first. */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
export const followed: Parameters<typeof registerReplyFollower>[1] = follower;
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export const shownFirst: Does<typeof beforeReply> = "look";

/** The work a reply asks for names the reply, so the run that takes it is told which. */
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
type AskedOf<K> = K extends WorkKind<infer Ask, infer _Proposal> ? Ask : never;
export const withReply: AskedOf<typeof PLAN_WORK> = { plan: "", reply: { action: "", entry: "" } };
// @ts-expect-error a request that says nothing of a reply is not one
export const replyUnsaid: AskedOf<typeof PLAN_WORK> = { plan: "" };
/** Whether such runs are on, and whether one may be opened for a plan, are asked before there is a request to give. */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
export const noRequestYet: WorkRequestId extends Parameters<ReplyRuns["on" | "stands"]>[number] ? false : true = true;
export const oneAtATime: Awaited<ReturnType<ReplyRuns["stands"]>> = "run_going";
/** The member is told each run started, or why one was not. */
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export const receipt: Does<typeof startedByReply> = "look";
export const eachNamed: ReplyRun["plan"] extends PlanId ? true : false = true;
/** One refused names the request that stays with the member, and why. */
// @ts-expect-error a refusal leaves a request, and the receipt names it
export const refusedUnsaid: ReplyRun = { plan: "" as PlanId, refused: "run_going" };
