fl-4: done, committed on claude/fl-4 (/home/user/fl-4), one commit on origin/main at 799. Not pushed. The one `pnpm check` of both packages passed whole; biome is clean.

READ FIRST: one answer of substrate/analysis changed, though the task's (c) says that none does.
- A second case in which the two packages parted, which `nhxxe6ccj` doesn't name: an adjustment of a WITHDRAWN fact, where another state of that fact's figure gives the same amount and counts. money-sums counts it, and its contract says so. analysis left it out, against its own contract ("whichever state gives it"). I ran it on the code of main: the new case failed there and passes now.
- Keeping analysis' answer would have meant telling the shared function that a withdrawn fact is out of sight, so the one rule would still have had two answers. I mended it under point (1) of what holds for this unit. To undo it: answer `null` for a withdrawn fact in `adjusted.fact` of analysis' src/states.ts, and drop the case.

What was done
- substrate/money-sums: `adjustedCounts` and `AdjustedReader` in contract.ts, after `LeftOut`; the code in src/adjusted.ts, whether two facts state one amount included. `Parts` of src/sums.ts asks it; `#isAdjustedIn` and `sameAmount` are gone.
- substrate/analysis: `moneyCounted` of src/states.ts asks it; its own recursion and `isOneAmount` are gone. Manifest, reference, lock file and both CLAUDE.md follow.
- By reading, all else stays the same: `leftOut`, what waits, and `beside` with its order (the fact adjusted is tried first, as before).

Contract changes, with their users
- money-sums: two new items (46,388 bytes); analysis takes them up here. No other item changed.
- analysis: one clause in the head's rule on which figures a calculation counts names the holder (91,566 bytes, under 91,800).
- `canon merged --dry-run`: the merge would raise no contract notice. "Must act" is in docs/engineering/slices/port/owed/fl-4.md, both lines -> none.

Test
- (e): the case it describes was there already ("an adjustment that two sources give alike counts with whichever of their amounts does, named or not", the sum 1205.00), so none was added for it.
- One was added for the mend above, in analysis' figures.cases.ts: "an adjustment of a withdrawn amount counts while another source gives that amount, and else doesn't". The task doesn't name it; it proves a defect mended.
- One run too many: a mistyped command ran analysis' whole suite once on unchanged code (under 2 minutes).

Notices
- Closed by this pull request: `nhxxe6ccj`. Its description must name it.
- Raised: `nn8nc0t8q`, a flaw of substrate/analysis, `FiguresWait`, there before this unit and shown by a run. An adjustment that the input names adjusts an amount that it doesn't name, and that amount may be one payment with one that it does name, which nobody has said. money-sums waits; analysis computes. It is about what a calculation waits for, which the task leaves to each package, so it isn't mended here. It is open on a package this unit changes: whoever lands this decides whether it holds the merge (BUILDERS.md, rule 6, lets work land past a flaw it doesn't touch).

Technical decisions, with their tradeoffs
- The function answers the facts by which an adjustment counts, or `null`, and not yes or no: `beside` needs them. money-sums uses only whether it is `null`.
- A figure asked for answers one fact that counts, any of those that give one amount. money-sums names the adjusted fact itself where it is among them, so a held figure that can't be read is treated as before.
- The asker settles its figures while the function runs, and may ask it again meanwhile. That keeps the order of judging each package's own; the asker must keep what it settled, as both do.
- analysis' store declaration is unchanged, since the function takes no handle of money-sums.

Questions for Bob: none.
