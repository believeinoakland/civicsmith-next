# `w5-part-locks`: `found/part-locks`, and two additions to the kernel

## Met

- `found/part-locks`: the new foundation that does the cryptography ([`w5-sources-contracts.md`](w5-sources-contracts.md), "Owed by others").
- `kernel/credentials`, before `intake/source-parts`: the third holder is named, with `m99y27`.
- `kernel/members`: the reader of every member active now, `activeMembersReader`.

## Owed by others

- `edge/words`, in the pull request that lands this unit: `@civicsmith/found-part-locks` among its dependencies, since its test holds every package below the edges to be one, and words for `PassphraseShort` and `BrowserCannotLock`, which a screen meets. This unit's task names no change there. Without it that package's tests fail.
- `intake/source-parts`, with its code: takes `PartLock` and `PartLocks` as types from `found/part-locks`, and doesn't declare them anew: a type marked by `Branded` can't be made by a foundation, and the root would have to cast. `ActiveMembersReader` it takes from `kernel/members` likewise.
- `app/plane`, with `intake/source-parts`: gives it `partLocks(randomness)`, `activeMembersReader(root)` and `awayCredentials`.
- The screen of Your team, with its row on item 556: makes the lock by `lockFrom` and the opener by `openerFrom`, with the copy's id and the member's handle as the program writes them, since another spelling makes another lock. It says that it may take some seconds, and says the two codes.

## Must act

- `kernel/credentials` `AwayCredentials`, `awayCredentials` -> none: the comment names a third holder, and the promise to the two before it is the same.
- `kernel/members` `ActiveMembersReader`, `activeMembersReader` -> none: new, and `intake/source-parts` has no code yet.
