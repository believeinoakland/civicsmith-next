// Sentences of one question's page (`ui/question`) that are no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const QUESTION_SCREEN_WORDS = {
  "screen.question.check-from-project": {
    en: "A project's owner asks for a check by expertise from the project. Open this question from a project of yours to ask.",
  },
  "screen.question.surfaced-at-request": { en: "Raised by Civicsmith, while it worked for {member}," },
} as const satisfies Record<string, ScreenWord>;
