# claude/sm-b9-panel: left after jobs 1 to 3, 27 December 2026
**Done.** Jobs 1, 2 and 3 of paper.md: every fault of read-ddeff.md (F1 to F12, N1 to N5), A1 to A12, B, C. `pnpm check` of ui/ai, edge/words, ui/shell and ui/interface passed (211 tasks, 0 failed). `package-keys --check` is right. The changed states were looked at once, light, at 380 px (bench/shot.mjs draws them side by side; icons have no size there, which is the bench's; it also doesn't show the dock itself). Not looked at: dark, and in the running app. account.md says what was decided.
**Next.** Job 5 of paper.md: a blind check of what changed since b6b4af2a2. Then job 6, the landing, once claude/sm-b8-aide is on main: merge main (1088 and 1098 share edge/words and ui/question), `merged --dry-run`, the notices of paper.md D.
**Job 4** waits for claude/br-3b3 (`NormShown.says`) and ui/matter.
**For the coordinator.**
- for-assistant.md: three mends for whoever has claude/sm-b8-aide, with file and line.
- The fold on `jyarfw` (paper.md, C) is still to ask of Arch.
- ui/ai now depends on slice/determinations, slice/norm-answers, substrate/entities, substrate/norm-binding and substrate/time (types alone; pnpm-lock.yaml changed).
