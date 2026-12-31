# First reading (31 December 2026, evening): done, all twelve commits read to the end; NO test run
Commits of the first reader, which nobody else has read, all pushed:
- d7425061b3 slice/norm-answers: a hidden scan that a machine alone read and that gives the act the project's own day tells nothing otherwise (`actHeld` `known`); test told-apart +1.
- 54ad0d594b slice/case-evidence `dutyIn`: a hidden paper that gives a duty's event the same day, its hour or its month is no conflict (`compare`: wholly before or after), and the days and passages of a duty are the project's own for everybody. Before, such a paper, once it governed, kept both owners from the case for good. Test duty-apart +1.
- 574da4b72f slice/case-checks: `dutyApart` (met in time: an end is nothing to it; the due day where it comes before the trigger's; the event's day as above), kept as one mark under the project's secret instead of plain "yes no no"; `hiddenMoved` tells nothing of a duty's law or of a rule only named as left out; a calculation by `calculationHere` (own sight) instead of `standingMark`, which voided the case for a hidden letter; the contract's text of `whatMoved`.
- The commit "the mark of which legs share an origin can be asked with a sight" (slice/question-reading `originsMark`, a new optional argument) and the one after it (slice/case-checks): a hidden line above the body that issued a cited rule, or a hidden letter on a calculation's input, voided the case by `check_fails`; not-told's "a line above the office" would have failed. New test stale-again.
- The last: slice/case-checks duty-not-shown +2.

## The open points, settled
- "Look again" at a duty that reads alike: an end once it was due, or of one met in time, an hour or a month of the same day, a later repeal: nobody is told now. Left: a duty whose due day isn't known (any hidden end by today sends back once), as item 1304 reading 8 allows.
- "Disagrees" where the paper only leaves the day open: stands, by item 1304 reading 1, but for a machine's reading of the very day.
- An occurrence met by a hidden paper: a case never says of a cited duty that it was met or overdue (`CitedOccurrence` has no state), so nothing false is stated.
- Events of a kept policy's adoption in success-records: harmless, `countingIn` drops a limited paper, and an open one may be shown.
- `limit` on the letter of a norm that repeals: taken in this world, as law-not-shown does with an annex.
- `apart: null` for made-up slots: as it is. An undoing by a letter that another project alone holds: as it is (8vc2p7; the breach itself stands).
- law-not-shown's `conflict_moved`: right by reading (the later version's first day is unknown to the whole record, so two versions may decide).
- Raised, older than this branch: `connectionBehind` (54g6gd's package) keeps owners from a case for any hidden paper on the event; the timeline tells a hidden day by nothing, and differs by who prepares.
- Left as it is: a workbook's calculation still moves by `standingMark`, which a hidden letter on its input moves (`substrate/analysis`, whose contract has no room, would have to give the mark apart).

## The next reader takes first
moved.ts (`norms`, `hiddenMoved`, `apartMoved`, calculations, origins), then `dutyIn`, then `movesOf`/`linesTo` of question-reading; then stale-again and the two new cases of duty-not-shown.
For the runs: slice/question-reading has a change of its src besides (origins.ts, marks.ts): files conditions, sold-section, duty-hidden; slice/case-checks also stale-again.

# br-hidden-record: where it stood before the first reading (31 December 2026). Branch claude/br-case, worktree /home/user/br-case, all pushed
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
- case-checks `stale-again` is written by the first reader.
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
- `slice/question-reading` `originsMark` -> none: its new argument may be left out; `slice/case-checks` gives it in this change.
- `slice/case-check-forms` `RuleToldOtherwise` -> none: `ui/case` draws it in this change.

## The runs, once each, lowest first, new files by `once` first (also act-not-shown, duty-not-shown, not-told, list-not-shown, form-before, rule-not-shown, law-not-shown of case-checks; stale-now of substrate/analysis; then slice/case-preparation, slice/case-signing, app/plane, whose start has `answers`)
substrate/norm-binding (kept-adoptions), slice/norm-answers (told-apart, rival-version, own-policy), slice/question-reading (sold-section, duty-hidden), slice/case-evidence (duty-apart), slice/success-records (own-policy, undone-unseen), then slice/case-words, slice/case-document, tool/case-checker, slice/case-checks, edge/words, ui/case, ui/published.

## Doubtful, for a reader
- "Disagrees" is said of an act also where the hidden paper only leaves its day open, a machine-read day nobody checked among them (design §8, 2): kept as the paper has it.
- `besideIt` works out `aloneOn` for each other version; an older version that ended long ago is now among `rests`, so a case asks whether its papers may go. An exact list of `rests` elsewhere may turn; reading.cases.ts:600 was looked at and has one version alone.
- In success-records rests.ts the events of a kept policy's adoption are still named by their papers (`events` of `bindingTurnsOn` don't say whose they are).
- told-apart.cases: that `limit` on the letter of a norm that repeals is taken without refusal in this world was read from the like in case-checks rule-not-shown.
- Not looked at: an occurrence that a hidden paper says was MET is stated as the call sees it (cited.ts reads with `making.ctx`).
- **22:40 Added by Port #41:** nz6r2mh1j (slice/case-document, CaseCalculation: "Over the period" is printed beside a total whose rows may lie outside it) goes with the case, before a first case; follow `heldTo`, ui/subjects src/calculation-figures.ts on claude/sm-b22-money.
