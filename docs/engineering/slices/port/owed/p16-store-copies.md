# `p16-store-copies`: two classes of a table, for the two kinds of a team's copy

Harvest map §6 items 556 and 606. `kernel/store` has the classes `complete_copy_only` and `leaves_locked`, the reader of a complete copy (`ofCompleteCopy`), and the types by which an owner answers what is locked (`LockedRow`, `OwnerLocked`). No complete copy can be made yet: every copy is a reduced one, states no kind, and carries no row of a table of either class. No table has one yet.

## Met

- `kernel/store`, of `OWED.md`: "An export class for a source's tables", `kernel/store`'s part; and the same row of [`w4-organisations-contracts.md`](w4-organisations-contracts.md) and [`w4-capture-contracts.md`](w4-capture-contracts.md).
- `kernel/store`, `slice/export`, `edge/words`, of [`w5-sources-contracts.md`](w5-sources-contracts.md): "two classes of a table", and "Owes", the order, 1.
- `kernel/store`, of [`ruling-606.md`](ruling-606.md): the comments of `deletePublishedFile`, `FilesStand` and `expunge`. No code changed: the two grounds are the same.

## Owed by others

- `intake/inbox`, `intake/sources`, `intake/source-parts`: their tables take the classes with their own new code, as [`w5-sources-contracts.md`](w5-sources-contracts.md) says. No notice is raised for them.
- `slice/export`: the kind of a copy, in the act, the manifest, the log and the notice, and the rows of `complete_copy_only` read by `ofCompleteCopy`. `PageEntry` and `readPage` then take that class. Until then a page listed under it is a `part_fault`, as one listed under `never` is, and a page of such a table listed under any other class is `withheld_carried`.
- `slice/restore`: reasons of their own why a table of either class comes back empty. Until then it is `never_leaves`, whose words say that it isn't copied out, and not that it never is.

## Must act

- `kernel/store` `CompleteCopyOnly` -> `kernel/provenance`: the table of givers, and the one of what a member wrote of a record made or obtained in person, become `complete_copy_only`, each with its reading; `InHandNotCarried` and `PROVENANCE_READINGS` then say "in a reduced copy".
- `kernel/store` `CompleteCopyOnly` -> `intake/capture`: the table of a stranger's note becomes `complete_copy_only`, with its reading.
- `kernel/store` `CompleteCopyOnly` -> `intake/review`: the table of an account's words with their signature becomes `complete_copy_only`, with its reading.
- `kernel/store` `LeavesLocked`, `OwnerLocked` -> `substrate/people`: `source_link` and `source_link_replaced` become `leaves_locked`, have no reading, and are offered by an `OwnerLocked`.
- `kernel/store` * -> none: whoever declares a table keeps its class, and every other item promises what it did.
- `slice/export` * -> none: no table has a new class yet, and what an export takes and a check finds of the others is the same.
- `slice/restore` * -> none: the same.
