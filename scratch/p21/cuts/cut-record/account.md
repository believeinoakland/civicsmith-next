# cut-record: kernel/record in two, with kernel/record-forms beneath it

State: built and committed on claude/cut-record in /home/user/cut-record, main merged in (6663da41a or later). Not pushed, no pull request.

Done
- /home/user/cut-record/packages/kernel/record-forms: package.json, tsconfig.json, CLAUDE.md (14 keys by `canon package-keys`; its entry 2aj85f was folded by chww5bwtb), contract.ts with 76 types. No src/ and no tests; neither the build nor `pnpm check` refuses that ("no test file, so nothing was tested").
- kernel/record: contract keeps 44 functions and values, passes the 76 on under a section line of its own; head, CLAUDE.md, package.json, tsconfig.json follow. src/ and test/ untouched.
- By script (/tmp/claude-0/s/053059964164/scratchpad/p18/cuts/cut-record/cut.mjs; `node cut.mjs check` compares with 4e0d98116): 120 items, 76 and 44, exactly the drawing's lists, none more or fewer, none in both, each word for word with comment, canon lines and section; the list passed on from record-declared unchanged.
- Sizes: kernel/record 65,216 bytes, kernel/record-forms 35,793.
- Lists: root tsconfig.json (the package's own folder, as for slice/citing, since it has no test folder), pnpm-lock.yaml; edge/words package.json, tsconfig.json, test/read.ts, test/unmet-types.ts (the record's 46 types under the new heading; none is left under kernel/record); app/plane test/names.test.ts, LIBRARIES (one line).
- The unit's page: docs/engineering/slices/port/owed/cut-record.md.

One change the task doesn't name: edge/words test/contracts.ts, `isBuilt`. It took a contract for written only where it imports from ./src/, so a contract of types alone was skipped and its codes not looked at (the lists failed as naming no package). It now counts too a contract that has types of its own and no `export declare`. Of all packages only record-forms changes by it.

Contract changes with their users: none in what is promised. Every moved item is still an item of kernel/record. `canon merged --dry-run`: "The merge would raise no contract notice."

Run
- pnpm check of kernel/record, edge/words, record-forms: kernel/record passed; edge/words failed on isBuilt, mended, passed after main was merged in.
- app/plane test/names.test.ts alone: 4 passed. `pnpm typecheck` of the whole: 177 tasks passed. Both before main was merged in; not run again.
- biome check on the changed folders: clean.

Notices
- kernel/record: n0bhe129h is open and left to claude/cut-reasons, as the task says; bob-25-dec-late.md says it can be closed. It is the only notice `canon notices --below` gives on the two packages themselves; that command also lists over 100 on packages they use (kernel/store among them), which I did not go through.
- nnjtc30kr (pv4be6 reworded) stood open on kernel/record when I began; read, it asks nothing of the record's code; somebody else has closed it since.

Technical decisions, each with its tradeoff
- The head of record-forms names the owners of four names its comments use that aren't the record's (NotCitable, readPassage, frontMatterCarries, Sight). Tradeoff: a comment that names a fifth must add it there.
- edge/words depends on record-forms in its manifest, though its code takes nothing from it: its own test asks it of every package. The new package is otherwise used by kernel/record alone.
- Comments on orders of a court (EditionsStand) went as they are: owed/court-orders.md leaves them to the unit of wave 10's ground. Tradeoff: that unit changes them in record-forms and not in kernel/record.

For whoever lands it
- Push, open the pull request, raise nothing. No question for Bob: qdpvwq3f9 is answered and marked applied.
- If main changes kernel/record's contract first, merge it by hand: a type goes to record-forms, a function or value stays. cut.mjs compares with 4e0d98116, so set BASE to the new main.
- For the records job: the unit's page names what still says that the cut isn't built, or waits for Bob.
