// What a document's page says of a photo a member made, of a picture that can't be shown there, and of a look at its
// source whose find is not settled yet (`ui/document`).

import type { ScreenWord } from "./outside/screens.ts";

export const PAPER_SCREEN_WORDS = {
  "screen.document.look-waiting": {
    en: "The last look brought something other than what is held. It is being worked through, and this page says what came of it once that is known.",
  },
  "screen.document.photo-jpeg-unread": {
    en: "Civicsmith can't read this JPEG, because of the way it was saved. Some programs save a JPEG as progressive, for example. So it isn't shown here, and its words weren't read. Open the original file in a program for pictures, save it again as an ordinary JPEG or a PNG, and add that file too. Keep this one: it is the photo as it came.",
  },
  "screen.document.photo-not-shown": { en: "This picture can't be shown here. Open its file to look at it." },
  "screen.document.vouch-not-made": {
    en: "Only a copy graded B can be vouched for, and whoever brought this one in graded it C. A member made or got it in person, so there may be no other copy to capture. If others could compare it with what it shows, whoever brought it in can add the same file again and grade it B, kept to the same projects if this one is kept to any. Otherwise nothing more is to be done here.",
  },
} as const satisfies Readonly<Record<`screen.${string}`, ScreenWord>>;
