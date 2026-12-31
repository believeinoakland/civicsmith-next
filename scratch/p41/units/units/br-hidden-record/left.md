# br-hidden-record: where it stands (31 December 2026). Branch claude/br-case, worktree /home/user/br-case, all pushed
Commits 1 to 10 of design.md §6 stand. NO test was run. Every package named was type-checked alone (tc.sh in the scratchpad) and passed biome. Nobody but the writer has read any of it.

## Built (join.md in ../br-case is the ground, 73695fbcbd)
1. 7bf5e01ca8 substrate/norm-binding: `adoptionsBy`, `MayEnd.of`. Test: kept-adoptions.
2. 2d1f37b5d9 slice/norm-answers: `ruleToldApart`, `actToldApart` (src/told-apart.ts), `keptHere`; `besideIt` names rival versions. Tests: told-apart, rival-version, own-policy +1. In the same commit slice/question-reading src/duties.ts (the one sight).
3. b2198f5238 slice/case-evidence `dutyIn` with `apart`; test duty-apart. slice/question-reading: test sold-section, with test/workers/duty.ts split out of duty-hidden.cases.ts.
4. 43d29c0550 slice/success-records src/rests.ts asks `keptHere`; test own-policy.
5. 7635888923 slice/success-records: §8 point 7 settled.
6. The commit after it: case-words, case-check-forms (`RuleToldOtherwise.rule` may be null), case-document (comments), edge/words (`screen.case.act-otherwise`, two worded anew), ui/case (`ruleSide`), its test +1.

## Where the design was wrong, and what is built
- `ruleToldApart(answers, ctx, rule, { days, outcomeOf })`: not `listed: boolean`. The list is found by the act (the bodies above the office on its days), so `outcomeOf` is the act's event, or null. The rule is `{ project, norm, portion, office }`, the days are spans `{ first, last }`.
- `dutyBehind`: `apart` also where the call has none because the event was CALLED OFF by a hidden paper (no `notOwed` comes with that refusal). Only for a call that sees all the project does and isn't the assistant; any other gets the project's own only where its refusal is `notOwed`.
- A law of the list held in several norms is firm only where they agree, as `lawTold` has it.
- Point 7: built as the design leaned. A letter that counts in the project and is out of the call's sight still makes the case wait; one that another project alone holds counts for nothing: the owner isn't kept from the case nor told, and who sees the letter is told `unbroken`. Ground: 8vc2p7, w6sevv, 1286's aim that an owner can prepare. The old expectation in undone-unseen.cases.ts is turned, with its reason. Tradeoff: the case says nothing of an undoing that the team knows of, and no sentence says that a record not shown disagrees.

## Built by the second worker (31 December, evening; nobody else has read it; NO test run)
7. 4f19ada209 slice/case-checks: THE GAP IS CLOSED: `endOwn` looks at `apart`; one sight, `ownSightOfRules`.
8. ad1651a18b slice/case-checks steps 8 to 10: rule-apart.ts asks `ruleToldApart`/`actToldApart`; kept.ts gone; pins form 10; moved.ts `apartMoved`, `hiddenMoved`; measured.ts by own sight; calculations `staleHere`. `CaseChecksStart` has `answers` (the design took it for there: it wasn't), so app/plane passes it, and the test worlds of case-checks, case-preparation, case-signing (new dev dependency tools/world-determinations, package.json and pnpm-lock.yaml by hand) and success-records.
9. The commit after it: tests act-not-shown, duty-not-shown, not-told, list-not-shown, form-before; rule-not-shown and law-not-shown turned.
Otherwise than the design: `rulesStood`/`actsStood` keep the EVENT, never a day (§8 point 6), and ask `actsHere` anew. No mark of lines (`linesAboveMark`) is kept at all: by it a hidden line would send owners to look again. A line recorded and withdrawn between two looks goes unseen, as the case then says what is so. A duty's end that came on or after its due day is nothing to it. `derivedMark` has the day of the event that set a duty running, by own sight (an open paper that moved it was told by nothing). Form 9 is read (`pinsOf` lifts it): untold once, then by how it stood at that look.

11. 19b03719cc substrate/analysis: `isMarkedFor` gone; stale-now turned. Contract untouched.
12. 19061d4372: owed page, CLAUDE.md of case-checks, turbo.json; body.md and ids-final.txt beside this file. No due day in the pins.
`canon package-keys --check` passes; all TypeScript of the branch parses in Node; each package touched type-checked alone.

## Left
- Readers: nobody has read any commit from 7bf5e01ca8 on. NO test was run.
- case-checks `stale-again` (design §4) is not written: no case in that package's tests is prepared over a money fact, so it needs a world of its own.
- Landing: origin/main in, the runs below, the notices of ids-final.txt closed with the merge.
- For a reader first: `untold` of a duty (moved.ts `apartMoved`): a hidden paper that changes one of three yes-or-nos sends the owners to look again even where the duty then reads alike, since only the preparer's session can read a duty.
- `isRuleApart` keeps `apart: null` where an act's event isn't told by the slot (only made-up slots do that): untold once.
- law-not-shown: the hidden cancellation is expected as `conflict_moved` now, by reading alone (leg 6 reads undetermined to the whole record).
- list-not-shown takes a policy's repeal of a statute to be accepted by `writeRelation`, as law-not-shown does for an ordinance.

## "Must act" lines so far
- `substrate/norm-binding` `adoptionsBy` -> none: a new item.
- `substrate/norm-binding` `MayEnd` -> none: `slice/norm-answers` passes over what only gives a kept policy's day in this change; whoever doesn't look at `of` asks as before. `slice/case-checks` does in this change.
- `slice/norm-answers` `ruleToldApart`, `actToldApart`, `keptHere` -> none: new items; `slice/success-records` asks `keptHere` in this change. `slice/case-checks` does in this change.
- `slice/norm-answers` `stoodFor` -> none: `rests` may name papers of a rival version that had ended too; whoever keeps them compares them anew.
- `slice/case-evidence` `dutyBehind` -> none: `slice/case-checks` looks at `apart` in this change.
- `slice/case-checks` `CaseChecksStart` -> `app/plane`, and the test worlds of `slice/case-preparation`, `slice/case-signing`, `slice/success-records`: they give `answers` in this change.
- `slice/case-check-forms` `RuleToldOtherwise` -> none: `ui/case` draws it in this change.

## The runs, once each, lowest first, new files by `once` first (also act-not-shown, duty-not-shown, not-told, list-not-shown, form-before, rule-not-shown, law-not-shown of case-checks; stale-now of substrate/analysis; then slice/case-preparation, slice/case-signing, app/plane, whose start has `answers`)
substrate/norm-binding (kept-adoptions), slice/norm-answers (told-apart, rival-version, own-policy), slice/question-reading (sold-section, duty-hidden), slice/case-evidence (duty-apart), slice/success-records (own-policy, undone-unseen), then slice/case-words, slice/case-document, tool/case-checker, slice/case-checks, edge/words, ui/case, ui/published.

## Doubtful, for a reader
- "Disagrees" is said of an act also where the hidden paper only leaves its day open, a machine-read day nobody checked among them (design §8, 2): kept as the paper has it.
- `besideIt` works out `aloneOn` for each other version; an older version that ended long ago is now among `rests`, so a case asks whether its papers may go. An exact list of `rests` elsewhere may turn; reading.cases.ts:600 was looked at and has one version alone.
- In success-records rests.ts the events of a kept policy's adoption are still named by their papers (`events` of `bindingTurnsOn` don't say whose they are).
- told-apart.cases: that `limit` on the letter of a norm that repeals is taken without refusal in this world was read from the like in case-checks rule-not-shown.
- Not looked at: an occurrence that a hidden paper says was MET is stated as the call sees it (cited.ts reads with `making.ctx`).
