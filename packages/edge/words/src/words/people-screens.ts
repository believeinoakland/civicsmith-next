// The sentences by which two people of one name are told apart where one of them is chosen or shown, whichever page
// draws them; and those of the published numbers by which one is known, on its own page. They are no package's code;
// `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const PEOPLE_SCREEN_WORDS = {
  "screen.apart.given-unread": { en: "something whose name could not be read" },
  "screen.apart.more-named": { en: "There may be more people named here than are listed." },
  "screen.apart.others-unread": { en: "whether somebody else has this name could not be read just now" },
  "screen.person.number-add": { en: "Add a published number" },
  "screen.person.number-kind": { en: "What kind of number is it?" },
  "screen.person.number-kind-help": {
    en: "Only a kind that the places your team works in name can be added. Any other is refused.",
  },
  "screen.person.number-kind-needed": { en: "Choose what kind of number it is." },
  "screen.person.number-needed": { en: "Write the number." },
  "screen.person.number-no-document": { en: "No document that you can see is cited for it." },
  "screen.person.number-source-says": {
    en: "Choose the passage that gives the number. You can leave it empty. The number is then shown with: “No document that you can see is cited for it.”",
  },
  "screen.person.number-written": { en: "The number" },
  "screen.person.number-written-help": { en: "As the document writes it." },
  "screen.person.numbers": { en: "Published numbers" },
  "screen.person.numbers-none": { en: "No published number is recorded yet." },
  "screen.inbox.names-sent": {
    en: "This message gives the number of something that was sent to your team before. Whoever wrote it may not be who sent that:",
  },
  "screen.inbox.names-unread": {
    en: "Whether this message gives the number of something sent before could not be read just now.",
  },
  "screen.apart.readers-cannot": {
    en: "This can't be read by {members}: nobody active on your team has that handle, or they joined only after this was said. Say again who this person is, and name who should read it.",
    protected: true,
  },
} as const satisfies Record<string, ScreenWord>;
