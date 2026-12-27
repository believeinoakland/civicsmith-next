# NOW (27 December 2026, 15:50 UTC, Port B #9, the last): this governs over what stands below
On main as 1110; its three notices are closed. Nothing of it is left but what docs/engineering/slices/port/owed/ui-ai-panel.md says comes later ("Owed by others", "Owes", "What no screen gives"). Looked at on the bench alone, never in the running app.

---
Landed-ready: draft opened, HEAD 51224d9c5; after 1108 is on main: merge main in, ready, merge.
# NOW (27 December 2026, 14:55 UTC, Port B #9): the landing, after the assistant
claude/sm-b9-panel at 6b09c7ecb; read blind (../b9-panel/read-new.md) and by a second pair of eyes (read-second.md), all mended. Its reading is over. In this order:
1. Once claude/sm-b9-aide is on main, merge main in (with that branch it conflicts in one file, packages/app/plane/src/tools.ts: the assistant's text is taken).
2. `later` (packages/ui/ai/src/stopped.ts, `downShown`) lists the payer's other accounts too: of each account offered while a provider is down, slice/ai-use's `payerAgreed`, or its being the member's own, says whether a move may be set for later. With it ui-drawings.md ("the provider is down") and rule 23.
3. A pair or a candidate can't be handed to the assistant yet (`request_absent`): the panel offers neither.
4. The owed page ui-ai-panel.md: whoever draws `expungeFromAssistant` also takes the run's answers off the device (`DeviceKept.drop`).
5. `pnpm check` of ui/ai, ui/shell, ui/interface, edge/words; `canon package-keys --check --since origin/main`; `canon merged --dry-run`. Closes n5p8nhefa, ncskeafaj, nm4b11g1f.
Job 4 (whole sentences by `NormShown.says`, then the way to ui/matter) is a job of its own and doesn't hold it. The fold on `jyarfw` is made (`cqezpvp25`); for-assistant.md is met by claude/sm-b9-aide.

---
# claude/sm-b9-panel: left after the second pair of eyes, 27 December 2026
**Done.** G1 to G9 of read-new.md, each with its like, in ui/ai and ui/shell (`DeviceKept`). The table in packages/ui/ai/CLAUDE.md is rewritten to one rule and test/keeper.test.ts walks it; two real tabs of Chromium are in ui/shell's session.test.ts. Looked at in light and dark at 380 px (bench/shot2.mjs, new-light.png before two small mends of undetermined, new-dark.png after). Not looked at: the running app. account.md 14 to 23 says what was decided. `pnpm check` of ui/ai, ui/shell and edge/words passed (197 tasks, 0 failed).
**The second reading is done** (read-second.md: five gaps in the table, six faults, all mended, table first; account.md 24 to 27). `pnpm check packages/ui/ai` passed after it. ui/shell and edge/words weren't touched by it.
**Next.** Job 6 of paper.md, the landing, once claude/sm-b8-aide is on main: merge main, `merged --dry-run`, the notices of paper.md D. "Must act" on the owed page ui-ai-panel.md now has `DeviceKept` as it is.
**Job 4** waits for claude/br-3b3 (`NormShown.says`) and ui/matter. The payer's other accounts for a later move wait for slice/assistant's `moveAt`; then ui-drawings.md, "the provider is down", and rule 23 change with it.
**For the coordinator.**
- slice/norm-answers `readNormAnswers`: the notice is raised (kind contract, to slice/norm-answers itself; no promise of its contract fails, so no flaw). Once the days and their zone are told, `dayOf` of stated.ts shows the day and rule 31's last sentence goes.
- Whoever draws `expungeFromAssistant` (no screen has it) must also take the run's answers off the device (`DeviceKept.drop`): the program can't, and the panel isn't told.
- for-assistant.md: three mends for whoever has claude/sm-b8-aide. Useful beside: that `RunShown` say whether a run reads for a standing question, or whether it ever answered.
- The fold on `jyarfw` (paper.md, C) is still to ask of Arch.
- ui/ai depends on slice/determinations, slice/norm-answers, substrate/entities, substrate/norm-binding and substrate/time (types alone).
