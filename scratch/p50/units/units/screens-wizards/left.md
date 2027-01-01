# ui/wizards: what is left

1. A blind reading of the last commits on claude/ui-wizards (part B). Heaviest: walker.ts (`#records`, `#hide`), teams.ts (`isTheirs`, `acting`, `notOffered`), revising.ts (`args`), start.ts (`pressed`).
2. The runs below, once, by whoever lands it; then the pull request (body.md, ids.txt). claude/ui-plans and origin/main were in when part B ended; take main in again first.
3. Not built, by the canon or for want of an answer: asking the assistant and its proposals (no run takes them); drafts placed in fields (ui/shell has no way); the editor by hand (`ezwtwp` open).
4. No test holds the line in start.ts by which an act of a page already left isn't told to the guide.
5. Canon (Arch): owed/ui-wizards.md, "For the canon".

## The one list of runs, once, when all mends are in
New or changed test files, each first by `pnpm -w once`:
- packages/ui/wizards/test/wizards.test.ts
- packages/ui/wizards/test/recording.test.ts
- packages/app/plane/test/library.test.ts
Then one `pnpm check` each: packages/ui/wizards, packages/ui/assets (one line of screens.css), packages/edge/words, packages/ui/interface, packages/ui/home, packages/ui/settings, packages/app/plane.
Left to ci: packages/ui/shell (shell.test.ts, "a guide is told…", and test/page/interface.ts changed), packages/dist/bundler.
A word, step or act of one of Civicsmith's wizards changed: library.test.ts prints the row for packages/app/plane/src/library.ts. Part B changed none.
