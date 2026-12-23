# What `notices-3c` leaves

## Met

- `slice/projects`, its row on `keepOwnWords` and `ownWords` (`rdj7v6`): both ops stand in its contract, with the slot `registerOwnWordsChecker`; `slice/filings` fills it by `ownWordsChecker`. The rest of the row stands, and the ops' code comes with the package's.
- `slice/filings`, the part of its row on the label of a starter template (item 443): its contract now says that a team's template made from a starter one carries it. The rest of the row stands.
- `slice/assistant`, the row on a search's words (item 394): `searchWeb` says it.
- "A citation to add in the package's next change": `slice/projects` lists `rdj7v6`.

## Owed by others

- `kernel/credentials`, `found/signatures`, `slice/case-signing`, `tool/case-checker` (`pgs9qk`, item 450): a key held by the device or a security key can't be registered, sign or be checked yet. `SigningKey` is an `ssh-ed25519` one alone, and such a key signs in another form. How one confirmation covers the edition, its findings and their evidence, where the device asks its owner at every signature, is still to be designed (`28se92`). It blocks no signing: a passphrase key stays allowed, and `slice/case-signing`'s contract already has the advice. The advice where a key is registered is `kernel/credentials`' and its screen's.
- The composition root: `slice/projects`' `registerOwnWordsChecker`, by `slice/filings`' `ownWordsChecker`, as each gets its code.

## Owes

- `slice/case-signing`: `signCase` takes the member's password among its arguments, checked by `confirmPassword` of its start. With the pull request of `access` (343) the door of `kernel/ops` asks it of every act that can never be undone, so the owner would be asked twice. Once that has merged, take both out of the contract.
- The acts of these packages that can never be undone (`takeUpHypothesisForTeam`, and every expunging) say so in the weight their code declares (`neverUndone`), by which the same door asks for the password (`0ww3af`, item 451). Nothing changes in their contracts.
- No contract has a named rule in its head yet (`xh1y8s`, item 437). In these ten, items that rest on the head's prose, as on what a call may not see, don't name it; whoever writes a package's code does it with that change.
