// The words of `slice/steps`'s codes.

import type * as Steps from "@civicsmith/slice-steps";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Steps.StepPlace, "on">
  | At<Steps.StepDoer, "by">
  | Steps.StepState
  | At<Steps.StepDay, "stands">
  | Steps.StepOutcome
  | At<Steps.StepPlaceAsked, "on">
  | At<Steps.Awaited, "on">
  | Steps.StepWaitState
  | At<Steps.StepLook, "found">
  | At<Steps.ProductShown, "found">
  | Steps.TieMade
  | At<Steps.AwaitedAsked, "on">
  | At<Steps.StepsOf, "of">
  | At<Steps.StepAct, "did">
>;

export const steps = vocabulary<Met>()({
  questions: "For certain questions",
  project: "For a project",
  team: "For the whole team",
  member: "Done by a member",
  system: "Done by Civicsmith",
  planned: "Planned",
  under_way: "Under way",
  ended: "Ended",
  set_aside: "Set aside",
  ahead: "Still to come",
  near: "Soon",
  past: "Past its date",
  helped: "It helped",
  dead_end: "A dead end",
  step: "Another step",
  document: "A document",
  action: "An action",
  day: "A day",
  waiting: "Waiting",
  met: "What it waited for is here.",
  stuck: "What it waits for can't come any more.",
  undetermined: "Undetermined",
  look: "A search",
  product: "Something that came of it",
  question: "For a question",
  referred: "Another question draws on it.",
  unreferred: "A question no longer draws on it.",
  reworded: "Reworded",
  started: "Started",
  taken_over: "Taken over by another member",
  handed_to_run: "Handed to the assistant",
  outcome_judged: "A member said what it showed.",
  look_recorded: "A search was recorded.",
  by_hand: "A member added it.",
  by_act: "It came in for this step.",
  product_tied: "Something that came of it was added.",
  product_untied: "That something came of it was taken back.",
  found_later: "What was looked for came later.",
  wait_set: "It waits for something.",
  wait_ended: "A wait ended.",
  day_set: "Its date was set.",
  cost_added: "A cost was added.",
  cost_removed: "A cost was taken off.",
  expunged: "Words were removed for good.",
});

export const stepsStepProposalPropose = vocabulary<Codes<At<Steps.StepProposal, "propose">>>()({
  step: "A new step",
  refer: "Draw on a step already planned",
});
