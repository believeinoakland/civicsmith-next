# The join of plans, plan-replies and the assistant (27 December 2026)
By merges alone, over main 4f28fe84f. All three pushed; no pull request opened.

| Branch | Head | Parents |
|---|---|---|
| claude/sm-b8-plans | 986167730 | 4b7724ce6, main 4f28fe84f |
| claude/sm-b8-replies | 347977f77 | 0f4651b54, 986167730 |
| claude/sm-b8-assistant | 7feb300b0 | 0bf4cf1e7, 347977f77 |

Main moved to 93246043d meanwhile and is not merged in; `git merge-tree` of 7feb300b0 with it: no conflict. Compare with 4f28fe84f, not with today's main.

## What was taken
- Main into plans, plans into replies: no conflict. slice/counsel-packets is main's, byte for byte, on all three.
- Replies into the assistant: two conflicts, both in tests of edge/words.
  - test/read.ts: main's `words_accuse`, and `words_malformed: ["slice/assistant"]` (this unit's; main's list was empty).
  - test/say.test.ts: `find_offered` of this unit; the second `wizard_broken` dropped, since main has it further up.
- HANDOFF.md, ARCH-HANDOFF.md, the rulings: main's. Lock file by `pnpm install`.

## Adapted
- One: app/plane src/assisting.ts takes `writeTemplate` from slice/filing-templates (cut from slice/filings). Its fields `words` and `notes` stand there as before.

## What still differs from main (4f28fe84f) outside the three, and why
None of the ten open packages of the main chain differs, substrate/organisations included.
- From plans: substrate/obligations (`changeSeen`, `changeLimits`), ui/find (a plan can be marked), tools/world src/intake-fetch.ts (the stand-in for follows). Reasons in p19/b8-join/join.md.
- From the assistant:
  - app/plane: assisting.ts, tools.ts, named.ts, their wiring in compose.ts, `AssistantDesk` and `AGENT` in contract.ts and program.ts, tests. With plans' planning.ts and the starts of all three.
  - slice/ai-use: `fits`, `reads`, `leaves`, `mostAt`; how long a step's hold stands.
  - fleet/agent: a call that its provider refused by status took nothing but what is stated.
  - slice/run-kinds, contract.ts alone: `made` given what was sent, `open.args` the run, `isOurs`, `within`.
  - e2e/journeys test/entry.ts: exports `AssistantDesk`.
- From all three: edge/words. From replies and the assistant: slice/restore, the list in its test.
- Docs: owed/six-{plans,plan-replies,assistant,assistant-contracts}.md; six-counsel-packets.md loses "Owed by others" (met here by app/plane); splits/assistant.md; splits/contracts/slice-assistant.ts goes, being the package's contract now (90,800 bytes, unchanged in size).

## Type errors and failing tests left
None.
- Type-checked, by folder. Plans: slice/plans, app/plane. Replies: slice/plan-replies, slice/plans, app/plane, slice/restore, edge/words. Assistant: slice/run-kinds, slice/ai-use, slice/assistant, fleet/agent, edge/words, slice/restore, app/plane, e2e/journeys.
- Not type-checked again: substrate/obligations, ui/find and tools/world by themselves.
- Tests, all run on the assistant's branch, which holds the other two: slice/assistant 5 files (53), slice/ai-use 2 (144), slice/plans 8 (53), slice/plan-replies 2 (15), edge/words 3 (42), app/plane tools.test.ts (5). All passed. No real AI call.
- Not run: the other tests of app/plane (program.test.ts among them), fleet/agent, slice/restore, substrate/obligations, ui/find; `pnpm check`.
- Biome clean on the three files changed by hand. package-keys: 13 lists right.

## For the paper worker: outcomes and breaches, as the assistant has them
**No tool gives, proposes or words an outcome, and no tool's act is gone, so far as main now stands.** Read, not tested:
- `proposeComparison` (app/plane src/tools.ts:434) has no place for an outcome, by its own contract. `proposeForAction` proposes laws, tier, seeks, clock or layout; it has no `claimsBreach`.
- An accusing sentence of the AI's own is withheld as `verdict_given`, in drafts too, except in a quote or a question that puts it back (slice/answer-check src/judge.ts:91-93).

These read or touch what the rebuild changes. They compile today; none was changed:
- app/plane src/tools.ts:220-222: `determinations`, `readDetermination`, `comparisonFrom` are tools. They answer a member's `outcome` and `determined`, and the first can be asked by `outcome` (slice/determinations contract.ts:581-582, :787, :843). Goes with job 3.
- src/tools.ts:452, `proposeForFilings`: it can point out a sentence `for: "asserts_breach"`, which a member may answer with `claimsBreach: true` (slice/filings contract.ts:594, :1125-1133). The AI only points; what it points out changes with job 9.
- src/tools.ts:450, `proposeDrafting` (`propose_account`): a sentence may rest on `{ to: "outcome", carried }`, an outcome a member carried to the case (slice/case-drafts contract.ts:300, :313).
- src/tools.ts:453, `proposeTheory`: `says`, `remedy`, `norms` are the AI's words on a legal theory (slice/counsel-packets contract.ts:570). **To decide on paper:** whether a theory may be proposed at all, since it may come to saying that a norm was broken.
- src/assisting.ts:139-165 (`DRAFTED`): `createAction` `asks`, `prepareText` and `reviseText` `states`, `writeTemplate` `words`, `holdNotice` `words`, `assemblePacket` `brief`, `writeDraft` `parts`. Only the check above keeps a breach out of them.
- src/assisting.ts:170-177 (`OFFERED`): `createAction` is offered; its fields `claimsBreach` and `override` change with job 8.
- slice/run-kinds contract.ts:58 and src/kinds.ts:26: the comment and key `n6hchy` still say "a member's outcome per norm".
- slice/plans src/done.ts:22 and :47 still read `determined === "noncompliant"`. The rest for plans: p19/b8-join/join.md and p19/b8-plans/paper.md.

## For the coordinator
- Nothing is needed of the ten open packages.
- Not done, since a join only: `nwf3867d3`, `ne4qycd8t`, `n58czv8kk`, and `applied` where a yes is handled (995). `n5wy82mdp` still waits for your word whether it is landed past.
- The lists of notices in pr.md are old; the lander corrects them.
