// The sentences of Timeline (`ui/subjects`) on which of two linked events is the earlier, on those whom an event names, and
// on what is recorded already from the document that one is to be recorded from. They are no package's code; `screens.ts`
// takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const TIMELINE_SCREEN_WORDS = {
  "screen.timeline.authorized-earlier": { en: "By their dates, the one that is authorized is the earlier." },
  "screen.timeline.authorizes-earlier": { en: "By their dates, the one that authorizes is the earlier." },
  "screen.timeline.authorizes-open": {
    en: "because their dates alone don't settle which of the two is the earlier",
  },
  "screen.timeline.named-some": {
    en: "More than {count} are named here. Of those after the first {count}, this page doesn't say whether another has the same name, or whether the words cited have one of their names.",
  },
  "screen.timeline.near": { en: "Already recorded from this document, as far as you can see:" },
  "screen.timeline.near-more": { en: "There may be more." },
  "screen.timeline.near-says": {
    en: "If yours is one of them, it needn't be recorded again. To have that one stand on this timeline too, record it here, and then say on its page that the two are the same event.",
  },
  "screen.timeline.near-unread": {
    en: "Whether an event is recorded from this document already could not be read in full just now.",
  },
} as const satisfies Record<string, ScreenWord>;
