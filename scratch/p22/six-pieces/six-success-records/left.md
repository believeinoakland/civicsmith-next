# six-success-records: left (lander, 26 December 2026)

**First, since 26 December 2026, 16:45 UTC:** merge `claude/sm-22-b` (7dba5165a, pushed) into claude/six-success-records, **in place of claude/dt-1, which it holds**. It also holds claude/six-success-records as it stands (ead1ea4e4), so the merge is a fast-forward, and origin/main at e2d193adb, with claude/six-determinations (868). Its worktree is /home/user/sm-22-b. pr.md beside this has its part. What was below about waiting for claude/six-determinations, and step 2 (`nscep1k0p`), is past.

What the lander must know of it:
- The mends of its second blind check (2c6a943b5, mostly packages/slice/determinations/src/forces.ts) have been read by no separate session.
- After the merge of main only packages/edge/words was checked, as the one package both sides changed: one test of 42 failed, was mended, and was run again alone. slice/success-records and app/plane haven't been run with sm-22-b in; only type-checked by its first unit.
- Notices it met, to close with the pull request's number: n0cd7hk4d, nehfdky7q, nhekq2s1j. n3bnaecag stays open for its other part.
- Open on the changed packages, and met by nothing here: nhycx3q0h (slice/success-records); nmv8bna9w, n21zcw8gs, nn1h913mj (slice/determinations); nm0cjpkhb (norm-binding); nk29qkpb8 (norms); nr991nqsq, n9451g4j7, n6zrg9fhd (organisations). Item 440 needs them settled or excepted. `notices --below` listed 56 in all at 16:30 UTC (/tmp/claude-0/s/742684486284/scratchpad/p19/small-p22-o/fl22-o/below.txt).
- Open pull requests that change code in the same packages, seen at 16:30 UTC: 883 (slice/determinations), 887 (app/plane, edge/words), 888 (app/plane, substrate/norms). 886 shares none.

## As it stood before

WAITS TO LAND: claude/six-determinations is not on main, and has no pull request open yet (last seen at 0f972954c, already merged in here). Nothing else holds it: 407 and 410 are open on purpose.

Nothing of either part is left to write but step 2 below. What the lander must know is in account.md beside this, and in docs/engineering/slices/port/owed/six-success-records.md. A draft of the description, with what the lander fills in marked [LANDER: ...], is pr.md beside this.

Seen now: origin/main (dd6dc69c4) would merge without a conflict (not merged in); the key lists are right; `canon merged --dry-run` raises no notice.

Once claude/six-determinations is on main:
1. Merge origin/main in. Run `pnpm check` only on what both sides changed; packages/app/plane and packages/edge/words probably are.
2. `nscep1k0p` (on slice/determinations): a known fault here, since `movedAfter` can't tell that a live determination reads otherwise (4v8k5m). If determinationsOnFindings now gives its mark, take it into src/moved.ts, add a case and run the package's check; correct the page ("Owed by others") and the comments that name it. If it doesn't, step f says to wait.
3. Fill the slots whose package is on main (page, "Owes"); registerDeterminations only after 2.
4. Key lists again, `notices --below`, then open the pull request and unsubscribe.
