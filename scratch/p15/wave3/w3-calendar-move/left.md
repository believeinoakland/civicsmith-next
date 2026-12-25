# w3-calendar-move: waits to land

Branch claude/w3-calendar-move, pushed, tree clean (worktree /home/user/w3-calendar-move). It was made from claude/w3-calendar-users (bbd2bf6f), which was made from claude/w3-time-acts. No pull request opened. The work is finished.

Waits for claude/w3-calendar-users, which itself waits for claude/w3-time-acts: at 25 Dec, about 03:40 UTC, neither was on main. claude/w2-members is on main. The open pull requests then (396, 400, 401, 403, 405, 406, 407, 410) are open on purpose.

## Left
1. Once w3-calendar-users is on main and no open pull request changes code in a package this one changes (one on app/plane or edge/words counts): `git fetch origin`, `git merge origin/main`, `pnpm install`. If main changed packages/substrate/time/src/calendar/ or its tests meanwhile, bring that to packages/substrate/calendar (git follows most of them as renames).
2. `pnpm typecheck` if there were conflicts, or if a new `startTime(` came (it may give no `traverse`). `pnpm check` of the packages both sides changed only.
3. `canon package-keys --check --since origin/main`; write what it names and commit. (Before the merge it names 5 lists that main has mended already: none is this unit's.) `canon merged --dry-run` said: no notice would be raised.
4. `canon notices --below` with: app/plane,edge/words,intake/acquisition,slice/case-drafts,slice/content,slice/contradiction,slice/docket,slice/export,slice/find,slice/following,slice/import,slice/inquiry,slice/operations,slice/registers,slice/restore,slice/standing,slice/steps,substrate/analysis,substrate/calendar,substrate/judgments,substrate/law,substrate/money,substrate/norms,substrate/obligations,substrate/organisations,substrate/policies,substrate/standards,substrate/time,ui/subjects. Compare with below.txt. Read in full so far: those on calendar, time, app/plane, found/civil-time, ui/subjects and edge/words (none on the last two), judgments, organisations and n1f8brdc2; the others, on packages whose tests' world alone changes or that are only used, were sorted by title and item. Take out of pr.md's list those that w3-time-acts and w3-calendar-users closed; read what is new.
5. Open the pull request, titled "substrate/calendar: what is due, expected or late, moved out of substrate/time", with pr.md as its description; unsubscribe; then stop. After the merge, by the coordinator's shell: `canon notices-done n490ktkmr,n7gxnk577,nrh79ka8y --by <number>`.

No question for Bob. No known fault of what this changes. For the next unit (calendar): docs/engineering/slices/port/owed/w3-calendar-move.md, "Owes"; the contract's paper is still docs/engineering/slices/splits/contracts/substrate-calendar.ts.

At push (about 03:55 UTC): every check named in pr.md had passed. #515 (claude/w3-attestations) is open too: see whether it changes app/plane or edge/words, or a world named above.
