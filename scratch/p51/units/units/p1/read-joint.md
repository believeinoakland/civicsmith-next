# The joint of P1, its seams (claude/br-p1-u7; read at fe0e746919, pushed at 94ca01a353)
**No test was run.** Two faults found, both in `edge/words`, both mended in **94ca01a353, which nobody but me has read**. In the calls between the units I found none.

## 1. What would have stopped the landing
| Weight | What | Mend |
|---|---|---|
| 2 | `Pair` of slice/contradiction-acts (U5) has the codes "a" and "b" now (`yearUnfound`), in no vocabulary and on no list: `bound.test.ts` would have failed | listed in `test/unmet-types.ts`: no screen asks for the pairs |
| 2 | `screen.case.offices-help` (item 1409) said "knows", which is barred: `say.test.ts` would have failed | "that Civicsmith already lists" |
No reader had looked at either test for these. To find the like again: `node --no-warnings joint/judge.mjs <worktree>` (beside this file) goes through the codes of every contract as `bound.test.ts` does, but takes refusals by their words; on main it names nothing, here it named `Pair` alone.

## 2. Types, lists, words
- **Types:** all 204 packages with a type check, src and tests, in one run (`tsc -b`, joint/types1.log): clean. After my commit edge/words, ui/case and app/plane again: clean.
- **BUILDERS' three lists:** no new `Branded` type; codes as above; no op that a screen asks is missing from its owners as far as the unit readers name them (ui/case `ops`; those of 1399 ran with 1399).
- Node's parse of 5,549 files, `words-all` (29,506 words), biome on the 603 changed files, `package-keys --check --since origin/main`, the built files: clean.
- Contracts near their limit: contradiction 99,995 bytes, determinations 99,981, docket-signing 99,328, money 99,032, norm-answers 98,006.

## 3. The seams
| Call | Judgment |
|---|---|
| Item 1418: norms' types come from substrate/norm-forms | passed on under their names; no caller of ours has to change |
| `sequence` gives no order by a day that its words don't give | its one asker above, breach-effects `judgeFollowed`, takes it as `order_untold`; cures.cases (`not_after`, `order_untold`) goes by days that are given, or known to the year |
| `eventWithdrawn`, `eventOf`, `knownBy` for an event that stays apart | every use in slices listed. Each asks by the event's own id, or with `as` where it gathers (norm-answers `knewPair`, determinations `knewEvent`, case-checks `eventLost`). Packets, plans, projects, filings, action-dates ask by the kept id: right |
| whole record as the asker | nobody can join what the whole record lost, so none is ever apart there: norm-answers `knownAtHeld`, `eventNow` hold |
| norm-answers `eventBehind` -> case-checks bound.ts | the same rule, one place. `normEvents` of 1418 answers a part of it (no adoptions, no lines), so it can't take its place |
| `wasTold` -> determinations `toldBefore` -> breach-effects; `determinationJudged` -> success-records, filing-facts | one judge each; the event is passed by its own id |
| success-records `over` -> case-checks late.ts -> docket-signing -> ui/case, ui/projects | keys and `of` fit: the last key begins with `of` and a blank, so edition 1 isn't taken for 10; the door renames no id within a key that has blanks, and none of these holds an event |
| contradiction -> case-checks, docket-signing, case-document, ui | `beneathNotInText` is carried, dropped and drawn wherever `notInText` is, but on ui/matter's side of a finding (left-u7, 5) |
| case-judging `said` -> case-checks, review-copies, the checker | the program prints it for one check alone, as before |
| item 1409's finder -> docket-signing, review-copies, case-checks | asked on ways out alone; no older or new case there has an e-mail address in the case's own words but those made for it |
| `dayWithin` -> ui/case | one holder; a stamp's time stays as it was |
| a position in a letter (U5) beside 1399's set-apart quotations | what stands in quotation marks is left out after the blanks are filled: agree |

**aff8864a1f: right.** An id that went names nothing to who lost it, and the other event to who never knew it, so no paper is asked. For the kept id it stays as read-u6-3 says (nw8en5kxb).
**dbf1b77738: right.** `leaveOut` goes by `rowsKnown`, `takeBackHanded` by `knewAct`, as `lay` and `sayHanded` do. The bound on things left out counts now only what the call is told of: nothing hidden moves that refusal any more.

## 4. Older cases against the joint
Searched in all of packages/, tests alone: each old sentence that changed, by its parts; each word key that went (none did); `over`, late disclosures, notices held whole, `told`, `before`, `contests`, `notInText`, faults of a claim; whole lists of keys; e-mail addresses; phrases of a position; `sequence` and the order codes; every case that joins events and also withdraws, removes or limits (53 files); those of slice/filings and eight slices beside it that withdraw or remove.
**Turned: two, both above.** The rest hold:
- success-records asks `overOnly` wherever `over` is held whole; case-checks outcome-over and after fill the slot by hand, or not at all;
- no case holds a case's notices whole, so `office_alike` turns none;
- filings texts and sentences: "The town ought to ..." is told once, as a position;
- filings expunging, looked-again, looked-unknowing, cure-beside: their acts are known by a member's own word, which stays, or are withdrawn for all; `text_withheld` stands where they expect it;
- obligations opened and event-goes, calendar placed-joined, analysis rest-joined, by the code of 1418 they ask: an event withdrawn before a joining keeps its id there. Not step by step; Port B's packages.

**Traced by hand:** joined-named, with `begun`, `laying`, `limit`, `expunge` and the ops' refusals (laying.ts 120-163, 209-238; handed.ts 148-170, 200-262, 312-323; leaving.ts 48-79): as its writer says. Bo's two acts are refused since the twin is apart to him and is his only from the joining on, while his were made before; Ann's is taken, by the hidden paper and by the one removed. ui/case duty-ended and cite-told (third source): as expected ("May 2, 2041" without a zero).
The whole list: never-run.md.

## 5. For the reader of claude/br-p1-u1 (I changed nothing there)
1. determinations `isActSeen`, for who withdrew an act whose event was then joined, O's id kept: it is false before the joining and **true after** it (`seesEvent`: O is seen, the act's own paper is open still, `isOfCall` says yes for what was withdrawn as its own). `actToCall` asks the withdrawal first, `isActSeenAs` asks `knewEvent` with `as`, and a norm's reading is refused by the event's id, so I found nothing told by it. Each other use of `isActSeen` alone is worth a look.
2. `withdrawnAt` sorts instants as text, and items.ts and filings basis.ts:264 compare them so; within one second that can go wrong. Weight 4.
3. Their cases that only their writer traced: never-run.md, 1.

## 6. Left
1. **Not in the joint yet:** claude/br-p1-u1 has two newer commits (1fd8f96eb0, 78268855ef), claude/sm-b32-joint three (c2ed6d4246: `daysStated`, substrate/analysis), origin/main documents alone. Each merges without conflict (`git merge-tree`, each by itself). None was taken in.
2. First runs by `once`: those of never-run.md, and edge/words `bound` and `say` first of all, since they go through every package.
3. Read less than whole: the src of success-records, filing-facts, filings and of the substrate packages, by contract, callers and the parts named above. Rest on their readers.
4. Before that: nobody says who traced Port B's own new cases (never-run.md, 3).
No notice was raised or closed.
