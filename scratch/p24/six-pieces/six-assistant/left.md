# six-assistant: written whole and joined; it waits to land, 27 December 2026
Branch claude/six-assistant, pushed, with origin/main at 3d75da316 and origin/claude/six-plan-replies at f84bc35e4 merged in. Every item of slice/assistant is bound; app/plane, edge/words and slice/restore's list are joined. No pull request is open.

**What stands in the way**
1. claude/six-plan-replies (with claude/six-plans and claude/six-filings) isn't on main.
2. `packages/slice/filings/test/workers/cited.ts:38` doesn't type-check over today's main: `concludeQuestion` of slice/citing takes `againstOffice` since pull request 966. It is slice/filings' to mend (claude/six-filings merges main and gives `againstOffice: null`). Until then `pnpm check` of whatever rests on it ends with that one failure and leaves a few tasks that depend on it unreached.

**What the lander does**
- once 1 is on main: fetch and merge origin/main; `pnpm install`; look whether slice/filings, slice/plans or slice/plan-replies changed an item used in app/plane/src/{tools,assisting}.ts; `pnpm check packages/slice/assistant packages/slice/run-kinds`, then `packages/app/plane packages/edge/words`, then `packages/slice/restore`.
- `canon package-keys --check` of the changed packages; `canon merged --dry-run` (said "no contract notice").
- close, by the pull request's number: nny38n1pz, nzmj9vjs0, ntgwkbxrk, nkvnce66w, n6pdrxsvh, nc8yv90eh, ndqvncn7g, n62nveayj, nxt23dkpr, ntjhppxat, n6ymnv4nf, nrrhvfa0r, n2e3yhpgx (slice/assistant); n7wwzdh0k (app/plane).
- slice/counsel-packets, if it landed first: `assemblePacket`'s words as a field in DRAFTED, and `proposeTheory` with THEORIES_WORK in src/tools.ts and src/assisting.ts (use `propose_for_filing`, part `check`).
- open notices raised by this unit, which wait for others: nd0ak99zc (found/ai-gate), nn08ft8cd (slice/ai-accounts), n58czv8kk (substrate/analysis).
- not shown by any test: a whole run through the main program with the real tools and a stand-in AI. A run needs an AI of a signed list with a connected account, which no case of the program has. The first such case also shows an item of a surfaced question named by `instanceNamer` (w8-question-family.md).
- a blind check of what this last part wrote has not been made.

Tools here: `c.sh` (canon), `i.sh <package> <item>...`, `t.sh <test>` (slice/assistant), `count.mjs` (tools per part), `ops.mjs` (every op that admits the assistant).
