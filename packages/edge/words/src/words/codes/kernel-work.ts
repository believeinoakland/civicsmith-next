// The words of `kernel/work`'s codes.

import type * as Work from "@civicsmith/kernel-work";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<At<Work.AsProposed, "uptake"> | At<Work.Edited<never>, "uptake"> | At<Work.OwnWords<never>, "uptake">>;

export const work = vocabulary<Met>()({
  as_proposed: "Taken up as the assistant proposed it",
  edited: "Taken up with changes by a member",
  own_words: "Written in the member's own words",
});
