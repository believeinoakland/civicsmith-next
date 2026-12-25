// The words of `found/part-locks`'s codes.

import type * as PartLocks from "@civicsmith/found-part-locks";
import { type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<PartLocks.PassphraseShort | PartLocks.BrowserCannotLock>;

// Both are met where a passphrase is chosen and where it is typed again to open what it locked.
export const partLocks = vocabulary<Met>()({
  passphrase_short: "A passphrase here has at least 12 characters, and this one has fewer. Type a longer one.",
  browser_cannot_lock:
    "This browser can't lock or open anything with a passphrase. Update it, or use another browser, and open Civicsmith at its https address.",
});
