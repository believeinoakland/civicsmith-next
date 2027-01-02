// The sentences by which a rule's page and a duty's (`ui/subjects`) tell what went with an event that was withdrawn, as
// recorded by mistake: a vote against the rule, or against one behind the duty, or a date of the duty. They are no package's
// code; `screens.ts` takes them in. Beside them, by what it is told how a duty stands, for every screen that tells it.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const WENT_SCREEN_WORDS = {
  "screen.due-date.undone-unread": {
    en: "It could not be read just now whether anything that was recorded against the rule behind this duty was withdrawn since.",
  },
  "screen.due-date.undone-withdrawn": {
    en: "Something was recorded as reversing or amending what a rule behind this duty goes by. What you could see of that was withdrawn, as recorded by mistake, so it counts for nothing here:",
  },
  "screen.due-date.withdrawn-date": {
    en: "This date isn't there any more. Something that was recorded of the event it was counted from was withdrawn, as a mistake.",
  },
  "screen.due-date.withdrawn-events": {
    en: "Something that was recorded of these events was withdrawn, as a mistake, so no date is counted from them here:",
  },
  "screen.due-date.withdrawn-on": { en: "withdrawn on" },
  "screen.subject.stands-by": {
    en: "How a duty or a step stands is worked out from what you can see in the record.",
  },
  "screen.standard.undone-withdrawn": {
    en: "Something was recorded as reversing or amending what this rule goes by. What you could see of that was withdrawn, as recorded by mistake, so it counts for nothing here:",
  },
} as const satisfies Record<string, ScreenWord>;
