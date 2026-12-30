# ui/wizards: what is left

1. Part A was read blind and mended (findings.md); the reader's one commit, the last on claude/ui-wizards, nobody else has read. Its heaviest parts: walker.ts (`heldAt`, `close`, `option`), guide.ts (`offering` before `walking`), start.ts (the ring stays after a refused act).
   claude/ui-plans has newer commits than the merge here: take it in before the runs.
2. Part B, design.md section 7 and owed/ui-wizards.md, "Owes": recording, revising, copying, using, retiring, history; taking in, approving, giving away; removing words. set-up and welcome aren't offered for copying (act_unknown).
3. Drafts placed in fields: one more item in ui/shell; none of Civicsmith's needs it.
4. Canon (Arch): owed/ui-wizards.md, "For the canon".

## The one list of runs, once, when all mends are in
New or changed test files, each first by `pnpm -w once`:
- packages/ui/wizards/test/wizards.test.ts
- packages/app/plane/test/library.test.ts
Then one `pnpm check` each: packages/ui/wizards, packages/ui/assets (one line of screens.css), packages/edge/words, packages/ui/interface, packages/ui/home, packages/ui/settings, packages/app/plane.
Left to ci: packages/ui/shell (shell.test.ts, "a guide is told…", and test/page/interface.ts changed), packages/dist/bundler.
A word, step or act of a wizard changed: library.test.ts prints the row for packages/app/plane/src/library.ts.
