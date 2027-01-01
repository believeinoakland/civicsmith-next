# six-case-signing: what is left (both parts written, pushed on claude/six-case-signing)

Last commit: see `git log`; `pnpm check packages/slice/case-signing` on 26 December, 07:35 UTC: its own tests pass (12 and 8 cases); two type-checks beneath fail by the docket alone (slice/docket-signing, slice/import-keeping).
Merged in: origin/main at PR 853, claude/w13-case-checks 746e7b9d4 (its code whole), claude/w12-projects 44480b67e (its code whole, unchecked). claude/w10-docket-family is NOT merged in (it still gets mends, and conflicts with w13-case-checks): so `app/plane` and `edge/words` don't type-check on this branch, by the docket alone; none of the errors is ours.

## WAITS for the code of claude/w13-case-preparation (contract only on 26 December, 07:35 UTC), and for claude/w10-docket-family and claude/w13-case-checks joined to app/plane
Nothing that loads this contract at run time works before slice/case-preparation has code (`heldStateOf` has none): neither app/plane nor test/bound.test.ts of edge/words, so `ci` can't pass either. Then, in this order:

1. Merge main and the three branches.
2. The stand-ins go: delete `test/stand-in.ts`, `test/bundling.ts`, `test/workers/stand-in/`; `signing.test.ts` and `beside.test.ts` call `workersSuite` from `@civicsmith/workers-test`; `world.ts` starts evidence, checks and preparation for real (packages/slice/case-checks/test/workers/world.ts shows how, over world-drafts and world-stances) and slice/projects (its own test/workers/world.ts); `support.ts`'s `prepared()` prepares by `checkCase` and `prepareCase`. Cases that set `its.state`, `fails`, `failsLast`, `files`, `withheld`, `unseen` or `settles` by hand need real acts, or a bucket that fails (wrap `env.FILES`). All cases of `signing.cases.ts` (12) and all but the last-but-one (the table of files) of `beside.cases.ts` (8) take it. `tools/world` gives no `keyRoster`; world.ts provides it. `leaveOpened(w)` of tools/world-stances leaves this package its slot.
3. app/plane, src/compose.ts, after `startCasePreparation` (`preparing`):
   ```ts
   const signingCases = kept(
     startCaseSigning({
       ...holds(CASE_SIGNING_PACKAGE),
       ...common,
       record: recordOf(CASE_SIGNING_PACKAGE),
       items: itemsOf(CASE_SIGNING_PACKAGE, CASE_SIGNING_ITEMS),
       preparing, publication, stances, reading, everyProject,
       caseDrafts: drafts,
       projects: pursued,
     }),
   );
   ```
   (`common` must give position, contribute, clock, randomness and `whole`; the record's hold is in the projects' scope.) If slice/action-dates stands: `kept(registerOpenRequests(signingCases, (ctx, findings) => openRequestsFor(<its handle>, ctx, findings)))`; else its unit fills it. No `awayCredentials`. `registerOpened` is filled by the start itself: nobody else may.
   src/own.ts: `CASE_SIGNING_PACKAGE`, `CASE_SIGNING_READINGS`, `caseSigningRebuild(made.signingCases)`. `publishEdition` and the rest of the published record's writing go to nobody else.
4. src/items.ts offers `prepareCase` on `{ kind: "case_draft" }` and `signCase` on `{ kind: "prepared_case" }`. If `prepareCase` declares another `target`, use that kind there, or kernel/notice withholds the items.
5. edge/words: the words are written and type-check. Run `pnpm check packages/edge/words` once: `bound.test.ts` was never run with this package, and may name types still to be listed in `test/read.ts` or `test/unmet-types.ts`. case-checks' and case-preparation's codes (facts `check`, `want`, `state`; `VoidCause` and `failed` in `SigningStands`) take the words of their own units. If case-preparation's unit has written `preparation_unknown`, `prepared_by_another`, `case_not_ready`, `case_too_large` and the like too, keep one of each.
6. slice/restore's test has no list that names this package: nothing to do.
7. `pnpm check` of slice/case-signing, app/plane, edge/words; `canon merged --dry-run`; tools/world-stances changed, so its users' tests run in `ci`.

Notices to close with the pull request: nczn60sdx nfkf51p9g n83t174zr ndjefycm8 nnkqn7m54 n9wn4akjs ntnnz63wk n3ktxn40b
Lands after claude/w13-case-preparation: "WAITS TO LAND". Questions for Bob: none.
