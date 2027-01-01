// Later sentences of Your account, of Places and offices (`ui/settings`) and of setup (`ui/entry`): of a signing key that
// one place alone holds, or that this browser doesn't, and of offices entered where no place gives any. They are no
// package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const SETTINGS_SCREEN_WORDS = {
  "screen.account.key-nowhere-here": {
    en: "This browser doesn't have this key. If you have no file of it, and kept it in no other browser, it is lost: make another one.",
  },
  "screen.account.key-only-here": {
    en: "Only this page has this key until you save its file or keep it in this browser. Do one of them before you leave.",
    protected: true,
  },
  // Where the computer isn't the member's own, and so no browser on it may keep the key.
  "screen.account.key-only-here-shared": {
    en: "Only this page has this key until you save its file. Save it before you leave.",
    protected: true,
  },
  "screen.places.no-place-yet": {
    en: "Your team has chosen no place yet. Add one under “The places whose rules apply”, then enter its offices.",
  },
  "screen.setup.no-offices-held": {
    en: "No offices were entered: Civicsmith held none for the places your team had chosen. Add them yourself.",
  },
  "screen.setup.no-place-yet": {
    en: "Your team has chosen no place yet. If you ticked a place, press “Add this place” first. Else add one under “Where your team works”, then enter its offices.",
  },
} as const satisfies Record<string, ScreenWord>;
