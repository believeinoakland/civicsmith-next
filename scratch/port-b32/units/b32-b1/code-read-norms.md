# Reading of B1's norms (claude/sm-b32-norms), code
**SOUND**, head 84c100e6b6, undone.patch in. Commits of mine: 9f45541fab (units), 2d474183c2 (merge), 84c100e6b6 (the patch, its words mended).

| | Finding | Outcome |
|---|---|---|
| 1 | **The split.** Old contract against both new ones by a script (split.py), item by item with comments and keys, and line by line | Of 175 items none lost, none in both, none changed at 8118c10da9. Gone: three import lines and one section heading. At the head only `DetailPart`, `Norm`, `inForce`, `inForceAt` differ, as meant |
| 2 | **Weight 3. A right limit was told as missing where the paper states it in another unit:** 60 minutes against "1 hour", 7 against "420 seconds", 90 days against "3 months", 6.5 against "6:30", 90% against "9 of 10". Likely, since a calculation takes one unit only, so a member has to convert | Mended in `givesAmount`, for figures with a unit: not known. New file in-units.test.ts |
| 3 | **Weight 2. `undone` told a vote that bore on another version as one that had reversed the norm asked of.** The vote does bear on the answer (two versions that cover a day leave it open), so it stays told | Words mended: the contract, and what the assistant is told in `norms` and `law` |
| 4 | Who learns what: `targetInText` is skipped by the test that hides the part; a vote goes through `standingOf`, then `eventsUndone`, which asks that the event, its link and both ends were seen | Nobody learns of a vote, paper or joining they may not see. By reading, and by the cases of who can't see |
| 5 | `undoneOn` takes events | Right: `norm-binding` has only the events of an adoption, and a list of its own would come apart |
| 6 | `readNorm` silent on a withdrawn vote | Right: it lists adoptions as recorded and never said that one was reversed |
| 7 | A norm of before, an expunging, a file that gave way, a page read by a machine, some lines of a page | Absent, absent and gone from the row, absent, not known, looked for in the whole page |
| 8 | Lists of ALL, whole comparisons | None breaks. Cases with a target in `policies` (detail, reads) and `standards` (detail, reads) compare the detail or parts of it. The one old case that asks `bindsAt` after a withdrawal (`norm-binding` event-withdrawn) takes `.answer` alone. Searched by name and pattern; the test files of all 50 users weren't opened one by one |
| 8a | `targetsOf` of `policies` lists targets with their limits and not the mark | Nobody asks it but its own tests, and it gives the norm's id. Left. `policies_in_family` and the like of `standards` hand the field on, and their purposes don't explain it (`read_policy`, `read_standard` and `norms_in` do): weight 1, left |
| 9 | A case in app/plane that the slot is filled | Not worth it: the start throws if the slot is refused, and a missing line would be seen in the diff of one line |
| 10 | The comments on holds (organisations, people) | Held against organisations' expunge.ts and kernel/store's holds.ts: true. People's code not opened by me |

**Known, left:** the unit itself isn't judged ("8 hours" has the figure of 8 minutes), a ruling. `norm-binding`'s undone case ran only over the stand-in (left-norms.md).
No suite run. Runs: in-units, norms undone, law undone, each once, each passed.
