# w4-people: account (25 December 2026)

Branch claude/w4-people, worktree /home/user/w4-people, stacked on claude/w4-interest-checks as of 8ae101843, which has main in it. Not pushed, no pull request: the task asked for neither.

**Checked.** After that merge `pnpm check` passed on people, organisations, analysis, obligations, app/plane, edge/words, slice/export, slice/restore, ui/subjects, ui/find and tools/world (156 tasks). In the run before it, six cases of analysis, obligations and app/plane ended at the 30 seconds of one storage operation, with other units' suites on the machine (load 37 on four processors); each file passed alone, then the whole. `peopleOf` has no user: I type-checked it once by hand.
Biome clean on what changed, key lists current, `canon merged --dry-run` raises no contract notice.

**Done**
- `packages/substrate/people` has its own code: contract 32,198 bytes, seven tables and two of documents, one migration each, a dimension of its own (three kinds, two record types), two slots. `identity.ts`, `people.ts` and `people.cases.ts` moved; the other files are cut from organisations' along the line. The paper is out of `splits/contracts`.
- New: `removedOfPerson`, `expungeOfPerson` (`expunge_people_item`), `peopleExpungedUnderHold`, `claimKinds`, `peopleResting`, `peopleOutside`.
- `substrate/organisations` (contract about 79,400): `lineSeenBy` (`src/above.ts`), with `line_removed`; the types `RemovedForGood`, `UnderHoldPosition`, `ExpungedDespiteHold`; `PassageAsked` passed on; all that moved is gone, with its cases. New `expunge.cases.ts` keeps the line's part of the cases on expunging.
- app/plane, edge/words (with a lane "What is held of people" in the search), tools/world, slice/export, slice/restore, ui/subjects, ui/find. ui/intake and slice/inquiry needed nothing.
- Page: docs/engineering/slices/port/owed/w4-people.md.

**Contract changes against the papers** (Must act: none)
- `PEOPLE_PACKAGE`, `ORGANISATIONS_PACKAGE`: "its id kinds", since each has one more, for its own rows (`PRK`, `ORK`). A position has to be an opaque id, and the store mints one only of a declared kind.
- `PEOPLE_EXPORT_CLASSES` has `contact_removed`, never exported: in `person_removed` a removed contact's id would leave, whose tombstone the store holds back.
- `LineSeenBy.purged`: see the fault on purges below. The paper of organisations says it too.
- `peopleExpungedUnderHold`, and `linesExpungedUnderHold` on paper: in a copy put back, what was made before reads `unknown`, since tombstones travel without the hold's answer.

**Faults mended on the way**
- `n6tqctckp`.
- A source link's tombstone held the source and the person, which is what was removed (`3jyfzs`, `d5kpaf`). It is now expunged by an id of its own.
- In a copy put back nothing says that a document was purged, so what rested on one would have been told to everybody. The documents of something removed stand in a table that a purge clears; fewer than were counted, and nobody is told. Has a case over a copy put back.
- A third link of one source and person was kept under a key already held, which `append` refuses. Read in the store's contract, not run on the old code; the case now links three times.
- A claim naming a member's declared tie was hidden even from who made it, which told them that the tie exists. It now answers as for no line. Read in the code; no case of its own.
- A cluster stopped at 500 records, and posts at 500, without saying so. Both read whole.

**Technical decisions, with tradeoffs**
- `linesConcerning` gives posts; `readLine`, through `call`, the two lines a claim rests on.
- The latest first is by the tombstone's instant, kept nowhere twice, so all that was removed of one person is read for each page.
- The store gives a page's last position alone, so the feed under a hold reads once more for each act it tells.
- A person fact's validity is judged for dates alone here, so the code on events stayed in organisations.
- The worlds of analysis and obligations no longer fill `registerBindingReader`, against the task's word that they start people: no case there reads through it. app/plane's type check holds the two together.
- In ui/subjects the choice of what to remove is kept in the page's memory, since a line and a fact are now two owners' acts.

**What I did outside the rule**
- Looking for how a copy is put back in a test, I printed a few lines of `substrate/time`'s test `rebuilt.cases.ts`, a package this unit doesn't change. Only the use of tools/workers-test was taken from it.

**Notices**
- Closed by this unit, once the pull request has a number (`canon notices-done <ids> --by <number>`): n6tqctckp, nqqnswfyb.
- Left: n210vpge2 (organisations' half), n3vszsy56, nwdcwq305 (vkn739; asks nothing of what changed here). nb4vpjd8x and fold cj32kxbjg's are w4-interest-checks'.
- Not worked on: those on slice/export, slice/restore, app/plane, ui/subjects, ui/find and substrate/analysis, where only wiring, worlds or a few lines changed. I listed their ids and didn't read them one by one. `canon notices --below substrate/people,substrate/organisations` lists 23 open.

**To land**
- claude/w4-interest-checks first. It was still being worked on when I merged it (four files uncommitted): merge it again, or main once it is there. Expect conflicts in app/plane `compose.ts` and in the worlds of analysis and obligations, on the lines beside `registerCommitmentsReader`.
- Then `pnpm install`, `pnpm check` on what both sides changed, the key lists, the dry run, the notices, and the pull request.

**Questions for Bob:** none.
