# claude/w14-litigation-holds: whole, waits to land (pushed at e4c45c293; no pull request open)

The pull request's text is pr.md, beside this file. The page: docs/engineering/slices/port/owed/w14-litigation-holds.md. account.md is older.

MERGED IN on 26 December, 16:15: claude/w13-case-preparation at e2f289213, claude/w14-action at 4fda46c29, origin/main at a412b5b11. Then
`pnpm typecheck` passed whole, and `pnpm check` of app/plane, edge/words, slice/restore, slice/action-keeping, slice/litigation-holds. Don't
run them again unless a merge conflicts.

MENDED HERE: nt33ek19d. Its commit on slice/action-keeping touches that package alone (`ActionDeed.marked`).

IT WAITS FOR
1. claude/w13-case-preparation and claude/w14-action on main. Neither has a pull request yet.
2. Its two known faults (step f):
   - nqfe2g4ne, focusOf of kernel/record. claude/sm-22-k is running in that package (contract.ts and seven files of src and test, not src/focus.ts).
     Once it is on main: after the team-wide scopes look in every project's (`readReaches`, src/focus.ts), and answer that project.
   - nhycx3q0h, `sees` for a reader outside. The way (a) of the notice changes the slot of slice/case-checks, which claude/w13-case-checks holds.
   Both err on the safe side. The coordinator may rule that they stand (item 533).

THEN: merge main in; `canon package-keys --check --since origin/main`; `canon merged --dry-run` (on 26 December it raised only notices of
slice/action's own changes, on slice/action-dates and this package: this branch meets its own); `canon notices --below`; open the pull request.
If compose.ts conflicts at `registerDeterminations`: this branch's side stands, the slot filled, its import too.
nscep1k0p: if slice/determinations has mended it, the line `movedAfter: () => null` of app/plane's compose.ts goes.
