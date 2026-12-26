# fl22-g2: all done but the landing

Branch claude/sm-22-g2 is pushed but for its last commit, 499d23710 (the blind check's mend), with origin/main at 0f8cf2e6e merged in. `package-keys --check` is clean, and `merged --dry-run` raises no notice.
Left, when the coordinator says so:
1. Look for open pull requests that change the same files (869 and 871 don't). Merge main in again only on a conflict, then `canon package-keys --check --since origin/main`.
2. Run `canon notices --below slice/determinations` once more against the list in body.md.
3. Open the pull request with body.md, titled "A determination on a standard whose text is kept inside the team is shown by a case, whole and by a portion", and unsubscribe from its notices.
claude/dt-1 changes thenShown's file, comparisons' neighbours and the contract too: whoever merges second merges the other in, and keeps `normTold` (src/norms.ts) as the one answer that thenShown, comparisonRead, standing.ts and stirred.ts ask.
The blind check's findings are mended; that mend was not read blind.
