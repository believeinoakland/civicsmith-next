// What a member is told of something sent to a case's docket before they file it (`ui/case`). It is no package's code;
// `screens.ts` takes it in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const DOCKET_SENT_SCREEN_WORDS = {
  "screen.docket.sent-messages": {
    en: "Messages in your inbox give the number of what was sent here. Whoever wrote one may be taking it back, so read each before you file this:",
    protected: true,
  },
} as const satisfies Record<string, ScreenWord>;
