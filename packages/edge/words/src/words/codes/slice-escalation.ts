// The words of `slice/escalation`'s codes: the stages, how an escalation stands and ended, what a next stage lacks, what
// a member found of a response, and what was done.

import type * as Escalation from "@civicsmith/slice-escalation";
import { type AnswerOf, type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which part of what was given is at fault. The contract has no type of it. */
type Told = "reason" | "purpose" | "responses" | "norms";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Escalation.Stage
  | Escalation.EscalationState
  | Escalation.EscalationEnding
  | Escalation.EscalationListed["breach"]
  | Escalation.AccountabilityPurpose
  | At<Escalation.OfficeStanding, "is" | "by">
  | Escalation.Evaluation
  | Escalation.StillLacks
  | Escalation.PursuitChange
  | At<Escalation.Written, "gone">
  | At<Escalation.ExitShown, "norms.now">
  | At<Escalation.ShownNoBreach, "changes.moved">
  | At<Escalation.ExitShown, "consequences">
>;
/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  determinations: ["live", "superseded", "expunged", "source"],
  "rule-questions": ["followed", "not_followed", "asked_nothing", "no_measure"],
  "norm-answers": ["answer", "norm", "list"],
  "breach-effects": ["addressed", "not_addressed", "none_recorded"],
} as const satisfies Elsewhere<Met>;

export const escalation = vocabulary<Met | Told, Readonly<Record<never, never>>, typeof ELSEWHERE>()(
  {
    documentation: "Discovery and documentation",
    notification: "Notifying the office",
    clock: "Waiting for its answer",
    response_evaluation: "Judging its response",
    legal_tools: "Legal tools",
    sustained_attention: "Sustained attention",
    political_accountability: "Political accountability",

    open: "Open",
    suspended: "Suspended",
    stopped: "No longer pursued",
    ended: "Ended",
    restored: "All that there was to put right was put right, and so was what came of it.",
    no_breach:
      "As “no breach”. Its page says of each rule what the evidence shows, on which part of it, and what wasn't looked at.",
    none_shown: "The evidence shows no breach now. That isn't to say that there was none.",

    official_request: "To ask an elected office to act on this",
    oversight_request: "To ask for oversight",
    audit_request: "To ask for an audit",
    testimony: "To testify",
    enforcing_legislation: "To support legislation that restores or enforces a rule already there",
    profile: "By the profile of your place",
    undetermined: "Undetermined",

    complied: "It did all that was asked.",
    partial: "It did part of what was asked.",
    denied: "It refused.",
    none: "Nothing came back in time.",

    live_determination:
      "A determination that stands, while the evidence shows that a rule this is about wasn't followed",
    attached_action: "An action attached at this stage",
    sending: "Something sent under it",
    reply: "A reply, or a record that none came",
    stated_date: "A date stated on the action",
    date_of_theirs: "A date that the office owes",
    date_passed: "That date to pass",
    evaluation: "A member's judgment of the response",
    found_short: "A judgment that the office didn't do all that was asked",
    no_reply_owed: "The office owes no reply, so waiting alone leads nowhere",
    date_uncertain: "It can't be told whether that date passed",

    suspend: "Suspend",
    resume: "Resume",
    stop: "Stop pursuing it",
    reopen: "Reopen",

    reason: "The reason",
    purpose: "The purpose",
    responses: "The replies judged",
    norms: "The rules",
  },
  ELSEWHERE,
);

/** Each act on an escalation, as its history says it. */
export const escalationActDid = vocabulary<Codes<Escalation.EscalationAct["did"]>>()({
  opened: "Opened",
  attached: "Attached an action",
  evaluated: "Judged a response",
  advanced: "Moved on to the next stage",
  declined: "Declined to move on",
  suspend: "Suspended",
  resume: "Resumed",
  stop: "Stopped pursuing it",
  reopen: "Reopened",
  ended: "Ended",
  taken_up: "Took it up",
  expunged: "Removed words for good",
});

/** Whether the team pursues a breach. */
export const escalationWhether = vocabulary<Codes<At<AnswerOf<typeof Escalation.whetherEscalated>, "stands">>>()({
  escalated: "Your team escalated this.",
  declined: "Your team said why it doesn't pursue this now.",
  neither: "Nobody has escalated this, or said why not.",
});
