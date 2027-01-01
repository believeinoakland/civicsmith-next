// The sentences that more than one page says of what it read before its member's own act, and of what it can't say yet.
// They are no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const AGAIN_SCREEN_WORDS = {
  // Stands where a verdict stood that was worked out before the act (`again` of a `Reading` of `ui/shell`).
  "screen.shell.since-read": {
    en: "You did something here since this was read. It is being read again.",
  },
  "screen.start-action.dates-later": {
    en: "Once you have said who it goes to and named it, this says which dates your places' rules give.",
  },
} as const satisfies Record<string, ScreenWord>;
