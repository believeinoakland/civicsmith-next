# Part 2b: where it stands. Stopped at the token limit, at a package's boundary
Branch claude/sm-b14-aside-slices, pushed, clean. Ten of fourteen packages written with their cases turned round, biome, types, package-keys.
**No test has run.** Part 1 was not through when I looked (S/p19/b14-aside/check4.log: intake-interpretation failed).

## Left, in this order
1. `slice/operations`: the hunk of contracts/set-aside-beside.diff. src/resting.ts: with `aside`, `proposedWatches` answers rows of DECLINED (project and document seen; order and position by `placeOf`), not `proposable`. Address from `documentFacts`; none left once the document is gone. `taken` from the project's own live watch (`watchAt(state, project, key)`, `isLive`), only where `seenAct` answers it, else leave the entry out whole. A watch ended again puts it back. Two things the hunk doesn't settle: reason `""` in DECLINED means expunged (kinds.ts `declinedHeld`), so say how it reads; and src/forget.ts must drop the reason as a document is expunged (goes === "document"), and today does not. `rests` stays, maybe empty. Rung `reasoned` stays. Case: test/workers/resting.cases.ts. Take the hunk out of the .diff.
2. `slice/register-imports`: src/assisted.ts (openRun line 245), a JSON row; the claim must take one set aside and give it back as set aside; a search is seen by its asker alone. Notices n5rcay0jg, and look at nsg7v3j3g.
3. `slice/contradiction` (contract 99,991 bytes, shorten first) with `slice/contradiction-acts` (na16k6tqx): src/recommendations.ts of both; decided for a side, so go by the acts the call sees, as in slice/understanding's `standsBy` and `asideIn`.
4. `edge/words`: set_aside_recommendation (in WARNED_ACTS), decline_for_registers, decline_watch.
5. The page set-aside.md: "Built of the third", and a "Must act" line for each of the four.
6. `slice/bias` has n3adeb2km (4v8k5m) and `slice/counsel-packets` ndfkdnpz8 (hy2tqr) open besides: not read by me, and may hold up the merge (item 440).
7. Once part 1's own packages passed: merge origin/claude/sm-b14-aside (moved to 8af55ae57 or later), origin/claude/sm-b14-signing and origin/main, then `pnpm check` of the ten and edge/words once each.

## Watch in the first run
- slice/understanding: the new case was never run; `told` of the old case expects "closed" for one set aside, which still holds (it is not among the open).
- slice/docket-inbox: a table more (`suggestion_taken`); slice/wizard-scripts one more (`taken_after`); a test that lists tables may ask for them. test/declared.test.ts of steps lost decline_step from the terminal acts; other packages' declared tests may name a rung I changed.
- Migrations add columns in steps, following, counsel-packets, plan-replies.

Tools: tools/ed.py, commit.sh "<message>|-" <package>, wrapc.py (comments over 120, run before commit.sh).
