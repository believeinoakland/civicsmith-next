fg-money-contracts: done on paper; branch claude/fg-money-contracts, one commit, not pushed. Nothing under packages/ is changed; no test was run (documents alone).

FILES (in /home/user/fg-money-contracts)
- docs/engineering/slices/splits/contracts/substrate-money.ts: 81,888 bytes formatted, 84,621 bound (at most 85,576). The drawing expected 79 KB.
- docs/engineering/slices/splits/contracts/substrate-money-sums.ts: 39,491 formatted, 40,519 bound (at most 40,792). The drawing expected 33 KB.
- docs/engineering/slices/port/owed/fg-money-contracts.md: met, owed by others, owes (five units), for the canon, must act.
Both are under 90,000 bound. "Bound" is computed by script, since no code is there to bind.

MADE FROM packages/substrate/money/contract.ts at 0c7e7ad82 (last changed there in 5e6a762c5), by /tmp/claude-0/s/095118760139/scratchpad/p18/figures/fg-money-contracts/build/build.mjs (edits.mjs lists each change with its reason; new-*.ts and head-*.txt hold the new words; check.mjs type-checks). It overwrites the papers, so whoever edits a paper by hand must not run it after.
Shown by script: 167 items on main = the drawing's list, each in exactly one paper (128 + 39); 134 unchanged; 33 changed, each listed; 29 new (17 + 12); no canon key lost.
Type-check in a scratch copy: main's contracts with every paper in place of its package's. No error in either paper or in one that names money, contradiction's included. Nine errors that main alone doesn't give stand in the papers slice-action, slice-action-keeping, slice-sweeps and tool-team-copy, none about money. Not type-checked: the source and tests of the users, which change in the later units.

CHANGED ITEMS (users and reasons: the table on the unit's page)
- money: MoneyStart, startMoney, ContributeReader, MONEY_READINGS, factsResting (the cut); MoneyFact, recordFact, FactLabel, MONEY_FIND_FIELDS, MoneyProposal, proposeToMoney, acceptMoneyProposal, BoundRow, writeFactsFromTable, ContactInText, VocabularyUnknown (standing); FactRead, readFact, moneyOf, AdoptedBinding (states).
- money-sums: registerPositionReader, contractMoneyReader, detectorNoticedBy (handle); Summable, summable, ReconcileDimension, Reconciled, AmountCheck, AmountCheckUndetermined, contractChecks, flowChecks, ConditionAsked, detectorResults (the rule).

NOTICES: none closed. The eighteen of item 714's fold and nzc6x7mf5 are read and met on paper; claude/fg-money-sums closes them.

TECHNICAL DECISIONS, each with its tradeoff
1. A standing's passage must lie in the document the fact rests on (new code standing_elsewhere), so whoever sees the fact sees its standing. Tradeoff: a standing said only in another document, as a covering letter, or for a table whose binding names no document, can't be held on the fact.
2. An undetermined standing says why: not_stated, not_read, row_says_other. A cell counts only where it is a standing's own name; "certified" is not read as final. Tradeoff: such rows stay undetermined.
3. There is no act that states a fact's standing later: it is withdrawn and recorded anew, as for any other field. Tradeoff: facts written from a table before a member said its standing stay not_read until their rows are written again. The drawing names no such act, so none was added.
4. sayWhetherSame takes 2 to 100 facts, not only two. Twelve payments from twelve documents would else need 66 reasons, and Bob was told "once, with a reason". Tradeoff: an act that names one fact out of a caller's sight says nothing to that caller of the others either.
5. Facts are linked by the latest act, a third by the one it was last said to be one with; an act holds only while its facts are alike and all seen. Tradeoff: two callers may be answered differently.
6. A party not stated, or held only as written, doesn't tell two facts apart, so such facts from two documents wait for a member's word. Tradeoff: one question more, where the other way would count a payment twice in silence. Two facts of one document each count, as drawn.
7. A figure comes into a sum with all its states, those not asked for too, so that a preliminary amount isn't used in silence. Tradeoff: whoever picks one state by hand must also choose it (SumChosen.facts).
8. place in FigureState is given only where it is true against every other state. Tradeoff: in a tangled order some pairs read as not told though the dates of the two alone would tell.
9. AdoptedBinding.dated (optional) carries a member's date for a table's source, so figures from tables are ordered as the tables are.
10. An adjustment of a state left out goes with it (adjusted_left_out); otherwise it would be taken off the other state.
11. No longer period is suggested for balances, which don't add up over time; a member may still ask for one.
12. contractMoneyReader takes no choice until substrate/contracts does (fg-money-worlds): a side that waits is refused by name with its facts, and contractChecks takes the choice meanwhile.
13. FactRead tells a figure's states, and moneyOf leads with the latest of them (dk2vmd): members had no other read of them.

QUESTIONS FOR BOB: none. His answer to qcy604rqg covers the cut and both readings.

NEXT: a reader sets both papers against the whole of today's contract (money.md, "When it is built", 1). money has two checkers, halves parting at "acts on facts"; money-sums has one. Then the canon is folded by the page's "For the canon", and claude/fg-money-name starts. The rows of money in splits/README.md and the head of splits/money.md are the coordinator's, in the words on the page.
