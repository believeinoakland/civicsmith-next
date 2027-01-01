# Item 1399 at its landing: the steps in order
Drafted against b804f79e6a and brought up to 194d238cac by the change between them alone. Nothing was run, folded, raised or closed.

**Before its ci**
1. **Nothing is folded before it. No title changes,** so `package-keys` isn't run.
2. SUMMARY.md, line 41, is right on the branch now.
3. Port: the one list, once. If anything of the code changes after 194d238cac, hold the folds against that change alone.

**After the merge, one call at a time**
4. Look whether an entry below changed since 1 January 2027, 22:00 UTC (`show <key> --full`, "last change"). If so, run mk1399.py again on the new text (in this folder; `now/` has the texts that it started from); it stops where a place isn't found once.
5. Fold: fold-owners.json (`ar00xf`, `5zc3q9`, `8p0q9n`, `8vc2p7`), fold-letter.json (`7tkt9r`, `v0sc9r`, `33kt9c`, `wh5t51`, `0c0fxw`, `vfprv3`, `xr88q9`, `1kgn89`, `t5sg25`), fold-counts.json (`rh116q`, `6mfsp9`, `ew2jnz`), fold-joined.json (`wg1gr8`, `w6sevv`).
6. **Owes:** nobody, for all 18. What the description lists as owed has a notice each, and isn't named again: slice/docket-signing `nm1svmrq5`; slice/success-records `nak7qjn3r`; slice/filing-facts `n39etd8ha`; slice/determinations `n2r9zd00w`; substrate/time `nd1payden`; slice/filings `ng6mjddhk`; slice/counsel-packets `nrg1m2dr1`. Without a notice: a quotation copied into a template stays (slice/filing-templates), and no way leads from a case's refusal to where a member says where anybody can get the list (ui/case); `xr88q9` and `6mfsp9` say the first as it is and name the second. Name them in `owes` if you want them built. No `implements` link is added or taken away.
7. Re-run the population maps that name these keys, if any does.
8. `notices-done <first line of close.txt> --by <PR>`. Not `nvmz6sak3`, which stays open: report its met part. Raise what you take of open.md, "Raised by nobody yet".
9. The record, one pull request: 1399.md with PR, DATE, N and IDS; index.txt; summary.txt. 1394.md isn't reworded: 1399.md revises its reading 1 by standing there. ARCH-HANDOFF.md, "Runs", says "five or more with 1399": put the same number there as for <N>.
10. Questions for Bob: none that the sessions can't settle. To tell him in chat: readings 2, 9, 10, 13 (Arch #45 told him of 9 and of small counts in a letter).

# Settled by Arch #46 since the first draft, and built
1. A typed quotation of under 16 letters stays in a letter already sent: Bob's item 1105 as its words stand. In `1kgn89` and `xr88q9`, reading 10.
2. The owners who see a small count that its approver can't have a To-do, `approved_small_count`. In `rh116q`, reading 13.
3. A case asks whether all that a figure was made of is known, as a letter does. In `6mfsp9`, reading 14.
4. The cite: "It was first cited at edition {was}. Here it is cited at edition {now}, which says the same." In `t5sg25`, reading 12; neither says "newer" of it.
5. The docket's words: "your team's record doesn't bear out any more". No entry quotes the old ones.

# Differences between the description and the code
The thirteen of the first draft are in the description now, or mended. Two small ones are left, each worded by the code in the folds:
1. **Point 15, "an owner's word that anybody could get the list":** the word is that of the member who prepares the case; the owners are shown it before they sign (`6mfsp9`).
2. **Points 9, 10 and 14, "the owners who see it have a To-do":** none where the action is outside any project (slice/filings src/owners-told.ts, `toldOf`).
