fl22-q landing with unit K. claude/sm-22-k at 8a1d6b39a, pushed; origin/main 831600590 is merged in. NO pull request opened: it waits for 888 (claude/sm-22-s), open, dirty and failing ci at 17:20 UTC (shares 2 and 4), which must be on main first.

DONE by this worker (8a1d6b39a)
- ja743p says "only to remove"; the code let a write that follows an expunging change files at will. Mended: kernel/record src/removal.ts (onlyRemoves), used in src/write.ts and own-checks.ts; a refused case in expunge.cases.ts. contracts added who held old clauses to its files: it no longer does. Pages and comments say so.
- Checked: pnpm check of record, record-forms, record-declared, contracts, norms passed; pnpm typecheck of everything passed; Biome clean; package-keys current. app/plane's tests not run (888 changes compose.ts again): leave to ci or run once after the merge.

LEFT once 888 is on main
1. Merge origin/main. A trial with 888 had one conflict, tools/world/src/substrate-policies.ts: keep both sides. Then package-keys --check --since origin/main; pnpm typecheck; pnpm check of substrate/norms and app/plane (both sides changed them).
2. passagesKept (norms src/kept.ts), by reading at 8038dd14f, needs NO mend: an expunged document's passage is { document } with no extent; extentRelation answers "unreadable" for it, so every place of that document counts as kept. That is the safe side, and the document has no words left. It doesn't throw. passageWithin answers false for it. intake/text's holdersOf doesn't name an expunged document (its files are gone), so no copy with the same bytes is withheld by it. Read again if kept.ts changed since.
3. pr.md in this folder is the description: two "LANDER" sentences to fill in and take out.
4. Open the pull request, unsubscribe, run canon notices --below, no auto-merge.
Close at the merge: nk29qkpb8 n6x6sw42v nmk948zbq ng4zddcz1 nqfe2g4ne; and nfmzvtbd3 (kernel/record) and n6nye132s (kernel/record-declared), raised by the fold of ja743p and met by this code.
app/plane: the three consumers of this unit are registered; slice/litigation-holds has no code on main yet, so the three ...ExpungedUnderHold wait.
