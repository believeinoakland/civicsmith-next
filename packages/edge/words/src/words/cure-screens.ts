// The sentences of `ui/action` on what put a breach right, where a letter or a packet doesn't say it. They are no
// package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const CURE_SCREEN_WORDS = {
  "screen.send.rule-put-right": {
    en: "Something that you may see, and not everyone in the project that looked into the act may, was linked as what put the act right, on a rule that this letter speaks of:",
    protected: true,
  },
  "screen.send.rule-put-right-says": {
    en: "This letter doesn't say that it was put right. It goes by what everyone in that project may see. Only members who may see it are told here, and no record is made of that. Words of your own about it could point to where it came from. This alone doesn't stop you from approving the letter or sending it, but the office may answer that it put this right.",
    protected: true,
  },
  "screen.brief-counsel.rule-put-right": {
    en: "Something that you may see, and not everyone in the project that looked into the act may, was linked as what put the act right, on a rule that this packet speaks of:",
    protected: true,
  },
  "screen.brief-counsel.rule-put-right-says": {
    en: "This packet doesn't say that it was put right, and neither does its file. It goes by what everyone in that project may see. Only members who may see it are told here, and no record is made of that. Words of your own about it could point to where it came from. This alone doesn't stop you from taking the file out or writing the next version.",
    protected: true,
  },
} as const satisfies Readonly<Record<string, ScreenWord>>;
