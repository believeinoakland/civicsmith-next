// What a public docket says of the size of a file that an entry carries (`ui/published`), which anybody reads. `outside.ts`
// and `screens.ts` take these in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./screens.ts";

export const DOCKET_SAYS_SCREEN_WORDS = {
  "screen.docket-public.size-bytes": { en: "{size} bytes" },
  "screen.docket-public.size-kb": { en: "{size} KB" },
  "screen.docket-public.size-mb": { en: "{size} MB" },
  "screen.docket-public.size-gb": { en: "{size} GB" },
} as const satisfies Record<string, ScreenWord>;
