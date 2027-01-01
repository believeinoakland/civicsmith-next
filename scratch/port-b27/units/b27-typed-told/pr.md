# A case, its checker and a letter tell a figure typed into a calculation that isn't in the passage cited (`n8myk6ymt`, `nmnshfj79`)
Branch claude/sm-b27-typed-told. It has claude/sm-b27-typed 3770fe5e6 (builder A) and Port's claude/br-judging 13156572a3 in it.

## Ruled
1. **The signed text always says that a typed figure is what a member of the team entered.** Beside it stands what wasn't found in the words cited and what isn't known, of its number and of its period. It goes by `inText` alone, so a figure whose printed words nobody gave is doubted too. slice/case-words/src/words.ts:956; slice/case-document/src/content.ts:1812 (`enteredWords`) and `calculations`. Money facts and typed figures take their sentences from that one function.
2. **All that a calculation states which counts a figure not found stands among members' words:** cited by itself, at a leg, and beneath a finding. It bears out no sentence of fact, no claim and no title. slice/case-document/src/evidence.ts:491 (`calculationSaid`), :465 (`findingShown`). *Tradeoff:* its period and its counts go with it, so "In 2024" needs another source there.
3. **Nor does its question or its terms let a claim, or the publisher's words on a workbook, pass as "can't be told".** The number could be written there, as in a letter (the like of the reading's M4, in a case). evidence.ts:512 (`definedBy`). *Tradeoff:* a date that stands only in such a calculation's definition is refused in a claim.
4. **In a letter such a calculation bears out nothing at all.** slice/filings/src/worked-out.ts:67.
5. **An amount read from another money fact is marked by what is so of that one,** through as many as there are; it stops where the project's own sight ends. Only where the two have the same amount, or the same period: nobody asked the other's words after one that differs, and "Its amount was not found in the words cited for it" would be untrue. The result's sentence stands all the same. slice/case-checks/src/calculations.ts:155 (`enteredOf`).
6. **An input's name may be any word,** so its answer is looked up as an own field. calculations.ts:171 (`typedIn`).
7. **Whoever reads the refusal is told to open the calculation:** at the three words that the reading names, at `sentence_unsupported` too (what a sentence gets that cites such a calculation alone), and in the two lines of a letter. edge/words src/words/codes/slice-case-judging.ts, action-screens.ts.
8. **The checker's book** describes `inText` and `countsUnfound` as the publisher's word, and says what they do to a sentence and a claim. tool/case-checker/src/specification.ts.
9. **The shared test world answers "can't be told" of every typed figure** (tools/world-analysis/src/start.ts): without a reader no calculation with a typed figure could be made there.

Two helpers of an old case (figure-entered.cases.ts of slice/case-checks) moved to on-amounts.ts, which the new case shares. The case itself is unchanged.

## What it doesn't do
- Beside a money fact that a case lists, the case says "not found" and nothing of "can't be told": `FigureTold` as built for `nmnshfj79` has the first alone, and `s9p9w3` asks for the second too. Port's to say; the two sentences for it are there now.
- No check that `inText` and `countsUnfound` agree: both come from one place.
- Raised as flaws of other packages: `n581eq6qf` slice/case-judging (a sentence with "entered" isn't read as the team's own, so "A member of the team entered 90,000" is refused; the reading's M5 took it to pass; "The team counted 90,000" passes), `nbqd1rn2n` slice/determinations (the reading's N2), `nvsfk24j6` slice/filings (N3). N1 (substrate/norms) is not raised here.

## Canon, for Arch (`s9p9w3`), with this landing
- Paragraph 1, "or a figure of money with its year" -> "a figure of money with its year, or a figure typed into a calculation, as an input, as a threshold's value or as what a workbook's cells are tied to, with its period where one is given".
- Paragraph 2, "(Not built yet: ...)": "one that a calculation in a case counts" -> "and that it can't be told is not said beside a money fact that a calculation in a case counts". "A figure that was read from another figure" stays for the pages, and falls for a case.
- After paragraph 3: "A result that counts a figure which wasn't found as entered, itself or through another calculation, is no fact that the record shows. The calculation may be published, with that said beside it. No sentence of fact and no claim in a case, and no sentence of fact in a letter, can rest on it."
