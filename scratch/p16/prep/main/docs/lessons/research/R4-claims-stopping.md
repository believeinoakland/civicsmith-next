# R4: Claiming more than was checked (7) and Stopping, finishing and loops (11)

17 December 2026. Worker R4, per `BRIEF.md`. Superpowers at commit `522986d`; paths below are relative to its `skills/`. "Proven" means read in the file at the cited lines; "inferred" is my judgment. Skills read in full: verification-before-completion (VBC), executing-plans (EP), subagent-driven-development (SDD) with its references and prompts, finishing-a-development-branch (FDB), systematic-debugging (SD), using-git-worktrees (UGW); writing-plans, brainstorming and using-superpowers read where they bear on stops.

## Where Superpowers stops to wait for the human (proven)

| Stop | Where | Fires in a harvest run? |
|---|---|---|
| Approve the design | brainstorming 35, 44, 96-98 | Every new piece of work that enters through brainstorming |
| Approve the plan and choose inline or subagents | writing-plans 183-194 | Every plan |
| Consent to create a worktree, unless a preference is declared | UGW 45-49 | Every plan, unless declared |
| Worktree base diverged | UGW 75 | Rare |
| Baseline tests fail: "ask whether to proceed" | UGW 152, 190 | Whenever main is red |
| Base branch not known: ask | FDB 87-90, 285 | Unless named in the plan |
| Integration menu: "Wait for their answer; the integration decision is theirs" | FDB 94-121, 273 | **Every plan** |
| Uncommitted files at cleanup; no answer means keep and end the turn with the question | FDB 14-27, 227-249 | Sometimes |
| Full suite fails before the menu: "report the failures and stop" | FDB 33-39, 141-143 | Whenever anything is red |
| Three fixes failed: "Discuss with your human partner before attempting more fixes" | SD 191-210, 255 | Any stubborn failure in an inline session |
| "When you don't know ... Ask for help" | SD 162-166 | Open-ended |
| The four stops: irreversible, security-sensitive, outside side effect (merge, push to a shared branch, publish), plan so broken every path is a guess | EP 43-47; SDD 27-31; final-review.md 37-38 | Merge and push to main count as the third |
| Self-review instead of a fresh reviewer: "your human partner decides whether that is enough" | EP 277-282 | Only without a subagent tool |

Implementer escalations (implementer-prompt 32, 46, 79-92: ask questions, BLOCKED, NEEDS_CONTEXT) go to the controller, not to Bob; the controller rules (SDD 19-25; handling-reports.md 9-15).

## Completion claims and the evidence Superpowers requires (proven)

- Any success claim: the command run "in this message", full output read, exit code checked (VBC 17-36); "should", "probably", "Done!" are red flags (VBC 50-59); applies to paraphrases and "ANY positive statement about work state" (VBC 106-120).
- Agent finished: the VCS diff, not the agent's report (VBC 47, 100-104). Requirements met: a line-by-line checklist against the plan, not "tests pass" (VBC 48, 94-98).
- Task complete: every named test ran and was read, every `Expected:` line compared, every deviation ledgered as a ruling; `task-done` records command, exit status, last line and log, and records nothing on failure (EP 224-249). Implementer report carries RED and GREEN output (implementer-prompt 133-140).
- Review: the reviewer may not re-run the implementer's suite (task-reviewer-prompt 73-82; SDD 288-289).
- Finish: full suite on the tree to be integrated (FDB 31, 272) and again on the merged result (FDB 137-138); baseline suite at worktree creation (UGW 143-152).

## The weaknesses

| # | Superpowers' effect, with evidence | Impact | Mitigation, cheapest first, and its cost |
|---|---|---|---|
| C1 Claiming it works without checking | **Counters**, strongly, for code: VBC 17-36, 50-59. **Leaves alone** claims about documents, the canon and attribution, which is where this repository's recent misses were (HANDOFF lessons 4-6). Inferred. | High: every package claim and every word to Bob rests on it. | Code: none needed. Non-code: one `CLAUDE.md` line, "say what is proven, by what, and what is not", generalising HANDOFF lesson 6. Cost: one line. |
| C2 Reporting done when it isn't | **Counters** per task: EP 224-249 (script writes the pass), VBC 47-48, SDD 312-324. Gap (inferred): "done" for a port means every old test is accounted for, and a plan that omits tests passes its own contract. | High: 178 modules, each "done" once. | Porting skill: a module is done when a test manifest maps each old test file to ported, dropped-with-reason or replaced, checked by a script. Cost: the script, once; replaces any after-the-fact audit. |
| C3 Declaring safe before confirming | **Leaves alone** in substance; VBC 111 ("ANY positive statement about work state") covers it if applied to state. SDD 191-200 reconciles live children. The Process4 incident (jobs still pushing) needs parallel sessions, which SDD forbids within a plan (SDD 240). | Low. | None needed. |
| C4 Recording inference as fact | **Leaves alone.** Rulings carry "cost if wrong" (EP 36-41) but nothing separates proven from inferred in documents. | High for the next step: contracts written against specs where 3 of 8 readings were refuted (HANDOFF lesson 4). | `CLAUDE.md` line: mark proven, inferred, unproven; every contract clause cites its spec rule. Cost: one line plus citing, which contract writing needs anyway. |
| C5 Guessing causes | **Counters**: SD 16-20, 58-62, 254, 275. Over-investigation risk: instrument every boundary before any fix (SD 70-106) can re-research a known cause (Measurement 5). Inferred. | Medium. | Porting skill: the old module is the working reference SD 124-131 asks for; a port that fails first diffs against the old code and its old test run. Cost: one sentence. Free, and it shortens SD. |
| C6 Trusting memory of its own changes | **Counters**: VBC 100-104; review packages are diffs as files (SDD 266-275); "trust the ledger and git log over your own recollection" (EP 129-133; SDD 127-129). | Low. | None needed. |
| C7 "Can't be done" without trying | **Leaves alone**; UGW 122 (work in place when the sandbox refuses) is the right instinct. | Low. | Fold into the refusals research's line, if any. None here. |
| S1 Stopping with nothing calling for it | **Counters inside a plan** (SDD 17-31; EP 31-47, 340). **Worsens at every seam**: design approval, plan approval and execution choice, worktree consent, and the integration menu, which waits by rule (FDB 117-121, 273). With one plan per module that is three or four waits a module, several hundred over the harvest, each idle until Bob returns. Proven for the stops; the count is inferred. | **High**: Bob is often away, and the harvest is long runs. | `CLAUDE.md` standing answers, which outrank skills (using-superpowers 63-65): execution is subagent-driven; worktree preference declared (UGW 49, 87 honour it); base is `main`; integration is Bob's chosen route, stated once (today: commit to `main`; the branch guard needs it "in so many words", branch-guard.md 10-13). Porting skill replaces brainstorming and plan approval for modules the harvest map already places and Bob has ruled on. Cost: about five lines and the porting skill already planned. |
| S2 Stopping everything for one block | **Mixed.** Counters within a task: BLOCKED is re-dispatched or split (handling-reports.md 9-15); the breaker parks and continues (fix-loop.md 59-76). Worsens at finish: one red test anywhere stops the menu (FDB 33-39). | Medium: a wave holds many modules. | Structure: one plan per module, so a block blocks one plan; the porting skill writes a blocked module's question to a file and takes the next module. Cost: small. |
| S3 Giving up when it can't see the state | **Leaves alone.** | Low. | None needed. |
| S4 The same correction failing again | **Counters**: SD 191-210 (three fixes, then question the architecture); fix-loop.md 21-34 (rounds 4-5 on a stronger model, cap at 5). Conflict: SD ends in "discuss with your human partner", SDD in a ruling. | Medium: long runs meet stubborn ports. | Porting skill names the route: cap, one stronger-model attempt, then a named blocker with a written question, and move on (as S2). Cost: three lines. |
| S5 Leaving work uncommitted | **Partly counters**: commit per task, ledger written with the commit (EP 196-198). **Worsens in a cloud container**: the ledger, rulings and deferred minors are git-ignored and "lost" on clean (EP 139-157; SDD 130-132), FDB option 3 keeps an unpushed local branch (FDB 172-174), and the workspace is deleted at finish (EP 324-326). Proven; container loss is inferred from the cloud setting. | High in cloud sessions. | `CLAUDE.md` line: push after every task commit; rulings and parked findings go into the commit message or PR body (FDB 165-168 already does this for PRs). Cost: one line, push time. |
| S6 Reusing a stale branch | **Counters**: branch per plan (branch-guard.md 6-10), base verified (UGW 63-75). Reusing an existing worktree without checking its age is possible (UGW 37). Inferred. | Low. | None needed; name branches by module in the porting skill. |
| S7 Obeying a printed instruction against context | **Worsens slightly** (inferred): "violating the letter is violating the spirit" (VBC 12; SD 12) and "present exactly these options" (FDB 94, 117) push literal obedience. | Low-Medium. | Covered by S1's standing answers; the precedence rule (using-superpowers 65) lets context win. Cost: none extra. |
| S8 Audit after audit | **Counters**: one final fix wave, "There is no second fix pass" (EP 301-313; final-review.md 27-40); scoped re-reviews "cannot wander" (SDD 339; fix-loop.md 44-51). | Low as a loop. Review volume is a cost question for the testing research. | None needed. |
| S9 Dismissing a recurring fault | **Counters within a plan** (no silent discards, fix-loop.md 75-76; minors reach the final review, fix-loop.md 9-13). **Leaves alone across plans**: the ledger dies at finish (EP 324-326), so a fault recurring module after module is never seen as recurring. Inferred. | Medium: the harvest is the same kind of work 178 times. | Porting skill keeps one committed harvest log, a line per module of rulings and parked findings, read before each port; capped by the documents rules. Cost: one line a module. Combine with S5. |
| S10 Skipping half of a procedure | **Counters**: scripts mechanise the steps (EP 186-249); "read fix-loop.md before every round" (SDD 307-310). Long skills read at medium effort may still be skimmed. Inferred. | Low. | None needed. |
| S11 A hard question left open in a working session | **Counters, with a risk**: "Rulings, not stalls" decides it and ledgers it (SDD 19-25). For a design question the canon answers or Bob must rule on, a session ruling is the wrong home (HANDOFF lessons 2-3). Inferred. | Medium. | Porting skill: a question that would change a contract or a spec is written down and the module parked (as S2); technical questions are ruled. Cost: one sentence. |

## A cost the claims countermeasures bring

VBC's "fresh ... in this message" (VBC 17-20) together with FDB 31 and 137-138 and UGW 143-152 runs full suites on trees that have already passed: on branch creation, before the menu, after a merge that changed nothing. That is the repeat-run pattern Bob ruled against (WEAKNESSES, Testing 1). Proven in the files; the size of the cost is inferred from 640K old test lines. Cheapest fix: one `CLAUDE.md` line, "evidence of a pass is a recorded run on the same commit (hash and log); do not re-run on an unchanged tree", which keeps VBC's guarantee and drops its repeats. The testing research should weigh it too.

## Top three for Civicsmith

1. **The waits at plan seams (S1).** Superpowers runs without stopping inside a plan and then stops, by rule, at design approval, plan approval, worktree consent and the integration menu. With Bob away and one plan per module, the harvest would idle at each. About five lines of standing answers in `CLAUDE.md` (which outrank skills) and a porting skill that skips brainstorming for mapped modules remove nearly all of them.
2. **"Done" for a port, and claims outside code (C2, C1, C4).** VBC is strong for code and silent for documents and attribution, where this repository's recent misses were. A test manifest checked by script defines done for a module; one line marks proven and inferred.
3. **What survives a cloud container (S5, S9).** Superpowers keeps its rulings and deferred findings in a git-ignored ledger that it deletes at finish. Push after each task, and keep a short committed harvest log, so rulings outlive the container and recurring faults show across modules.
