// The data a browser's list begins with: what somebody outside the team can meet on the pages open to them. Each part is in
// `words/outside/`; whatever is not there comes with `whole.ts`.

import type { Data } from "./list.ts";
import { OUTSIDE_ACTS } from "./words/outside/acts.ts";
import { DOCKET_SAYS_SCREEN_WORDS } from "./words/outside/docket-says.ts";
import { ENTRY_SCREEN_WORDS } from "./words/outside/entry-screens.ts";
import { OUTSIDE_OWNERS_REFUSALS, OUTSIDE_REFUSALS } from "./words/outside/refusals.ts";
import { OUTSIDE_SCREEN_WORDS } from "./words/outside/screens.ts";
import { OUTSIDE_VOCABULARIES } from "./words/outside/vocabularies.ts";

export const DATA: Data = {
  isWhole: false,
  vocabularies: OUTSIDE_VOCABULARIES,
  refusals: OUTSIDE_REFUSALS,
  ownersRefusals: OUTSIDE_OWNERS_REFUSALS,
  acts: OUTSIDE_ACTS,
  warnedActs: {},
  items: {},
  programs: {},
  screens: { ...OUTSIDE_SCREEN_WORDS, ...ENTRY_SCREEN_WORDS, ...DOCKET_SAYS_SCREEN_WORDS },
};
