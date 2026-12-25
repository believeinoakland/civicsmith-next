// The words of `intake/member-sign-ins`' codes.

import type * as MemberSignIns from "@civicsmith/intake-member-sign-ins";
import { type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<MemberSignIns.HandOverMeans | MemberSignIns.OwnBrowserCost>;

export const memberSignIns = vocabulary<Met>()({
  page: "On its own page",
  saved_file: "From a file you saved",
  browser_tool: "With Civicsmith's browser tool",
  source_sees_your_address: "The site sees your own internet address.",
  source_sees_your_sign_in: "The site sees who you are signed in as.",
  record_names_you: "The record says that you captured this.",
});

export const memberSignInsLoginKind = vocabulary<Codes<MemberSignIns.LoginKind>>()({
  key: "By a key",
  page: "By signing in on its page",
  box: "By a name and password in the browser's own box",
});
