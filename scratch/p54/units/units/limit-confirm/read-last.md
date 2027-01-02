# limit-confirm: b21deae59b read by a third reader (2 January 2027)
Mend: 75a4456636, pushed. **No test was run.** Type checks pass: edge/words, ui/subjects. biome clean. All below is by reading.

## b21deae59b: sound
- **Harm's amount in a letter.** Left out where the calculation, or one beneath it, is worked out by such a limit, a member's reading or none; whom it reached stays. One only set beside the limit keeps its amount. `calculation_stale` is answered only for one made before its readings were kept (for-case.ts), so a calculation whose input merely changed doesn't lose its amount.
- **The day a duty was met.** Right, with one loss that says nothing false: where a payment matched to the duty has the very same day as such a calculation, the day is left out too, though the payment gives it. Only an event is asked. Not mended: that a payment counts also turns on whether its amount was found, which this package isn't told.
- **Who is told that a member read the limit** (a duty's page). True for met, met late and overdue: a calculation that says "not met" leaves the duty overdue (`countedOf`, obligations), and without the reading it would be undetermined. Only a calculation held to the duty's own rule has `meets`, so the limit told of is the right one. Whoever isn't told the target is told no reading.
- **The case of filing-facts, act by act.** registerLimitReader; bring and declareTable; declareNorm, same fields as the parser's (`corrects` may be absent); createCalculation: population, definition and a ratio as output are there (compute.ts), 1/1 and 1/0.2, the threshold read as a figure; confirmLimit while the limit is null and nobody's reading stands. Expected [true, true], [true, false], [true, false] follow from worked-out.ts. Nothing found that would refuse it.

## Mended (75a4456636)
1. **What a correction of a rule drops.** The form also sends empty what made the version (`basis`), what the copy says of itself, how current it is, and an event by which the rule began or ended. The form was silent on these; `holdsMore` and its sentence now have them.
2. "Only an entry whose text is held takes a target" also stood while the text WAS held and only the kind wasn't chosen yet. Now only where the text isn't held.
No case draws either sentence.

## The mark in a case of what is taken in from beneath: NOT built, it waits
It needs a change of three lower contracts:
- **slice/case-facts** `AnyCalculation`: a field beside `countsUnfound`. The contract stands at 99,997 of 100,000 bytes, so it has to be split or shortened first.
- **slice/case-words**: a label of its own, a new member of its union of keys.
- **slice/case-document** src/content.ts draws it (ui/published src/about.ts too, with a word in edge/words).
No field there now can carry it truly: `inText` is of a figure that a member typed in, and its sentence speaks of "the words cited for this figure", which a result has none of; `amountEntered` is of a money fact; `countsUnfound` says "was not found", which is more than is known. To state the calculation beneath in the case itself would publish what no finding cites.
When it is built: in case-checks src/calculations.ts, walk the inputs that are calculations (as `isOverMoney` does), and mark the outer one where any beneath has `inText` null, counts a money fact of which that can't be told, or reads a threshold whose norm has `targetInText` null; also where one beneath can't be read. A threshold only set beside a figure beneath doesn't count (`outOf`, analysis src/unfound.ts). Small case: A = a typed figure, the reader answers null; B = A less another figure; a finding cites B alone; expected: B has the mark, its input has no `inText`, no `countsUnfound`.
The report stands under nbn2tmtjf (raise-case-beneath.md), which says 3 bytes are left in substrate/analysis; the same holds for case-facts, which it doesn't say.
