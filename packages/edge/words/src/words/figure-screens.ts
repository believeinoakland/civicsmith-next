// The sentences by which a page says of an amount of money, or of its year or day, that the words cited for it weren't
// found to give it, and that it is then what a member entered and never told as the source's (`FigureInText` of
// `substrate/money`); the same of a figure typed into a calculation, and of what is worked out from one (`TypedInText` and
// `countsUnfound` of `substrate/analysis`); and those of Money trail on two figures that can never be one amount, and on a
// payment that no event dates. They are no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const FIGURE_SCREEN_WORDS = {
  "screen.calculation.counts-unfound": {
    en: "At least one figure this rests on wasn't found as entered in the words cited for it. The result rests on what a member entered. That doesn't keep the calculation from being published, but its number can't stand in a sentence of fact.",
  },
  "screen.calculation.figure-not-found": {
    en: "This figure wasn't found in the words cited for it, as they were read. It is what a member entered.",
  },
  "screen.calculation.figure-untold": {
    en: "because it can't be told from the words cited whether they give this figure",
  },
  "screen.calculation.not-found-help": {
    en: "Look at the passage. If the figure or the passage is wrong, put it right: undo the tie, or work it out again. If you counted it or added it up yourself, have it worked out instead: from the table it stands in, from the figures of the money trail, or in a spreadsheet whose cells are each tied to a figure you counted.",
  },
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
  "screen.money.never-one": {
    en: "These are figures of different kinds, stages, periods, currencies or ways of counting, as shown below, so they are never recorded as one amount. They may still belong to one contract.",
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
