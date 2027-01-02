What goes wrong: the comment of `materialBehind` in `packages/slice/case-evidence/contract.ts` ends "For `heldToPassages` of `slice/case-checks`, which is asked of a document in no case." Once claude/sm-b4-docket is merged there is no such item: what `slice/case-checks` answers of a document in no case goes through the slot of `slice/docket` (`registerSoldTexts`). Nothing in the code is wrong.

What it breaks: `xh1y8s`, a comment that a user can rest on.

What to do: end the comment with "For `slice/case-checks`, which answers `slice/docket` of a document in no case (`registerSoldTexts`)." With the package's next change.

How sure: read in the code of claude/sm-b4-docket, 26 December 2026.
