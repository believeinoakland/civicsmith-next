// The sentences by which a page says of an amount of money, or of its year or day, that the words cited for it weren't
// found to give it, and that it is then what a member entered and never told as the source's (`FigureInText` of
// `substrate/money`); the same of a figure typed into a calculation, and of what is worked out from one (`TypedInText` and
// `countsUnfound` of `substrate/analysis`); and those of Money trail on two figures that can never be one amount, on a
// payment that no event dates, and on tying a figure to an event; and those of a target that a rule sets, as its page
// tells it and as it is entered. They are no package's code; `screens.ts` takes them in.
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
    en: "Look at the page cited. If it gives this limit, say so on the target's page. If it gives another, enter the rule again as a correction.",
  },
  "screen.calculation.limit-help-entered": {
    en: "Look at the page cited. If the limit or the place cited is wrong, enter the rule again as a correction. What was recorded under the old entry has to be recorded anew.",
  },
  "screen.calculation.limit-member": {
    en: "A member read the target's limit on the page cited. Civicsmith couldn't tell from the words there whether they give it.",
  },
  "screen.calculation.limit-member-named": {
    en: "{member} read the target's limit on the page cited. Civicsmith couldn't tell from the words there whether they give it.",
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
  "screen.due-date.limit-read": {
    en: "How this stands goes by a limit that {member} read on the page its rule cites. Civicsmith couldn't tell from the words there whether they give it.",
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
  "screen.standard.limit-entered": {
    en: "This limit wasn't found in the words cited. It is what a member entered.",
  },
  "screen.standard.limit-read": {
    en: "I read this limit on the page",
  },
  "screen.standard.limit-read-back": {
    en: "{member} took that back",
  },
  "screen.standard.limit-read-by": {
    en: "{member} read it there",
  },
  "screen.standard.limit-read-help": {
    en: "Compare it with the page cited first. Only the limit is meant, not what is measured or over what time.",
  },
  "screen.standard.limit-untold": {
    en: "because it can't be told from the words cited whether they give this limit",
  },
  "screen.standard.replaces-more": {
    en: "The entry it replaces also says something that this form doesn't ask for: who owns the rule, what gives it force, what made this version of it, what its copy says of itself or how current it is, by what event it began or ended, when its edition is dated, where it is reported or what it approves. The new entry won't have that.",
  },
  "screen.standard.replaces-says": {
    en: "Who adopted the entry it replaces, its provisions, duties and calculations aren't carried over. Record anew those that hold for this one too.",
  },
  "screen.standard.target": {
    en: "Target:",
  },
  "screen.standard.target-asked": {
    en: "Does this rule set a target?",
  },
  "screen.standard.target-at-least": {
    en: "at least {limit}",
  },
  "screen.standard.target-at-most": {
    en: "at most {limit}",
  },
  "screen.standard.target-before": {
    en: "The entry it replaces sets a target:",
  },
  "screen.standard.target-by-text": {
    en: "Only an entry whose text is held takes a target.",
  },
  "screen.standard.target-defined": {
    en: "Does the rule say how it is measured?",
  },
  "screen.standard.target-defined-yes": {
    en: "Yes, in a passage",
  },
  "screen.standard.target-definition": {
    en: "How it is measured is said in",
  },
  "screen.standard.target-definition-source": {
    en: "Where it says how it is measured",
  },
  "screen.standard.target-elsewhere": {
    en: "Choose each passage of the target in the document you chose as the rule's text.",
  },
  "screen.standard.target-gives": {
    en: "The limit is given in",
  },
  "screen.standard.target-help": {
    en: "Each passage has to lie within what you chose as the rule's text.",
  },
  "screen.standard.target-high": {
    en: "The higher number",
  },
  "screen.standard.target-is": {
    en: "How the limit is set",
  },
  "screen.standard.target-is-least": {
    en: "At least",
  },
  "screen.standard.target-is-most": {
    en: "At most",
  },
  "screen.standard.target-is-within": {
    en: "Between two numbers",
  },
  "screen.standard.target-limit": {
    en: "The limit",
  },
  "screen.standard.target-limit-help": {
    en: "In digits, with a point before a fraction.",
  },
  "screen.standard.target-limit-source": {
    en: "Where the rule gives the limit",
  },
  "screen.standard.target-low": {
    en: "The lower number",
  },
  "screen.standard.target-measures": {
    en: "What is measured is said in",
  },
  "screen.standard.target-metric": {
    en: "What is measured, in the rule's words",
  },
  "screen.standard.target-metric-source": {
    en: "Where the rule says what is measured, and over what time",
  },
  "screen.standard.target-needed": {
    en: "Say whether the rule sets a target, since the entry it replaces does.",
  },
  "screen.standard.target-no": {
    en: "No",
  },
  "screen.standard.target-number-needed": {
    en: "Write the limit in digits, with a point before a fraction.",
  },
  "screen.standard.target-order": {
    en: "Write the lower number first.",
  },
  "screen.standard.target-part-needed": {
    en: "Say what is measured, over what time, how the limit is set and how it is measured, and choose where the rule says each.",
  },
  "screen.standard.target-period": {
    en: "Over what time, in the rule's words",
  },
  "screen.standard.target-text-first": {
    en: "Choose the rule's text first. What the target says is looked for there.",
  },
  "screen.standard.target-time": {
    en: "Over what time:",
  },
  "screen.standard.target-undefined": {
    en: "No definition is stated",
  },
  "screen.standard.target-unit": {
    en: "What it is counted in",
  },
  "screen.standard.target-unit-help": {
    en: "Such as percent or days. Leave it empty for a plain number.",
  },
  "screen.standard.target-within": {
    en: "from {low} to {high}",
  },
  "screen.standard.target-yes": {
    en: "Yes",
  },
} as const satisfies Record<string, ScreenWord>;
