# The second, fresh reading of L1 (slice/held-copies), at 09f7b88db3

## 1. My tables, drawn from the rulings, yeq2a5 and the contract before src, tests or the earlier notes

States: none, asked, agreed, open, open with a download under way, suspended (out of asked, agreed, open), stopped, over (14 days; 7 days; hold released; another asked; copy put back).

| Act or clock | none | asked | agreed (wait) | open | download under way | suspended | stopped / over |
|---|---|---|---|---|---|---|---|
| ask | asked; told: placer, all administrators, asker | taking_under_way | same | same | same | a new one; the old is over for good | a new one |
| agree, administrator not the asker, password | unknown | agreed; told | already_agreed | already_agreed | same | taking_over | taking_over |
| agree, the asker; no administrator | - | your_own_asking; not_an_administrator, said first | same | same | same | same | same |
| stop, placer/administrator/asker | unknown | stopped; told | stopped | stopped | breaks off at next piece | stopped | taking_over |
| stop, sees the hold, no part | - | not_yours_to_stop | same | same | same | same | same |
| download, asker | unknown | not_open | not_open | row, telling, file | one more | taking_over | taking_over |
| download, other who sees / who doesn't | unknown | not_yours / unknown | same | same | same | same | same |
| asker leaves or loses the hold's sight | - | suspended | suspended | suspended | breaks off | stays | stays |
| who agreed is administrator no more | - | - | suspended | suspended | breaks off | stays | stays |
| placer leaves | nothing of the taking changes: administrators and asker told on; the next may ask | | | | | | |
| a new administrator | reads it, may agree/stop, from that instant | | | | | | |
| hold released | - | over | over | over | breaks off | over | stays |
| 14 days / 24 h / 7 days more, to the instant | - | over | open | over | (ends) | time runs on | - |
| a copy put back | - | goes on | over, no lock | over | - | as what it was | stays |
| a copy destroyed or removed | - | not in | not in | not in, other `making` | breaks off | - | - |

Destroyed or kept: a taking destroys no locked copy, and keeps none longer than its hold does; the rows of the taking go with the hold.
Who learns what: see the contract's rule; nobody who has only a part learns the hold, its project or dispute; neither of the two learns that anything stayed out, nor an amount (the number of parts is an amount: look).

## 2. Held against the code
Order: rulings, canon, contract, my table; then src and tests; the earlier notes after that. One limit: fingerprint.md, account-l1, left-l1 and folds-l1 were opened together with the diff of edge/words, after all of src but before the tests; read-l1.md, l1-l2.md and the design after that.

**Nothing of weight 1 or 2 found.** Both mends of weight 2 in 09f7b88db3 (suspended and stoppable; a file moved to the next part is named there) and its three of weight 3 hold.

| | Weight | What | Done |
|---|---|---|---|
| a | 3 | A download under way went on after another taking was asked for, where the first was suspended between two pieces and whoever was gone came back: the look before each piece didn't ask whether the taking is still the newest of its hold. By the contract it is over for good | mended (`isNewest` in `check`, giving.ts); a case in two-members, third case |
| b | 4 | The contract didn't say that a stop is taken also of one that the hold's release has ended (it is, so that nothing hinders a stop) | said |
| c | 4 | `HeldAbout.dispute` is `null` also where the sentence was never written down (from L2's reader, by the coordinator) | said, as `LawyersAbout` has it |

**Looked at hardest, and it holds:**
- *The placer gone:* administrators and the asker are told on, and may stop; the next asks: who was told of the dispute, active and seeing the hold, with another administrator left; else who sees it. `holdDispute` withholds the list of who was told from nobody who sees the hold, so the second rank can't be jumped over. A placer who can't see the hold any more is still told, without which hold it is.
- *Several holds on one copy:* each hold has its own taking and its own stretch of time; the release of one ends its taking alone, and the copies stay while any hold stands. Copies made before a hold's day aren't in its file, as 1363 has it ("of the time of that hold").
- *A hold released during the wait:* over at once, for the agreement, the download and a file under way. Released while the asker couldn't see it, it reads suspended, and never goes on.
- *The administrator who is the asker:* `your_own_asking`, and no To-do for them; `takes_two` where nobody else is left. Another administrator can't be removed by one alone (a majority does, 6gpj97), so one stolen password can't take the stop from the others.
- *A hidden source:* `givenBy` follows what a document was made from; an item of the inbox's file is named by its `INBX`; every file let go names its document. The two are told nothing in any answer.
- *The end of the 24 hours:* `now < opens` waits, the very instant opens. Judged in the transaction that writes the download, so a stop comes before it (refused) or after it (the file breaks off at the next piece).
- *A copy put back:* an asking goes on; one agreed to is over, as the lock never travels.

**Cases traced:** all of two-members and goes-in, by hand, the changed end of the third one too: ann may ask a fifth time, since dee administers and the fourth is suspended; with eve back only `isNewest` breaks it off; then five takings read `over, over, stopped, over, over`. Least sure, as the first reader was: the capture family's locked rows in goes-in, second and third case.

## 3. Built after the reading: the fingerprint (a commit of its own, read by nobody but me)
`LawyersPart.download`; `gaveWhole(held, { download, fingerprint })`, answering at once: `fingerprint_malformed`, `download_unknown`, `fingerprint_kept`; `Taking.downloads` with `part` and `fingerprint`; the table `fingerprint` (only added to, exported, goes with its hold); `deed.part`. The three codes are between packages (`unmet-types.ts`). One case, in a file of its own, never run.
**To know:** `part` tells whoever reads the taking, once a second part was downloaded, that more than 200 MB are locked. It is as Arch decided, and the contract's rule now says so as its one exception.

Type checks of slice/held-copies and edge/words, biome, key lists, Node's reader: pass. **No test was run.**
