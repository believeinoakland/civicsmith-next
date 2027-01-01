# Reading 2 of item 1397: commit 79de2afcf1 alone, by somebody new (the table and findings written before read-1.md was opened)

## Who learns what, by the To-do as it is now
| Reader | What they get | Code |
|---|---|---|
| an owner of the letter's project, in a session, who may act and sees the paper | one item for each code: the letter, its action and project, the rule by its citation, the first standing approval's time. Never the paper | owners-told.ts `owns`, then `toldOf` -> `rulesOtherwise` by that call's sight |
| a second owner who sees it too | an item of their own; the first's isn't raised for them, so neither `markItemsDone` (answers as for an id that names nothing), nor "recently resolved" (reads only what the caller's own producers raise) says that the first had one | `key` and `addressed` by `caller`; ui/feed done.ts `theirs`, asked-whose.ts `withAnother` (requests for work alone) |
| an owner who doesn't see it | nothing, without a flag | `rulesToldOtherwise` is empty |
| the writer, no owner; another member; an administrator who is no owner; one a published case lets in; an AI | nothing; the writer's own reminder is the same before and after | `owns` false; `actOnText` wants a session |
| whoever may export the working record | that an owner marked an item of this kind done (ui/feed's rows of marks are exported, as every mark) | not by this unit, and the export holds the papers' rows besides |
It gives away, by its words alone: nothing to who doesn't have it. By what its owner then does (stopping the letter): that there is a reason; the item says so.

## The case, each assertion to its line
1. `[[], []]` before approval: `approvalsHeld` empty -> `first` undefined; `textsApproved` and `textsApprovedBy` empty.
2. ann `told`: owner of TIPS, sees the paper (owner of DUES); `isCuredApart` true; code 0; instance the norm; addressed `member`.
3. the answer doesn't hold the document's id: no field of `Item` is made of it.
4. bo `[OWN_TURN]`: joined, no owner. As an owner: `rulesOtherwise` empty. Joined to DUES: both, in the order in which start.ts registers the producers; their own stays `approved_unsent`, since `basisMoved` and `notCurrent` go by the whole record, and only what is told goes by sight.
5. two ids differ: the key ends with the caller. 6. ann joined, no owner: `acts.owns` false.
7. a newer version: no approval of it. Approved by bo: `told` again. Sent: `sentNow` stops both producers.
8. the second case: code 1 by `isRuleToldOtherwise`; bo, no owner, has their own alone.

## Findings (1 worst, 4 least)
- None of 1, 2 or 3. What reading 1 mended holds.
- (4) src/items.ts's head: a sentence put in the middle broke the sense of the next; the contract's comment on the To-do had a broken line. MENDED, comments alone.
Tests run: none.
