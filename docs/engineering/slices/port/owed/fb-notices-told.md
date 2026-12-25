# `fb-notices-told`: exports, leads left out and who gets in first are shown in the queue

The flaws `ns9wy9tqn`, `nbh0zp46d` and `n4spg3m3e` (`pg8wrt`, `ztvy8h`, `awqq55`, `9w0rm1`). Three ops answered what the contracts say a member's queue shows, and nothing asked for them. `slice/export` now raises `EXPORT_BEGUN` and `LEADS_LEFT_OUT`, and `slice/restore` `FIRST_IN_NAMED`, each worked out by the function its op answers from. An item is raised only for what happened in this copy of the record: the logs travel, and a copy put back doesn't tell anew of what was told before.

## Met

- `slice/export`, `slice/restore`, of [`p16-copy-kinds.md`](p16-copy-kinds.md): the three flaws named under "Owed by others".

## Owed by others

- `tool/team-copy`, tests: their world starts both packages, and must give each its hold on a catalog of items. Until it does, that package doesn't type-check, and this unit can't merge. `main` has neither the hold nor the dependency on `kernel/notice` there.
- `slice/export`, with the complete copy: `EXPORT_BEGUN` says who signed one (`pg8wrt`). Until then none is made.

## Must act

- `slice/export` `ExportStart` -> `tool/team-copy`: the world of its tests gives `items`, a hold on a catalog of items bound with `EXPORT_ITEMS`.
- `slice/restore` `RestoreStart` -> `tool/team-copy`: the same, bound with `RESTORE_ITEMS`.
- `slice/export` * -> none: the ops answer what they did, and `app/plane` and `edge/words` are brought into step here.
- `slice/restore` * -> none: the same.
