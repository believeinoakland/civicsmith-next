// More sentences of joining a team and of claiming an installation (`ui/entry`), whose reader is no member yet. They stand
// apart from `screens.ts` because the type of its list is counted for every package that draws a screen: a word added there
// makes the tests of all of them due, and one added here only those of this package and of whoever reads it. What is new
// for somebody outside the team goes here.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall

import type { ScreenWord } from "./screens.ts";

export const ENTRY_SCREEN_WORDS = {
  "screen.join.handle-malformed": {
    en: "A handle is 2 to 41 lower-case letters, digits and hyphens, and begins with a letter or a digit. Choose another.",
  },
  "screen.join.handle-reserved": { en: "This handle is kept for the founder. Choose another." },
  "screen.setup.claim-does": {
    en: "You become the founder, the first administrator, and are signed in on this device.",
  },
} as const satisfies Record<string, ScreenWord>;
