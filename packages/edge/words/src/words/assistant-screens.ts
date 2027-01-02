// The sentences of the assistant's panel (`ui/ai`) on what it proposed and no page takes up yet, or for a part alone, and under an
// answer of the papers' own sentences. They stand apart from those of `screens.ts`, which takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const ASSISTANT_SCREEN_WORDS = {
  "screen.assistant.no-page": {
    en: "No page shows these yet, so nobody can take them up. They stay held.",
  },
  "screen.assistant.figures-says": {
    en: "A figure put forward for a money trail is decided on that trail's page. No page shows one that was read from a document yet. It stays held.",
  },
  "screen.assistant.offices-says": {
    en: "What a document says of how a power was used is decided on that power's page. No page shows yet what one says of a time that a duty fell due. It stays held.",
  },
  "screen.assistant.steps-says": {
    en: "A step for a question is decided on that question's page, and one for a project on the project's page. No page shows one that was asked for over the whole team's record yet. It stays held.",
  },
  // Once above an answer, and beneath each sentence that it is true of, in the words that the first one quotes.
  "screen.assistant.around-says": {
    en: "Where “Read around it” stands beneath a sentence, what stands around it in its paper may change what it says.",
  },
  "screen.assistant.around-it": { en: "Read around it" },
  // Above a sentence that another one speaks of.
  "screen.assistant.sentence-place": { en: "Sentence {number}" },
  // What the program doesn't prove by amounts or days is told as the AI's word.
  "screen.assistant.papers-differ": { en: "The AI says that sentence {number} gives this differently." },
  // By their places, as in the two after it.
  "screen.assistant.some-differ": {
    en: "The AI says that at least one of these sentences gives this differently: {numbers}.",
  },
  "screen.assistant.some-differ-amount": { en: "At least one of these sentences gives another amount: {numbers}." },
  "screen.assistant.some-differ-day": { en: "At least one of these sentences gives another day: {numbers}." },
  "screen.assistant.paper-differs": { en: "The AI says that this gives one thing in two ways. Look at it." },
  "screen.assistant.paper-differs-amount": { en: "This gives two different amounts." },
  "screen.assistant.paper-differs-day": { en: "This gives two different days." },
  // Between a sentence and those without which it would be taken for something else; and in their place where they stand beneath
  // another one.
  "screen.assistant.read-with": { en: "Read this with it:" },
  "screen.assistant.read-with-sentence": { en: "Read sentence {number} with this." },
  // In place of the first of these two, where a sentence that was replaced stands between.
  "screen.assistant.read-with-number": { en: "Read this with sentence {number}:" },
  // What folds of those beyond the first four.
  "screen.assistant.more-with": { en: "More to read with this: {count}" },
  // Above a sentence that another one replaces, by the AI's word alone; which one it is, by where that stands. Nothing is said of when:
  // a change may hold only from a day to come.
  "screen.assistant.replaces-this": { en: "The AI says that the sentence above replaces this:" },
  "screen.assistant.sentence-replaces-this": { en: "The AI says that sentence {number} replaces this:" },
  "screen.assistant.other-replaces-this": { en: "The AI says that another sentence here replaces this:" },
  // Beneath each of two amounts that the program finds for one thing asked. It says that there are two, and not that one is wrong. The
  // dot before it is Civicsmith's own sign of doubt, and stands nowhere else.
  "screen.assistant.two-amounts": {
    en: "• Two amounts stand here for this. The other is in sentence {number}. They may be for two things.",
  },
  // Above the sentences under each number of a contract or case, where the question named none, and above those that are left.
  "screen.assistant.under-number": { en: "{number} stands in these sentences or in their papers' titles:" },
  "screen.assistant.under-none": { en: "These stand under none of these numbers, or under more than one:" },
  // What the sentences beyond the first eight fold to, and, last of all, those that are no part of the answer.
  "screen.assistant.more-sentences": { en: "More sentences that answer: {count}" },
  "screen.assistant.named-at-first": { en: "Named at first, before the AI had seen all the pages" },
  "screen.assistant.how-far-unsettled": { en: "How far this answers what you asked wasn't settled." },
  // In its place where no page was read. What wasn't searched or counted stands beneath.
  "screen.assistant.found-nothing": {
    en: "Nothing was found in the text that was searched. That doesn't show that there is nothing.",
  },
  "screen.assistant.no-page-read": {
    en: "No page was read for this, so nothing here answers it. That doesn't show that there is nothing.",
  },
  "screen.assistant.nothing-found-for": { en: "The AI found no whole answer to this:" },
  "screen.assistant.part-untold": {
    en: "The AI found no whole answer to a part of what you asked, and didn't say in your words which part.",
  },
  "screen.assistant.ask-to-write": {
    en: "If you wanted something written, ask again and begin with what to do, such as “Write” or “Summarize”.",
  },
  "screen.assistant.days-counted": { en: "Calendar days from the one to the other, counted by Civicsmith: {days}." },
  "screen.assistant.may-be-more": { en: "Other papers may have more." },
  "screen.assistant.also-unshown": { en: "Such sentences not shown here: {count}" },
  "screen.assistant.searched-for": { en: "Searched for:" },
  "screen.assistant.searched-by-ai": { en: "Searched for too, in words that the AI thought of:" },
  "screen.assistant.pages-read": { en: "Pages read: {pages}. Papers they are from: {papers}." },
  "screen.assistant.papers-dayless": { en: "No one day is known for {count} of these papers." },
  "screen.assistant.all-read": { en: "That is all the text that the assistant could look in." },
  "screen.assistant.pages-unread": { en: "Pages found and not read: {pages}." },
  "screen.assistant.pages-unlisted": {
    en: "A search found more pages than it lists, so some may be neither counted here nor read.",
  },
  "screen.assistant.pages-uncounted": { en: "Pages without any of the words searched for weren't counted." },
  "screen.assistant.search-cut": {
    en: "A search was cut short or not made, so a page that answers this may not be among those found.",
  },
  "screen.assistant.not-searched-for": { en: "Not searched for:" },
  "screen.assistant.papers-textless": { en: "Papers with no text that can be read: {count}." },
  "screen.assistant.beside-unread": {
    en: "These papers also hold text beside their own, such as notes or comments, which wasn't read.",
  },
  "screen.assistant.not-all-searchable": {
    en: "Not all text here could be searched, or it can't be told whether it could.",
  },
} as const satisfies Record<string, ScreenWord>;
