# fl22-o: account (26 December 2026)

Done and committed on claude/sm-22-b in /home/user/sm-22-b; not pushed (origin has it at 24ed7702f), no pull request. The left.md and design.md named for fl22-o weren't there, so I began from fl22-b's.
- 35c5d63bd: origin/main merged once, at 9cdc1a701, which holds claude/six-determinations (868) and so bc48dffa8. Conflicts in app/plane, edge/words and determinations' CLAUDE.md, settled by keeping both sides (success-records beside main's `determiningMade`).
- db6ba9186: the work. After it: words of the owed pages alone.
Checks: `pnpm check` of organisations, norms and determinations passed whole (56 ran, 0 failed). Biome is clean on the three. Type-checked only: slice/following, slice/contradiction, slice/reevaluation, slice/success-records, edge/words, app/plane. `canon merged --dry-run` would raise no contract notice. `canon notices --below` for the three names 19 open notices that stand in the way of a merge, those below among them.

## What was done
1. substrate/organisations: `officesReadFor(handle, office)`, every office read in an office's place, in order, an entry only where an act made it read otherwise. `officeActsMark` is gone.
   - `confirmOffices` of several now does first the one that leads to the others. Otherwise an office was read, inside one act, as one that nobody saw, and two changes were counted.
2. substrate/norms: `NormChanged` says of a relation `set` and `kind`, and of a relation and an override `on`, the norm and portion acted on. It is read from the fact's row, which stays once withdrawn: no table changed.
3. slice/determinations:
   - `NormPin.offices` counts the offices read by the look; each one since is a change, for a breach alone. `markOf` takes the list.
   - Force counts only temporal relations, overrides and known-through records, by the norm and portion acted on and by its instrument.
   - A new feed, `incorporations`, counts for whom a norm binds, for a breach alone. `boundThroughout` follows the incorporations that stood unmoved.
   - left.md's cases are in standing.cases.ts, with one for two citations.

## Contract changes, with their users ("Must act": none for all)
- organisations: `officesReadFor` new, `officeActsMark` removed; slice/determinations alone used it.
- norms: `NormChanged`; slice/determinations takes it. following, contradiction and reevaluation read `norms`, as before.
- determinations, words alone: the head's rule on standing, and `DeterminationMark` without "Confirming the office may too."
- Bytes: organisations 97,162 (limit 97,500); norms 95,484; determinations 89,918 (limit 90,000).

## Notices
- Met, to close with the pull request's number: `nhekq2s1j`; `n3bnaecag`, which holds the office part alone today: what the task says it holds of expunged documents stands in `nr991nqsq`.
- Not this unit's, and still open on the changed packages: `nr991nqsq` (organisations) and `nk29qkpb8` (norms), both on expunged documents. The task gives the first to unit J; I took the second as J's too, being the same flaw. On determinations: `nvw7c5mk3`, `nmv8bna9w`, `nxkdzv5js`, `nscep1k0p`, which the task leaves to its own branch, and `n21zcw8gs` and `nn1h913mj`, raised while I worked and not taken. The landing rule (item 440) needs these settled or excepted.
- None raised.

## Beyond the task's list, all inside slice/determinations unless said
- The like of `nhekq2s1j`: amendments of another portion, and what the norm itself amends, counted as changes of its force. That is why `NormChanged` has `on`, which the task didn't name.
- The mark changed when two adoptions were merely added, though nothing read otherwise (found by reading, not run on the old code). It no longer does; the trial below shows it for two incorporations.
- `confirmOffices`' order (organisations), above.

## Shown by a trial, and by no test kept
The tests' world registers no temporal relation and no `incorporates`. I registered both there for one run and then restored the file. What it showed:
- An amendment of another portion, or by the norm of others, leaves both kinds live; an amendment recorded and withdrawn fells both.
- An incorporation undone and recorded again fells the breach alone, in the middle of a chain too.
- A second incorporation recorded and withdrawn beside one that stands fells nothing.
To keep these as cases, tools/world would have to claim the roles, which reruns every test that uses it. The probe is zprobe.cases.ts in this folder.

## Technical decisions, with their tradeoffs
1. `officesReadFor` goes through the kept acts at each call, with no stored list. Tradeoff: a little work at each read, small since only acts on offices its corrections led to are read.
2. An incorporation is a feed of its own, so the same changes are read twice. Tradeoff: one more small read a firing.
3. Force is counted by the instrument too, since `inForce` reads its versions together. Tradeoff: two known-through records on an older version, both recorded since the look, ask for a new look though the answer may never have changed.
4. `boundThroughout` is worked out here and not in substrate/norm-binding, which this task doesn't name. Tradeoff: the following of incorporations stands in two packages.

## Possible questions for Bob
None.
