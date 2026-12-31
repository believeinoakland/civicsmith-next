# Left

## To run (the reader, once, after any mends)

- `pnpm check tools/build-cache` (its suite runs whole; it takes the machine's real turn itself).

Already passed here: types of `tools/build-cache`, `test/bears.test.ts`, `test/turn.test.ts`, each at its first run.
Not run: `test/changes.test.ts` (mended) and the other old files. Read against the change, none other was found untrue.

## For the coordinator, outside this unit

- The machine's own wrapper `/root/.local/bin/pnpm` (docs/engineering/substrate/workflows/pnpm-limit.sh) lets one or two `pnpm check` through by free memory. It does no harm beside the turn, and is needed only while worktrees lack this change.
- `tools/world-drafts/tsconfig.json` refers to eight packages (slice/project-stances, registers, docket, import, import-keeping, standing-acts, steps, reevaluation) that its package.json doesn't name, at any depth. So its type check's hash doesn't count them, before this change as after it. Not touched: a package's file.
