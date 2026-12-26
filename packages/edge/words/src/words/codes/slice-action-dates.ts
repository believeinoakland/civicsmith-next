// The words of `slice/action-dates`' codes.

import type * as ActionDates from "@civicsmith/slice-action-dates";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<At<ActionDates.Disclosure, "discloses"> | ActionDates.OwedBy>;

export const actionDates = vocabulary<Met>()({
  override: "A rule of the team's was set aside.",
  checked_not_published: "It rests on a case that is checked and not yet published.",
  another_team: "It rests on another team's work.",
  them: "Theirs",
  us: "Your team's",
  undetermined: "Undetermined",
});
