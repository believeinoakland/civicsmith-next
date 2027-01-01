# The older cases against 5b10c67f5f, half B (all but packages/slice and packages/substrate), read; no test ran
What changed since 59800b3a81, less 1395 as it stands in 063806372c: `git diff 44a105f9e6 HEAD` (a tree made by merge-tree, base-b.txt), and beside it 2b9f768f79 (the joining screen), which 1395's own branch doesn't have.

## Sure failure, mended
1. edge/words test/say.test.ts, "no word uses ... the words Civicsmith avoids": both sentences of the new To-do `approved_told_otherwise` (src/words/items.ts) said "may not know", which the case refuses (`not know`). Now "may be unaware of it". Mended in the word, since the case is right. One phrase, twice; nobody else has read it.

## Looked at, nothing else found to fail
- edge/words: say.test (each word new or changed since 59800b3a81 against the avoided words, British spelling, keys, placeholders, item values); bound.test by a listing of the types with codes of each changed contract (list-types.mjs, no test): what moved to slice/filing-facts is named in the vocabulary of slice/filings, listed, or a refusal told as slice/filings'; `OwnersToldCode` is an item's; nothing listed is gone; the new package is a dependency. That the refusals moved (`ActionOver`, `RiskUnstated`, `CounselDrafts`, `NothingToDocument`) are still codes of ops of slice/filings was read, not compiled.
- app/plane: names.test (slice/filing-facts is started, keeps no table, has no op, is in `PACKAGES`), the order of the packages, compose, the letter's passage in program.cases.
- e2e/journeys, dist/*: no list of packages or migrations by name; no walk reaches what changed.
- ui/subjects: event-twice, event-withdrawn, event-put-right, timeline-told and the new event-joined against the joining screen: made-up answers have `joined` and `parted`, or no `right` at all; counts hold. `misnamed`: time and money-sums are spread whole.
- ui/projects: `misnamed` has `determinations` and `calculations_of`; the rows with no `withdrawn`.
- ui/matter: `event_put_right` is of time, spread whole; every older `judged` goes by `whole`, whose new answer is empty, or waits; the key is asked last, so no place moves.
- ui/case: the seven buttons' `args` are as before; docket.test has no `underHold`; the review file without `numbersFrom`. ui/published: the same, calculations without `countsUnfound`, and the two modules that now import each other call nothing as they load.
- ui/home, ui/action: the new kind of item; no case lists the kinds.
- tool/case-checker: rules, specification, calculations, check, program and its stand-in cases; tools/world-docket, -imported, -published: no sentence cites a calculation, a determination or a look, so the strict rule on what was only asked reaches none.
- intake, found, kernel, fleet: nothing of theirs changed or reaches the change.

## Less sure
- None that I expect to fail. ui/document, ui/find, ui/ai, ui/question, ui/entry, ui/settings, ui/wizards, ui/shell and ui/feed by search alone.
- What 1395 itself changed in ui/subjects, ui/document, ui/projects and edge/words was left to its own list.
