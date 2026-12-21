# The substrate's code, level by level

The record of each substrate level's port, as `../kernel/PORT-LEVELS.md` is the kernel's. Contracts: `CONTRACTS.md` (merged, pull request #73; approved by delegation, harvest map §6 item 280). Levels may overlap (item 281): a level's code is written while the level below is checked, and merges only once that level's gate passes (no open notice at or below it, tests passing).

Each level runs `workflows/level.js` (generalized from `../kernel/workflows/kernel-level.js`): per package a porter, a blind verifier and a fixer, every agent on Opus at medium effort, each package in its own git worktree. Port reports, verifications and fixes are in `port/`.

## What comes before level 0 (started 21 December 2026)

| Workstream | What | Branch | State |
|---|---|---|---|
| Foundations (item 271) | `found/id-spaces` (with follow-ups 9 and 11), `found/calc`, `found/court-citations`, LIFT | `claude/found-*` | merged #83; §6 item 284 |
| Kernel follow-ups | `FOLLOW-UPS.md` 1-4 (`kernel/record`), 5-6 (`kernel/instance`, `kernel/authority`) | `claude/kernel-record`, `claude/kernel-inst-auth` | merged #76; §6 item 282 |
| Open notices | `kernel/credentials`, `dimension`, `provenance`, `scheduler`, `work`, `found/passages` | `claude/notices` | merged #76 |
| Canon folds | `FOLLOW-UPS.md` 13-21 (item 283) | `claude/canon-folds` | merged #80 |
| Oakland's contracts source | `FOLLOW-UPS.md` 10 | `claude/oakland-contracts` | merged #75, #77, #79 |

Follow-ups 7 and 8 are optional and not made (each package keeps its own slot; `EXPORT_CLASSES` stays). Follow-up 12 (`found/formats`) is due before level 5. Follow-up 22 is recorded in §6 item 283.

## Levels

| Level | Packages | Pull request | State |
|---|---|---|---|
| 0 | `traverse`, `entities` | #78, #86 | merged (traverse 34 tests; entities 52); §6 item 286; timeless relationships #88 |
| 1 | `ties`, `time`, `contracts` | this | ties 54, time 63+, contracts 49 cases; §6 item 292 |
| 2 | `money`, `norms` | | |
| 3 | `organisations`, `law`, `standards`, `policies` | | |
| 4 | `obligations`, `judgments` | | |
| 5 | `analysis` | | |
