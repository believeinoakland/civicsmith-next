# six-success-records: left (lander, 26 December 2026)

WAITS TO LAND: claude/six-determinations is not on main, and has no pull request open yet (last seen at 0f972954c, already merged in here). Nothing else holds it: 407 and 410 are open on purpose.

Nothing of either part is left to write but step 2 below. What the lander must know is in account.md beside this, and in docs/engineering/slices/port/owed/six-success-records.md. A draft of the description, with what the lander fills in marked [LANDER: ...], is pr.md beside this.

Seen now: origin/main (dd6dc69c4) would merge without a conflict (not merged in); the key lists are right; `canon merged --dry-run` raises no notice.

Once claude/six-determinations is on main:
1. Merge origin/main in. Run `pnpm check` only on what both sides changed; packages/app/plane and packages/edge/words probably are.
2. `nscep1k0p` (on slice/determinations): a known fault here, since `movedAfter` can't tell that a live determination reads otherwise (4v8k5m). If determinationsOnFindings now gives its mark, take it into src/moved.ts, add a case and run the package's check; correct the page ("Owed by others") and the comments that name it. If it doesn't, step f says to wait.
3. Fill the slots whose package is on main (page, "Owes"); registerDeterminations only after 2.
4. Key lists again, `notices --below`, then open the pull request and unsubscribe.
