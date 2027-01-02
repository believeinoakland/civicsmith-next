// The sentences of what an owner is told about a docket before they sign: what a deletion leaves standing, and what was
// found in what an entry carries. They are no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const DOCKET_TOLD_SCREEN_WORDS = {
  "screen.docket.contacts": { en: "Addresses and phone numbers in this document" },
  "screen.docket.contacts-means": {
    en: "Civicsmith looks through the document's text for what reads as a street address or a phone number. An office's may stand, and no person's home address or own number may. It doesn't look for email addresses, so look for a person's own yourself.",
    protected: true,
  },
  "screen.docket.contacts-none": {
    en: "Nothing in its text reads as a street address or a phone number. The look can miss some, and doesn't look for email addresses, so look through the document yourself too.",
    protected: true,
  },
  "screen.docket.contacts-unsaid": {
    en: "Nobody has said whose this is.",
    protected: true,
  },
  "screen.docket.contacts-none-numbers": {
    en: "Nothing in its text reads as a phone number. The look can miss some, and doesn't look for email addresses, so look through the document yourself too.",
    protected: true,
  },
  "screen.docket.contacts-back": { en: "Take back what was said of:" },
  "screen.docket.contacts-back-why": { en: "Why what was said of it isn't so" },
  "screen.docket.contacts-unread-all": {
    en: "This document couldn't be looked through for addresses and phone numbers. Look through it yourself.",
    protected: true,
  },
  "screen.docket.contacts-unread-part": {
    en: "Part of this document couldn't be looked through for addresses and phone numbers, such as a picture. Look there yourself.",
    protected: true,
  },
  "screen.docket.contacts-why": { en: "Why is this no person's home address or own phone number?" },
  "screen.docket.contacts-say": { en: "Record what you say of these" },
  "screen.docket.contacts-needed": {
    en: "Say of at least one why it is no person's. Where it is a person's, cover it in a redacted copy instead, or say that the document tells of somebody's home.",
  },
  // The entry an owner is asked to sign, in the words of its public page, above its exact text.
  "screen.docket.entry-read": { en: "What the entry says" },
  "screen.docket.entry-read-says": {
    en: "Anybody will read it so on the public docket, with the way to its file where the entry carries one.",
  },
  "screen.docket.listed-back": {
    en: "A later entry took its entry back, so an owner decides on it again.",
  },
  "screen.docket.origin-from": { en: "Where it came from" },
  "screen.docket.origin-from-help": {
    en: "As the public docket is to say it. Leave it empty if your team took the document from an address, or if you are filing the very message by which somebody sent it to this docket: the docket says that by itself. Of a reaction that somebody sent you, give the address where anyone can read it. Anything else can't be listed until you write it.",
  },
  "screen.docket.origin-sent": { en: "Sent to this docket" },
  "screen.docket.message": { en: "A message" },
  "screen.docket.messages-name": {
    en: "Messages in your inbox give the number of this response. Whoever wrote one may be taking it back, so read each before this is listed. If one does, say on the response's document page who gave it, and then, on that source's page, record that they took it back:",
    protected: true,
  },
  "screen.docket.messages-unread": {
    en: "Whether a message in your inbox gives the number of this response couldn't be read.",
  },
  "screen.docket.told-copy-look": {
    en: "It carries a copy of a document. Look through that document for a person's home address or phone number: Civicsmith can miss one, and can't read the words of every document.",
    protected: true,
  },
  "screen.docket.told-supplied-copy": { en: "Somebody brought in the file that this copy was made from." },
  "screen.docket.delete-rules": {
    en: "What Civicsmith states of these rules there rests on it. That stays as it was signed, though what it was worked out from goes:",
    protected: true,
  },
  "screen.docket.delete-title": { en: "Its title stays in that text too.", protected: true },
} as const satisfies Record<string, ScreenWord>;
