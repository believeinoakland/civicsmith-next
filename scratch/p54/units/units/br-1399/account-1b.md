# 1399 half a, second part (Port #49's worker). Head ab33269ce9 on claude/br-1399-a; origin/main not taken in

## f01c7b110d, read
Nothing wrong in it. Beside it, older and mended: an outcome by a provision that a member WITHDREW counted as "only a paper unread" (`words_unread`) and was told to nobody (`isWordless`, norm-answers `list.ts`).

## The table: who may learn what (drawn from the types `OutcomeOver.is`, `NotStated`, `Standing`, `CureShown.because`)
| Outcome (`is`) | Removed for good | Unreadable, limited, out of use | Something else counts no more, list corrected, finding fell | Hidden change |
|---|---|---|---|---|
| `breach`, `followed`, `asked_nothing` | sees all: `document_removed`; something withheld, or doesn't see it: `null` ("couldn't be looked for"), the same before and after | nobody | `undetermined` | `null`, as before |
| the same, and the paper was the act's only attestation | everybody who sees the determination: `undetermined` (nobody can tell any more who could see the paper) | nobody | | |
| `cure` by a later act | sees all: `document_removed`; withheld: `undetermined` | nobody | `undetermined` (new) | `undetermined` where withheld |
| `undone` | sees all: `document_removed`; couldn't see the document: `null`, before and after | nobody | as before | as before |
| `addressed`, `success` (all its papers gone) | sees them: `document_removed`; couldn't: `undetermined` | nobody | as before | as before |
| `act` | of the act's event alone, as before | | | |
Nobody else reads anything. Neither the document nor the ground is named: a document that is gone has no page (`RemovedNote`, kernel/passages).

## Built
- norm-answers: `outcomeFell` answers `gone` too, asked first (`fellByGone`): undetermined now, and something it waits for (`missing`) is held by a paper that is gone; of a rule without words, only where none is held.
- success-records: `over.ts` (its head has the table), `rules-over.ts` (`leftOpen`, `laterOpen`, `unsettled`), `withdrawn.ts` (`isEventGone`). Why `document_removed` (case-checks contract).
- Answer 4: not by the instant of the fall, but by the docket's last word. An instant would owe "broken" again after each new unread paper that is then laid. `LateDisclosure.of` names the thing, `key` the way it reads now; an entry answers only while no later standing one answers another way (docket-signing `answeredOn`). `carried` names why no more; case-checks `late.ts` makes `of` and `key`. The key is the same for every owner and tells no document.
- docket-signing: `stated.reads` has `removed`, To-do code `outcome_removed`.
- edge/words: `outcome_removed`, over-why `document_removed`; builder 2's `approved_basis_moved` and `approved_rests_moved`.

## A fresh reader should look at
1. `fellByGone`: that `missing` has every held question which matters; the branch without a list (any paper of the outcome that is gone counts).
2. `isEventGone`: an owner from whom the act was withheld reads `undetermined` after, and `null` before. By Arch's word, against the letter of `8vc2p7`.
3. `answeredOn` with `of`, and `after` for a copy put back.
4. Cures now told as undetermined by a member's act too (the one rule; the drawing left them).

## Limits
- Of a determination whose FINDING fell since a document went, owners read `undetermined`, not that a document was removed.
- Undetermined disclosed, then borne out again, then undetermined again: not owed anew, the docket's last word is true again.

## Older cases turned by reading, not run
success-records `outcomes-over` (the removed letter is told), `rules-over` (`carried` the same both ways); case-checks `outcome-over` (`of`, keys); docket-signing `outcome-stated` (a fourth late).

## Runs
Passed by `once`: docket-signing `said-each-way` (1 case), norm-answers `outcome-gone` (3), success-records `outcome-removed` (4). Two avoidable: the last two failed first, as a captured page can't be limited (`public_not_limited`), which reading `limitable` would have shown; I had held the act against the helper and not the op's refusals.
Types clean: the four packages with tests, edge/words, determinations, case-preparation, ui/case, ui/projects, ui/matter, app/plane. biome clean.

## Suites due, once, by the lander
norm-answers, success-records, docket-signing, case-checks; edge/words (`say`, `bound`: `bound` is red on this branch alone, since `approved_rests_moved` is a code of half b); app/plane `names` as left-1 says. ui/case needs none for this (its words come from the vocabulary).
Left for step U as in left-1: the sentence of `outcome-screens.ts`.
Contract bytes: norm-answers 96,313; success-records 54,449; docket-signing 97,760; case-checks 82,986.
