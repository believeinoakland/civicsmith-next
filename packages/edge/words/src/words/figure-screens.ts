// The sentences by which a page says of an amount of money, or of its year or day, that the words cited for it weren't
// found to give it, and that it is then what a member entered and never told as the source's (`FigureInText` of
// `substrate/money`); the same of a figure typed into a calculation, and of what is worked out from one (`TypedInText` and
// `countsUnfound` of `substrate/analysis`); and those of Money trail on two figures that can never be one amount, on a
// payment that no event dates, and on tying a figure to an event. They are no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const FIGURE_SCREEN_WORDS = {
  "screen.calculation.counts-unfound": {
    en: "At least one figure this rests on wasn't found as entered in the words cited for it. The result rests on what a member entered. That doesn't keep the calculation from being published, but its number can't stand in a sentence of fact.",
  },
  "screen.calculation.counts-unfound-one": {
    en: "At least one figure this rests on wasn't found as entered in the words cited for it.",
  },
  "screen.calculation.figure-not-found": {
    en: "This figure wasn't found in the words cited for it, as they were read. It is what a member entered.",
  },
  "screen.calculation.figure-untold": {
    en: "because it can't be told from the words cited whether they give this figure",
  },
  "screen.calculation.limit-help": {
    en: "To have this told, the target's rule has to be entered again as a correction of the one held, citing a copy whose words can be read and give the limit. No form takes a target's limit yet, so that can't be done on these pages. Once it is done, this can be worked out again against the new entry. A duty held under the old entry has to be held anew under the new one.",
  },
  "screen.calculation.limit-not-found": {
    en: "because the target's limit wasn't found in the words cited for it. It is what a member entered",
  },
  "screen.calculation.limit-untold": {
    en: "because it can't be told from the words cited for the target whether they give its limit",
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
  "screen.money.moved-canceled": { en: "because an event that this figure is tied to was canceled" },
  "screen.money.moved-day": {
    en: "If the money moved on that day, record that on the Timeline, then tie this figure to it here.",
  },
  "screen.money.moved-day-is": { en: "Its period is one day:" },
  "screen.money.moved-put-off": { en: "because an event that this figure is tied to was put off" },
  "screen.money.moved-withdrawn": { en: "because an event that this figure was tied to was withdrawn" },
  "screen.money.never-one": {
    en: "These are figures of different kinds, stages, periods, currencies or ways of counting, as shown below, so they are never recorded as one amount. They may still belong to one contract.",
  },
  "screen.money.not-found-help": {
    en: "Look at the passage. If the figure was entered wrongly, or the wrong passage was cited, withdraw it and read it in again.",
  },
  "screen.money.not-found-unread": {
    en: "because it could not be read just now whether the words cited for this amount give it",
  },
  "screen.money.parted-by": { en: "Parted from it by {member}" },
  "screen.money.start-not-joined": {
    en: "You haven't joined this project, so a trail that you start here is of no project. Every member can read it: its name, your reasons, and its figures as far as they may see them.",
    protected: true,
  },
  "screen.money.start-who-sees": {
    en: "Every member can read a trail: its name, your reasons, and its figures as far as they may see them. One begun in a hidden project can be read only by those who have joined that project.",
    protected: true,
  },
  "screen.money.sum-not-found": {
    en: "{count} of the figures counted here, or the figures they were read from, weren't found as entered in the words cited for them. The result rests on what members entered.",
  },
  "screen.money.sum-not-found-one": {
    en: "One of the figures counted here, or the figure it was read from, wasn't found as entered in the words cited for it. The result rests on what a member entered.",
  },
  "screen.money.tie": { en: "Tie it to this event" },
  "screen.money.tie-back": { en: "Take this back" },
  "screen.money.tie-back-says": { en: "Once it is taken back, the figure stays as its source gives it." },
  "screen.money.tie-events": { en: "The events it is tied to" },
  "screen.money.tie-from-help": {
    en: "What authorized it is followed from there. What was committed on a contract is set against what was paid on it only once it is tied to the contract's award, or a change to it.",
  },
  "screen.money.tie-help": { en: "It gives the figure its day, as your word and not the source's." },
  "screen.money.tie-needed": { en: "Choose the event." },
  "screen.money.tie-none": { en: "No other event that you can see is recorded for those whom this figure names." },
  "screen.money.tie-say": { en: "Tie it to an event" },
  "screen.money.tie-whose": { en: "Whose events?" },
  "screen.money.tie-whose-help": {
    en: "This figure names nobody, so choose somebody or something that the event concerned.",
  },
  "screen.money.tie-withdrawn": {
    en: "An event that this figure was tied to was withdrawn. The figure can be parted from it only once that event is brought back, but you can tie it to another event now.",
  },
  "screen.money.tied-by": { en: "Tied by {member}" },
  "screen.money.to-project": { en: "Open the project" },
  "screen.money.trail-not-joined": {
    en: "This trail is of a project that you haven't joined. You can read it. To put a figure in it or leave one out, join the project first.",
  },
  "screen.money.year-not-found": {
    en: "The words cited for it, as they were read, name another year or day. This one is what a member entered.",
  },
  "screen.money.year-untold": {
    en: "because it can't be told from the words cited whether they give its year or day",
  },
} as const satisfies Record<string, ScreenWord>;
