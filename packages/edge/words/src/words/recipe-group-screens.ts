// What a member is told of the groups of a table's recipe where the cells show that they put next to no rows together, or all of
// them into one (`src/recipe-words.ts`). `screens.ts` takes them in.
//
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders
// canon:hhvaht — The interface's words live in one place, each with a stable key

import type { ScreenWord } from "./outside/screens.ts";

export const RECIPE_GROUP_SCREEN_WORDS = {
  "screen.recipe.groups-each": {
    en: "In {column} no two of the {rows} rows kept are the same, so each is a group of its own.",
  },
  "screen.recipe.groups-nearly": {
    en: "Nearly every entry in {column} is different. The {rows} rows kept make {groups} groups.",
  },
  "screen.recipe.groups-one": {
    en: "In {column} all {rows} rows kept are the same, so there is only one group.",
  },
} as const satisfies { readonly [key: `screen.${string}`]: ScreenWord };
