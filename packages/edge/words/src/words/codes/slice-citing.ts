// The words of `slice/citing`'s codes.

import type * as Citing from "@civicsmith/slice-citing";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<At<Citing.ExpungedPlace, "at">>;

export const citing = vocabulary<Met>()({
  version: "A version",
  wait: "A wait",
  surfaced_why: "Why the assistant raised it",
  words: "Its words",
  note: "A note",
  ground: "A set of reasons",
});

/** Which words of a conclusion say whether somebody followed a rule. */
export const citingIn = vocabulary<Codes<Citing.AccusingIn | At<Citing.VersionListed, "accuses.in">>>()({
  claim: "What the reading says",
  reasons: "A set of reasons",
  falsifier: "What would change it",
  beside: "What is said beside it",
});

export const citingNarrowerPartBecause = vocabulary<Codes<At<Citing.NarrowerPart, "because">>>()({
  mention: "It names what the question is about.",
  marked_by_assistant: "Marked by the assistant",
  marked_by_member: "Marked by a member",
});

export const citingLegInIn = vocabulary<Codes<At<Citing.LegIn, "in">>>()({
  version: "A version",
  live: "The answer as it stands",
});
