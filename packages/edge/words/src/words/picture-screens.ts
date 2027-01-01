// What Explore connections says where a chain isn't drawn, and Find in this where the words that a fact about a person was
// recorded from don't state it (`ui/find`).

import type { ScreenWord } from "./outside/screens.ts";

export const PICTURE_SCREEN_WORDS = {
  "screen.explore.chain-not-drawn": {
    en: "The chain to {name} isn't drawn from here. Go back to where you started, above, to see it.",
  },
  // After "undetermined".
  "screen.find-in.fact-in-text-untold": {
    en: "because it can't be told whether these words state the fact as you entered it",
  },
  "screen.find-in.fact-not-found": {
    en: "The fact as you entered it wasn't found in these words, as they were read.",
  },
} as const satisfies Readonly<Record<`screen.${string}`, ScreenWord>>;
