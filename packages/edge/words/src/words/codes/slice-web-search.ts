// The words of `slice/web-search`'s codes.

import type * as WebSearch from "@civicsmith/slice-web-search";
import { type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<WebSearch.EngineReached | WebSearch.EngineStanding>;

export const webSearch = vocabulary<Met>()({
  hosting_account: "Through the account your team's Civicsmith runs in",
  service_key: "With a key of your team's own",
  ready: "Ready",
  no_credit: "No credit left",
  set_up_refused: "The search engine refused how it was set up.",
  key_needed: "Needs a key",
  key_refused: "The search engine refused the key.",
  not_set_up: "Not set up",
});
