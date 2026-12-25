# w2-record-declared: account

Branch `claude/w2-record-declared`, worktree /home/user/w2p-record-declared, committed, with origin/main of ae65a3a5 merged in, not pushed. It waits for nothing: the canon has the entry (`zsdken`), and CLAUDE.md's 12 lines of keys come from it.

**Done**
- `packages/kernel/record-declared`: contract.ts is the paper word for word, each function bound to its code (63,919 bytes); the paper is out of `splits/contracts/`. The code was moved from `kernel/record` along the line: `types.ts`, `operations.ts` and `types.test.ts` show as renames; the registrations came out of files that stay, so git shows those as new. New: the places, `declaredIn`, `holdDeclared`, `projectorScopes`, `rowKinds`.
- `kernel/record`: its contract passes the 136 items on (the block of its paper), and the other items keep their words. `src/kernel.ts` keeps one object at one place: clock, randomness, each package's handle, and the two passage readers until `kernel/passages` takes them. `createRecord` opens the declarations; `bindRecordPackage` keeps the handle. `OperationValue.of` is gone: a write's operation must be the very value declared.
- `edge/words`: the code, the refusals read and the unmet types are divided by package, wording unchanged. `app/plane`: `names.test.ts` alone, one constant and one filter. `tools/lint/handles.grit` (`RecordPlace`, both lists) and the root `tsconfig.json` had to change too.
- Tests: nine registration cases, and the registration lines of four mixed cases, moved to `record-declared/test/declared.test.ts` in plain Node, since nothing there touches storage. Added for new promises only: places, the end of the startup by `keptAt`, what `declaredIn` answers, what a hold and a projector are, and made-up values.

**Checked:** `pnpm check` of the four packages passes on the merged branch (138 tasks). Before that merge so did `tools/checks/test/lint.test.ts`, `tsc -b` of the whole repository and biome on the changed folders. ci has not run.

**Contract changes**
- `kernel/record-declared`: none against its paper.
- `kernel/record`: the head's first paragraph is the paper's. Of the items passed on, compared one by one with main, only the comments of `RecordKernel` and `PassageRef` differ, and promise the same. Must act: none; `canon merged --dry-run` says that no notice would be raised.
- The record's contract is 100,169 bytes, 169 over the limit of `pg6v0z`, until `kernel/passages` takes its items in this family's next units. The drawing expected about 105 KB here.

**Notices taken:** `nz5t7kwk4` on `kernel/record` (its entry `3va2xz` reworded for this split): the code now does what it says. It is still open; whoever lands this closes it with `canon notices-done nz5t7kwk4 --by <pr>`. `canon notices --below` for the four packages also names some 50 notices on others, most of them reached through `app/plane` and `edge/words`; none is on `kernel/record-declared`, `edge/words` or `app/plane` themselves.

**Mended on the way**
- The rows a resolver is judging stood in a collection at module level (`kr2j97`), shared by every record of an isolate. They are in the record's own object now.
- A hold and a projector showed their kernel as plain fields at run time. In the new package they are private fields.

**Technical decisions**
- Three places of `ui/document` and `ui/find` ask for the words of `uses_unreadable` under the name `kernel-record`. Moving the word alone would have made them show no words. So `kernel/record`'s vocabulary stays and leads to `record-declared`'s. Tradeoff: one small file more; one line in `say.test.ts` proves it.
- `projectStore` opens a project's handle at each use, not once in `onProject`, since no handle may stand in the lower package. Tradeoff: a handle made more often. Not measured.
- `accept`/`refuse`, `isLowerWords` and `isStated` stand in both packages: they are no items of a contract. Tradeoff: a few lines twice.
- The record's own checks are one frozen list, run before the declared ones at the gate and in the audit, as before.

**For the next worker** (`kernel/record`, then `kernel/passages`)
- `Hold.of` and `Kernel.of` of `kernel/record/src/kernel.ts` end the startup by themselves; `serve()` is gone. `Kernel.starting` is for registrations.
- `passageReader` and `newerDocuments` of that `Kernel` go up with `held.ts`'s passage part, `newer.ts` and `bounds.ts`. `standsOutside` uses `rowKinds` already.
- What is owed stands in `docs/engineering/slices/port/owed/w2-record-declared.md`.

**Questions for Bob:** none.
