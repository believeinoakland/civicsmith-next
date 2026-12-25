# tc-told: `slice/restore` tells of each copy it puts back

Harvest map §6 item 556 (h), `j3d8gp`. `completeRestoration` calls `copyPutBack` of `intake/source-parts` with the export's id, the kind of the copy and when the export began, once everything is rebuilt and before the copy is completed. So `sourcePartStanding` names every copy put back from now on, and the screens can warn that earlier withdrawals may be missing.

When the copy was taken is the manifest's `began` and not its `made`. The record isn't held still while it is read, and a page is taken at any moment between the two, so only a withdrawal recorded before the first is sure to have been there to take. By `made`, one recorded meanwhile and left behind would count as in the copy. `intake/sources` compares nothing with the instant: a consent and a withdrawal govern by their own days.

## Met

- `slice/restore`, of [`w5-source-parts.md`](w5-source-parts.md), in part: `copyPutBack`, for either kind.
- `app/plane`, of [`p16-copy-kinds.md`](p16-copy-kinds.md), in part: `startRestore` is given `intake/source-parts`.

## Owed by others

- `slice/restore`, with the complete copy (claude/tc-restore): `keepPartPage` for each page checked, before `completeRestoration`, since `copyPutBack` throws for a complete copy with a page wanting. The kind is passed on already. Until then a manifest that calls its copy complete is refused as it is read (`kind_unread`).
- The screens where a giver is stated and a consent is recorded: the warning, wherever `sourcePartStanding` names a copy. No screen reads it yet.

## Must act

- `slice/restore` `RestoreStart` -> none: it takes `sourceParts`, and `app/plane`, which alone starts restore, gives it here.
- `slice/restore` `completeRestoration` -> none: it is asked and answers as before.
