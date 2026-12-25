Mends the flaw `n1stn6078` (harvest map §6 items 531, 533 and 557). Closing a restoration was one call and one commit whatever the size of the team's copy, so a large copy could be written whole and never completed.

## What it does

- **`kernel/store`**: `closeRestoration(restorer, work?)` does so much in one call, and answers `true` once the restoration is closed or `false` while it goes on. Every call first finds whether anything else wrote in the copy. Then it runs the outstanding migration steps, one step of one table at a time, and makes the full-text indexes of other tables' rows again, a stretch at a time. How far it has come is in the store, so a restart goes on from the last call that returned.
- What tells of another hand's write is in the new `src/watch.ts`; the states of a closing are a table in `src/restore.ts`.
- A migration step before a table's last may lack a column of its key, or hide its row number's name: such a table is judged after its last step. Steps run singly had refused it.
- **`slice/restore`**: `completeRestoration` makes one closing call for each call of the op, and answers `null`, staying at `written`, until the store has closed.
- The test of `slice/looks` that closes a restoration, and `tools/workers-test/copies.ts`, call until it is closed.

## How it was checked

`pnpm check` of `kernel/store`, and of `slice/restore` again after `main` was merged in (both sides changed it): 0 failed. `slice/looks` and `tools/workers-test` passed on the first commit of the branch, before the last changes to `kernel/store`; `ci` runs them on the present code. New tests: a full-text row changed or added through another table's trigger is found; a step that drops its table, for good or to make it again; what a step's own trigger writes isn't taken for another hand's; long rows take more calls. The key lists are current.

Not tested: `slice/restore` answering `null` because the store goes on. Its default bound needs over 20,000 rows; the store's own tests cover the going on, with a smaller bound.

## Contract changes, and who must act

- `kernel/store` `closeRestoration`, signature and comment: nobody. Its callers, `slice/restore` and `slice/looks`, are in step here.
- `kernel/store` `RestorationClosed`, `CopyDisturbed`, `MigrationFailed`, comments alone: nobody.
- `slice/restore` `RestoreStep`, comment alone: nobody.

`canon merged --dry-run`: the merge would raise no contract notice. What is owed is in `docs/engineering/slices/port/owed/fb-closing.md`.

## Technical decisions (text for the next item of harvest map §6)

**A restoration is closed over several calls, and keeps how far it has come** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). In `kernel/store`; it mends the flaw `n1stn6078`. (1) Rows are not counted at closing: triggers on every held table and on the tombstones count and note each write, so holding a copy costs by its tables and not its rows. *Tradeoff:* one more row update for each row put back. (2) The engine lets no trigger watch a full-text table with its own text, so a write that names one, or a table whose trigger reaches it, counts as disturbing the copy even if it wrote elsewhere. *Tradeoff:* it errs towards refusing, while nothing else is to run; and each writing statement costs one small read more in ordinary use. (3) One step of one table stays one commit (`h6t7f0`), with a call of its own where its table is heavier than the bound. *Tradeoff:* nothing but the migration's own statements bounds such a step, as in an update of an installed team, and the contract says so. (4) A call does 20,000 rows at most by default, a long row counting for more, about 4 MB: a reading of `9pdsr5`, not a measurement. (5) An index is emptied and refilled in stretches, and begun again if another hand wrote in it or a step ran since. (6) The store's own table of progress has new columns and no migration, which is right only while nothing is installed.

## Left open

- The default bound hasn't been measured.

## Known faults

None.

## Questions for Bob

None.

## Notices

Met: `n1stn6078`.

Open on packages the branch changes or uses, and passed by (item 533), since the branch touches nothing they speak of:

- `slice/restore` `n049b2t3n`, `neqnpx95g`, `nrm72yf4t`, `n6c5b8h02`: the two kinds of copy and the locked source part (item 556's job). The branch changes only when the closing's call is repeated.
- `slice/looks` `njkw330j4`, `n2mks7crd`, `n6c1xqkwh`, `nj5mye2b5`, `npn44n0kg`: the log's words, its export and its authorities. The branch changes one line of one test there.
- `slice/export` `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`: item 556's, on what a copy carries; the package isn't changed.
- `kernel/provenance` `nc81j0dzq`, `nzc2vycb5` (item 556's) and `n64q7711z` (when an archive served a part); `substrate/entities` `nxztk9rnq` (streets, item 596's); `intake/capture` `n9n5sk9q0`, `n37hemscx` (digests and archives' copies); `fleet/browser` `nckq250j3` (what an archive said of a load): packages only used, on nothing a restoration's closing reaches.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
