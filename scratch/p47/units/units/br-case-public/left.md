# Left by br-case-public (branch claude/br-case-public, head 361764b0ee)

## For br-docket-says, or whoever joins
1. **njz8zvetm, second report.** slice/docket-signing src/meant.ts, `meaningOf`: a side with `noWords === true` is held against its place alone. In `fits`: `(side.noWords === true || (one.words ?? side.says) === side.says || isOtherwise(one, side.says)) && (cited === null || ...)`. Two more places compare words: `own` (the finding's own side: `held.filter((one) => (one.words ?? says) === says)`) and `citedAt` (`(one.words ?? says) === says`), so each needs the same for a side with `noWords`. `whole` stays as it is: such a side is never stated with its words. The `wordless` set of `statedOtherwise` is then needed no more; the covered mark is. test/covered.test.ts makes its sides by hand without `noWords`: bring them up to date.
2. **slice/success-records src/moved.ts, `movedSince`, conflicts with br-docket-says.** Mine replaces `const moved = ...` by the map `rules`, and adds `rules` to what is returned; theirs replaces `const expunged = ...` by `gone`. Both stand side by side: keep their `gone` and `expunged`, my `rules` and `moved`, and return `{ moved, expunged, gone, next, rules?, again? }`.
3. **n5m1n1cf0, the case's half** (br-docket-says/for-the-case.md): not built here, as it wasn't among my notices and rests on types of their branch (`act` of `ImportChange` and `RowMoved`). Their recipe fits my code as it stands: `told` in `slotsMoved` differs by `onMove(one)` alone, and `SlotMoved` has `rules` beside `gone`.

## Outside the packages named
- slice/success-records src/moved.ts: `movedAfter` says which moved (about 50 lines; its position keeps a mark of each thing where it kept one of all).
- slice/case-preparation: keeps and shows `rules` (contract, tables with a second step for `ended`, held, voiding, shown, and a line each in consumer, ending, preparing, readings, settling).
- ui/case src/ceremony-prepare.ts: `voidSaid`, 12 lines.
- edge/words: a vocabulary `case-checks.rule-moved`. It stands in codes/slice-case-checks.ts and not in a file of its own, since `bound.test.ts` reads the words of slice/case-check-forms there. Two sentences of codes/slice-case-judging.ts.

## Runs
New test files, each alone by `once`:
- passed at the first run: slice/case-judging count-unfound, slice/case-document side-wordless, ui/case void-of-rule, slice/case-checks rules-moved, slice/case-preparation rules-moved.
- two runs: slice/success-records rules-moved (my expectation was wrong: papers laid for a second determination bear on the first too) and slice/case-checks side-wordless (I took the photo's address from the case, which seals it). Both causes could have been read beforehand, so both first runs were avoidable.
- slice/case-checks rules-moved passed before the last change of src/moved.ts, one line in `judgedMoved` that the file doesn't reach. It wasn't run again.
Types: the nine packages changed, and slice/filings, case-signing, publication, docket-signing, import, determinations, action-dates, escalation, review-copies, ui/published, ui/matter, ui/feed, app/plane. The second group was checked before the last two edits (slice/case-checks src/moved.ts, slice/case-preparation src/settling.ts), which change no contract.
No `pnpm check`, no older suite.

## Older cases
None had to change in what it expects. test/workers/world.ts of slice/case-checks and slice/case-preparation has a new slot `which`, empty unless a test fills it.

## For a reader
- slice/success-records `movedSince`: each old way to `moved` must still set one of `rules` or `expunged`.
- Whether a determination's mark moves only by what the project's own sight is told of: I took that as it stood. If it doesn't, `worked_out` would say a little more than the old sentence did, to an owner.

## Pushing
A commit of mine named `wip-tmp`, made only to ask the canon what the contracts changed, was found on the remote branch, without the attribution lines; I hadn't pushed it, and found no hook that did. It holds the same work. It was merged in and nothing was forced.
