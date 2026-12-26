# left.md, flb2-q2, after part 1 of 5 (norm-binding, money-sums). Branch claude/sm-b4-q2, pushed, 3df7f7692

Built, both `files: true`, `pnpm check` of both green. design.md beside this has the tables of rows, reads and states: add your package. Tools here: `one.sh <package folder> <cases file>...` runs only those cases files; `reflow.py` rewraps long comments, neighbours too (put those back: only a named contract item's words may change).

## The pattern, for the next parts
- `stands(passage, at)` in src/state.ts: `passageStands`, and the document isn't gone (not `bundleHeld`, and not `purgedBundle` unless `wholeExpunging` or a mark in `EXPUNGED.gone`). money-sums has `isGone` public too, for `sourceGone` alone.
- src/expunged.ts: `goesWith(went, at)`; every query filtered by the row's own time in JS (`Date.parse`), `stays: () => []` where `under` is empty, `EXPUNGED.gaveWay` in the feed and in TABLES (class never, so no reading). `EXPUNGED.notes` is NOT in TABLES yet: part 5.
- Tests: `givesWay(w, letter, follows)`, `w.meanwhile`, `w.replaces` in test/workers/support.ts; the walk of states is in sight.cases.ts (norm-binding) and acts.cases.ts (money-sums). A confidential giving way is refused while the world's hold stands: do it first, then set the hold.
- An act's `made_at` must be drawn after its last wait, else a row judged by the copy counts as old (mended in `defineDetector`).

## norm-binding
- `rowSeen`, `standingFacts`, `proposalSeen` (`namedStanding`), `decidedNow` ask `stands`. `tellGone` tells "withdrawn" once, by asking the feed. Rows go by their own time, untold places by the fact's or the proposal's, uptakes by `taken_at`.
- Mended on the way: a proposal whose row went while it was being taken up threw; it is `proposal_unknown` now, as is one whose file gave way in the wait.
- Who reads the answer of `binds`: `substrate/obligations` src/fields.ts, `substrate/analysis` src/compute.ts, `substrate/standards` src/reads.ts, `slice/determinations` src/norms.ts (`bindsWithout`, `bindingTurnsOn` too), `slice/case-checks` src/cited.ts. `bindsAt` is an op that no package of ours calls (the assistant may). `adoptionsOf`: `substrate/standards`, `slice/success-records` src/rests.ts. `whomItBinds`: `substrate/analysis` src/stated.ts; `ui/subjects` by `readNorm`. Feed `bindingsChangedAfter`: `slice/determinations` src/moves.ts, `slice/case-checks` src/feeds.ts.

## money-sums
- `isStated` (src/citations.ts) for value and passage; `isStatedWhole` (src/detectors.ts) for a version. A letter: value and cites `null`; a deleted document: `sourceGone`, `shareSourceGone`, now from the deletion's commit. What a version noticed isn't shown while a parameter of it states nothing; its undetermined ones are counted.
- `stateCheckParameter`, `defineDetector` begin again where the version judged isn't the live one.
- An emptied parameter becomes `sourceGone` once the letter itself is expunged.
- Results that rest on money's facts of L go by money's `statesOf` (q1): not run here, since q1's five stand at `files: false` on this branch.

## Where a note will stand (part 5; nothing of it is built or asked)
- norm-binding src/binding.ts `whomOf`: on the norm, `adoptions` and `impositions`, several each, to whoever sees the norm. `bindsOf` (for `binds`, `bindsAt`, `bindsWithout`): in the answer, over the body's facts of every norm gathered (`gathered`). Rows stay with document and time, so `keepRemovedNote` is called nowhere. `takeFacts` empties `start`: only `cites.document`, `at`, `norm`, `body`, `by_norm`, `act` are left to go by.
  To settle first: the answer of `binds` names a body, which is an organisation, so a note there may tell that the letter spoke of that body; arch.md's limit would then hold for `binds`, and for `impositions` and `adoptions` in the list it says nothing.
- money-sums src/checks.ts `parameterView`, and `answerOf` for the amount check that waits; src/detectors.ts `detectorView`: the parameter, `value`, one. Rows stay, so no `keepRemovedNote`. About a check or a detector, no person. `NotePlace.of` needs an id: the check's or the detector's code, if Port B #3 allows it.
- Contract text: 41,599 bytes (norm-binding), 48,900 (money-sums): room enough.

## Contract changes (comments alone, no type) and "Must act" lines for the page (part 5 writes it)
- `substrate/norm-binding` head's rule, `bindingsFollowExpunged`, `BindingChanged` -> none: what went is told as withdrawn, as for an expunged document, and every reader works its answer out anew.
- `substrate/money-sums` `startMoneySums` -> none.
- `substrate/money-sums` `CheckParameter` -> none: `value` and `cites` could both be `null` before. No page shows a parameter yet.

## Notices
`nyvvgkc2t` (kernel/passages) met for these two; the merge closes it with the others. Neither package has an open notice.

## Decisions, technical
- What was noticed by a threshold that went is hidden at once and not marked as undetermined till the next run. Tradeoff: between the two the count of undetermined cases is too low by them.
- A member who is taking up a proposal read in the old file is refused `proposal_unknown`. Tradeoff: they aren't told why; the note's part may.
- An untold place whose proposal is gone goes with any file or document it names, whenever it was made.

## Questions for Bob
None.
