Whoever says that an account's key was entered can be told "No key was found where one should be. Enter the key again." though nobody could look. `held` of `KeyStore` answers `null` "when that cannot be told", and the act (src/connect.ts, `(await keys.held(keyDue)) !== true`) refuses that with `key_not_found`, as it does where the store is known to hold none. The contract says so of the code ("or cannot say"), but its words in `edge/words` (src/words/refusals.ts) say only that no key was found. Found by reading the code, not by a run.

What it breaks: the member is told something that isn't known, and is led to enter a key that may be there already.

To mend: refuse `null` with `key_store_unavailable`, which the act may answer already, and take "or cannot say" out of the comment of `KeyNotFound`; a case for each of the two. It lies in the packages held by items 1306 to 1312, so it waits for Arch's word.
