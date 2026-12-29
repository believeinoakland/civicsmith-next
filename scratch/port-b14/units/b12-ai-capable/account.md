# Account of ai-capable

Branch claude/sm-b12-ai-capable, pushed, 2 commits on 0df60e637. origin/main has moved since (1227, 1229); a trial merge was clean, but no test ran on the merge.

- Code: packages/ui/ai/src/able.ts (new); used by serving.ts, stopped.ts (part given by asking.ts, `ask` in servesNone), providers.ts, project.ts. Words: screen.ai.able-*, screen.ai-providers.lacks, screen.project-ai.lacks(-says).
- app/plane not touched. No canon fold asked. The §6 item in pr.md wants a number from Arch.
- Tests run: `pnpm check packages/ui/ai packages/edge/words` once (one wrong line in the new case), then `pnpm check packages/ui/ai` after mending it. Nothing else.
- Known limits, both told in pr.md: a part held back by a check alone isn't in the team's section; the plans of an AI aren't judged one by one.
- A rare case: an account's AI passed on its own plan, but the catalog's only reason comes from another plan's test. The part is then listed without a reason for that AI.
- Old drawings: aiproviders and aimine drawn and the first of them looked at; aiproject failed to draw; aimoments draws only its first state, so the words of "not suited for this part" were read in mock-screens.js:3346. The old repository wasn't on this machine: cloned (depth 1, read only) to /home/user/neobobkrause/civicsmith-copy.
- Bench: bench/bench.mjs beside this file (`node --no-warnings bench.mjs <out folder>` from the worktree); acts and fields are drawn as stand-ins.
