// The words of `slice/inquiry`'s codes, those it passes on from `slice/question-keeping` among them.

import type * as Inquiry from "@civicsmith/slice-inquiry";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which text of a wait it is about. The contract has no type of it. */
type Told = "awaited" | "awaited_from";
/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Inquiry.QuestionState
  | At<Inquiry.QuestionOrigin, "from">
  | Inquiry.HunchCleared
  | Inquiry.VersionState
  | Inquiry.WaitState
  | Inquiry.NobodyActed
>;

export const inquiry = vocabulary<Met | Told>()({
  surfaced: "Raised by the assistant",
  open: "Open",
  deferred: "Put off",
  dismissed: "Dismissed",
  concluded: "Concluded",
  divided: "Divided",
  evidenced: "Something now shows it.",
  holds_without: "The answer holds without it.",
  suggested: "Suggested",
  considering: "Being considered",
  accepted: "Accepted",
  rejected: "Rejected",
  waiting: "Waiting",
  due: "Due",
  looked: "Looked at again",
  ended: "Ended",
  member: "A member asked it.",
  machine: "The assistant raised it.",
  division: "It was divided from another question.",
  package: "It came from something else in Civicsmith.",
  no_member_acted: "Nobody acted on it for 30 days.",
  awaited: "What is awaited",
  awaited_from: "Who it is awaited from",
});
