The package that decides whether a captured file is safe to use is full. May it be divided in three, as drawn?

**What is divided, and why.** `intake/file-safety` checks every file a team brings in, holds one in which a threat was found, and says whether it may be used. Its contract is 99,472 bytes long, and your rule is that a package past 100,000 is split first, and that you see the split before anything is built from it (items 486 and 528). A change already on its way adds 142 bytes. After that 386 are left, so the next real change would be stopped. Nobody using Civicsmith would see any difference from the split.

**The options.** Sizes are what is left in `intake/file-safety`. Past 90 KB a package has to be cut again before anything is added.

1. **Three packages: 80 KB left.** Two parts go out, each into a package of its own: `intake/safe-views` (19 KB), the harmless picture in which a member looks at a file before trusting it; and `intake/file-tools` (22 KB), the outside security tools a team chooses, with their keys and budgets. Whether a file may be used stays in one place. *Cost:* three jobs: one for the contracts, one for each new package. Two screens change where they take things from. File safety's own tests need a stand-in for the tools.
2. **Only the safe views go out: 90 KB left.** *Cost:* two jobs, the cheapest. But the package would be full again at once, so the next change would need a second split.
3. **The tools go beneath file safety instead of above it: about 74 KB left with the views out too, about 84 without.** A little more room. *Cost:* the test setups of 13 other packages must change first, in two or three more jobs, and their long tests run again.
4. **Leave it as it is.** *Cost:* nothing now, but the next change to file safety waits for a split.

**My recommendation: option 1.** It gives about 10 KB of room, no other package's tests have to change for it, and nothing that is one fact is kept in two places. It fits beside the fifth wave of splits, once the packages for bringing documents in have landed. No later work waits for it.

The full drawing, with every item and where it goes, is `docs/engineering/slices/splits/file-safety.md`, on the branch `claude/p16-split-file-safety` until it is merged.

Nothing is built from this until you have seen it, unless something has to be added to the package first; then the recommendation is followed.

Do you agree, Bob?
