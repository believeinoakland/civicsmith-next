# claude/w14-litigation-holds: after writer 2 of 2

Branch holds origin/main (c57209ccf), claude/w14-action-keeping (2779d651d), claude/w14-action (d3c742e5e, "untested"), claude/w10-docket-family (cdda90c57). In the merge of the first two, app/plane keeps `publishedLane(signing)`, `team_acts` and `requestsSent`.

## Done
- packages/slice/litigation-holds: every item bound. Tests: reach, holds, pressure, removed, shapes. CLAUDE.md "How it is built" says which place answers each fact.
- packages/edge/words: all of slice/litigation-holds. The tests of edge/words fail on slice/action's words alone (its acts, items, codes, shared refusals), which claude/w14-action's own writer brings.
- packages/app/plane/src/holds.ts: `casesOf` (CaseReader) and `holdFeeds` (every feed that has code). Type-checks. Nothing calls it yet.

## Left, for whoever goes on
1. **app/plane's start**, waiting for claude/w14-action (`startActions` in compose.ts: `Actions` is what `startLitigationHolds` takes) and claude/w13-case-preparation (`startCasePreparation` in compose.ts, `preparedCaseSeen` with code). After both, and after `drafts`, `reviewCopies`, `guides`:
   ```ts
   const litigation = kept(
     startLitigationHolds({
       ...holds(LITIGATION_HOLDS_PACKAGE),
       ...common,
       record: recordOf(LITIGATION_HOLDS_PACKAGE),
       items: itemsOf(LITIGATION_HOLDS_PACKAGE, LITIGATION_HOLDS_ITEMS),
       opener: kept(bindQuestionOpener(citing, LITIGATION_HOLDS_PACKAGE.name)),
       actions, docket, caseDrafts: drafts, preparing, stances,
       cases: casesOf(publication, preparing),
     }),
   );
   ```
   Then, before anything reads (a slot filled after the first read is `source_taken`): `for (const [name, feed] of Object.entries(holdFeeds({...}))) kept(registerRemovedUnderHold(litigation, name, feed))`, and `"slice/litigation-holds"` with `holdsExpungedUnderHold(litigation)`; `kept(registerHoldCheck(store, holdCheck(litigation)))` (nothing is registered today, so nothing is taken away); `[LITIGATION_HOLDS_PACKAGE.name]: holdsResting(litigation)` in `resting`. `src/own.ts`: PACKAGES, READINGS, RESTING, and `litigationHoldsRebuild` in `rebuildsOf`, after the docket and the actions. Look at what `holds()` and `common` give for `contribute, owners, custody, activeMember, demandKinds, jurisdiction, whole, clock, randomness`. `actionOfFiling` stays unfilled.
   Feeds still to add to `holdFeeds` as each package is started there: slice/case-evidence `evidenceExpungedUnderHold`, slice/case-checks `checksExpungedUnderHold`, slice/case-preparation `preparationsExpungedUnderHold`, slice/projects `projectWorkExpungedUnderHold`, slice/project-journal `journalExpungedUnderHold`, slice/action-dates `datesExpungedUnderHold`.
2. **src/awaited.ts** of the package: once claude/w13-case-preparation is merged in, import `registerPreparationHolds` and `preparationHoldReleased` from it, delete the file, take its line out of CLAUDE.md, and in test/workers/world.ts start the real package (or tools/world-drafts' starter, if one is there) in place of the stand-in under `preparing`. Cases that rest on the stand-in: test/holds, "what was kept of a draft for a hold goes with its release".
3. `pnpm check packages/slice/litigation-holds packages/app/plane packages/edge/words`, two at a time. The first was run (below); app/plane was only type-checked.
4. Flaws raised, open: nqry8tjqm (intake/capture; to be mended before this lands, or no document can be removed as confidential while any hold stands; the tests' world stands in for its focus reader), nh3fz228s, nmk948zbq, nt33ek19d (slice/action-keeping `ActionDeed`: the note of a first mark; when mended, `ofReply` in src/pressure.ts reads it and test/pressure asserts it).
5. Notices met, to be closed by the pull request: nzpr2d8jd, ndrs78cyg, nmqkbtvdv, nneeqyyyj, nrc1mh7ag; n0kawkytq once app/plane registers the feeds; of n90awym4h this package's share.
6. `8tgk19` is retired with the landing (docs/engineering/slices/port/owed/w14-litigation-holds.md, "For the canon").
7. It lands after claude/w14-action.

State of the checks (07:33 UTC): `pnpm check packages/slice/litigation-holds`: this package's type-check and all its tests pass. The command itself ends red on one thing beneath, `slice/reevaluation`'s type-check: its test world calls `startDocket` with its old start. claude/w11-reevaluation has mended it (d0feaec76); it is gone once that is merged in. One run of test/pressure failed with "storage operation exceeded timeout" while the machine's load stood at 30; it passed at the next.
