# design.md, part 1: norm-binding, money-sums (later writers add their packages)

One question in each: `stands(passage, at)` of src/state.ts. No: emptied (no extent); the document deleted (marked in EXPUNGED.gone, or not `bundleHeld` and not `purgedBundle`, or `wholeExpunging` tells an act); or `readBefore`. Only purged: as before.

## substrate/norm-binding
| Row | rests on | time | becomes |
|---|---|---|---|
| ADOPTION, IMPOSITION | cites; stated day, detail | at | row stays, `cites` = `{document}`, day and detail out; whole-store hold |
| PLACE_UNDETERMINED | passages | the subject's own time (a subject gone: goes) | the document's passages out; whole-store hold |
| PROPOSAL proposal/names | every passage named | made_at | undecided: row goes; decided: 'null' |
| PROPOSAL uptake | content | taken_at | content out |
| BENCHMARK, WITHDRAWAL, CHANGE | none | - | stay |

Reads: `rowSeen` (binds, bindsAt, bindsWithout, bindingTurnsOn, whomItBinds, adoptionsOf, readNorm, besideNorms, factSeen = the row kind and withdrawBinding); `proposalSeen` (readProposal, proposals, a fact's `proposal`, norms' slot); `standingFacts` (bindingResting); `decidedNow` (taking up after a wait: `proposal_unknown`). Each asks `stands`.
Traps: 1, 2 the helper; 3 no duplicate check, ids are drawn; 4 `tellGone` asks the feed whether the fact was told withdrawn; 5, 6, 7 the note's part; 8 no key of what was read; 9 `actCiting` compares versions. A day by an event is time's answer (whenOf, eventDocuments). `cites` without extent: hidden by the helper.
Who hears: bindingsChangedAfter ("withdrawn") -> slice/determinations, slice/case-checks. Others work it out at each read.

## substrate/money-sums
| Row | rests on | time | becomes |
|---|---|---|---|
| CHECK_PARAMETER | cites.passage, value | made_at | file: value null, `cites` `{passage:{document}}`; document: `expunged` form, an emptied one too; the document's hold |
| DETECTOR_VERSION.parameters | the same, each | made_at | the same, by a new row; whole-store hold |
| DETECTOR_RESULT | facts (money's sight); by its version, a parameter | - | what was noticed by a version with a parameter that doesn't stand is not shown; the next run takes it out |

Reads: parameterView, detectorView, statedIn (run), detectorResults, detectorNoticedBy, contractChecks, flowChecks, statedBy (parametersResting). `sourceGone`/`shareSourceGone`: only where the document is gone, from the deletion's commit. Of a letter: value and cites null.
Traps: 3 a parameter is stated anew, no duplicate check; 4 `marks` only brings on a run, idempotent; 9 `citePassage` keeps the version judged, asked again in the write's turn, begun again where it moved; `at` of a detector's version is drawn at the write, not before the waits.
Who rests on its ids: slice/understanding, by detectors and detectorNoticedBy at each read. No feed.

## States (both)
| State | Reads | Moved on by |
|---|---|---|
| stands | as the document | gives way -> old; deleted -> gone |
| old, not marked / marked / waits for a hold | hidden; what was made since shown | next firing; hold released, a day later -> removed |
| removed | hidden, the row by its id | gives way again: only what was made since; expunged: money-sums tells `sourceGone` |
| gone | hidden; `sourceGone` in money-sums | consumer -> removed |
