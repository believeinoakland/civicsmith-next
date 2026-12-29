// The words of `slice/plan-replies`' codes: why no run looks for options after a reply, what became of a proposal, and
// what a plan's line of time says was done or is still to come.

import type * as PlanReplies from "@civicsmith/slice-plan-replies";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which part of what was given is at fault. The contract has no type of it. */
type Told = "why" | "from" | "reason" | "order" | "demand" | "demand_kind";

/** The codes a person meets in this package's answers. */
type Met = Codes<
  | PlanReplies.ReplyRunsOff
  | PlanReplies.RunGoing
  | Extract<PlanReplies.OptionProposed["became"], string>
  | At<PlanReplies.PlanMoment["is"], "at">
>;

export const planReplies = vocabulary<Met | Told>()({
  reply_runs_off:
    "because whoever owns the account that would pay has not switched on starting the assistant as a reply is recorded",
  run_going: "because the assistant is looking for options for this plan already",

  set_aside: "Set aside",

  start: "A phase starts",
  checkpoint: "Checkpoint",

  why: "Why",
  from: "What it was reasoned from",
  reason: "The reason",
  order: "The court order",
  demand: "The demand",
  demand_kind: "The kind of demand",
});

/** What was done to an action or an escalation, or can be done next, on a plan's line of time. */
export const planMomentDid = vocabulary<At<PlanReplies.PlanMoment["is"], "did">>()({
  started: "Started",
  ended: "Ended",
  reopened: "Taken up again",
  opened: "Opened",
  advanced: "Moved to this stage",
  suspend: "Suspended",
  resume: "Resumed",
  stop: "No longer pursued",
  reopen: "Taken up again",
  proposed: "May move to this stage",
});
