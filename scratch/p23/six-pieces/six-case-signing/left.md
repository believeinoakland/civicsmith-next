# six-case-signing: ready to land, waits its turn (26 December, 18:20 UTC)

Branch claude/six-case-signing at a9458b548, pushed. claude/w13-case-preparation, claude/w12-projects and claude/w14-contracts are in main. No pull request opened.

Waits for: #888 (claude/sm-22-s: packages/app/plane/src/compose.ts, pnpm-lock.yaml; auto-merge on) and #908 (claude/sm-b2-y1: packages/edge/words/test/unmet-types.ts).

Done: origin/main (2fa026889) merged in; `pnpm check` passed after it on app/plane, edge/words, slice/case-signing; two worlds and src/faults.ts mended for slice/case-checks as #902 left it (its tests passed); package-keys in step; `canon merged --dry-run` raises no notice; notices --below read (below.txt, 85 open, 8 of them met here).

Next, once both have merged:
1. Merge origin/main (conflicts seen so far: compose.ts and own.ts of app/plane keep both sides' lines; lockfile by `pnpm install`). `pnpm check` only what both sides changed. If slice/action-dates has code by then, fill registerOpenRequests (unit's page, "Owes").
2. `canon package-keys --check --since origin/main`.
3. `canon notices --below edge/words,app/plane,slice/case-signing`: put the list, less the 8 met, at @@LIST@@ in pr-body.md, with a few words each: nh596912c of edge/words (words of a corrected standard, which no record tells yet) and nskt0cra0 of app/plane (three removals after expunging, waits for claude/sm-22-j) are other jobs'; vkn739 is about phone numbers left readable; the rest are flaws of packages only used here.
4. Open the pull request with pr-body.md, title "slice/case-signing has its code: a case is signed, carried and published by its owner"; unsubscribe; don't merge.
