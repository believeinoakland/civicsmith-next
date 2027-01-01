// More sentences of joining a team and of claiming an installation (`ui/entry`), whose reader is no member yet, and of a
// published case and its docket (`ui/published`), which anybody reads. They stand
// apart from `screens.ts` because the type of its list is counted for every package that draws a screen: a word added there
// makes the tests of all of them due, and one added here only those of this package and of whoever reads it. What is new
// for somebody outside the team goes here.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall

import type { ScreenWord } from "./screens.ts";

export const ENTRY_SCREEN_WORDS = {
  // What a member is told before they file a copy that their browser holds already: the site was asked before.
  // canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
  "screen.give.record-names-you": { en: "The record will say that you captured this.", protected: true },
  "screen.give.site-saw-address": { en: "The site saw your own internet address.", protected: true },
  "screen.give.site-saw-sign-in": { en: "If you were signed in there, the site saw who you are.", protected: true },
  "screen.join.handle-malformed": {
    en: "A handle is 2 to 41 lower-case letters, digits and hyphens, and begins with a letter or a digit. Choose another.",
  },
  "screen.join.handle-other": { en: "Choose another handle first." },
  "screen.join.handle-reserved": { en: "This handle is kept for the founder. Choose another." },
  "screen.setup.claim-does": {
    en: "You become the founder, the first administrator, and are signed in on this device.",
  },
  "screen.docket-public.original-at": { en: "Anybody can get the original here, as the team says:" },
  "screen.docket-public.original-covered": {
    en: "If it shows a person's home address or phone number, that is covered in this copy.",
  },
  // What each pair of buttons under "Check this entry" copies or saves.
  "screen.docket-public.signed-entry": { en: "The entry, as it was signed:" },
  "screen.docket-public.signed-signature": { en: "The signature on it:" },
  "screen.published.archive-file": { en: "That archive file, by which its timestamp can be checked" },
  // A day, or a month, within another sentence, in the order in which the language writes one.
  "screen.published.day-of": { en: "{month} {day}, {year}" },
  "screen.published.month-of": { en: "{month} {year}" },
  "screen.published.month-01": { en: "January" },
  "screen.published.month-02": { en: "February" },
  "screen.published.month-03": { en: "March" },
  "screen.published.month-04": { en: "April" },
  "screen.published.month-05": { en: "May" },
  "screen.published.month-06": { en: "June" },
  "screen.published.month-07": { en: "July" },
  "screen.published.month-08": { en: "August" },
  "screen.published.month-09": { en: "September" },
  "screen.published.month-10": { en: "October" },
  "screen.published.month-11": { en: "November" },
  "screen.published.month-12": { en: "December" },
  // A document without a title, as a page fetched from a site is: its address, and when its custody ends, within another
  // sentence by its day alone, and by itself before the moment.
  "screen.published.by-address-when": { en: "{address}, as the team took it in:" },
  "screen.published.by-address": { en: "{address}, as the team took it in on {day} (UTC)" },
  "screen.published.archive-goes": {
    en: "The archive file that this was taken from goes with the case too, with every file in it.",
  },
  "screen.docket-public.kind-untold": { en: "This entry doesn't say what kind of file it carries." },
  "screen.published.contradictions-event": {
    en: "A contradiction with what this case says of an event on its timeline.",
  },
  "screen.published.side-hidden-event": {
    en: "A record not shown here disagrees with what this case says of when this event was, or whether it took place. The record, and who holds it, are not named.",
  },
  "screen.published.timestamp-of-archive": {
    en: "This timestamp is of the archive file that this was taken from. It shows that the archive existed by then, with all that is in it.",
  },
  "screen.published.other-editions": { en: "Other editions:" },
  "screen.published.rule-open": { en: "The team says that these words of the rule leave open what they ask: {words}" },
  "screen.published.rule-open-whose": {
    en: "What stands here on these words is stated by the team. It is not Civicsmith's statement, and does not say whether the rule was followed.",
  },
  "screen.published.rule-open-can_be_read": { en: "A way in which they can be read: {says}" },
  "screen.published.rule-open-written_by": { en: "Who wrote the rule: {says}" },
  "screen.published.rule-open-did": { en: "What the office did under them: {says}" },
  "screen.published.rule-open-office_reads": { en: "How the office reads them: {says}" },
  "screen.published.rule-open-gained": { en: "Who gained by what was done: {says}" },
  "screen.published.rule-open-bore": { en: "Who bore the cost of it: {says}" },
  "screen.published.rule-open-no_reading": { en: "It is not said here how the office reads these words." },
  "screen.published.rule-open-unsettled": {
    en: "The team says that, on {day}, its record held no binding text or court decision that settles these words.",
  },
  "screen.published.rule-had_handed": {
    en: "The team says that it was given this paper on {day}, by: {from}",
  },
  "screen.published.rule-teams_word-handed": {
    en: "So is it that a paper was given to the team, by whom and on what day, where that is said.",
  },
  "screen.published.outcome-recorded": { en: "A member recorded this on {on}." },
  "screen.published.outcome-undone_by": { en: "The office's own document of {on}, by the team's word, says:" },
  "screen.published.outcome-undone_dated": { en: "It gives its day here:" },
  "screen.published.outcome-undone_is_not": {
    en: "This is the act undone, not the rule followed, and it says nothing of whether the harm was put right. That the document is the office's own, and is about this act, is the team's word.",
  },
} as const satisfies Record<string, ScreenWord>;
