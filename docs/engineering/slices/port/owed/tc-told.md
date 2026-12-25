# tc-told: `slice/restore` tells of each copy it puts back

Harvest map §6 item 556 (h), `j3d8gp`. `completeRestoration` calls `copyPutBack` of `intake/source-parts` with the export's id, the kind of the copy and when the export began, once everything is rebuilt and before the copy is completed. So `sourcePartStanding` names every copy put back from now on, and the screens can warn that earlier withdrawals may be missing.

When the copy was taken is the manifest's `began` and not its `made`: the record isn't held still while it is read, so the first is the earliest instant at which anything in the copy was read, and the more cautious of the two. It doesn't say which withdrawals came along. A reduced copy holds none, whenever it was recorded; a complete one holds them only in its locked parts, which are made later than `began`. So the warning goes by the copy having been put back, not by this instant, and `intake/sources` compares nothing with it: a consent and a withdrawal govern by their own days.

`RESTORE_PACKAGE` names `intake/source-parts` among its dependencies, and `kernel/notice`, which it used already and hadn't named.

## Met

- `slice/restore`, of [`w5-source-parts.md`](w5-source-parts.md), in part: `copyPutBack`, for either kind.
- `app/plane`, of [`p16-copy-kinds.md`](p16-copy-kinds.md), in part: `startRestore` is given `intake/source-parts`.

## Owed by others

- `slice/restore`, with the complete copy (claude/tc-restore): `keepPartPage` for each page checked, before `completeRestoration`, since `copyPutBack` throws for a complete copy with a page wanting. The kind is passed on already. Until then a manifest that calls its copy complete is refused as it is read (`kind_unread`).
- The screens where a giver is stated and a consent is recorded: the warning, wherever `sourcePartStanding` names a copy. No screen reads it yet.

## Must act

- `slice/restore` `RestoreStart` -> none: it takes `sourceParts`, and `app/plane`, which alone starts restore, gives it here.
- `slice/restore` `completeRestoration` -> none: it is asked and answers as before.
