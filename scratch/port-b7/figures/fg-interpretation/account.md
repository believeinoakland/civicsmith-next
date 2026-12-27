fg-interpretation: the mend that left.md named is made, committed and pushed (85fd3b7f3, on pull request 739; auto-merge still off). Worktree /home/user/fg-interpretation.
Not merged. Still to come: `ci`, the blind check of this mend against item 715 and 9pvqmf (I made none), and the coordinator's word on the notice below.

DONE
- origin/main merged in once (up to 431ce471f, no conflict). Main has moved since (741, 743); none of it touches a file of this branch's packages.
- packages/intake/interpretation/src/states.ts, `stateBy`: where both standings are told and one is further on in `figureStandings`, the standing decides `state`, whatever the dates say. The dates decide only where both are told and alike. A standing not told stays `undetermined`. `dated` is unchanged.
- contract.ts: the comment of `DataState` says so; no signature changed. 91,555 bytes (81,076 on claude/w6-family, 82,276 on main before this unit), so past 90,000 and under 100,000. The cleanest cut is `compareCaptures` with `ChangeShown`, which keeps no table.
- test/workers/data.cases.ts, in the case that held the old reading (renamed): a partial count dated after the certified one is `earlier` when asked of the certified one, and the certified one is `later`, though dated earlier, when asked of the partial one.
- docs/engineering/slices/port/owed/fg-interpretation.md: the sentence under "Met". edge/words and ui/document say nothing of the old reading, so they are unchanged.
- Pull request 739's description: the "session's reading" of 9pvqmf is gone and the rule is told as Bob's (item 715); the mend, the size and the new notice are in it.

CHECKED
- `pnpm check packages/intake/interpretation`: passed whole (79 s for its tests). `biome check` on the package: clean. Its key list: up to date.
- edge/words was not run again: this mend adds no code.
- `canon merged --dry-run`: the merge would raise no contract notice. Must act: none, as the unit's page says. `DataState` is new with this pull request, so nobody uses it yet.

NOTICE OPEN, NOT TAKEN: n1mf0zwtj (requirement, pv4be6, item 769 (e)), on intake/interpretation, raised after the branch was built.
- It asks that a reason nothing could cut later be refused where it begins with a web address. `withdrawStated` keeps such a reason and doesn't refuse it (read in the contract, not run). That act was on main before this unit.
- Left alone because the task allows only the mend of left.md. Pull request 744 (open) gives the notice to "when the package is next opened", with `beginsWithAddress` of kernel/provenance.
- Item 440, as the earlier account reports it, lets no code merge past an open notice on a package it changes. So the coordinator must say whether 739 may merge past it. If it is to be taken here: one refusal in `withdrawStated`, its code in the contract with words in edge/words, and a look at whether the `justification` of `stateReading` is such a reason too.

FOR THE COORDINATOR'S RECORDS
- Harvest map item 776 (2) and (3), on main, still tell the older rule: "where one of the two can't tell them apart, the other decides". Now the standing decides first and the dates only between alike standings. Its paragraph "Turned back" is what is built.
- bob-25-dec-late.md's row for 776 is met by 739.

TECHNICAL DECISIONS: none new. The tradeoff of the rule, as item 776 has it: a preliminary count published late, which may say something new, asks one question more.
CONTRACT CHANGES WITH USERS in this mend: none (a comment on an item that is new here).
NOTICES TAKEN: none. QUESTIONS FOR BOB: none. Names taken as given. Branches waited for: none.
