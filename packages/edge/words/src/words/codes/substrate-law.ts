// The words of `substrate/law`'s codes.

import type * as Law from "@civicsmith/substrate-law";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<At<Law.Rank, "undetermined"> | Law.ReadingLimit | Law.ForceNotLaws>;

export const law = vocabulary<Met>()({
  no_source_matches: "because the places your team works in name no such source of law",
  level_unstated: "because it isn't said at which level of government it stands",
  rank_unstated: "because it isn't said how it ranks",
  profiles_withheld: "because the places your team works in disagree",
  no_profile_active: "because your team has chosen no place to work in yet",
  not_in_force_answered: "It can't be told whether this is in force.",
  no_definition_linked: "No definition is linked to its words.",
  related_undetermined: "Something read with it may not apply, or only to a part of it.",
  force_not_laws: "A law's words require, recommend or allow, and nothing else.",
});
