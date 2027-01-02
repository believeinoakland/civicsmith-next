# The code of b24-late, read: SOUND
Read: `git diff origin/claude/br-case-holds...HEAD` at 347257d900. No test was run.
- **substrate/calendar `workOutDeadline`** (n57dgy578): right. By an event whose paper doesn't give its day, no day, `undetermined`, `anchor_undated`, and no count, extension or calendar beside it. A canceled event stays `nothing_owed`, one put off keeps its own why, a plain day is untouched, `removed` is still told. Same as cc0e989457. The reuse of `anchor_undated` is what stages do already (contract, `StageUndetermined`).
- **substrate/money `follow_flow`** (ntv65v538): right by `heldAt` (src/period.ts:400): undetermined before the moment asked and where the period isn't known; later ones are no hop. The hop's `id` is the fact's. **Mended (548b5d40ca):** the text said "its stage and period"; a sum that was only proposed or adopted has no stage, and only its `phase` says so. It now says `phase`, `stage` and `period`.
- **`placeLabel`** cites `hqqbnv` (n0f30yf8q): what the entry says is what it does.
- Nothing beyond the notices and 1385.
- To run stays as left.md has it; the mend changes one text of substrate/money, whose suite hasn't run yet.
- In passing: substrate/money's contract.ts has 100,910 bytes, on main too; this branch didn't touch it.
