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
  "screen.send.exhibits-unread": {
    en: "Civicsmith doesn't look through the documents themselves for addresses, phone numbers or email addresses. A list of people by race, sex, age or the like is noticed only where a member made a table of it, or said so of a photo. Look yourself for any other, on other sheets of a file too, and don't send one unless it was public. Read each before you send it along.",
    protected: true,
  },
  "screen.send.list-another": {
    en: "You began this letter or kept a version of it. If anybody can get this document, a member who did neither has to say so and send it.",
  },
  "screen.send.list-empty": { en: "No value was found under it." },
  "screen.send.list-first": { en: "The first values under it:" },
  "screen.send.list-heading": { en: "A column is headed:" },
  "screen.send.list-marked": { en: "A member said of this photo that it lists private persons." },
  "screen.send.list-public": { en: "Anybody can get it" },
  "screen.send.list-public-here": { en: "Anybody can get it. Where:" },
  "screen.send.list-says": { en: "What this document is" },
  "screen.send.list-unread": { en: "What stands under it couldn't be read." },
  "screen.send.list-where": { en: "Where anybody can get it" },
  "screen.send.list-where-help": {
    en: "Fill this in only if you say that anybody can get it. Enter a web address that anybody can open without signing in. If a document in the record says it, as an office's answer that it gives the list to whoever asks, enter the address of that document's page here instead.",
  },
  "screen.send.list-where-needed": {
    en: "Say where anybody can get the document first: a web address, or the address of the page here of a document that says it.",
  },
  "screen.send.list-why": { en: "Why you say so" },
  "screen.send.list-why-help": {
    en: "Such as: each row is a contest of the election, and no row is a person.",
  },
  "screen.send.list-why-help-figures": { en: "Such as: each row is a precinct, and no row is a person." },
  "screen.send.list-why-help-public": {
    en: "Such as: the police gave it out on a records request, and give it to anybody who asks.",
  },
  "screen.send.list-why-said": { en: "Why:" },
  "screen.send.list-wrote-too": {
    en: "The member who said so had begun the letter or kept a version of it. So had everybody who could approve it then.",
  },
  "screen.send.listed-nobody": {
    en: "{member} said of these exhibits, which read as lists of people, why they can go along",
  },
  "screen.send.lists": { en: "Before you approve: exhibits that read as lists of people" },
  "screen.send.lists-figures": {
    en: "In these the headings about people's race, sex, age or the like seem to stand over groups, and the rest of the table seems to count. Look whether any row is one person. Numbers under ten in them aren't looked for: outside your team say “fewer than ten”.",
  },
  "screen.send.lists-look": {
    en: "Look whether the values in these stand for people's race, sex, age or the like. They can be codes, such as “1” or “W”. If they do, don't send this document unless anybody can get it: use a list that was public, or give figures.",
  },
  "screen.send.lists-needed": {
    en: "Say of each exhibit that reads as a list of people what the page offers, and why, first. If none of it is true, don't send the exhibit.",
  },
  "screen.send.lists-public": {
    en: "These read as lists of people. Civicsmith doesn't check whether anybody can get them: it goes by what you say.",
  },
  "screen.send.lists-say": {
    en: "The heading of a column reads as if people were listed here by race, sex, age or the like. It can go along only if it is no list of people, or if anybody can get it. What you say is kept with your name for your team, and isn't in the file you send. Each member who approves the letter is asked.",
    protected: true,
  },
} as const satisfies Readonly<Record<string, ScreenWord>>;
