# NOW (27 December 2026, 15:50 UTC, Port B #9, the last): this governs over what stands below
On main as 1108; nothing of it is left. What it doesn't do yet: docs/engineering/slices/port/owed/six-assistant.md, "Owed by others". What each kind of field is held to: the table in packages/slice/answer-check/CLAUDE.md.

---
# claude/sm-b9-aide, first half of J4 (for whoever goes on)
Done: origin/main merged at 269aa87c3 (53e4bb3dc); nmm56qwgc mended with its like; read-j1 number 3. account.md says how, and what it cost.

To do
1. Merge claude/sm-b9-aide-mends (the other findings of read-j1 and read-j2), cut from 53e4bb3dc. **Lines of this branch outside slice/answer-check that may meet it:**
   - slice/run-kinds contract.ts: `ProposesOf.quotes?` and its sentence in the comment of `ToolGiven`.
   - slice/assistant src/composed.ts: `textsIn`, `wrongIn` (its tool is a `Proposing` now), the import of `ToolGiven` gone; test/workers/world.ts (one line at `proposeGuide`), desk.cases.ts (one case).
   - app/plane src/tools.ts: `quotes` in `Proposal`, in `toolsGiven`, and at `proposeCitable` (`quote`), `proposeToMoney` (`words`), `proposeToObligations` (`clause`).
2. app/plane test/workers/assistant.cases.ts still proposes a step whose words are a question; it may be an instruction now.
3. pr.md of b8-aide: strike "An instruction, such as a step, is withheld ..." from "What follows", add nmm56qwgc under Closes (slice/answer-check), and add this branch's contract changes: slice/answer-check (rule: an instruction; `checkProposed` takes `{ quote }`; a question may ask whether a rule is so), slice/run-kinds (`quotes`). Nobody must act: all are wider than before.
4. Once 1097 is in: `proposeToAnalysis` has `words` that are "the source's own words, as written": `quotes: ["words"]` with the tool.
5. Notices of b8-aide/notices, `thntxt`, `canon merged --dry-run`, the pull request.

Looked at with 1096 in: `proposeToNorms` lists by the run's project, right now; `suggestHeldCapture` and `proposeForTheme` still make no second within a run, so `open: null` stands; the owners say the same project as `ofProject`, and both stay; a sweep from a run over none is refused by its owner, held back and told. 1097 and 1100: not in yet, as b8-aide/left.md says.

# After the blind check (second worker)
- Nothing is open in slice/answer-check. The contract's "Rule: an instruction" and `checkProposed` (`quote`) changed: say so in pr.md. Nobody must act; no new code.
- The AI isn't told how to word a step so that it passes ("any audit" for one that nobody read; "whether and when"). Its rules are Bob's to approve (`mhtmea`, fleet/agent src/rules.ts), so I changed none. A rule there would do more for how many steps pass than any list here. For the coordinator: one question to Bob, or none.
- `pnpm check` of slice/answer-check and slice/assistant passed; app/plane was not run (its three lines are unchanged by this job).
