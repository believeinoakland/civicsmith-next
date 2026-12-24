// The words of `slice/understanding`'s codes.

import type * as Understanding from "@civicsmith/slice-understanding";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Understanding.HypothesisKind
  | Understanding.HypothesisState
  | At<Understanding.Hypothesis, "is">
  | At<Understanding.HypothesisAct, "did">
  | Understanding.Bears
  | At<Understanding.ProposalDecided, "did">
  | At<Understanding.ProposalDecided, "taken">
  | At<Understanding.AspirationScope, "of">
  | Understanding.AspirationState
  | Understanding.GoalState
  | At<Understanding.PursuitEntry, "what">
  | Understanding.NoticedState
  | Extract<Understanding.NoticedSource, string>
  | At<Understanding.NoticedDecided, "now">
  | At<Understanding.WordsKept, "on">
  | At<Understanding.WordsKept, "text">
>;

export const understanding = vocabulary<Met>()({
  cause: "One thing led to another",
  identity: "Two entries are the same",
  relation: "Two things are connected",
  flow: "Something went from one to the other",
  other: "Something else",
  held: "Held",
  withdrawn: "Withdrawn",
  hypothesis: "Hypothesis",
  revised: "Revised",
  for: "Speaks for it",
  against: "Speaks against it",
  neither: "Would be there either way",
  taken_up: "Taken up",
  set_aside: "Set aside",
  as_proposed: "As proposed",
  edited: "Edited",
  own_words: "In the member's own words",
  team: "Your team's",
  project: "A project's",
  member: "A member's own",
  retired: "Retired",
  open: "Open",
  closed: "Closed",
  declared: "Declared",
  dead_end: "A dead end",
  goal_opened: "A goal was declared.",
  goal_closed: "A goal was closed.",
  objective_linked: "A project's objective serves a goal.",
  objective_unlinked: "A project's objective no longer serves a goal.",
  finding_adopted: "Something noticed was adopted.",
  finding_deferred: "Something noticed was deferred.",
  finding_set_aside: "Something noticed was set aside.",
  request_made: "A request was made.",
  measured: "A measurement was taken.",
  adopted: "Adopted",
  asked: "Asked about",
  deferred: "Deferred",
  money_detector: "A check over amounts of money",
  interest_check: "A check over people and bodies",
  pattern: "A pattern in the record",
  overdue_obligation: "Something overdue",
  noticed: "Noticed now",
  no_longer: "No longer noticed",
  unread: "Can't be read right now",
  bearing: "How something bears on a hypothesis",
  reevaluation: "A member's record that they looked again",
  aspiration: "An aspiration",
  departure: "Where a project stands on an aspiration",
  contact: "Whether two aspirations contradict each other",
  goal: "A goal",
  objective_link: "Whether an objective serves a goal",
  statement: "What it says",
  bounds: "What bounds it",
  why: "Why",
  taught: "What it taught",
  note: "A note",
});
