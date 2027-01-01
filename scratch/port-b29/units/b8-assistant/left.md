# NOW (27 December 2026, 15:50 UTC, Port B #9, the last): this governs over what stands below
**Job J6 is done**, with 1108: `readNormAnswers` is a tool, `askForMissing` may be offered (n6rbhx4wc), and a comparison is found again as 3b-3 has it. This branch stays only as the place the plan parts are taken from (../b8-aide/plan-parts.md; notice nst23x94x).

---
# NOW (27 December 2026, 14:55 UTC, Port B #9): this governs; all below is history
**Paused.** claude/sm-b8-assistant at 7feb300b0 (join.md): the first assistant with its tools for plans, over slice/plan-replies. **The assistant that lands is claude/sm-b9-aide, without them.** This branch is never landed: it is kept as the place from which whoever lands slice/plan-replies takes the plan parts, by the list ../b8-aide/plan-parts.md (`git show 7feb300b0:<file>`), into claude/sm-b8-replies once the assistant is on main. The tool then needs `parts` and `ofProject` as every tool of sm-b9-aide has them. claude/six-assistant is older still.
**Job J6** (paper.md, section 8), in app/plane alone, not begun: `readNormAnswers` and `askForMissing` among the assistant's tools, and what 3b-3 changed in a comparison. It waits for the assistant and 3b-3 (pull request 1104) on main. No real AI call, in no test.

---
# NOW (27 Dec 2026, 03:50 UTC, for Port #25): read this first; what stands below is older
**Branch** claude/six-assistant at 0bf4cf1e7, pushed, no pull request. It holds claude/six-plan-replies 8e462ccce (so plans, counsel-packets, filings, 935 as of 40016e4f8) and origin/main at c894f4be1 (991).
**Passed on it:** type-check; `pnpm check` of slice/assistant, slice/ai-use, app/plane, edge/words (191 tasks, `.turbo/check-1798342972063.log`) and slice/restore; e2e/journeys' type-check; Biome; package-keys.
**3352952ea is read now, by another than its writer: sound.** The hold is judged again with nothing waited for before its room is prolonged, so none that was ended or lapsed comes back; a step begun anew with less to send is chosen for with `reads` 0. Mended only: one comment of slice/ai-use's contract (`Chosen`) set in lines again, no word changed.
**fl24-g was done before** (pictures, `explorers`). **fl25-a is done here.**
## Conflicts, and how they were settled: for whoever reads them
- app/plane src/program.ts, contract.ts, test/workers/program.cases.ts: main's `formsOf` stands, this branch's `formsGo` and its test go; all three files are byte for byte claude/ui-action's at 50b676804.
- src/compose.ts: the feeds hold both sides; `DRAFTED` of ./drafted.ts is `WIZARD_DRAFTED`, as in claude/ui-action. CLAUDE.md: rows of both. edge/words acts.ts, items.ts, outside/refusals.ts, test/say.test.ts, and the lock file: both.
## My own additions, read by nobody else
- src/tools.ts: `openSuggestedVersions` is asked by the proposal's `question`; `openStepProposals` by the step's one question, `null` for several or none (`questionOfStep`; asserted in tools.test.ts).
- counsel-packets, as the owed pages asked: `proposeTheory` a tool (`propose_for_filing`, found by `openTheories`), `THEORIES_WORK` taken as `check`, `brief` of `assemblePacket` a field for drafts; and, not asked by a page, `askForTheories` among `OFFERED`, beside `askForFilings`. 144 tools, 127 at most in one part. `readPacket` and `packets` are no tools.
- the owed pages six-assistant.md and six-counsel-packets.md, and pr.md, say so; `n7wwzdh0k` and `KEYHOLDER_ADDRESS` are taken out of them, since main met that.
## Left for the landing
1. Once 935, filings, counsel-packets, plans and plan-replies are on main: merge origin/main, look at app/plane again, `pnpm check` only what that changed; package-keys.
2. pr.md, both lists of notices: many landed past were closed since (n8rfyvhqh, naym66txk, nbh710tqp, nvz918v73, nsrcm8z9f, nm9665gwp, nrqgnx3d7, nnp66pceb, nteejx6fw, nawfrsjzb and more), and some sixty new ones stand `--below`, read by nobody (nzjcd9bs3 and ntw0mneq2 on app/plane, of item 976). n1vd9gvfh and ns4q2n2nb are met and open, to close as it lands.
3. The coordinator still says whether n5wy82mdp (item 959, on this package) is landed past.
4. If claude/ui-action lands first, its app/plane is this one's older state: take this branch's assisting.ts and tools.ts.
---
# six-assistant: ready to land, 27 December 2026
Branch claude/six-assistant, pushed, head: `git log -1` (see "Added" below), over origin/main 3d75da316 and origin/claude/six-plan-replies f84bc35e4. Everything but the pull request is ready. No pull request is open.

**It waits for** claude/six-plan-replies on main (with six-plans and six-filings before it), which none had opened a pull request for on 27 December, 00:35 UTC. The open pull requests that share files with this unit's own (965, 956, 935) share only app/plane/src/compose.ts, edge/words, pnpm-lock.yaml or lists in edge/words/test. 965 also shares edge/words/src/words: look again by the rule (same files, ci not failed, no conflict).

**Done by the lander so far:** the mends of df7efb3b7 were read; one more was made (src/sending.ts, `not_known` where a reading found may be another run's; desk tests pass). Key lists right, `merged --dry-run` raises nothing. The description is written: `pr.md` here.

**What is left, once it is on main**
1. fetch, merge origin/main (it merged clean with f3c23921f on 27 December); `pnpm install` if the lock conflicts.
2. see whether slice/filings, slice/plans or slice/plan-replies changed an item used in app/plane/src/{tools,assisting}.ts; `pnpm check` only the packages both sides changed (app/plane, edge/words). slice/filings/test/workers/cited.ts:38 (`againstOffice`) must be mended by then, by claude/six-filings.
3. `canon package-keys --check --since origin/main`; `canon notices --below slice/assistant,slice/run-kinds,app/plane,edge/words,slice/restore`; correct the two lists in pr.md, as its comment says.
4. open the pull request with pr.md by `gh api`, title "slice/assistant has its code: a run asked for, driven, bounded, answered and forgotten"; unsubscribe from its notices. Neither merge nor auto-merge.

**Else to know**
- slice/counsel-packets, if it landed first: `assemblePacket`'s words as a field in DRAFTED, and `proposeTheory` with THEORIES_WORK in src/tools.ts and src/assisting.ts (use `propose_for_filing`, part `check`).
- open notices raised by this unit, which wait for others: nd0ak99zc (found/ai-gate), nn08ft8cd (slice/ai-accounts), n58czv8kk (substrate/analysis).
- not shown by any test: a whole run through the main program with the real tools and a stand-in AI. A run needs an AI of a signed list with a connected account, which no case of the program has. The first such case also shows an item of a surfaced question named by `instanceNamer` (w8-question-family.md).
- the blind check was made and its findings mended (df7efb3b7); open notice raised by that: n90cjhnrm (intake/interpretation), which waits for others.

Tools here: `c.sh` (canon), `i.sh <package> <item>...`, `t.sh <test>` (slice/assistant), `count.mjs` (tools per part), `ops.mjs` (every op that admits the assistant).

**Added on 27 December, after the above: a limit in money binds inside a step.** `fits` is new in the contract of slice/ai-use (src/calls.ts, src/money.ts `mostAt`), and slice/assistant asks it before every call (src/desk.ts `leave`, src/once.ts `asks`; the pages of one transcription now share their room). Both packages' tests passed in `pnpm check` (`.turbo/check-1798333008023.log`); its one failure is slice/filings/test/workers/cited.ts:38, known above. The pull request now changes slice/ai-use too: `canon notices --below slice/ai-use` names nw7g5vgd9 (aiAttention), which is in pr.md already. Notes in the owed page and pr.md are brought in line.

**A second flaw, found by the first tests (tools/ai-first-tests, branch claude/ai-first-tests), mended here:** `tells` (slice/assistant/src/calls.ts) handed slice/ai-use the call with two fields more than its contract has; that refuses one so given, and the refusal was not read. So no call would ever have counted to an account, and no limit of an account would have bound over several steps. The stand-in of the package's tests took anything, so none showed it. Now the contract's fields alone go, and a refusal is a fault. slice/assistant's tests passed again (`.turbo/check-1798333627035.log`).

**Both points that the first tests left open were decided and are built** (27 December, 02:00 UTC): too little left of a limit is the limit reached and the next account serves; a call refused by its provider's status takes nothing but the call. With them origin/main a4ce25093 is merged in and 977 acted on (pictures, `explorersOf`). The real desk ran against the real accounts and found more, all mended with a test: the run's own gate refused what an account is chosen by (no run could have asked an AI); trouble behind the first statement; a call's telling that failed once lost its trouble; a call nobody told of was told to no account; a step's room was given back while its call was out. `pnpm check` of slice/assistant, slice/ai-use, fleet/agent, app/plane, edge/words passed but for slice/filings/test/workers/cited.ts:38 (`.turbo/check-1798334721803.log`, fleet/agent again in `check-1798334928167.log`). Step 1 of "What is left" stands for what comes on main after that.

**What came after 9c3deea71 was read whole on 27 December, about 03:00 UTC,** by one who didn't write it; origin/main 06328b59c is merged in (b285d347e came after). The gate lets nothing else through. Mended: a step's hold lapsed half an hour after the choice though a call was under way (`slice/ai-use` `credential`); a step begun again with less to send kept what it sent before; the table of refusals now says that a run ends at an owner's limit. `pnpm check` of slice/ai-use passed (`.turbo/check-1798335458661.log`); slice/assistant's own tests and types passed in `check-1798335348020.log`, whose other failure is slice/filings/test/workers/cited.ts:38, known.

**The three notices of item 959:** n1yk3gms9 and nphkvc1fr are met with no change of code, and stand under "Closes" in pr.md. n5wy82mdp needs slice/norm-comparisons, slice/run-kinds, edge/words and app/plane: unit 12 of `owed/held-to.md`, which by that page comes after slice/assistant is on main. It asks for code and is on this package, so by item 440 it stands in the way: the coordinating session says whether it is landed past (as pr.md has it for now) or raised anew on slice/run-kinds. No notice was closed or raised.
