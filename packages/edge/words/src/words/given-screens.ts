// The sentences of how a document that somebody handed in or sent reached the team, whichever page draws them. They are
// no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const GIVEN_SCREEN_WORDS = {
  // Add, of a file that the member was handed or sent, or downloaded.
  "screen.add.gave": { en: "Who gave it to you" },
  "screen.add.gave-office": { en: "An office or a public body" },
  "screen.add.gave-person": { en: "A person" },
  "screen.add.gave-no-one": { en: "Nobody. I took it from a public place" },
  "screen.add.gave-needed": { en: "Say who gave it to you first." },
  "screen.add.gave-person-says": {
    en: "A published case names them only if they agree to it, or if it is public already that they gave it. What you write here stays in your team.",
    protected: true,
  },
  "screen.add.office": { en: "The name of the office or body" },
  "screen.add.office-help": {
    en: "Its name alone, on one line, such as “the Town Clerk's office”. A published case prints this as who gave it, so name no person.",
    protected: true,
  },
  "screen.add.office-needed": { en: "Name the office or body first." },
  // Document, of each time it came in.
  "screen.document.given-by-office": { en: "Given by an office or a public body:" },
  "screen.document.giver-a-person": {
    en: "Whoever brought it in said that a person gave it. Nobody has said yet who that was.",
  },
  "screen.document.giver-office": { en: "The office's name" },
  "screen.document.giver-office-needed": { en: "Name the office or body." },
  "screen.document.came-in-another": {
    en: "It came inside another file of the record, and what you say of how it came is said of that one:",
  },
  "screen.document.wrote-then": { en: "Written by whoever brought it in, as it came in:" },
  "screen.document.wrote-from": { en: "Who or where it came from" },
  "screen.document.wrote-custody": { en: "Who had held it" },
  "screen.document.wrote-made": { en: "When it was made or obtained" },
  "screen.document.wrote-setting": { en: "With what, or where" },
  "screen.document.wrote-word": { en: "Their word on it" },
  // Matter, of a paper by the record's keeper.
  "screen.matter.handed-known": { en: "Said already to have come from:" },
  "screen.matter.handed-known-says": {
    en: "If that office didn't give it, whoever brought the paper in can say so on its own page.",
  },
  "screen.matter.handed-kept": {
    en: "If you brought this paper in and didn't say who gave it, this is kept on its own page too, and stays there when you take your word back here.",
  },
} as const satisfies Record<string, ScreenWord>;
