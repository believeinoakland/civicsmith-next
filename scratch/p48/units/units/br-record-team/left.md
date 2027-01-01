# br-record-team: left
Branch claude/br-record-team, one commit, on origin/main 1fe6bacbe. Whole typecheck, biome and package-keys pass. NO test was run. Nobody but the writer has read it.

Runs, lowest first (each new file by `pnpm -w once` in its package's folder, then the package's one check):
1. packages/kernel/instance: `test/claimed-team.test.ts`, then `pnpm check packages/kernel/instance`
2. packages/kernel/members: `test/founding-act.test.ts`, then `pnpm check packages/kernel/members`
3. packages/app/plane: `test/claimed-team.test.ts`, then `test/program.test.ts` and `test/assistant.test.ts` (their hand calls of record_team are gone: the claim records it, and a second recording is refused), then `pnpm check packages/app/plane`
4. packages/e2e/journeys: `test/walks.ts` lost its call too; its suite is as its turbo.json has it.

Left: no screen offers `record_team` to a copy claimed before this (none is installed anywhere). Close naabq7n28 once merged.
