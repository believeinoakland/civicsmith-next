// The words of `slice/run-web`'s codes.

import type * as RunWeb from "@civicsmith/slice-run-web";
import { type Codes, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: how a site was reached, and what the words of a search were counted in.
 *  The contract has no type of them. */
type Told = "unprotected" | "characters" | "words";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<RunWeb.SearchCame> | Told;

export const runWeb = vocabulary<Met>()({
  found: "Results came",
  nothing_found: "Nothing was found",
  results_untold: "It was answered, and whether anything was found isn't known",
  refused: "The search was refused",
  no_credit: "What pays for the search is used up",
  unreached: "No answer came",
  unready: "The search engine is not set up",
  unprotected: "Not protected, so somebody on the way could have answered in the site's place",
  characters: "Characters",
  words: "Words",
});
