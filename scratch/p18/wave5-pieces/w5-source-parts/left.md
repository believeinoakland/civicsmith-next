# w5-source-parts: waits to land

**Waits for** pull request 688 (claude/fc-match-reasons): it and this branch both change `packages/edge/words/src/words/refusals.ts`, in different places. At 14:41 UTC on 25 December it was green, open, without auto-merge. No other open pull request changes a file of this branch.

**Done (25 December, 14:41 UTC)**
- `origin/main` (0809b6ea0) merged in as f0d472666 and pushed. The one conflict, `packages/slice/docket/test/workers/world.ts`, takes main's file: the shared world (`tools/world-docket`) gives `inbox` already.
- After it: `pnpm typecheck` of everything passed (175 tasks), `pnpm check packages/slice/docket` passed (99 tasks); key lists agree; `canon merged --dry-run` raises no contract notice.
- Question A raised for Bob: `qrydrr2dx` on `m99y27`. Don't raise it again.
- Every notice of `canon notices --below` on slice/docket and slice/case-drafts read: none bears on what this changes. `ndgrh5hw6` asks nothing of case-drafts' code by `owed/w9-case-drafts-contracts.md`; it stays with that split. The unit meets no notice.
- The builder's tradeoffs judged by the contract: no known fault.

**Left, once 688 has merged**
1. `git fetch`, look at the open pull requests once more, merge `origin/main` in (expect no conflict), `pnpm install`.
2. `pnpm check packages/app/plane packages/edge/words` (both sides changed them; not run since the merge). `slice/docket` again only if main changed it since 0809b6ea0.
3. `canon package-keys --check --since origin/main`; push.
4. `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs notices --below intake/source-parts,app/plane,edge/words,slice/docket,slice/case-drafts > notices.txt` in this folder, read any that is new, then `python3 fill.py "<what passed after the merge>"` writes `pr.md` from `body.md`. In that sentence name also the type-check and slice/docket as above.
5. Open the pull request with `gh api` (title "intake/source-parts: each member's part of what is held of sources, locked for a team's copy and opened again", body `pr.md`), then unsubscribe from it. Neither merge nor auto-merge.
