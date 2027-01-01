// The sentences by which two people of one name are told apart where one of them is chosen or shown, whichever page
// draws them. They are no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const PEOPLE_SCREEN_WORDS = {
  "screen.apart.given-unread": { en: "something whose name could not be read" },
  "screen.apart.more-named": { en: "There may be more people named here than are listed." },
  "screen.apart.others-unread": { en: "whether somebody else has this name could not be read just now" },
  "screen.inbox.names-sent": {
    en: "This message gives the number of something that was sent to your team before. Whoever wrote it may not be who sent that:",
  },
  "screen.inbox.names-unread": {
    en: "Whether this message gives the number of something sent before could not be read just now.",
  },
  "screen.apart.readers-cannot": {
    en: "This can't be read by {members}: nobody active on your team has that handle, or they joined only after this was said. Say again who this person is, and name who should read it.",
    protected: true,
  },
} as const satisfies Record<string, ScreenWord>;
