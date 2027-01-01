# Left of br-case-words (the case's weight-1 flaws; the older unit of this name, item 1294, is in item-1294-*.md)
Branch claude/br-case-words, pushed on top of its older commits (a fast-forward), on Port B's claude/sm-b24-figures 982aa67789. Head 1b02025c41 (8cf20bea7c and one page of docs). Type check of the nine changed packages passes on that base; biome and key lists pass. No test was run. No pull request. To do once Port B's settled head is named: merge it, type check, then each new file once, lowest first.

## Test files, lowest package first
NEW
slice/case-document test/amount-entered.test.ts
slice/question-reading test/flag-hidden.test.ts
slice/contradiction test/amount-entered.test.ts
slice/reevaluation test/event-hidden.test.ts
slice/case-checks test/amount-entered.test.ts
slice/case-checks test/move-not-told.test.ts
ui/published test/amount-entered.test.ts
ui/case test/amount-entered.test.ts
CHANGED
slice/case-checks test/event-not-shown.test.ts (workers/event-not-shown.cases.ts: no `finding_moved` any more)
slice/reevaluation test/workers/beneath.ts (the world gives `dimensions`: counts for every worker file of the package)

## Files changed in src and contracts
- slice/case-words: contract.ts, src/words.ts
- slice/case-document: contract.ts, src/content.ts, src/document-shape.ts, src/evidence.ts
- slice/question-reading: contract.ts (`flagOf`'s comment, new `isFlagEventTold`), src/flag.ts, CLAUDE.md
- slice/contradiction: contract.ts (99,968 bytes), src/shown.ts
- slice/reevaluation: src/closed.ts
- slice/case-checks: contract.ts, src/moved.ts, src/conflicts.ts, src/copied.ts
- edge/words: src/words/outside/screens.ts (one sentence, `screen.published.side-amount-entered`)
- ui/published: src/about.ts
- ui/case: src/parts.ts, src/case-tensions.ts, src/review-shown.ts, src/review-file.ts
- docs/engineering/slices/port/owed/br-case-entered.md

## Open
1. `looked_again` and `flag_looked_at` in the feed of slice/project-stances are still a cause for a case: if the look was at something hidden, every owner is told that the finding moved. The entry doesn't say what was looked at, so slice/case-checks can't tell. Read, not run; raised on whatMoved with 2. The canon put it into n018fy9zm as a fifth report: so that notice is NOT closed whole by this unit, its four older reports are.
2. Where a case knowingly carries a paper of another project, a connection that the project's own papers don't have is marked by the whole record (`derivedMark` of src/cited.ts). A further hidden paper that moves it is then told as `finding_moved`. Read, not proven; older than this.
3. By design a case that reads undetermined tells that something couldn't be told, where a hidden paper was put on a finding's question.

4. `words-all.mjs` names one barred word, 'knows' in `screen.money.in-question-says`: it isn't this unit's (money screens, Port B's).

## To be read with care
- slice/case-checks `questionMoveTold`: of an entry `flagged` the event itself isn't in the feed, so it goes by what came under the flag since the case was composed. If nothing is found there the case is judged again.
- slice/reevaluation `isEventTold`: whoever closed a cause is always told of it; an act on a question beneath is now asked by `movesSeen` there too, once closed.
- slice/case-document: the mark is refused with any value but `true`.

## Finished (head fc77b681d5b7053280a0b82a8d549e810f729a4c)
a2894e5a4c is merged; all nine files pass (runs/runs-told.md). Two flaws raised, not mended: `underived` told to everybody (question-reading `LegConditionCode`), a covered side told as still owed (docket-signing `Owed`). Whole suites due, lowest first: slice/case-words, slice/case-document, slice/question-reading, slice/contradiction, slice/reevaluation, slice/case-checks, edge/words (once main is in), tool/case-checker, ui/published, ui/case.

## The two flaws mended (head 7fcb6a313a, pushed; replaces the two lines on them above)
Nothing was merged. Type check of docket-signing, question-reading, reevaluation, case-evidence, success-records and case-checks passes with test and test/workers; no other package was type checked on this head.
- Specification of the case checker (fc77b681d5): true by `side` of slice/case-document src/document-shape.ts.
- NEW test files: slice/docket-signing test/covered; slice/question-reading test/underived-hidden; slice/reevaluation test/underived-hidden; slice/case-evidence test/connection-hidden. CHANGED: slice/docket-signing test/meant (its made-up materials say how they travel); slice/question-reading test/workers/conditions.cases.ts (`nowOf` takes to whom the finding is limited). All six ran once and passed.
- Changed in no test of its own, by reading alone: slice/success-records src/own-acts.ts (a connection undone to some alone still shows what it did).
- Contracts: slice/question-reading has `underivedMoves` more, and `dutyGone` is said of a connection too; slice/case-evidence changed a comment (`ConnectionUnderived`). Both are packages of this landing or beneath it; no shape changed.
- Notices: nfhm10740 can be closed. njz8zvetm must NOT be closed whole: the canon put a second report into it (WORDLESS, weight 3). To mend that, the sentences of slice/case-checks src/said.ts must stand in a contract that both read.

To be read with care, since they change who is told:
- question-reading src/show.ts `conditionsTold` and `underivedMoves`; src/now.ts `derivedForAll`, `readers` (moved from duties.ts, for connections too), `isUndoneTo`, `undoneTold`; src/judge.ts `refusalNow`; src/chain.ts `dutyGone`.
- reevaluation src/closed.ts, `case "underived"`.
- case-evidence src/connections.ts `ofDuty`.
- success-records src/own-acts.ts `isToSome`.
- docket-signing src/meant.ts `statedOtherwise`, `fits`, `whole` (owners are no longer told something).

## Whole suites due, lowest first (the whole list, replaces the one above)
slice/case-words, slice/case-document, slice/question-reading, slice/contradiction, slice/docket-signing, slice/reevaluation, slice/case-evidence, slice/case-checks, slice/success-records, edge/words (once main is in), tool/case-checker, ui/published, ui/case.

## The last reading (on 7fcb6a313a; replaces what is said of success-records above)
- Mended: slice/success-records src/own-acts.ts. A duty or connection undone by the success's own project's paper, while others still have it, showed a cause still. The chain is now read a second time by the project's own sight where something is gone to some alone. NEW test slice/success-records test/cause-undone (one run, passed; log runs/cause-undone.log).
- Type checks pass: the six slices, edge/words, ui/case, ui/published, ui/matter, app/plane.
- Whole suites due: the list above, unchanged.
