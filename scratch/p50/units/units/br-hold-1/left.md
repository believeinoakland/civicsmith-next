# Left of br-hold-1 (worktree /home/user/br-hold-1, branch claude/br-hold-1)

Landing 1 is built whole, `slice/assistant` too. **Nothing was run by its second writer; typed, biome clean, key lists right, pushed.** Design: `../br-hold-subject/design.md`, third edition.

## Suites due, each once, after origin/main is merged in
New files first, by `pnpm -w once`: `test/locks.test.ts` in `kernel/store` (it passed once on older code; the code and three cases changed since), and `test/locked.test.ts` in `intake/captured-files`, `slice/import-keeping`, `slice/understanding`, `slice/looks`, `slice/standing`, `slice/assistant`, `ui/feed`.
Then `pnpm check` of: `kernel/store`, `kernel/passages`, `intake/captured-files`, `slice/import-keeping`, `slice/understanding`, `slice/looks`, `slice/standing`, `slice/assistant`, `ui/feed` (9). By the changed types of `delete_note` and `clear_standing`, `ci` also runs `ui/settings` and `ui/find`, and whatever else uses those two ops.

## Mended in the store's part (a reader should look at these four; nobody but the writer has read them)
1. `Going.copies`: in a commit with two grounds, a plain deletion after the first, destroying one and before the confidential one was copied by nothing: lost for good. Now copied unless the asking itself gave a destroying ground.
2. `destroyEarlier`: a file destroyed whole took all that was locked of the thing it was of. But a letter's file goes too where one passage of it is unlawful and the letter stays (`replaceFile` of `intake/capture`): the evidence on the letter went with it. Now only what has that file in it goes, as the contract says. The price: what was locked earlier of a document destroyed later, with none of its files, stays until the release or `destroy_locked_copy`.
3. `askHoldOf` takes a function too, asked anew at each asking: a lead shared while the answer was awaited would have gone for good as its author's alone. It also tells the work whether a judge was asked (`isJudged`).
4. A member's own thing says nothing any more of the document it hangs on (`askedOf`). And `destroyLocked` inside an asking's commit no longer leaves copies that no line names.

The contract has 99,796 bytes: no room for anything more.

## Decided while building, to be known in landing 2
- **`hold_unknown` is in `delete_note` and `clear_standing` already**, though left.md said that it comes with the switch: otherwise both suites were due twice, and a switch that forgot one of them would delete a note whose author hadn't answered, with no copy. Generic words for the code stand in `edge/words`. What is left for landing 2 is the sentence of section 7.
- **The thing named in `own` is the id as it stands in the act's own arguments**, since `say_it_bears` carries those: `note`, `lead`, `question`, `run`, and for a request `item` (`feed-10:...`), not the request's id. For the assistant's other runs of one request, and what was given back, it is the run that the member named.
- **A standing question over no project goes on its day whatever the judge says**, `unknown` too (design, section 4), so the judge isn't heeded there where the holds can't be read. An asking on a schedule looks to the judge like one of `clear_standing`.
- A request counts as its asker's alone where its kind stays with them (`sharedWith` answers `null` and `mayBeAsked` says yes of the asker), since `null` also stands where a thing behind it can't be read.
- An imported document's own files go whole; the container it came in, and files being brought in, count as parts, so that a box takes no other document's copy with it. Of a member's removal here the thing is the document's fingerprint, where it was filed the document's id.
- Files that a locked copy names are found by walking the files due (`filesToClear`, `nextToDrop`) at each firing while any copy stands. No wake of their own; once released they wake at once.
- `slice/understanding`'s `LEFT` and `forgetProposedWords` don't follow a document that is named there, and lock by the whole store or their project.
- Comments that say "waits under a hold, a day later" in `passages`, `import-keeping`, `understanding` and `assistant` are true until the switch; mend them then or with the next change.

## For landing 2, which goes in only whole
- The judge answers five words (`LockJudged`). A purge still asks `registerHoldCheck`'s check, and `releaseLocked` asks it of the whole store: both need "any hold stands".
- `destroyLocked` refuses nothing wider by itself: the op must refuse the id of a project, an action, a case or a question.
- The question of the shell must stand as the judge is registered.
- `intake/inbox` and `intake/sources`: `deletes.md`, section 1 (three of them are new).
- `shown.ts` of `slice/assistant` (`isHeld`) then hears "none" wherever a run's words would be locked, and tells the day they go: as it should, since nobody is to learn of the hold.
- Nothing was built for taking copies out (qdgzh260m), and nothing shuts either answer out.

## Points that a reader should judge
- Where the judge says `covered` or `unknown`, plain statements of that commit aren't copied: the package was told of a hold and holds back, as today.
- Rows blanked by a plain statement in a commit of two grounds stay locked, since nobody can tell whose ground they went by.
- Every table with `derivedFrom`, and each full-text one (all three are in `slice/find`, all derived), is left out of the copies.
