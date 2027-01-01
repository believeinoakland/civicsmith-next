// The sentences over what was worked out already, where Calculation lists it: all that the member can see, and from the
// figures of a money trail; and those by which a page says of a figure read from another that the other wasn't found in
// the words cited for it (`beneath` of `substrate/money`). They are no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

export const CALCULATION_LIST_SCREEN_WORDS = {
  "screen.calculation.over-all": { en: "What your team worked out" },
  "screen.calculation.over-all-none": { en: "Nothing has been worked out yet that you can see." },
  "screen.calculation.over-figures": { en: "Worked out from these figures" },
  "screen.money.amount-not-found-beneath": {
    en: "The amount of the figure that this was read from wasn't found in the words cited for that one. It is what a member entered.",
  },
  "screen.money.year-not-found-beneath": {
    en: "The words cited for the figure that this was read from name another year or day than was entered for it.",
  },
} as const satisfies Readonly<Record<string, ScreenWord>>;
