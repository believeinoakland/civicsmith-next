// All the data the list is made of. It is here from the start everywhere but in a browser, which is sent `outside.ts` first
// (`imports` of `package.json`), and this once it is asked for.

import type { Data } from "./list.ts";
import { ACTS, WARNED_ACTS } from "./words/acts.ts";
import { VOCABULARIES } from "./words/codes/index.ts";
import { ITEMS } from "./words/items.ts";
import { BROWSER_TOOL, CHECKER, FEED, LAWYERS_PAGE, TEAM_COPY } from "./words/programs.ts";
import { OWNERS_REFUSALS, REFUSALS } from "./words/refusals.ts";
import { withRemoving } from "./words/removing.ts";
import { SCREEN_WORDS } from "./words/screens.ts";

export const DATA: Data = {
  isWhole: true,
  vocabularies: VOCABULARIES,
  refusals: REFUSALS,
  ownersRefusals: OWNERS_REFUSALS,
  acts: withRemoving(ACTS),
  warnedActs: withRemoving(WARNED_ACTS),
  items: ITEMS,
  programs: {
    checker: CHECKER,
    "team-copy": TEAM_COPY,
    feed: FEED,
    "browser-tool": BROWSER_TOOL,
    "lawyers-page": LAWYERS_PAGE,
  },
  screens: SCREEN_WORDS,
};
