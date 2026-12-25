# `p16-copies-declared`: source links leave only locked

Harvest map §6 item 556. `source_link` and `source_link_replaced` of `substrate/people` have the class `leaves_locked`, and `peopleLocked` offers what will lock them. No complete copy can be made yet, and nothing calls it: no row leaves that didn't.

## Met

- `substrate/people`, of [`w5-sources-contracts.md`](w5-sources-contracts.md), "Owed by others": `OwnerLocked` in place of readings for its two tables; and of "who declares which" the part that names it.
- `substrate/people`, of [`w4-organisations-contracts.md`](w4-organisations-contracts.md): the export class of its two tables. `PEOPLE_READINGS` says that they have no reading.
- `substrate/people`, of [`p16-store-copies.md`](p16-store-copies.md), "Must act", and [`w4-people.md`](w4-people.md): notice `n2jwbxa3a`. `nrh79ka8y` is closed already.
- `tools/workers-test`: `takeCopy` asked an export for the rows of a table that leaves only locked, which are refused. It passes one over, as it does one that never leaves.

## Owed by others

Tables that wait for `qs50tj6m6`. Each keeps the class it has, and what is lost of it in a copy put back is lost until that is decided:

| Table | Class today | Lost in a copy put back |
|---|---|---|
| `kernel/provenance` `givers`: the giver a member stated, or the knock's receipt; custody notes | `never` | who gave the material, and its custody notes; the receipt says only that something is withheld |
| `kernel/provenance` `givers`, its column `attested`: what a member wrote of a record made or obtained in person, with their attestation | `never`, being the same table | the setting and the attestation; the receipt says the same |
| `intake/capture`, a stranger's note | on `main` a column of `arrival`, `exported`: a fault, below; on `claude/w4-capture` a table `note`, `never` | once `never`: the words sent with the file |
| `intake/review`, an account's words with their signature | on `main` in `account` of `intake/capture`, `exported`: the same fault; on `claude/w4-review` a table `account_words`, `never` | once `never`: the words and the signature; that there is an account, by whom and when, stays |

- `intake/capture`, then `intake/review`: flaw notice `nv22nhc78` on `CAPTURE_PACKAGE`: both kinds of words leave in a copy today. The code of wave 4 mends it.
- `intake/source-parts`, with `app/plane`: the root registers `peopleLocked(people)`, last of the three owners.
- `intake/source-parts`, its paper, "Rule: the states of a copy's parts": it says that a part still closed from an earlier copy can be opened once its member's part of the further one was, "so that what was expunged here meanwhile is known by then". Of a source link only the part of the member who expunged it says so, since `substrate/people` keeps nobody's name beside its tombstone (`expungeOfPerson`). Another member's older part can bring the link back until that member opens theirs, which takes it out again. The paper is to say so, or the question in this unit's account is to be decided otherwise.

## Must act

- `substrate/people` * -> none: `PEOPLE_EXPORT_CLASSES`, whose classes changed, and `peopleLocked`, which is new, are used by nobody; the comments of `PEOPLE_PACKAGE` and `PEOPLE_READINGS` say what holds, and their users take both as they are.
