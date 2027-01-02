// What a letter's page asks and says as somebody approves it, besides its sentences: of each address, phone number and
// e-mail address in it, and of an exhibit that reads as a list of people. They are no package's code; `screens.ts` takes
// them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const APPROVING_SCREEN_WORDS = {
  "screen.send.detail-called": { en: "The file calls it:" },
  "screen.send.detail-leave": { en: "Leave it in" },
  "screen.send.detail-stays": { en: "Does this go out?" },
  "screen.send.detail-take-out": { en: "Take it out" },
  "screen.send.details": { en: "Before you approve: addresses, phone numbers and email addresses" },
  "screen.send.details-in-names": {
    en: "These stand in the name or the web address by which the file calls a document. If you take one out, the file calls it only “a document”.",
  },
  "screen.send.details-in-names-needed": {
    en: "Say of each document's name whether it stays in the file or is taken out first.",
  },
  "screen.send.details-in-words": {
    en: "These stand in the letter's own words, or in a stake printed with it. Tick each that stays. To take one out, change the letter above, or the stake.",
  },
  "screen.send.details-in-words-needed": {
    en: "Tick each address, phone number and email address that stays in the letter's words first. To take one out, change the letter or the stake.",
  },
  "screen.send.details-say": {
    en: "These were found in what you are about to approve. Whoever gets the letter reads them, and a letter to an office can become a public record there. A machine looked for them, and may have missed one. Each member who approves the letter is asked.",
    protected: true,
  },
  // The second sentence goes once `app/plane` fills `tableColumns` of `slice/filing-facts`.
  "screen.send.exhibits-unread": {
    en: "Civicsmith doesn't look through the documents themselves for addresses, phone numbers or email addresses. Nor does it look whether a table in one lists people by race, sex, age or the like: don't send such a list unless it was public. Read each before you send it along.",
    protected: true,
  },
  "screen.send.list-empty": { en: "No value was found under it." },
  "screen.send.list-first": { en: "The first values under it:" },
  "screen.send.list-heading": { en: "A column is headed:" },
  "screen.send.list-marked": { en: "A member said of this photo that it lists private persons." },
  "screen.send.list-says": { en: "What this document is" },
  "screen.send.list-unread": { en: "What stands under it couldn't be read." },
  "screen.send.list-why": { en: "Why you say so" },
  "screen.send.list-why-help": {
    en: "Such as: each row is a contest of the election, and no row is a person.",
  },
  "screen.send.list-why-help-figures": { en: "Such as: each row is a precinct, and no row is a person." },
  "screen.send.list-why-said": { en: "Why:" },
  "screen.send.listed-nobody": { en: "{member} said that these exhibits are no lists of people" },
  "screen.send.lists": { en: "Before you approve: exhibits that read as lists of people" },
  "screen.send.lists-figures": {
    en: "In these the headings about people's race, sex, age or the like seem to stand over groups, and the rest of the table seems to count. Look whether any row is one person. Numbers under ten in them aren't looked for: outside your team say “fewer than ten”.",
  },
  "screen.send.lists-look": {
    en: "Look whether the values in these stand for people's race, sex, age or the like. They can be codes, such as “1” or “W”. If they do, don't send this document: use a list that was public, or give figures.",
  },
  "screen.send.lists-needed": {
    en: "Say of each exhibit that reads as a list of people what it is instead, and why, first. If it does list people, don't send it.",
  },
  "screen.send.lists-say": {
    en: "The heading of a column reads as if people were listed here by race, sex, age or the like. Only if the document is no list of people can it go along. What you say is kept with your name for your team, and isn't in the file you send. Each member who approves the letter is asked.",
    protected: true,
  },
} as const satisfies Readonly<Record<string, ScreenWord>>;
