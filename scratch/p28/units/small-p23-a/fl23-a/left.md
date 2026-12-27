# fl23-a: waits to land behind pull requests 914 and 915

By FILES (18:38 UTC, 26 December):
- 914 (claude/sm-b2-d) changes `packages/edge/words/test/unmet-types.ts`, as this branch does. Its `ci` had failed (share 2) on 9dbf140b1; auto-merge is on.
- 915 (claude/sm-22-v) changes `packages/app/plane/src/compose.ts` and `pnpm-lock.yaml`, as this branch does. It conflicted with main ("dirty"; against this branch the conflicts are in slice/determinations, which is 912's work, not this unit's); auto-merge is on.
- 913 changes no file of this branch. No pull request of this unit was opened yet.

## Done
- 912 has merged; origin/main (494d4f159) merged in without a conflict, pushed: 16d6247ff. Lockfile up to date. The meaning was looked at: what a determination rests on (912's `restsOn`) is judged by `isLegOpen` in `src/copied.ts`, so a derived connection goes through this unit's `connectionBehind`.
- On 16d6247ff: `pnpm check packages/slice/case-checks` passed (145 tasks), `pnpm check packages/slice/case-preparation` passed (144). slice/case-evidence: no file of it changed in the merge; not run again.
- NOT run since the merge: app/plane and edge/words, left on purpose, since 914 and 915 change them again.
- `merged --dry-run`: no contract notice. `package-keys --check --since origin/main`: 5 lists right. No question for Bob.
- `notices --below`: 77 open, all read; body.md names each (8 new ones added: item 904's `nh6ewp` in five packages, ntcysax42, nec5t75vb, nkx9tt3h6). ids: `below.txt`, texts in `n/`.

## Left, once 914 and 915 have merged
1. Merge origin/main in; `pnpm install` if the lock moved.
2. `pnpm check` app/plane and edge/words; slice/case-checks, slice/case-evidence or slice/case-preparation only if the merge changed their files.
3. `merged --dry-run` and `package-keys --check --since origin/main`.
4. `notices --below slice/case-checks,slice/case-evidence,slice/case-preparation,app/plane,edge/words`: read only ids not in body.md, add them; take out those closed since (915 may close several of "What the assistant is given of a text kept inside the team").
5. Fill CHECKS_HERE in body.md, open the pull request with it (title in the task), unsubscribe from its notices.

## For the coordinator
`nnp66pceb` has a second part (a document that holds a sold standard is published whole when a leg cites a passage of it without naming the standard). slice/case-signing must have no code on main before both parts are met. body.md says so. `njtd3tgv7` (item 904, the new words of `nh6ewp`) goes with unit B.

## Looked at again, 18:39 UTC, 26 December (nothing changed)
914 and 915 are both still open, at the same commits (9dbf140b1, adbf22f0c). 914: `ci` failed in share 2. 915: "dirty", conflicts with main, its shares still running. Neither merges by waiting alone: each needs a push by its own unit. 913 still shares no file. The branch is clean and pushed at 16d6247ff, level with origin/main (494d4f159). The list under "Left" stands.
Start the next worker only once both have merged.

# Opened as pull request 919, 26 December, not merged. It was held by nobody by the newer rule. Left: merge, close n6ks9bw8x and nkt1v63kk by 919.
