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

**For the lander:** three requirement notices came on slice/assistant on 27 December, not acted on: n1yk3gms9 (item 959), n5wy82mdp, nphkvc1fr. See whether they ask anything of the code (item 440).
