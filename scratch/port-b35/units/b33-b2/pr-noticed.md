# B2, part 4: to whom it is told what was decided of something noticed as overdue (for nj1rr41cy)

**What changes for a member.** A decision on a duty noticed as overdue (deferred, set aside, adopted, asked, reopened) is answered only to whoever made it, was told that one of the occurrences it was made on came overdue, or reads the duty as overdue now. To anybody else it is absent: from the list, from a page's length, from the position, from `last`, from the record of a pursuit, from a hypothesis made from it, and from how a key is refused. Once a duty is met, whoever was told of it still reads the decision.

## Rulings
1. *Of something noticed as overdue, a decision is answered to whoever made it, was told that an occurrence it was made on was overdue, or reads the duty so now.* Nothing new is kept: it goes by the changes recorded for the call (`transitionsFor`), or its own reading now. Tradeoff: of a duty met before the next pass of an hour, whoever decided is the only one who reads the decision later; where two events were joined since, `said` may be `null`. Both hide only.
2. *Whoever made an earlier decision isn't told by `last` that a later one was made which is kept from them.* `last` is the last of those that the call is answered, and `adoptedInto` goes by the same. Tradeoff: a member who can't see the duty any more reads their own adoption as standing, though another undid it. (Not in the paper: as drawn, `last: false` would have told.)
3. *What a finding said is given of something overdue only where the call was told of each occurrence AND the same moment by which it was due.* (The paper asked for the occurrence alone. The kept `at` is the due day by the decider's papers, so an earlier day that a hidden paper gives would have been told.) Tradeoff: where a duty was due on any of several days, a recorded change gives no day, so `said` is `null` to others once it is no longer overdue.
4. *A project's list of what is unread names the overdue source for a decided duty only to whoever may hear of that decision* (`noticedFindings` with a project). Not in the paper: `unread` told that something overdue had been decided on.

5. *The record of a pursuit passes over a decision that `noticedDecisions` would keep from the call.* A finding's key is a digest of known form, so whoever sees the duty could work it out. `decisionsBy` answers by a promise for it, and `slice/aspirations` waits for it. Tradeoff: two members may read a pursuit's record of different lengths, and nothing says so. (The paper let the key stay.)
6. *Of something overdue, a hypothesis names the finding it was held from only to whoever holds it.* Tradeoff: somebody else who was told of the duty isn't led from the hypothesis to the finding. No page shows that link today.
7. *A key that is held, of what isn't noticed now for the call, is refused as one that isn't held.* While another source was silent, a held key gave `noticed_unknown` and any other `noticed_unread`, which told that somebody had done something with it. Tradeoff: while any source is silent, whoever comes back to a finding that is no longer there reads `noticed_unread`; and such a refusal reads every source once.

## Against the paper
- The paper is right on the rest. 1418's change to `src/sources.ts` (nothing overdue of a prohibition) needs nothing here. A decision made on a prohibition before it is still answered to whoever was told of it then.
- **Cost** (by reading, not measured): one reading of the recorded changes for each duty in a call, however many decisions are of it; and one of what is overdue now, only where nothing recorded tells it, or the decision is on the page. Both are kept for the call.

## For the folds
- `8vc2p7`: "That a duty was noticed as overdue, and what was decided of it, is told to nobody who was never told that it was." What the code does NOT do of it: whoever reads the duty as overdue now is told all that was decided of it on their side, what was decided on earlier occurrences among it, since that is how the finding stands; and where what a decision said was expunged, whoever was told of any occurrence of the duty hears of it. Packages that still owe something by it: none.
- `bwp4zd`: unchanged.

Owed page: docs/engineering/slices/port/owed/b33-b2-noticed.md.

Cases: `test/noticed-told.test.ts` (five). At the joint: the suites of slice/understanding and slice/aspirations.
