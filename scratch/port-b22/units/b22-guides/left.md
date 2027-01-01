# Left of "guides"

Head: claude/sm-b22-guides, 570606e8dc. 1418 wasn't on origin/main when this ended (main 4ebb9823fd, 1420, isn't taken in either: take both in before the next run).

## Ran here
Types of all that depends on the change: passed (before the last two commits, which change Markdown alone). By `pnpm once`, each once and green: ui/wizards test/offered.test.ts, ui/home test/focus.test.ts.

## To run (the reader, once)
- packages/ui/wizards, packages/ui/home, packages/edge/words
- packages/app/plane, test/library.test.ts alone (the digests were worked out by digests.mjs beside this, which now prints nothing)
- ui/shell in ci alone, with the new test/leading.test.ts, which has never run

## Lacks, by order
- `opens` in ui/subjects: belongs to "subjects-1" (the list is in paper-read.md, section 3). nbmr4bwz5 stays open until then.

## If 1418 lands with its own mend of the digest of set-up
It is the same row as here, e356159c..., so nothing is to be done.
