# A source named in somebody's own words: can members mark such a text? (1430, open.md flaw 1)
For Arch. By reading alone, at claude/br-p2-joint 7ba194d91b; nothing of it is built. Lines of packages/.

**In one sentence:** no. No act today marks a removed text, note or document as telling who a source is in a way that `goes-in.ts` would read, and telling members earlier doesn't help by itself, since nobody may read a locked copy to see what it says.

## What there is today
| Act | What it marks | Does goes-in.ts keep it out? | Why it doesn't serve here |
|---|---|---|---|
| `recordGiver` (intake/sources contract.ts:418) | that a source, or "someone new", gave a document | **yes**, by `givenBy` (src/locked.ts `isGiven`, goes-in.ts `isOut`): the document, and each row in which its id stands | documents alone, no note; by the member who brought it in, or anybody who sees it once that one has left; and only while it is held: once it was removed it has no arrival left, and the act is refused |
| writing a source's own id (`SRC-...`) into the text | nothing on purpose | **yes**, by the id | only before it is removed |
| `judgeThinking` (slice/case-signing contract.ts:756) | that a thing of a project's thinking, an act or a record by its id, `tells` of a source | **no.** Only `tellsOfSource` of slice/project-stances reads it, as a hidden project is opened | needs a prepared case; by an owner who sees all of it; for a thing that can still be read |
| `linkSourceToPerson`, `recordDisclosure` | a detail of a source, not a text | its own rows, as `leaves_locked` | says nothing of any other text |

## If members were told at the asking, could each mark one in the 24 hours?
Not as it stands, for three reasons:
1. **They can't see the texts.** The contract shows nobody a locked copy. A member could only point from memory at a thing that went.
2. **Often there is nothing to point at.** A removal has the ids it was of (`LockedRemoval.ids`), its day and who did it (`by`), and a tombstone stays of some. A private note that was deleted leaves nothing, by its own promise (slice/understanding tables.ts:132), and a removal asked over the whole store has no id.
3. **Who is to be told can't be told.** Today those are told who may see something that stayed out. Here the text went in because nothing says that it is about a source. So either each member who may see any source is told, or each who removed something since the hold.

## The smallest that could be built
**Each member marks their own removals.** From the agreement on, whoever removed something that is in the file reads a list of their own removals since the hold (day, and what kind of thing), and may say of each: "This may tell who a source is." It then stays out and is counted.

| Piece | Lines, by guess |
|---|---|
| slice/held-copies: a table that leaves in no copy, two ops (the list, the mark), an item, a test in `copiesOf`, the contract's rule | 170 to 220 |
| edge/words: two acts, the item, the lawyer's count in a line of its own | 20 |
| found/lawyer-file: one count more, so that the lawyer reads how many stayed out by a member's word | 15 |
| ui/action: the list on the page of holds | 80 to 110 |
| kernel/store: nothing, `by` and `ids` are given already | 0 |
| cases, in a file of their own | 100 |

About 400 lines in four packages. All four are in P2's list, so their checks are due anyway; ui/shell and dist/bundler stay as they are.

**Who learns what:** each member who removed something since the hold learns that a file is being made, before anything went. Item 1431 allows that. But that list also tells them that a hold stood on each day they removed something, and, if it has only what was locked, which of their removals matter to the dispute. That is confidential, and 1431's reading 2 keeps it so. To avoid it the list has to have every removal of theirs, locked or not, and nothing here keeps those that weren't locked. So this needs either Bob's word or a new record of every removal.

## What speaks against it
- **A member can keep evidence from the lawyer by one press.** "Nobody chooses among them" (body, 6) is what makes the file worth something in court. The member whose removal it was is the one with most reason to hide it. The lawyer would read a count and nothing more.
- **The mark is itself a detail about a source** (`yt47r5`): that this note tells of one. It needs a reader's rule of its own.
- **It misses most of it.** Whoever wrote the name may have left, be away for that day, or not remember. And a text that one member removed may name another's source, which the second never learns. The sentence "may be named in the file" has to stay all the same.
- **A day is short,** and lengthening it changes what Bob decided (1424).

## What could be done instead, each smaller
1. **Words alone, as built now:** both acts and the lawyer's page say it before the yes. The lawyer is bound to keep it in confidence; the team can tell them by telephone which name to look out for.
2. **At the removal:** whoever removes something as given in confidence is asked whether it tells who a source is, in the one place where they still have the text before them. Some twenty acts ask by `askHoldOf`. But the question would have to be asked at every removal, hold or none, so that it tells of none. That is the only moment at which a true answer can be had. About 150 lines in kernel/store, the twenty callers and words: not for this landing.
3. Somebody at the team reads the copies first: turned down already, as nobody here is to be shown one.

**My recommendation:** 1 now. If Bob wants more, 2 and not the mark within the 24 hours. It is his to decide, since what he was told on 1366 ("What tells who a source is stays out of the file") is true only as far as the record knows it.
