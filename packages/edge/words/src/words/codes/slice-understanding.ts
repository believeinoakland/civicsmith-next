// The words of `slice/understanding`'s codes.

import type * as Understanding from "@civicsmith/slice-understanding";
import { type AnswerOf, type At, type Codes, vocabulary } from "../../bind.ts";

/** Which text is refused, as a fact tells it (`field`). */
type Told = "statement" | "reason" | "why" | "how" | "contributes" | "note";
/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | Understanding.HypothesisKind
  | Understanding.HypothesisState
  | At<Understanding.HypothesisAct, "did">
  | Understanding.Bears
  | At<Understanding.ProposalDecided, "did">
  | Understanding.NoticedSource
  | Understanding.NoticedState
  | At<Understanding.NoticedDecision, "did">
  | At<Understanding.NoticedDecided, "now">
  | At<Understanding.HypothesisWordsKept, "on">
  | At<AnswerOf<typeof Understanding.expungeFromHypotheses>, "expunged">
>;

export const understanding = vocabulary<Met>()({
  statement: "What it says",
  reason: "Reason",
  why: "Why",
  how: "How it was worked out",
  contributes: "What each thing adds",
  note: "Note",
  cause: "One thing led to another",
  identity: "Two are the same",
  relation: "Two are connected",
  flow: "Something went from one to the other",
  other: "Something else",
  held: "Held",
  revised: "Reworded",
  withdrawn: "Withdrawn",
  for: "Speaks for it",
  against: "Speaks against it",
  neither: "Would be there either way",
  taken_up: "Taken up",
  set_aside: "Set aside",
  money_detector: "A check over money",
  interest_check: "A check over people and organizations",
  pattern: "A pattern in how powers are used",
  overdue_obligation: "An obligation past its date",
  open: "Not decided yet",
  adopted: "Taken into the project's objective",
  asked: "Made a question",
  deferred: "Left for later",
  reopened: "Brought back",
  noticed: "Noticed now",
  no_longer: "Not noticed any more",
  unread: "It can't be told just now",
  hypothesis: "A hypothesis",
  bearing: "What speaks for or against it",
  not_said: "This was looked at. Whether there was anything to remove is not told.",
});
