# w3-calendar: waits to land

Branch claude/w3-calendar, pushed, tree clean (worktree /home/user/w3-calendar). No pull request opened. The work is finished. The canon's `vh3ss6` speaks of an item taken out of a stage.

Waits for claude/w3-calendar-move, which waits for claude/w3-calendar-users: at 25 Dec, 04:20 UTC, neither was on main, nor had a pull request. This branch was made from w3-calendar-move, so it holds both.

Since the account (account.md): the last flaw, nn3xdjanm, is mended here. `substrate/time` has `eventOffs` (contract.ts, src/events.ts `offsSeen` and `waysPutOff`, a case in team.cases.ts); `src/observed.ts` of calendar keeps its answer in place of `by`, `off` and `offOpen`; one case more in scan.cases.ts, with a PROJECT_B in its support. `pnpm check` of both passed. No blind checker read this. slice/bias's line (nw93zrhr5) is mended too.

## Left
1. Once w3-calendar-move is on main: look at the open pull requests. #522 (claude/w3-ai-accounts) changes app/plane, slice/ai-accounts and kernel/authority; this unit itself changes only substrate/calendar, substrate/time, edge/words and a line of slice/bias's CLAUDE.md, so #522 holds it back only if app/plane still differs from main after the merge (`git diff --stat origin/main...HEAD`).
2. `git fetch origin`, `git merge origin/main`, `pnpm install`. Conflicts in calendar's or time's code: this branch's side has the later code, plus whatever main changed since 7ae1ac4c (w3-calendar-move's tip here).
3. `pnpm typecheck` if there were conflicts; `pnpm check` of what both sides changed only.
4. `canon package-keys --check --since origin/main`; write and commit what it names (before the merge it names 7 lists that main has mended already, none this unit's). `canon merged --dry-run` must raise no notice (it said so on this tip, but for the later line of slice/bias, which is no contract).
5. `canon notices --below substrate/calendar,substrate/time,edge/words,slice/bias`: compare with below.txt (89 then) and with the reasons in w3-calendar-move/pr.md. Read here: those on calendar, time, bias and found/civil-time (n5jmgdzwd: a stated day an order sets, its own job; calendar passes on what it answers). ng9x5xxp7 on slice/bias asks of its export tables, which its one line doesn't touch. Read what is new. None listed then bore on what this changes.
6. Put the list in pr.md in place of LANDED-PAST-LIST; open the pull request titled "substrate/calendar: an item can be taken out of a stage, and a stage overdue again is told again" with it; unsubscribe; stop.
7. After the merge, by the coordinator's shell: `canon notices-done ncq3q58xk,nj4eqstbz,nyxxf5yaz,nn3xdjanm,nw93zrhr5 --by <number>` (npxntfkp0 and nm473151q are w3-calendar-users', n490ktkmr is w3-calendar-move's).

No new question for Bob. No known fault.
