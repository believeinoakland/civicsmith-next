// The sentences of Person, Timeline and Proceeding (`ui/subjects`), and some of the queue (`ui/home`), that are no
// package's code, and that were written once the list of `screens.ts` was nearly as long as the compiler writes down;
// that file takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const SUBJECT_SCREEN_WORDS = {
  "screen.queue.see-add": { en: "Go to Add" },
  "screen.queue.see-calculation": { en: "See the calculation" },
  "screen.queue.see-document": { en: "See the document" },
  "screen.queue.see-file": { en: "See the file and its safety checks" },
  "screen.queue.see-matter": { en: "See the matter" },
  "screen.queue.see-project": { en: "See the project" },
  "screen.queue.see-question": { en: "See the question" },
  "screen.queue.see-standard": { en: "See the rule" },
  "screen.queue.see-standing": { en: "See the standing question" },
  "screen.queue.see-watched": { en: "See the watched address" },
  "screen.queue.vote-on-you": {
    en: "This vote is about you. If you don't want it, there is nothing to do: whoever doesn't vote counts as against it.",
  },
  "screen.person.candidate-claimed": { en: "{member} has said of the two:" },
  "screen.person.candidate-here": { en: "On this record:" },
  "screen.person.candidate-nothing": { en: "nothing recorded that you can see" },
  "screen.person.candidate-there": { en: "On the other:" },
  "screen.person.connections-money": {
    en: "No connection is drawn from here. But there is money in the record that names this.",
  },
  "screen.person.connections-money-unread": {
    en: "No connection is drawn from here. Whether money is recorded on this could not be read just now.",
  },
  "screen.person.fact-on": { en: "That day as a date" },
  "screen.person.fact-on-help": {
    en: "Needed only where the fact above isn't written as 2022-03-15, 2022-03 or 2022. Write it in that form, only as exact as the document is. Without it, no page can tell who was alive on a day.",
  },
  "screen.person.fact-on-is": { en: "As a date:" },
  "screen.person.fact-on-none": { en: "Its day isn't given as a date." },
  "screen.person.names-act": { en: "Say that it means them" },
  "screen.person.names-basis": { en: "How you know that it means them" },
  "screen.person.names-look": { en: "Look for the name in Find" },
  "screen.person.names-needed": { en: "Write the name first." },
  "screen.person.names-not-there": {
    en: "The passage shown doesn't have this name. Write it as it stands there.",
  },
  "screen.person.names-passage": { en: "The passage that names them" },
  "screen.person.names-passage-needed": { en: "Choose the passage that has the name, not the whole document." },
  "screen.person.names-say": { en: "Say that a passage names them" },
  "screen.person.names-text": { en: "The name, as it stands there" },
  "screen.person.rule-in-force": { en: "Whether what says so is in force:" },
  "screen.person.sector": { en: "What kind of organization it is" },
  "screen.person.sector-before": { en: "Recorded before" },
  "screen.person.sector-by-word": { en: "by {member}'s own word" },
  "screen.person.sector-help": {
    en: "A city, a department or a court is part of government. What is recorded last counts.",
  },
  "screen.person.sector-look": { en: "Look at what kind of organization it is" },
  "screen.person.sector-needed": { en: "Choose what kind it is first." },
  "screen.person.sector-none": {
    en: "Nobody has recorded, where you can see it, what kind of organization it is.",
  },
  "screen.person.sector-none-body": {
    en: "It was entered as a public body. Nobody has recorded more, where you can see it.",
  },
  "screen.person.sector-record": { en: "Record what kind it is" },
  "screen.person.tie-yours": { en: "A tie of your own to them goes on Your ties" },
  "screen.subject.added-on": { en: "added" },
  "screen.subject.when-held": { en: "When this held:" },
  "screen.subject.who-waiting": { en: "who they are today is still being read" },
  "screen.proceeding.near": {
    en: "These cases have a name like it. Open one to see whether it is the same, so that no case is entered twice.",
  },
  "screen.proceeding.near-none": {
    en: "No case that you can see has a name with “{words}” in it. One entered under another name isn't found by this.",
  },
  "screen.proceeding.near-unread": {
    en: "Whether a case has a name like it already could not be read just now. Look at the list above before you enter it.",
  },
  "screen.proceeding.same-number": {
    en: "Your record holds this number at this court already. Open it to see whether it is the same case, or go on if yours is another.",
  },
  "screen.proceeding.same-cut": { en: "Not all cases of this court were looked through." },
  "screen.proceeding.same-unread": {
    en: "Whether your record holds a case of this court with this number could not be read just now.",
  },
  "screen.proceeding.parties-wrong": { en: "A party entered wrongly is withdrawn on that party's own page." },
  "screen.timeline.cause-by-document": {
    en: "A cause is recorded only where a document states it, never on a member's own word.",
  },
  "screen.timeline.read-day": { en: "Read the day from this passage" },
  "screen.timeline.read-day-act": { en: "Record this date" },
  "screen.timeline.read-day-date": { en: "The day it gives" },
  "screen.timeline.read-day-kind-needed": { en: "Choose which date it is first." },
  "screen.timeline.read-day-needed": { en: "Write the day as the passage gives it." },
  "screen.timeline.read-day-passage": { en: "Choose the passage that gives the day first." },
  "screen.timeline.read-day-what": { en: "Which date it is" },
  "screen.timeline.links": { en: "What it is linked to" },
  "screen.timeline.links-none": { en: "No link to another event is recorded that you can see." },
  "screen.timeline.links-unread": { en: "How these events are linked to others could not be read just now." },
  "screen.timeline.link-this": { en: "this" },
  "screen.timeline.link-ends": { en: "How well the less certain of the two events is established:" },
  "screen.timeline.link-withdraw": { en: "Withdraw this link" },
  "screen.timeline.who-none": { en: "Nobody is recorded as having taken part that you can see." },
  "screen.timeline.who-correct": { en: "Say who it was instead" },
  "screen.timeline.who-correct-says": {
    en: "It is changed from now on, with your reason. What rests on it is marked to be looked at.",
  },
  "screen.timeline.unmarked": {
    en: "Whatever in a project rests on this is marked there too, a little later. This is said after every such change, whether or not there is anything.",
  },
  "screen.timeline.became": { en: "Say what became of it" },
  "screen.timeline.days-turned": { en: "The first day is after the last. Turn them round." },
  "screen.timeline.follow-through": { en: "Follow it through one of these:" },
  "screen.timeline.follow-some": {
    en: "Not all that is followed already is on this page, so one of these may be followed already.",
  },
  "screen.timeline.follow-something": { en: "Follow something through it" },
  "screen.timeline.follow-what": { en: "What to follow" },
  "screen.timeline.progressions-unread": { en: "The progressions declared could not be read just now." },
  "screen.timeline.progressions-cut": { en: "More progressions are declared than are looked through here." },
  "screen.timeline.to-come": { en: "still to come" },
  "screen.proceeding.link-part-there": { en: "Enter the part on the rule's own page" },
  "screen.proceeding.links-more": { en: "More of its links stand on its own page" },
  "screen.proceeding.links-unread": { en: "Its links to rules could not be read just now." },
  "screen.proceeding.stands-whether": { en: "Whether it still stands:" },
  "screen.proceeding.this-decision": { en: "this decision" },
  "screen.due-date.day-not-found": {
    en: "A day that it goes by wasn't found in the words cited for it, as they were read",
  },
  "screen.due-date.overdue-at-withdrawal": {
    en: "By the day entered, it was overdue when the duty was withdrawn",
  },
  "screen.calculation.columns-own-help": {
    en: "As they stand in its first row, in the same order, one to a line. Civicsmith doesn't read them from the file for you.",
  },
  "screen.calculation.days-instead": {
    en: "You can take them over the days that it is worked out for instead. A figure outside those days is then left out, and the result names it. The days:",
  },
  "screen.calculation.days-instead-means": {
    en: "Chooses these days as the period in the form above. Nothing is worked out yet.",
  },
  "screen.calculation.days-instead-take": { en: "Take them over these days" },
  "screen.calculation.periods-mixed": {
    en: "These figures are of more than one period, so they can't be added up as you chose.",
  },
  "screen.calculation.acts-overdue": {
    en: "the day had passed, and its maker could see nothing that met it when the table was made",
  },
  "screen.calculation.acts-duty": { en: "The duty" },
  "screen.calculation.acts-duty-again": { en: "Make it again as of now" },
  "screen.calculation.acts-duty-as-of": { en: "As things stood at" },
  "screen.calculation.acts-duty-asks": {
    en: "“Overdue” is a question to look into. It does not say that anyone broke a rule.",
  },
  "screen.calculation.acts-duty-behind": {
    en: "Of the times that the duty's own page shows, it tells what met the duty, who said so and why, and why it is undetermined where it is, as things are now.",
  },
  "screen.calculation.acts-duty-changed": {
    en: "This duty was changed after the table was made. What it was and who owed it stand here as they were then.",
  },
  "screen.calculation.acts-duty-differ": {
    en: "By what you can see now, it would read otherwise for that same time.",
  },
  "screen.calculation.acts-duty-ended": {
    en: "By what the table's maker could see, what the duty rests on ended before this was due",
  },
  "screen.calculation.acts-duty-held-only": {
    en: "The table goes by what your team held, and its maker could see, when it was made: of the acts and their amounts, of what met the duty, and of what the duty rests on. More may have happened. The office is the one that your team held as owing the duty then, whatever the day of an act.",
  },
  "screen.calculation.acts-duty-none-left-out": {
    en: "Of this duty and these days, no act that its maker could see was left out.",
  },
  "screen.calculation.acts-duty-not-in-force": {
    en: "By what the table's maker could see, what the duty rests on wasn't in force on the day that counts, so nothing was owed",
  },
  "screen.calculation.acts-duty-not-told": {
    en: "By what the table's maker could see, it couldn't be told whether the duty takes in this act",
  },
  "screen.calculation.acts-duty-outside": { en: "acts outside the limits that the duty states: {count}" },
  "screen.calculation.acts-duty-ties": {
    en: "Ties held that day between whom it concerned and the office, or who decided for it",
  },
  "screen.calculation.acts-duty-unseen": {
    en: "The duty that this table is of can't be shown, and so its acts can't.",
  },
  "screen.calculation.acts-duty-withdrawn": { en: "This duty was withdrawn. The table stays as it was made." },
  "screen.due-date.acts-table": { en: "Set its acts side by side" },
  "screen.due-date.acts-table-days-needed": { en: "Give the first and the last day." },
  "screen.due-date.acts-table-says": {
    en: "Every act of these days that sets this duty off, and that you can see, is taken; none can be picked. The table keeps how the duty stands to each of them now.",
  },
  "screen.due-date.acts-table-who-sees": {
    en: "Every member who may see all that it rests on can read the table, and that you made it. One made for a hidden project can be read only by those who have joined that project.",
    protected: true,
  },
  "screen.proceeding.kinds-no-place": { en: "Your team has chosen no place, so no list of kinds is here." },
  "screen.proceeding.kind-entered-unlisted": { en: "entered as of a kind that your places don't list" },
  "screen.proceeding.kind-not-listed": { en: "It is of a kind that your places don't list" },
  "screen.proceeding.kind-not-listed-help": { en: "Say what kind it is in the neutral label." },
} as const satisfies Record<string, ScreenWord>;
