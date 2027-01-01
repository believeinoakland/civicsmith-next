// The sentences of the assistant's panel (`ui/ai`) on what it proposed and no page takes up yet, or for a part alone. They
// stand apart from those of `screens.ts`, which takes them in.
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
} as const satisfies Record<string, ScreenWord>;
