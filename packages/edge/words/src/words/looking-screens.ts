// The later sentences of looking and asking: of a date that stands apart from the question chosen for it, of what a kept
// question couldn't look through, of a determination in a list, and of a project that an account of others' pays for no
// more. They are no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

export const LOOKING_SCREEN_WORDS = {
  "screen.ai.left-list-project": { en: "An account lent or opened to this project is no longer on its list:" },
  "screen.ai.project-without": {
    en: "An account that paid for your work in this project no longer does, and the project has no other of its own:",
  },
  "screen.ask.lacked-first": { en: "This is of the documents looked in first. There are more." },
  "screen.ask.lacked-none": { en: "Nothing is left out of these documents now." },
  "screen.ask.lacked-now": { en: "So it stands now. It may have been otherwise at the last look." },
  "screen.ask.lacked-see": { en: "See what couldn't be looked through" },
  "screen.ask.lacked-see-means": {
    en: "Looks once more, as the record stands now, and lists what can't be looked through, and why. Nothing is kept of it.",
  },
  "screen.find-in.dated-apart": {
    en: "It stands by itself. It isn't kept with the question you chose, which may not cite this document.",
  },
  "screen.queue.keep-mine": { en: "Keep it for myself" },
  "screen.find-in.zone-unread": {
    en: "Your team's time zone couldn't be read, and a month or a year can't be placed without it. Give a whole day, or try again.",
  },
  "screen.find.kind-determination": { en: "Determination" },
} as const satisfies Readonly<Record<string, ScreenWord>>;
