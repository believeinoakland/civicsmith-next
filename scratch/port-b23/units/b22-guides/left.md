# Left of "guides"

Head: claude/sm-b22-guides, ff551d94b2 (read-1.md; the reader's two commits are 86af270298 and this). 1418 wasn't on origin/main when this ended (main 4ebb9823fd, 1420, isn't taken in either: take both in before the next run).

## Ran here
Types of all that depends on the change: passed (before the last two commits, which change Markdown alone). By `pnpm once`, each once and green: ui/wizards test/offered.test.ts, ui/home test/focus.test.ts.

## To run (the reader, once)
- packages/ui/wizards, packages/ui/home, packages/edge/words
- packages/app/plane, test/library.test.ts alone (the digests were worked out by digests.mjs beside this, run from packages/app/plane, which prints nothing at ff551d94b2)
- ui/shell in ci alone, with the new test/leading.test.ts, which has never run

The reader ran none of these. test/offered.test.ts of ui/wizards has a new part since the writer ran it, and test/desk.ts beside it changed; the types of ui/wizards and ui/shell passed after it. Once each, after the joint and 1418 are on main and main is taken in. If main brings a change of a wizard's word, run digests.mjs first.

## The joint, origin/claude/br-walk-joint (ea7778a95c), tried by `git merge-tree`
No conflict, nor with origin/main 3e74abce20, nor with 1418's head 05e8c7d56d (a mend of set-up's digest, the same row as here). Files that both change, which git joins by itself: edge/words src/words/items.ts, refusals.ts, screens.ts and test/say.test.ts (all but two lines of screens.ts are of 1418), and pnpm-lock.yaml. The joint touches nothing in ui/wizards, ui/home or ui/shell, and in app/plane not src/library.ts.

## Lacks, by order
- `opens` in ui/subjects: belongs to "subjects-1" (the list is in paper-read.md, section 3). nbmr4bwz5 stays open until then.

## If 1418 lands with its own mend of the digest of set-up
It is the same row as here, e356159c..., so nothing is to be done.
- `opens` in ui/case: notice `ns5kmjtr4`, Port's.
