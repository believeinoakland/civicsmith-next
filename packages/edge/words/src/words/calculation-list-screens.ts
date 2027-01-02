// The sentences over what was worked out already, where Calculation lists it: all that the member can see, and from the
// figures of a money trail; what a member's spreadsheet comes to, by the file itself; and those by which a page says of a figure read from another that the other wasn't found in
// the words cited for it (`beneath` of `substrate/money`). They are no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const CALCULATION_LIST_SCREEN_WORDS = {
  "screen.calculation.acts-again-not-joined": {
    en: "This table is of a project that you haven't joined, so the one that you make again is of no project.",
  },
  "screen.calculation.book-gives": { en: "What the spreadsheet comes to" },
  "screen.calculation.book-gives-more": { en: "Cells with a result that aren't listed here: {count}" },
  "screen.calculation.book-gives-none": { en: "No cell with a result was found in the file." },
  "screen.calculation.book-gives-rest": { en: "More cells with a result: {count}" },
  "screen.calculation.book-gives-says": {
    en: "The cells in which its results stand, each with the value that the file itself holds: none was worked out here. One in a hidden sheet, row or column isn't listed where another is.",
  },
  "screen.calculation.book-gives-tied": {
    en: "Where a result rests on a tied cell, those that rest on none aren't listed.",
  },
  "screen.calculation.book-gives-unsure": {
    en: "Not every formula could be read, so it can't be told for sure which cells hold a result.",
  },
  "screen.calculation.book-gives-untold": {
    en: "Cells with a result of which the file holds no value, or of which a phone number or a street address was left out: {count}",
  },
  "screen.calculation.cells-agree-entered": { en: "cells that agree with the figure entered: {count}" },
  "screen.calculation.cells-differ-entered": { en: "cells that differ from the figure entered: {count}" },
  "screen.calculation.data-not-joined": {
    en: "This table was read in for a project that you haven't joined. Only who has joined it can say or correct this. Join the project first.",
  },
  "screen.calculation.over-all": { en: "What your team worked out" },
  "screen.calculation.over-all-none": { en: "Nothing has been worked out yet that you can see." },
  "screen.calculation.over-figures": { en: "Worked out from these figures" },
  "screen.calculation.projects-waiting": { en: "Your projects are still being read. Try again in a moment." },
  "screen.calculation.start-not-joined": {
    en: "This is of a project that you haven't joined, so what you make here is of no project. Every member who may see what it rests on can read it: its question, your words and its result.",
    protected: true,
  },
  "screen.calculation.start-who-sees": {
    en: "Every member who may see what it rests on can read a calculation: its question, your words and its result. One made in a hidden project can be read only by those who have joined that project.",
    protected: true,
  },
  "screen.money.amount-not-found-beneath": {
    en: "The amount of the figure that this was read from wasn't found in the words cited for that one. It is what a member entered.",
  },
  "screen.money.year-not-found-beneath": {
    en: "The words cited for the figure that this was read from name another year or day than was entered for it.",
  },
} as const satisfies Readonly<Record<string, ScreenWord>>;
