# `fb-closing`: closing a restoration goes on over several calls

## Met

- `kernel/store`, of [`sf-tests.md`](sf-tests.md): "`closeRestoration` closes a copy of any size in one call and one commit" (`n1stn6078`). It is called until it answers that the restoration is closed, and what a call did stays done once it returned. `slice/restore`, the test of `slice/looks` that closes one and `tools/workers-test/copies.ts` call it so.

## Must act

- `kernel/store` `closeRestoration` -> none: `slice/restore` and `slice/looks`, which alone call it, are in step here.
- `kernel/store` * -> none: `copy_disturbed` is refused in every case it was, and for any package's write that may reach a full-text table that keeps its own text; `restoration_closed` and `migration_failed` say what they mean while a restoration is being closed.
- `slice/restore` * -> none: `RestoreStep` has the same values, and `written` says that the rows are then brought forward.
