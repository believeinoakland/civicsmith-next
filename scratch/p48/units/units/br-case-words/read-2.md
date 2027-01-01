# Second reading of br-case-words (5d01de6b1f). Head now 96602a07fe
No test was run. Type check of slice/contradiction, edge/words and slice/case-checks passes; biome passes.

## Found and mended
1. **The case didn't tell of the entered amount where the finding cites its own passage** (slice/contradiction src/disclosing.ts, `toDisclose`). A leg names a passage, and a conflict on an amount read there was disclosed with the passage's words as the finding's side. So the case said "Harbor fair 9000" against "$9,000", and neither the $90,000 nor the mark. The side is now the amount, only where `notInText`; every other disclosure reads as before. An amount is seen by whoever sees its document, and the leg is on that document: nobody new is told anything. The contract of `ToDisclose` says it. slice/docket-signing reads the held side too, by key and words: it takes an amount there as it already does for the other side.
2. **case-checks/amount-entered would have failed twice:** by 1, and since the draft was "supporting", whose documents go as a fingerprint, so that the other side is `notCarried`. It is relied on now.
3. **The refusal's way out (Arch).** No such words stood. Such a sentence is refused as `sentence_fact_not_cited`, not as `sentence_unsupported`: a contradiction always has other texts beside the amount. Added at that code in edge/words src/words/codes/slice-case-judging.ts, which the case's checks and the review copies share: what is wrong, then what to do, as its neighbours have it. slice/filings has its own short line on the screen of sending ("Something in it is in nothing it cites") and the checker its own: both untouched.

## The two questions
- **Who learns of the hidden:** nobody by the first reader's four commits. `isOfGone` silences only what was a mere movement before; the expunged version is still asked. A hidden entry finds no visible event of before it unless that one's own entry has voided the case already. In reevaluation what is held back beneath is held back for all alike, as before the branch. That a case reads undetermined stays, by design (body.md).
- **Judged again:** each entry is told, untold, or "nothing" only where the event is kept or the finding stands beneath; the day by the project's own papers is then still compared by `derivedMark`, also where the paper that moved it was purged, of which time tells nobody. Left: a visible change cleared, and a hidden one on a kept event, all within one second. Not mended: the tolerance is needed, since an event's instant and its entry's are read apart.

## Looked at and right
- `TOLD_BY_SOURCE`, `eventTold`: the same four causes as the two lists they replaced. `isFlagEventTold`: name, arguments and meaning unchanged.
- The made-up data of the new test files against types, parsers and passing cases, by reading alone; but for 2, nothing found. The reader of figures in case-checks is registered in time: that world's first call starts the scheduler.
- Changed now and to be checked by the lander: slice/contradiction, edge/words, slice/case-checks.
