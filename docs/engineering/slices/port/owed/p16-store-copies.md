# `p16-store-copies`: a class for a table that leaves only locked

Harvest map §6 items 556 and 606. `kernel/store` has the class `leaves_locked` and the types by which an owner answers what is locked (`LockedRow`, `OwnerLocked`). No complete copy can be made yet: every copy is a reduced one, states no kind, and carries no row of such a table. No table has the class yet. `complete_copy_only`, `TeamCopyKind` and `ofCompleteCopy`, which [`w5-sources-contracts.md`](w5-sources-contracts.md) also writes, aren't built: whether words that may name a giver are locked too is asked of Bob (`qs50tj6m6`, on `j69h1r`).

## Met

- `kernel/store`, of `OWED.md`: "An export class for a source's tables", `kernel/store`'s part; and the same row of [`w4-organisations-contracts.md`](w4-organisations-contracts.md).
- `kernel/store`, `slice/export`, `edge/words`, of [`w5-sources-contracts.md`](w5-sources-contracts.md): "two classes of a table", and "Owes", the order, 1, as far as `leaves_locked`.
- `kernel/store`, of [`ruling-606.md`](ruling-606.md): the comments of `deletePublishedFile`, `FilesStand` and `expunge`. No code changed: the two grounds are the same.
- `slice/restore`, of the same item (`7jqj2r`): a published file given for a copy that was then given up for another is removed, like a captured one, where the copy put back doesn't hold it. It stayed until now, and may have been destroyed in the edition since.

## Owed by others

- `kernel/provenance` (the table of givers, and the one of what a member wrote of a record made or obtained in person), `intake/capture` (a stranger's note), `intake/review` (an account's words with their signature), `intake/sources` (the words that show a document genuine), `intake/source-parts` (the parts of a copy put back, sealed): these tables wait for `qs50tj6m6`. Those that are there keep `never`.
- `kernel/store`: a class for them, or none, by Bob's answer to `qs50tj6m6`; the row of [`w4-capture-contracts.md`](w4-capture-contracts.md) on a class for a table whose rows go in a complete copy stays open with it.
- `intake/inbox`, `intake/sources`: their tables take `leaves_locked` with their own new code, as [`w5-sources-contracts.md`](w5-sources-contracts.md) says. No notice is raised for them.
- `slice/export`: the kind of a copy, in the act, the manifest, the log and the notice.
- `slice/restore`: a reason of its own why a table of `leaves_locked` comes back empty. Until then it is `never_leaves`, whose words say that it isn't copied out, and not that it never is.

## Must act

- `kernel/store` `LeavesLocked`, `OwnerLocked` -> `substrate/people`: `source_link` and `source_link_replaced` become `leaves_locked`, have no reading, and are offered by an `OwnerLocked`.
- `kernel/store` * -> none: whoever declares a table keeps its class, and every other item promises what it did; `deleteUnnamedFile` has one more caller, `slice/restore`, brought into step here.
- `slice/export` * -> none: no table has the new class yet, and what an export takes and a check finds of the others is the same.
- `slice/restore` * -> none: the same, and `giveFile` takes and answers what it did.
