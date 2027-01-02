# U6 read afresh
## 1. My table
Not blind: before it was written I had seen the commit messages, the contract diffs, the start and end of the source diff, and src/late.ts with the ui/projects diff. I had not opened account-u6, design, folds-u6 or left-u6. So it is weaker than a table drawn from the contracts alone, above all on the first two rows.
"all" = an owner who sees every paper; "part" = one from whom a paper is hidden.
| Case | all, before | all, after | part, after (what must hold) |
|---|---|---|---|
| outcome borne out again | nothing told; the docket's "over" stands | told where the docket's last word says otherwise | told only if it follows from what they see; else nothing or `null`, never the other answer |
| act withdrawn a second time | the key of the first answers it: silent | owed anew | same; an event out of sight is `null` |
| office with another of its name | nothing | a notice naming the act alone | the same, with nothing of a project they can't see |
| figure beneath cites no words | only the figure's own mark | a mark of its own | the mark only if the figure beneath may be seen |
| event behind a rule joined, parted or renamed | judged by all its papers now | counts by the papers it was known by then, or by all | a hidden paper leaves the rule untold, with no word which |

**No test was run.** My commit, read by nobody else: **71711912b3** (norm-answers, case-checks, ui/projects). Typed: those three packages alone, all clean; biome clean. U6's 71a93fa5dc, ffd3793d91, e4fd9811ba are read by me.

## 2. Compared with design, folds, account and the diff
The five rows come out as my table has them. No place found where one of these tells of a hidden paper or says of an office what the record doesn't show. `office_alike` names the act alone; the registry is everybody's.

## 3. `eventBehind`, `knewPair`
- `eventBehind` and `eventPapers` share `papersThen` and `namedAt`, so the rule stands once. Case-checks bound.ts is the one asker outside. Weight 4, left: the few lines `atLines` stand twice in src/list.ts.
- **`knewPair` had the flaw. Mended.** A member whose papers of act A had all gone read on B's page what was laid for A, once somebody who sees a hidden paper joined the two. New contract item `eventLost`: lost only if every paper went, or was withdrawn, BEFORE the joining.
- **`eventKept` of case-checks (U6) had two faults. Mended** by asking `eventLost`: an event withdrawn (paper still there) was not lost; and one whose papers went AFTER a joining that the project knew of counted as lost, so an event that the owners left out came back into the timeline.
- success-records `readSuccess`/`eventIs`: not touched, the U1b reader has it open.

## 4. Keys
- An act's key has the edition now. An old entry on `act_withdrawn <act>` doesn't answer `act_withdrawn <act> 1`: owed once more, then answerable. By U4's reader no case is signed anywhere; I didn't check that again.
- `borne_out` is owed only while the last standing entry of that edition says otherwise (docket-signing owed.ts), so not twice and not for ever.
- `metSince`: a page with untrue entries alone and more behind it said nothing of the rest. Mended.

## 5. Traced by hand
| File | Result |
|---|---|
| norm-answers named-by-papers | brought the same bytes again after their removal: words changed. Otherwise right |
| case-checks joined-behind-bound | two hidden papers had the same bytes, so the second would have been the first document: words changed. Otherwise right |
| case-checks joined-gone | right; now also run for a withdrawal |
| case-checks office-alike, borne-out-told, beneath-side | right, as far as traced (below) |
| ui/projects entries-untrue | right; one line added |
| norm-answers joined-behind | read beside named-by-papers, no fault seen |
| NEW, by me: norm-answers joined-lost, case-checks beneath-covered (the mark falls in a copy) | traced only by their writer |
| case-checks outcome-over | setting moved out unchanged, by diff |

Older cases held against `eventLost`: norm-answers removing, misled, moved, joined-unknown, was-told; determinations gone-since, event-withdrawn-joined; success-records listed-joined. None found that turns.

## NOT read or traced
- My commit 71711912b3, above all `eventLost` in norm-answers src/known.ts.
- office-alike: that the case's text or `now.document` holds the determination at each step was read in judge.ts, not followed through every want. beneath-side: refusals of `recordFact` with `source: { fact }` only as far as `readSource`. ui/projects: the `named` helper wasn't opened.
- determinations judging, told; breach-effects cures; success-records outcome-removed: their joinings were listed by search, not walked against `eventLost`.
- Other packages that hold a whole answer of case-checks or norm-answers: not searched.
- After my contract change: packages above weren't typed. `package-keys --check` is clean (origin/main as of 22:5x).

## Left
1. First runs: as left-u6.md, and norm-answers `joined-lost`, case-checks `beneath-covered`.
2. `eventLost` can't tell a paper purged, a file that gave way, or a member's bare word withdrawn: these count as there still. `knownByEach` of item 1418 may tell it; look once that is on main.
3. An id that the project never knew, or whose paper was limited away from it, still goes by the joined event in a draft, as before U6.
4. Fold for `8vc2p7`: `eventLost` is new in norm-answers' contract (98,517 bytes, little room left).
