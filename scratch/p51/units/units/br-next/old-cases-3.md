# Older cases: what br-hold-follows, br-doubt and br-name-free changed (a290189e32..df7a52afed)
**No sure failure found, by reading alone: no test changed, nothing of my own committed, so no type check or biome.** No suite, `once` or `pnpm check` ran. claude/br-next-read was moved up to df7a52afed (fast-forward) and pushed. The two commits that came last (02ae3a986c, df7a52afed) are read too.

| Packages | What was held against what | Found |
|---|---|---|
| kernel/store, kernel/work, kernel/passages | `askHoldOf` with a ground or `follows`: where no locks are registered it does what `askHold` did, and `askHold` is that very function. So each case file that registers locks was listed, and each call of a forgetter | no older case both registers locks and calls a forgetter. locks.cases reads `removedWhileHeld` by the contract alone, which still gives `[id]`. forgotten.cases and told.test hold |
| the forgetters (citing, contradiction, counsel-packets, docket-inbox, following, guides, steps, sweeps, understanding, wizard-scripts), reevaluation, assistant | made-up forgetters and the calls of them | assistant carried.cases takes `ground` and `by` apart, so `follows` changes no expected row; all other calls leave `follows` out |
| slice/project-stances | the feed and `flagLookSeen` | `flagLookSeen` does as before; `projectChangesSeen` is new |
| slice/success-records | `movedSince`: `moved` where a question under a success changed; `OutcomeOver.says`, `null` among `over` | moved.cases reopens and answers anew, which is no flag and no look, so it is told as before; no older case holds the whole answer |
| slice/determinations, breach-effects | whole `from` and `did` of a calculation | the same fields as before; `countsUnfound` is there only where it is true |
| ui/matter, ui/case docket-owed | made-up figures and rows without the mark; what the docket owes | nothing is said without the mark; outcome-over.test is changed with its code |
| slice/case-preparation | each place where a text is said to be there or gone | holding.cases is mended in its unit. At the others the consumer looks first, the text goes by an expunging of its own, or nothing is in doubt |
| slice/review-copies | the rows of drawn words, clearing with `went` as `null`, wakes, the list of tables | copies.cases: the words go in the same firing, and no wake is left, since no locked copy stands |
| edge/words | new types with codes, words avoided, reworded sentences | `WayWent` is listed; no test or tool quotes a sentence that went |

## Less sure, since read and not run
- slice/review-copies: the consumer now waits for a hold within a firing. The cases of copies.cases that count firings were followed by hand.
- slice/case-preparation now asks slice/case-checks `whatWent` whether nothing that a case quotes went. Followed through `goneOf` and both made-up slots of its world: an untouched case answers `stands`, so holding.cases (the end of a hold, and its release) holds.

## Faults of the code
None seen.

## Left to claude/br-next-old2, and not read through here
slice/filings, ui/action, slice/case-document, slice/case-judging, tool/case-checker; and the users of `wentWhileHeld`, `wayOfText`, `originTold`, `contactsInName`: found/jurisdictions, intake/withholding, slice/case-checks, slice/docket-signing. slice/renditions: its two new functions have no older case; their users are in that part.
