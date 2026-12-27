// The words of `slice/citing`'s codes.

import type { OfficeAnswerPart } from "@civicsmith/slice-basis";
import type * as Citing from "@civicsmith/slice-citing";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<At<Citing.ExpungedPlace, "at">>;
/** What a refusal tells as a fact of its own: the part of an answer on an office that is at fault. */
type Told = OfficeAnswerPart;
/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "basis.office-answer-part": ["office", "duty", "did", "cause", "effect", "action"],
} as const satisfies Elsewhere<Met | Told>;

export const citing = vocabulary<Met | Told, Record<never, never>, typeof ELSEWHERE>()(
  {
    version: "A version",
    wait: "A wait",
    surfaced_why: "Why the assistant raised it",
    words: "Its words",
    note: "A note",
    ground: "A set of reasons",
  },
  ELSEWHERE,
);

export const citingNarrowerPartBecause = vocabulary<Codes<At<Citing.NarrowerPart, "because">>>()({
  mention: "It names what the question is about.",
  marked_by_assistant: "Marked by the assistant",
  marked_by_member: "Marked by a member",
});

export const citingLegInIn = vocabulary<Codes<At<Citing.LegIn, "in">>>()({
  version: "A version",
  live: "The answer as it stands",
});
