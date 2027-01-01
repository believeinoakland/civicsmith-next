// The sentences of Person, Timeline and Proceeding (`ui/subjects`) that are no package's code, and that were written
// once the list of `screens.ts` was nearly as long as the compiler writes down; that file takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const SUBJECT_SCREEN_WORDS = {
  "screen.person.candidate-claimed": { en: "{member} has said of the two:" },
  "screen.person.candidate-here": { en: "On this record:" },
  "screen.person.candidate-nothing": { en: "nothing recorded that you can see" },
  "screen.person.candidate-there": { en: "On the other:" },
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
  "screen.timeline.cause-by-document": {
    en: "A cause is recorded only where a document states it, never from what somebody knows.",
  },
  "screen.timeline.read-day": { en: "Read the day from this passage" },
  "screen.timeline.read-day-act": { en: "Record this date" },
  "screen.timeline.read-day-date": { en: "The day it gives" },
  "screen.timeline.read-day-kind-needed": { en: "Choose which date it is first." },
  "screen.timeline.read-day-needed": { en: "Write the day as the passage gives it." },
  "screen.timeline.read-day-passage": { en: "Choose the passage that gives the day first." },
  "screen.timeline.read-day-what": { en: "Which date it is" },
  "screen.timeline.to-come": { en: "still to come" },
  "screen.proceeding.link-part-there": { en: "Enter the part on the rule's own page" },
  "screen.proceeding.links-more": { en: "More of its links stand on its own page" },
  "screen.proceeding.links-unread": { en: "Its links to rules could not be read just now." },
  "screen.proceeding.this-decision": { en: "this decision" },
  "screen.due-date.overdue-at-withdrawal": {
    en: "By the day entered, it was overdue when the duty was withdrawn",
  },
  "screen.calculation.acts-overdue": {
    en: "the day had passed, and nothing held met it when the table was made",
  },
} as const satisfies Record<string, ScreenWord>;
