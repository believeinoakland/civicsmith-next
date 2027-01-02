# S: the mends of Arch's reading (054bddebb5 to 1b087d2600), read by another (2 January 2027)

**Each mend does what Arch asked. But two of Arch's decisions together (mend flaw 1; leave flaw 8) open a leak: a member can find out the KIND that is kept from them. NOT SOUND until Arch decides on it.** A mend is ready as a patch, not pushed, since Arch had said of flaw 8 "tell, build nothing now".

## The finding (weight 2): the line tells the kind to whoever asks it ten times
intake/withholding src/redacting.ts `passOverRun`: `end` also ends a flag of the SAME kind that the member isn't told of, and since flaw 1's mend the line comes next only if something is left.
1. At P an AI's "confidential_source" (#1) is kept from Bo, who reads the line [1, null].
2. He flags P himself as "contact" (a member may, at any place), is told [2, contact] and passes it over. The line comes back: it is not contact.
3. He does so with the next kind. At "confidential_source" #1 ends with his own, and no line comes: that was it. At most ten tries, and no page or refusal stops him.
4. With two hidden kinds at P the number tells it: the line goes from #1 to #2.

Besides, Ann's flag on the source is then ended for her too, and barred to every run. Before 8ac797f518 this couldn't be done: passing anything over at P ended the line for him.
It makes untrue in landing.md: "They don't learn which of ten kinds it is" (Who learns something), and the reason in ruling 21.

**The mend: `$S/p19/b34-s/flaw11.patch`** (`git apply` on 1b087d2600; types of the package and biome green; no test ran). Passing over ends only flags that the member is told whole. One kept from them stands, of whatever kind, and its place comes next, whatever its kind is. So the line says nothing of the kind. It closes flaw 8 too. Covering ends all, as before. *Tradeoff:* where the hidden flag is of the same kind, the member is asked to look once more, and whoever may see it still has it open. Runs stay barred for that kind, by the one that was passed over.
Cases in the patch, traced: in the first, ann keeps both flags after bo passes over #3 (`both`, was `both.slice(1)`); in "after a kind they were shown" bo flags P as the very kind (#3), passes it over and reads [[1, null]], so what follows is numbered 4 and 5, and 6 rows are kept (five flags, and that he looked once). The other three cases have no hidden flag of the kind that is passed over: unchanged.
If Arch takes it, landing.md changes at four places:
- What changes: "Passing a flagged place over ends the flags there of the kind that was shown, as far as the member is told of them. Any other stands. If one does, it comes next, at once: ..."
- Who loses: the line "Whoever may see an AI's flag that a teammate isn't told of: it ends with the one of the same kind ..." goes.
- Who learns: the line "Whoever passes over the kind that they were shown, and reads the line next, learns that what is kept ... is of another kind" goes.
- Ruling 22: "Passing it over ends those of the kind that the member was shown there, and of which they are told; one that is kept from them stands, of that kind too, for else whoever flags the place as one kind after another would find it out." In its tradeoff, in place of "whoever passes over the kind they were shown learns that what is kept is of another": "a member may be asked to look again at a place for the kind that they just passed over".
And for the fold of `jxjkb9`: LINE_NEXT holds, "of another" becomes "of any that is kept from them".

## What ONE member reads at P (Bo: covers, sees what the runs were over), by the pushed code
A, B, C are kinds; h = its run's reads are kept from him; s = shown.
| Flags, in order | he reads | passes the kind over | passes the line over | P is covered |
|---|---|---|---|---|
| A s | A whole | nothing | - | nothing |
| A h | the line | - | nothing | nothing |
| A s, B h (either order) | A whole | the line, number of B | then nothing | nothing |
| A s, A h (either order) | A whole | **nothing** (A h ended too) | - | nothing |
| A h, B h (either order) | the line, number of the first | - | nothing, both looked at | nothing |
| A s, B h, C h | A whole | the line, number of the first hidden | nothing | nothing |
The fourth row against the third is the leak. With the patch the fourth reads as the third.

Later, where he passed the line over for A h:
| A later run flags | he reads |
|---|---|
| A h | nothing |
| B h | the line once more, with a new number |
| A s or B s | it whole; after it nothing, or the line for a further kind |
Where he passed A s over: a later A isn't kept, whosever run; B s is told whole, B h as the line. Where P is covered: nothing by any run.
- Order of flagging changes the number in the line alone. `passed` counts what he was told of (0 for a number that he isn't told, hidden or not there). His own flagging is refused nothing and counted as if nothing stood there. "reasons" on the list of limited papers leaves the kept flag out and the rows of looking too.
- Gaps in the numbers, and a new number with a line that comes again: "a further kind than stood there as you looked", which landing.md says, and not which. His looking is numbered from 0 down, so nobody's numbers move.
- Somebody who may not cover, or doesn't see what the run was over: nothing in any row, and no looking is kept for them.
- The kind in a `looked_at` row is answered by no op: open rows alone are told. It lies in the table, as the flag itself does.

## Flaws 2, 3, 4, 10
- **2, carried copy:** the run's row without its reads: `seen` false, `overSeen` by the run alone, so the line to whoever covers and sees what it was over. Over a hidden project (the gate gives `null`), a case's reader only (`opened`), a question that is hidden or gone (`null`), no such run (`null`): false, and nothing is told. `overSeen` is asked by `keptByReads` alone, and that by withholding alone. Nothing else opens.
- **3, 10:** the words as asked, and true. **4 (a), (b), (c):** so by the code.
- Nothing beyond what Arch asked is in the five commits.

## Cases, value by value
- slice/assistant fenced, last case: the delete takes ANSWER and RESTS of the run and leaves RUN and WORK. `runNamed` finds the run, over RECORD is "seen" without a question asked: ann true, bo true. "run-of-nobody": no row: false, false. `stands(all)`: `isKnown` false, `judged` null, so false for both. Right.
- withholding fenced (passed at this code already): walked again, right. First of the two changed: after passOver(1) a row numbered 0, after passOver(2) one numbered -1, #5 (contact at 0) is new, #6 (contact at 1) is what he looked for: [[5, null, "", true]]; 6 flags + 3 = 9. The second: 4 flags + 1 = 5.

## landing.md
Rulings 22 and 23, the folds and "Who loses" are true by the pushed code, but for what the finding says. landing.md is not changed by me, since its text goes by Arch's answer.

Ran: types of intake/withholding (with the patch) and slice/content; biome. No test, no suite. The patch's first types run failed on one line (the call for covering), mended in it.
