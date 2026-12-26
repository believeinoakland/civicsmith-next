# The mends of the fourth blind reading of flb2-k, written before the code

## 1. A confidential removal told in a copy put back - TRUE
`PASSAGE` gets a column `limited`, written as the passage goes: 0 only where the source is known to have been open. The reader tells everybody where it is 0; else it needs a restriction still known, and `sawRemoved`. `purgedBundle` isn't asked any more.
Its like: the passage may itself go in a copy put back, after the source was purged; `wholeRestriction` is `null` and `purgedBundle` false there too. So "purged" is read off this package's own row of the removal (`REMOVED`), which a purge clears and a copy carries: no row, counts as limited. In the first store this gives the same as `purgedBundle`.
What changes besides: a passage of an open document stays told to all after a purge, since all could see it. The contract says so.
Like elsewhere in the package: `items.ts` reads a list kept beside the removal (`isKept`), not the record: sound. Like in other packages, on `main`: `mightSee` of `substrate/organisations`, `seenWhenHeld` and `Resting` of `substrate/people` read `null` after a purge by `purgedBundle` alone, false in a copy put back. Not this unit's: told of in the report.

## 2. The sign-in place of an arrival after the letter gave way isn't kept - TRUE, both returns
`intake/attestations` exports `keepArrivalPlace`, the keeping alone, given the document, the fetch and the place that the filing states; `recordArrival` calls it where nothing is owed, before both returns. `oweAttestations` keeps its own, by the same function: one place that keeps.
Its like: `oweAttestations` also keeps the address for the archives' index (`keepIndexRows`). Nothing that an expunging must destroy is missed by that: rows not kept with the letter don't need forgetting. Left.

## 3. `NotedField.about` fails open - TRUE
Required, `"party" | "other"`. Its like: `sees` left out fails closed; `seenBy` is required.

## 4. Computed lines are stripped from the body too - TRUE
Taken out of the front matter alone, whose end is where `readDocument` of `kernel/grammar` says that the body begins. No other use of the expression.

## 5. The address of a paid arrival looked for by a receipt - TRUE, and worse in its like
`Arrived` of `intake/capture` says the address that the arrival's row keeps; `addressOf` of `intake/sources` reads it.
Its like: `addressOf` of `intake/withholding` (`cutPaidAddress`) goes by receipts too: of an arrival of the copy it takes the latest receipt before, of the letter by another way, and throws, or cuts the wrong address. It reads the arrival as well, and gets shorter by it. Of a part of a register's file no address is said, as neither cut it before.

## 6. A timestamp promised that never comes - TRUE
`askFor` asks `isTeamsCopy` first, of a document whose own file is stamped (a sealed one is stamped over the sealed fingerprint, as before): nothing is asked, owed or put off. The member is told `timestamp` lacking and `waits: false`, at once: that exists, is true, and is what they acknowledge. No new code or words.
