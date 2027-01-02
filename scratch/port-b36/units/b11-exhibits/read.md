# Read: claude/sm-b11-exhibits

SOUND, with the reader's commit dd6a95607 (code: to be read by the coordinator).

## Findings
1. **Mended (dd6a95607).** A passage that gave way was an exhibit. `laidFor` took every passage laid whose document the statement names, and not only those that stand (`LaidShown.is`). Laying the same passage anew with another mark, day or count, which is how a slip is mended, left the slip's pieces among the exhibits, in the file too.
2. **Mended (dd6a95607).** Page and `moved` compared documents alone. After such a mend, a packet made before went on showing the old passage, lacked the new one and read as unmoved. Both now compare the passages; so does the last look before a file is made. This covers the case that the writer said no test shows: the case on the statement has other passages beneath the same words, and `moved` is true. Another document in place of the first goes by the same comparison and is still shown by no case.
3. **Flaw notice raised on slice/filings `Exhibit`** (Port #31's): `piecesOf` has the fault of finding 1 for letters. Read in the code, not run.
4. **Told in pr.md and the owed page, not changed.** A version pins what its maker could see. Made by a member from whom the statement is withheld, it has none of these papers for a colleague who reads the statement whole, and `moved` doesn't say so. It is the package's own rule, and pinning them all the same would tell the maker that something is hidden.
5. **Told in pr.md.** A packet assembled before the change reads as moved wherever it holds a determination, since the digest of the statement has more in it. Mostly true (it lacks the exhibits); where every passage laid was an exhibit already, or there is no statement, nothing but the digest differs. Statements came into packets only with unit C, earlier today.

## Looked at and found in order (read in the code)
- **A paper that may not stand outside.** `from` is worked out from the record narrowed by `mayStandOutside`; what is left out of a question isn't among its `laid`, so it is no exhibit. A paper whose giver asks for confidence later leaves `from`, and the exhibit goes with it, in the file as well: its last look compares the statement again. The exhibits of the act, the rows and the cause were never held to this rule, before or now.
- **Who may not see one.** The version reads `holds: null`, as for any other thing pinned: no exhibit, no count. `moved` passes over a pin that is withheld, and the part on the statement is told only where nothing of the determination or its statements is withheld. `marked` leaves withheld pins out. The file is refused as `packet_withheld`, naming the packet alone. Whether the packet is known at all doesn't turn on these pins (`BARS`). To the maker nothing is told of a passage that they couldn't read.
- **A paper that leaves the statement later.** Its exhibit goes and `moved` says so. The version still pins it: whoever comes not to see it reads the head alone, and it still counts as resting. Safe, and as with every pin.
- **One paper under two determinations** is pinned twice and shown once (`exhibitsSeen`).
- **Races.** What is laid is read after how the determination stood, so a change in between reads as moved.

## Notices on substrate/analysis, each read whole
- `n0apj0qgc`, `n7krmdwzn`, `ncce4ec5w`, `nmb7a949r`, `nqkqq3xc4`, `nvgkjbga2`: the entries themselves are unchanged and only the links are others; the key list has the five entries by themselves and no longer the group. Met.
- `nfyncne22`, `n9nckd97v`, `nw0yv6579`: titles, everywhere in the package. The new bodies ask nothing of it: sharing is `intake/withholding`'s, the refusal is publication's (`CalculationForCase` leaves it to that already), and analysis states no outcome of a norm. Met.
- `m2h4y2` still has its old title there, by `njqbhzm8w`, which this doesn't claim.

## Run
`pnpm check packages/slice/counsel-packets` passes after the mend; the key lists agree; `canon merged --dry-run` would raise no notice. The suite of analysis was not run again: its code is unchanged.
