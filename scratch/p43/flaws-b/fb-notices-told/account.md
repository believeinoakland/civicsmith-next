# fb-notices-told: account

Branch claude/fb-notices-told, two commits, in /home/user/fb-notices-told. Not pushed, no pull request. It starts from main at d71b2e38c; main has moved since (edge/words `screens.ts` and `unmet-types.ts`, the lockfile), so merge it in.

**NOT READY TO MERGE AS IT STANDS.** `tool/team-copy` doesn't type-check on this branch: its tests' world (test/workers/support.ts) starts both packages and lacks the new `items`. My task named four packages and said to change no other, so I left it alone. The change is ready in /tmp/claude-0/s/952222146101/scratchpad/flaws-b/fb-notices-told/team-copy.patch: test/workers/support.ts, test/workers/tsconfig.json and one devDependency. Whoever may change that package runs `git apply`, then `pnpm install` for the lockfile. I put it in for a moment in this worktree to type-check it (it passes) and took it out again; team-copy's tests have not been run with it.

## Done
- slice/export `EXPORT_BEGUN` (export-1): to administrators, one an export begun here. Kind of copy, when, by, reason, the bound of 200, and whether there are older ones. Offers `exportLog`.
- slice/export `LEADS_LEFT_OUT` (export-2): to the author alone. When, how many, the bound; never the reason. `being_left_out` while a lead shared now still leaves, then `left_out`.
- slice/restore `FIRST_IN_NAMED` (restore-1): to administrators, one a naming; `named`, then `entered`, as the same item.
- All three: Noticed, `setAside: false`, case `installation`. kernel/notice could state each; no notice on it was needed.
- Each item and its op are worked out by one function (`newestExports`, `newestLeftOut`, `namingsBefore`).
- A copy put back: the producers answer before, during and after. Exports and namings of an earlier copy aren't told anew. An export begun here is known by its row in the tally, now written as it begins; that table never travels. Namings are matched to the restoration completed here.
- app/plane binds and gives both holds; edge/words has the words. CLAUDE.md of both slices, and the page owed/fb-notices-told.md.
- (e) The like: no other item of the two contracts says a queue shows it or that somebody is told, but `beginExport` and `letFirstIn`, met by the same producers.

## Contract changes and their users
- `ExportStart.items`, `RestoreStart.items`: new and required -> app/plane (done here), tool/team-copy (tests; above).
- New: `ExportBegunCode`, `EXPORT_BEGUN`, `LeadsLeftOutCode`, `LEADS_LEFT_OUT`, `EXPORT_ITEMS`; `FirstInNamedCode`, `FIRST_IN_NAMED`, `RESTORE_ITEMS`.
- Comments alone: `startExport`, `exportNotices`, `leftOutNotices`, `startRestore`, `letFirstIn`, `letInNotices`. The ops answer what they did.
- `canon merged --dry-run`: two notices, both to tool/team-copy. If the patch goes into this pull request, take the two "Must act" lines and the first "Owed" line out of the page.

## Tests
Three new cases, one for each item. The restore case also asks before and during a restoration, and that the old export isn't told again. `taking.cases.ts` found ops by `description`, which item kinds have too: it now passes over the kinds, and still counts ten ops.
`pnpm check` of the four packages: all of slice/restore, app/plane and edge/words passed; slice/export failed that one case, was mended and passed alone after. (The first commit was made before that failure was read; the second mends it.) Biome is clean. Package key lists are up to date.

## Notices
Met, to close by the pull request's number: ns9wy9tqn, nbh0zp46d, n4spg3m3e.
Item 556's entries, open on both packages, read and asking nothing of this unit's code since no complete copy is built: export n3f7kadte, nabnj6w2t, nap4j8g1v, ng9whkjat, njswq6e80, nmdz5sztv (the kind is in the item), ntq0d6rf9, nxv0wrp77; restore n049b2t3n, neqnpx95g, nrm72yf4t, n6c5b8h02. Whether they are closed here or kept for the complete copy's job is for whoever lands this.

## Technical decisions
- `items` is required, not optional: a start that forgets it doesn't compile, where an optional one would leave everybody untold again. Cost: the change in team-copy's tests.
- The kind of copy is said by a code for each `TeamCopyKind`, so that a translation can say it. Cost: one sentence for a complete copy, which nothing raises yet.
- A hold wrongly bound throws at startup, as a wrong file store does, and isn't a new refusal. Cost: the composition root sees a defect, not a code.
- The bound stands in each item's detail, there being no item for the whole list. Cost: the sentence repeats.
- An export begun before this release from which nothing was taken has no tally, so it isn't told of. No installation has one: nothing is installed yet.

## Questions for Bob
None.
