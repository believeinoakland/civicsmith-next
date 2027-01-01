// The words of `slice/assistant`'s codes, and of `slice/run-states`', by which it tells how a run stands: where a piece of the assistant's work stands, what it waits for, how it ended,
// and what a member says was wrong in an answer.

import type { Bound } from "@civicsmith/fleet-agent";
import type * as Assistant from "@civicsmith/slice-assistant";
import type * as RunStates from "@civicsmith/slice-run-states";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: what of the things a member was shown is another now, and which bound was
 *  asked for. The contract has no type of the first. */
type Told = "asked" | "part" | "bounds" | "turns_left_out" | "payer" | "recipient" | "estimate" | "hour_passed" | Bound;

/** The codes a person meets in this package's answers. */
type Met = Codes<
  | Extract<RunStates.RunConditions["bar"], string>
  | RunStates.AssistantRunState["state"]
  | RunStates.RunStanding["state"]
  | Extract<Assistant.RunMade["as"], string>
  | Assistant.WrongBecause
>;

const ELSEWHERE = {
  agent: ["minutes", "passes", "calls", "tokens", "sent", "looks", "pages", "web", "captures", "proposals"],
} as const satisfies Elsewhere<Met | Told>;

export const assistant = vocabulary<Met | Told, Record<never, never>, typeof ELSEWHERE>()(
  {
    asked: "What is asked",
    part: "The kind of work",
    bounds: "How much it may do",
    turns_left_out: "How much of your conversation is left out",
    payer: "Who pays",
    recipient: "Who receives what is sent",
    estimate: "What it may cost",
    hour_passed: "The time: it was shown more than an hour ago",

    withheld: "Not shown, since you no longer take part in the project",

    working: "At work",
    waiting: "Waiting",
    between_readings: "Waiting for something new to read",
    ended: "Ended",

    not_known: "Whether it was taken in can't be told any more",

    misread: "It misread what it quotes",
    wrong_rule: "It used a rule that doesn't govern this",
    not_in_force: "It used a rule that wasn't in force then",
    exception_missed: "It missed an exception or a definition",
    held_after_all: "Your team holds what it said was missing",
    record_lacked: "Your team didn't hold what it needed",
    other: "Something else",
  },
  ELSEWHERE,
);

/** What a piece of work waits for. */
export const assistantRunWaitFor = vocabulary<Codes<At<RunStates.RunWait, "for">>>()({
  estimate: "You, to see what it would take and accept",
  payer: "You, to agree that somebody else pays from here on",
  recipient: "You, to be told who receives what is sent",
  provider_down: "The provider, which is not answering or very slow",
  member: "You: the provider doesn't allow this work while nobody is there",
  until: "A limit to begin again, other work to end, or its next try",
  captures: "The pages it asked for to be captured",
  login: "A sign-in at a site it wants to read",
  paused: "The provider to answer again",
});

/** How a piece of work ended. */
export const assistantRunEndWhy = vocabulary<Codes<At<RunStates.RunEnd, "why">>>()({
  finished: "It did what it was asked",
  nothing_new: "Looking further would have added nothing",
  stopped: "Its member stopped it",
  unreadable: "Its AI's answers couldn't be read",
  declined: "Its AI declined to answer",
  too_long: "There was more to send than its AI takes",
  form_refused: "Its provider didn't take what was sent in the form it was sent in",
  no_sign_of_life: "It gave no sign of life any more",
  credential_ended: "Its time was over, or its member left",
  bound: "It reached a limit it was given",
  refused: "No account could serve it, or something it rests on was withdrawn",
});

/** Why what a standing question turned up was read by no machine. */
type NotRead = Codes<
  Extract<
    Assistant.NewsNotRead,
    "reading_off" | "credential_ended" | "member_left" | "project_not_open" | "reading_ended"
  >
>;
export const assistantNewsNotRead = vocabulary<NotRead>()({
  reading_off: "because reading what this question turns up is not allowed, or was stopped",
  credential_ended: "because the time that was set for this reading is over",
  member_left: "because its member is no longer there",
  project_not_open: "because its project isn't open",
  reading_ended: "because the reading ended before it came to an answer",
});
