# Read, first reader: SOUND, with two mends (one commit)

## Mended
1. **The id of a withdrawn event (ruling 21 of b25-withdraw).** `asStands` took the first id of `eventIdsSeen`, which now answers for a withdrawn event too. Where somebody who still saw it by a hidden paper joined it to another afterwards, whoever had withdrawn it read the other's id, and so that a hidden paper holds it. Now it is the id it had then (`eventWithdrawn`).
2. **Told "met", then "overdue", by a parting.** Older than this branch. Whoever sees only the event joined into another, and matched by it, lost their own match once the two were parted, since it was kept by the id of the one that stood. Now it is kept by the event that they saw (`eventWritten`), as `keyWritten` does for the event that sets the duty off.
Each has a case in opened.cases.ts.

## Asked
- **Who loses a "met".** Adding, joining, withdrawing and bringing back lose nobody any. A split does (first paper split off). A parting does for whoever sees only the side that the match doesn't name: older, and the same as the ruled behavior for the event that sets the duty off (joined.cases.ts, Eve).
- **A paper limited after the match, then an open one added.** The page hides the match. The recorded "met" has no time of the match, but names the attestation that dated it (`dated`, `governing`), which that reader doesn't see, so it isn't told. No mend needed.
- **Gone papers.** The record keeps their limits (`wholeRestriction`), so `seenOrGoneOf` opens nothing. Tables frozen from `standsOn` allow a document that was gone before (`goneAmong`).
- **Taken back.** `governingOf` is asked with the match's time on every path.
- **Explore and the two reads of removed.ts, for a hidden event that set the duty off:** open, n2b587d4h, as pr.md says.
- **`beside` and the withdrawal's own reads:** not touched, whole.

## Walked by hand
- transitions.cases.ts `opened`, both changed cases of ids-seen.cases.ts, and all ten of joined.cases.ts: each value holds.
- By reading or search, none moves: matched, event-withdrawn, event-goes, the old cases of obligations that add a paper, datasets' acts, and the slices that match (each match is by the event's first paper, or made after the last was added).

## Contracts
time 99,980, obligations 99,958, obligation-forms 58,986. No promise lost.

## Runs
Types of obligations, and opened.test.ts once (6 cases, green). None needless. To run at the joint: as in left.md.
