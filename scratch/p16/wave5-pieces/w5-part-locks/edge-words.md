APPLIED on claude/w5-part-locks with other words; kept only as history.

For the unit's landing: `packages/edge/words`, NOT applied and NOT tried (the task lets this unit change no other package).

1. package.json, dependencies: "@civicsmith/found-part-locks": "workspace:*"; then pnpm install.
2. tsconfig.json, references: { "path": "../../found/part-locks" }
3. src/words/codes/found-part-locks.ts:

// The words of `found/part-locks`'s codes.

import type * as PartLocks from "@civicsmith/found-part-locks";
import { type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers. */
type Met = Codes<PartLocks.PassphraseShort | PartLocks.BrowserCannotLock>;

export const partLocks = vocabulary<Met>()({
  passphrase_short: "This passphrase has fewer than 12 characters. Choose a longer one: several words are easy to remember.",
  browser_cannot_lock: "This browser can't make a lock from a passphrase. Open Civicsmith at its https address in an up-to-date browser.",
});

4. src/words/codes/index.ts: import { partLocks } from "./found-part-locks.ts"; and "part-locks": partLocks, beside "id-spaces".
5. pnpm check packages/edge/words
