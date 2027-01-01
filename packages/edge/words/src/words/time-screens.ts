// The sentences of Timeline and of a person's page (`ui/subjects`) on how well a day, an event or a link is established,
// and on what a link rests on. They are no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const TIME_SCREEN_WORDS = {
  "screen.subject.grade-day-not-found": { en: "because this day wasn't found in the words cited" },
  "screen.timeline.link-by-passage": { en: "The passage that says so is enough. A link has no day of its own." },
} as const satisfies Record<string, ScreenWord>;
