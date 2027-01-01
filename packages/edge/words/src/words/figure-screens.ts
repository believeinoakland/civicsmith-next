// The sentences by which a page says of an amount of money, or of its year or day, that the words cited for it weren't
// found to give it, and that it is then what a member entered and never told as the source's (`FigureInText` of
// `substrate/money`); and those of Money trail on two figures that can never be one amount, and on a payment whose day
// nobody recorded. They are no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const FIGURE_SCREEN_WORDS = {
  "screen.money.amount-not-found": {
    en: "This amount wasn't found in the words cited for it, as they were read. It is what a member entered.",
  },
  "screen.money.amount-untold": {
    en: "because it can't be told from the words cited whether they give this amount",
  },
  "screen.money.count-withdrawn": { en: "figures included: {count}, {withdrawn} of them withdrawn" },
  "screen.money.moved-day": {
    en: "If the money moved on that day, record that on the Timeline, read the figure in again with that event, and withdraw this one.",
  },
  "screen.money.moved-day-is": { en: "Its period is one day:" },
  "screen.money.moved-unseen": {
    en: "because the event that it is tied to isn't there for you to see",
    protected: true,
  },
  "screen.money.never-one": {
    en: "These are figures of different kinds or stages, as shown below, or counted in another way, so they are never recorded as one amount. They may still belong to one contract.",
  },
  "screen.money.not-found-help": {
    en: "Look at the passage. If the figure was entered wrongly, or the wrong passage was cited, withdraw it and read it in again.",
  },
  "screen.money.not-found-unread": {
    en: "because it could not be read just now whether the words cited for this amount give it",
  },
  "screen.money.sum-not-found": {
    en: "{count} of the figures counted here weren't found as entered in the words cited for them. The result rests on what members entered.",
  },
  "screen.money.sum-not-found-one": {
    en: "One of the figures counted here wasn't found as entered in the words cited for it. The result rests on what a member entered.",
  },
  "screen.money.year-not-found": {
    en: "The words cited for it, as they were read, name another year or day. This one is what a member entered.",
  },
  "screen.money.year-untold": {
    en: "because it can't be told from the words cited whether they give its year or day",
  },
} as const satisfies Record<string, ScreenWord>;
