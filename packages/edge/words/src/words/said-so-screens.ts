// The sentences by which the page of an act, of a litigation hold and of a counsel packet says what is so and where the rest is
// done. They are no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const SAID_SO_SCREEN_WORDS = {
  "screen.action.document-removed": { en: "A document that was removed for good" },
  "screen.hold.dispute-read-means": { en: "Shows the sentence, and the members who were told of it." },
  "screen.hold.on-documents": {
    en: "A document that the whole team sees is covered only where an action names it, or where it is what this hold is for. That a question or a case rests on it doesn't cover it. A member can still remove it as given in confidence. It is then out of sight for everybody, and a locked copy stays while any hold stands. Whoever placed this hold isn't told of it.",
    protected: true,
  },
  "screen.hold.tell-either": { en: "Either tick members to tell, or tick that nobody else is told." },
  "screen.matter.anew-withdrawn": {
    en: "While the event of this act is withdrawn, you can't look at this again or set the act out anew. If that event did happen, open it under the act below, and bring it back there. If it was a mistake, nothing more is asked of you here.",
  },
  "screen.matter.cure-to-timeline": { en: "Open the timeline of this office" },
  "screen.matter.cure-who-signed": {
    en: "It counts only once your team has recorded, from that same document, who wrote, sent or signed it, and on what day. That is done on the office's timeline: record the event there, and then who took part in it.",
  },
  "screen.matter.published-cure-carried": {
    en: "A case says this only in an edition that somebody carried it into, on this page under what came of the act.",
  },
  "screen.matter.published-waits-finding": {
    en: "A finding that this rests on isn't published yet. The edition that first publishes it can't state this rule. The next one can.",
  },
} as const satisfies Readonly<Record<string, ScreenWord>>;
