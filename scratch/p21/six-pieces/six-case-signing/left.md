# six-case-signing: what part 2 must know (part 1 done, pushed on claude/six-case-signing)

Built from origin/claude/w13-case-checks at 31bb5fec9 with origin/main at PR 848 merged in (conflicts in plane own.ts, words unmet-types.ts and tsconfig.json: both sides kept). `edge/words` and `app/plane` don't type-check on that base (docket not whole there: `docketDoor`, `FileWithheld`, twice `moved`/`refusal.fact.act`): not ours, gone once w10-docket-family is merged. Look again after your merge.

## Built (packages/slice/case-signing/src)
- `tables.ts` storage of EVERY part. Yours: `reference` (rows written at signing, deleted at a stop; you write `linked_at`), `asking`, `judgment` + `covered`, `kept` (by project and name: feed position; nothing uses it yet). `state.ts`: head = which function answers which fact, and state tables of all parts; `FILE_MOVES` = the one table of files.
- `door.ts` doorFor (owner), positionIn, isSession. `signings.ts` rows, standsOf, publicSince, marks, record, stop, metBy, owe/settled (`owing` row = something left to do), shown, reasonTold, endAskings. `statements.ts`. `faults.ts` (every refusal beneath -> code, facts, stop or try later). `files.ts`, `carrying.ts`. `road.ts` (heldBack = chainOf; checks; `publish` = only publishEdition). `following.ts`, `consumer.ts` (case-publishing), `acts.ts`, `readings.ts` (rebuild; marks judgments `lapsed`), `start.ts`.
- `thinking.ts`: `publishedOf` (editions out, opens, withheld) and `movedSince` (ThinkingJudgedSince). Put the one function `judged(thing, against)` there, for registerOpened, judgeThinking, thinkingJudged. movedSince reads only last judgments with `tells`=1 by their `at` (take `at` inside the transaction).
- bound in contract.ts: package, readings, rebuild, startCaseSigning, whatToSign, signCase, goOnPublishing, PUBLISHING_TRIED_HOURS, registerOpenRequests (slot done). Still `declare`: signings, CASE_SIGNING_PAGE_MAX, askToSign, THINKING_AT_ONCE, judgeThinking, thinkingJudged, CASE_SIGNING_ITEMS.

## Left for part 2
1. The five ops above; `held-references` consumer; `registerOpened` in start.ts (start takes `stances`, unused till now; also `items`, `record`, `contribute`, `whole`, `reading` used only by heldBack); producer of the two items.
2. `signings`: use `shown`; position by `place` (per project, so it tells nothing). An asking ends: `endAskings` is called at record and when published; set aside is yours (derive or end).
3. Tests: heldBack + linking (a finding divided, over real questions; heldBack is NOT tested yet); judged thing after preparing -> `thinking_judged_since` (only the "another edition withholds" half is tested); T6 with two editions; who is told; walk of the tables. Export of `reference`/`judgment` in a copy.
4. Then app/plane, edge/words, slice/restore's list, as the task says. Facts used in refusals: `state`(owner case-preparation), `check`(case-judging), `want`(case-checks), `why`(publication, public-docket or credentials), `finding`, `file`, `account`, `version`, `part`, `case`, `entry`. New words needed: `check`, `want`, `account`, `case`, `entry` where edge/words lacks them.
5. `canon package-keys --check` was fine. Biome and tsc clean. test/signing.test.ts: 12 cases, all pass (about 1 min).

## The stand-in (remove when the real code is merged)
`test/stand-in.ts`, `test/bundling.ts`, `test/workers/stand-in/{case-preparation,projects}.ts`: bundles those two packages' contracts away. When claude/w13-case-preparation and claude/w12-projects have code: delete the four, `signing.test.ts` calls `workersSuite`, `world.ts` starts evidence, checks and preparation for real (packages/slice/case-checks/test/workers/world.ts shows how, over world-drafts and world-stances), and `support.ts`'s `prepared()` prepares by `checkCase`/`prepareCase`. Cases that set `its.state/fails/files/withheld` by hand then need real acts or a faulty bucket (wrap `env.FILES`).
- `tools/world-stances` `stancesOf` fills `registerOpened` itself: this package's start will be refused `slot_filled`. It needs a world that leaves that slot (like `DOORS` in world-drafts); a small change in the tool.
- `tools/world` gives no `keyRoster`; world.ts provides it.
- package.json devDependencies and test/workers/tsconfig.json already list what those worlds need.

## Contract changes (users: none)
`CASE_SIGNING_PACKAGE` comment: why a signing was stopped is exported for administrators only.

## Notices taken (close with the PR)
nczn60sdx nfkf51p9g n83t174zr ndjefycm8 nnkqn7m54 n9wn4akjs ntnnz63wk n3ktxn40b

## Decisions, with tradeoffs: docs/engineering/slices/port/owed/six-case-signing.md ("Decided")
10 minutes a call and a 15-minute claim; a refusal after a wait gives way to another press's signing; the last day of an unnamed source by `hour_told`'s days; a lost file is carried by the next call; part size 8 MiB; the consumer's phase is 8, tries again after 1 minute doubling to 1 hour, 20 signings and 200 dropped files a firing.

## Questions for Bob: none. qrk9qxynb is answered as recommended (761 (h)) and built so. Canon fold of 6b2qe8 is in.
Lands after claude/w13-case-preparation: "WAITS TO LAND".
