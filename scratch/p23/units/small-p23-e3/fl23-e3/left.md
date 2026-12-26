fl23-e3, 26 December 2026, 21:36 UTC. claude/sm-23-e at 37ea7fd20, pushed. No pull request opened. WAITS on 941.

DONE by this worker
- Read 4fb2aee06 whole against both contracts and the five entries. One fault, mended in 56c4579ea: heldToPassages went by the
  asker's sight of what stands behind (servedWith and the like), so a picture of a sold standard's page was free where the asker
  may not see the page or it was expunged. Now by `materialBehind`, new in slice/case-evidence (behindOf, no sight). New case in
  documents.cases.ts. 37ea7fd20: TextIn listed in edge/words' unmet-types (the check failed without it).
- UNCHECKED CHANGES: 56c4579ea and 37ea7fd20 were read by their writer alone.
- main merged in at 57bb9f157 (4eccae37e, no conflict). `pnpm check` of case-checks, case-evidence, edge/words passes.
  package-keys --check passes; `canon merged --dry-run`: no contract notice; notices --below read, all named in pr.md.

WHY IT WAITS: 941 (claude/sm-b3-y2) has passed ci, has no conflict with main, and changes the same files: substrate/norms
CLAUDE.md, contract.ts, src/expunged.ts, src/tables.ts. 948 merged meanwhile (case-judging, both sides).

WHEN 941 IS MERGED (or no longer holds: its ci failed, or it conflicts with main)
1. Merge origin/main. With 941 conflicts come in norms/contract.ts and src/expunged.ts (the head comment and normsFollowExpunged:
   keep both, the marks consumer and `marks: tellGone`). THE CONTRACT THEN COMES TO ABOUT 100,140 BYTES, over the limit of 100,000:
   shorten comments by 200 bytes or so. The comment of NormsPosition/NormChanged is 941's; keep its words.
2. `pnpm check packages/substrate/norms packages/slice/case-judging packages/edge/words`, and slice/case-checks if anything there
   changed; `pnpm typecheck` after conflicts. package-keys --check --since origin/main; canon merged --dry-run; notices --below again.
3. Open the pull request with pr.md, beside this file, as its description: say there what was checked since, add main's new
   contract items of norms if "must act" changes, and drop notices closed by then (nxh1d8dm8, nn1h913mj by 941; n9mqv0s0c and
   ng824g28q by 947; the first report of nnp66pceb by 948, whose notices njtd3tgv7, n3fd68j9k, npry4jngr, nzpfy7hjd too).
   Unsubscribe from its notices. No question for Bob. Neither merge nor auto-merge.
