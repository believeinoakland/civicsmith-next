# six-owed: account

Branch claude/six-owed, worktree /home/user/six-owed, one commit (2d96fbba8), made from main at 42501561c (688 in it). Not pushed, no pull request: the task didn't ask for either. Main has since moved by paper only (693, 694). claude/w13-marks wasn't on origin when this started; whoever merges second joins the two in `substrate/organisations`.
State: complete. `pnpm check` of the five packages and `edge/words` passed (161 tasks, 0 failed); biome is clean; `package-keys --check` agrees for the five; `canon merged --dry-run` would raise no notice.

## Done
- (a) `substrate/organisations` `officeReadAs`: by `lastOf` (src/office-acts.ts), the function behind `readAs`; it ends where corrections lead in a circle. No act can make a circle, so that guard has no test. Contract now 92,108 bytes.
- (b) `kernel/authority` `registerStakeCopied`, with `StakeCopied` and `StakeCopiedRegistered` (`stake_copied_registered`). `expungeWords` judges the whole, asks each package in the order registered, judges again and removes, tells the watcher, asks each once more.
- (c) `fleet/agent` `CALL_MINUTES: 10` (src/bounds.ts). send.ts, claim.ts (11 min) and once.ts (25 min) are worked out from it; no figure changed.
- (d) `intake/review` `suggestHeldCapture`: the run is kept with each suggestion (column `run`, migration step 2). A run is answered its own that stands, never another's.
- (e) `kernel/credentials` `TermMalformed`: "from 1 to 365".
- (f) None of these was on main.
- Tests: one new case each for (b), (c), (d); (a) is two lines in the standing case on offices; none for (e). The tests' world of review has a second run, for bo. fleet/agent's claim case takes `CALL_MINUTES` instead of a constant from src.
- Beyond the five packages: one name in packages/edge/words/test/unmet-types.ts, without which its test fails for the new code. Also CLAUDE.md of organisations and authority, and the unit's page.

## Found: the notice n95s96ker was wrong on one point
It was read in the contract, with no run. The code already made no second suggestion: it answered ANY standing one of the pair, whichever run made it. So the words were lacking, and what the task adds is that another run's is no answer. That alone would have let two like suggestions stand, a member see both, and the second outlive a dismissal of the first, against `sywts2`. So two more items of review changed:
- `heldSuggestions` leaves out one that names nothing an earlier one for that document doesn't.
- `answerSuggestion` ends such others with the one answered, counted once.
If the coordinator would rather keep "any run is answered the one that stands", revert the review part but for the comment; it is simpler, and needs no migration.

## Contract changes and users
- New: `officeReadAs`, `registerStakeCopied`, `StakeCopied`, `StakeCopiedRegistered`, `CALL_MINUTES`. No users yet; to come: slice/determinations and slice/escalation, slice/filings, slice/assistant.
- Comment alone: `expungeWords`, `suggestHeldCapture`, `heldSuggestions`, `answerSuggestion`, `TermMalformed`. Must act: none (docs/engineering/slices/port/owed/six-owed.md).

## Notices, for whoever lands it (none closed: that needs the pull request's number)
- Met here: `nryf4t7xw` (fleet/agent), `n95s96ker` (intake/review).
- `nn48f0cvx`, `nq7mfnxbh` (kernel/credentials; `ehs7m7`, `thntxt`): read. They are for slice/assistant, and ask nothing of this code: close with a glance.
- `nxztk9rnq` (substrate/entities, `vkn739`) stands below organisations, so `notices --below` lists it. Not judged here: read it before landing. owed/rulings-596-598.md says no package built on main does the opposite.

## Technical decisions
- `reason` of what is registered is given empty, since `expungeWords` takes none; the type's comment says so. Tradeoff: slice/filings must take an empty reason. A reason asked of the member would have changed the act and its screens.
- A refusal at the second asking is answered though the stake is gone. The act given again for a gone stake asks each again and then answers `nothing_to_expunge`, so a stop after the removal is made good too. Tradeoff: a finished act given again asks once more for nothing.
- If the second of two packages refuses, the first has already emptied its copies; the contract says "nothing is removed here".
- With anything registered, the hold is asked twice for every expunging of words, so that no copy goes before the act is known to be allowed.
- A run given the same pair with more named is still answered the one it holds, as before. Tradeoff: what is new is not shown until that one is answered.
- Suggestions kept before the column have no run, so none is answered them. No migration test of its own: every case runs both steps, over empty tables.

## Questions for Bob
None.
