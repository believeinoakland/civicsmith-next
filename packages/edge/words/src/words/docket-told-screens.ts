// The sentences of what an owner is told about a docket before they sign: what a deletion leaves standing, and what was
// found in what an entry carries. They are no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const DOCKET_TOLD_SCREEN_WORDS = {
  "screen.docket.delete-rules": {
    en: "What Civicsmith states of these rules there rests on it. That stays as it was signed, though what it was worked out from goes:",
    protected: true,
  },
  "screen.docket.delete-title": { en: "Its title stays in that text too.", protected: true },
} as const satisfies Record<string, ScreenWord>;
